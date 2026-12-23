import db from "../config/database.js";

// Get current India date and time directly from MySQL
const getIndiaDateTime = async (connection) => {
  const [rows] = await connection.execute(`
    SELECT
      DATE_FORMAT(
        CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30'),
        '%Y-%m-%d'
      ) AS today,

      DATE_FORMAT(
        CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30'),
        '%Y-%m-%d %H:%i:%s'
      ) AS currentDateTime,

      DATE_FORMAT(
        CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30'),
        '%H:%i:%s'
      ) AS currentTime,

      DAYNAME(
        CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30')
      ) AS dayName
  `);

  return rows[0];
};

// CHECK IN

export const checkInEmployee = async (employeeId, shiftId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [users] = await connection.execute(
      `SELECT id
       FROM users
       WHERE id = ? AND is_active = 1
       LIMIT 1`,
      [employeeId],
    );

    if (!users.length) {
      throw new Error("Employee not found or inactive");
    }

    const [shifts] = await connection.execute(
      `SELECT
        id,
        shift_name,
        start_time,
        end_time,
        working_days,
        grace_period_minutes
       FROM shifts
       WHERE id = ? AND is_active = 1
       LIMIT 1`,
      [shiftId],
    );

    if (!shifts.length) {
      throw new Error("Invalid or inactive shift");
    }

    const shift = shifts[0];
    const time = await getIndiaDateTime(connection);

    const workingDays =
      typeof shift.working_days === "string"
        ? JSON.parse(shift.working_days)
        : shift.working_days;

    if (!workingDays.includes(time.dayName)) {
      throw new Error("Today is not a working day for this shift");
    }

    // Check existing attendance for today
    const [existing] = await connection.execute(
      `SELECT id
   FROM employee_attendance
   WHERE employee_id = ?
   AND attendance_date = ?
   LIMIT 1`,
      [employeeId, time.today],
    );

    if (existing.length) {
      throw new Error("Attendance already marked for today");
    }

    // Prevent check-in if previous attendance is still open
    const [openAttendance] = await connection.execute(
      `SELECT id
   FROM employee_attendance
   WHERE employee_id = ?
   AND check_out_at IS NULL
   LIMIT 1`,
      [employeeId],
    );

    if (openAttendance.length) {
      throw new Error("Please check out from your previous attendance first");
    }

    // Calculate late status using MySQL time comparison
    const gracePeriod = Number(shift.grace_period_minutes ?? 10);

    const [lateResult] = await connection.execute(
      `SELECT (
        TIME_TO_SEC(?) >
        TIME_TO_SEC(?) + (? * 60)
      ) AS isLate`,
      [time.currentTime, shift.start_time, gracePeriod],
    );

    const isLate = Boolean(lateResult[0].isLate);

    const [result] = await connection.execute(
      `INSERT INTO employee_attendance (
        employee_id,
        shift_id,
        attendance_date,
        check_in_at,
        is_late
      )
      VALUES (?, ?, ?, ?, ?)`,
      [employeeId, shiftId, time.today, time.currentDateTime, isLate ? 1 : 0],
    );

    await connection.commit();

    return {
      attendanceId: result.insertId,
      attendanceDate: time.today,
      checkInAt: time.currentDateTime,
      shiftName: shift.shift_name,
      isLate,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// CHECK OUT

export const checkOutEmployee = async (employeeId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const time = await getIndiaDateTime(connection);

    // Find the employee's open attendance.
    // This also supports overnight shifts.
    const [attendance] = await connection.execute(
      `SELECT
        a.id,
        a.attendance_date,
        s.start_time,
        s.end_time,
       CASE
  WHEN s.end_time <= s.start_time
  THEN DATE_FORMAT(
    TIMESTAMP(
      DATE_ADD(a.attendance_date, INTERVAL 1 DAY),
      s.end_time
    ),
    '%Y-%m-%d %H:%i:%s'
  )
  ELSE DATE_FORMAT(
    TIMESTAMP(a.attendance_date, s.end_time),
    '%Y-%m-%d %H:%i:%s'
  )
END AS shiftEndAt
       FROM employee_attendance a
       INNER JOIN shifts s ON s.id = a.shift_id
       WHERE a.employee_id = ?
       AND a.check_out_at IS NULL
       ORDER BY a.check_in_at DESC
       LIMIT 1
       FOR UPDATE`,
      [employeeId],
    );

    if (!attendance.length) {
      throw new Error("No active check-in found");
    }

    const record = attendance[0];

    // Compare actual checkout with scheduled shift end
    const [comparison] = await connection.execute(
      `SELECT (? < ?) AS isEarlyCheckout`,
      [time.currentDateTime, record.shiftEndAt],
    );

    const isEarlyCheckout = Boolean(comparison[0].isEarlyCheckout);

    await connection.execute(
      `UPDATE employee_attendance
       SET
         check_out_at = ?,
         is_early_checkout = ?
       WHERE id = ?`,
      [time.currentDateTime, isEarlyCheckout ? 1 : 0, record.id],
    );

    await connection.commit();

    return {
      attendanceId: record.id,
      checkOutAt: time.currentDateTime,
      isEarlyCheckout,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// EMPLOYEE ATTENDANCE HISTORY

export const getEmployeeAttendance = async (employeeId) => {
  const [rows] = await db.execute(
    `SELECT
      a.id,
      a.attendance_date AS attendanceDate,
      a.check_in_at AS checkInAt,
      a.check_out_at AS checkOutAt,
      a.is_late AS isLate,
      a.is_early_checkout AS isEarlyCheckout,
      s.shift_name AS shiftName,
      s.start_time AS shiftStart,
      s.end_time AS shiftEnd
     FROM employee_attendance a
     INNER JOIN shifts s ON s.id = a.shift_id
     WHERE a.employee_id = ?
     ORDER BY a.attendance_date DESC`,
    [employeeId],
  );

  return rows;
};

// ADMIN - GET ALL ATTENDANCE

export const getAllAttendance = async (filters = {}) => {
  const { attendanceDate, employeeId, employee_code, shiftId } = filters;

  let query = `
    SELECT
  a.id,
  a.employee_id AS employeeId,
  CONCAT(u.first_name, ' ', u.last_name) AS employeeName,
  u.employee_code AS employeeCode,
  DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendanceDate,
  a.check_in_at AS checkInAt,
  a.check_out_at AS checkOutAt,
  a.is_late AS isLate,
  a.is_early_checkout AS isEarlyCheckout,
  s.shift_name AS shiftName,
  s.start_time AS shiftStart,
  s.end_time AS shiftEnd
  FROM employee_attendance a
  INNER JOIN users u ON u.id = a.employee_id
  INNER JOIN shifts s ON s.id = a.shift_id
  WHERE 1 = 1
  `;

  const params = [];

  if (employee_code) {
    query += ` AND u.employee_code = ?`;
    params.push(employee_code);
  }

  if (attendanceDate) {
    query += ` AND a.attendance_date = ?`;
    params.push(attendanceDate);
  }

  if (employeeId) {
    query += ` AND a.employee_id = ?`;
    params.push(employeeId);
  }

  if (shiftId) {
    query += ` AND a.shift_id = ?`;
    params.push(shiftId);
  }

  query += ` ORDER BY a.attendance_date DESC, a.check_in_at DESC`;

  const [rows] = await db.execute(query, params);

  return rows;
};
