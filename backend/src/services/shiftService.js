import db from "../config/database.js";

export const getAllShifts = async () => {
  const [rows] = await db.execute(`
    SELECT
      id,
      shift_name AS shiftName,
      start_time AS startTime,
      end_time AS endTime,
      working_days AS workingDays,
      break_minutes AS breakMinutes,
      grace_period_minutes AS gracePeriodMinutes,
      is_active AS isActive
    FROM shifts
    ORDER BY id DESC
  `);

  return rows.map((shift) => ({
    ...shift,
    workingDays:
      typeof shift.workingDays === "string"
        ? JSON.parse(shift.workingDays)
        : shift.workingDays,
  }));
};

export const createShift = async (shiftData) => {
  const {
    shift_name,
    start_time,
    end_time,
    working_days,
    break_minutes = 60,
    grace_period_minutes = 10,
  } = shiftData;

  const query = `
    INSERT INTO shifts (
      shift_name,
      start_time,
      end_time,
      working_days,
      break_minutes,
      grace_period_minutes
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.execute(query, [
    shift_name,
    start_time,
    end_time,
    JSON.stringify(working_days),
    break_minutes,
    grace_period_minutes,
  ]);

  return result;
};

export const updateShift = async (id, shiftData) => {
  const {
    shift_name,
    start_time,
    end_time,
    working_days,
    break_minutes,
    grace_period_minutes,
    is_active,
  } = shiftData;

  const query = `
    UPDATE shifts
    SET
      shift_name = ?,
      start_time = ?,
      end_time = ?,
      working_days = ?,
      break_minutes = ?,
      grace_period_minutes = ?,
      is_active = ?
    WHERE id = ?
  `;

  const [result] = await db.execute(query, [
    shift_name,
    start_time,
    end_time,
    JSON.stringify(working_days),
    break_minutes,
    grace_period_minutes,
    is_active,
    id,
  ]);

  return result;
};

export const deactivateShift = async (id) => {
  const [result] = await db.execute(
    `UPDATE shifts SET is_active = 0 WHERE id = ?`,
    [id],
  );

  return result;
};
