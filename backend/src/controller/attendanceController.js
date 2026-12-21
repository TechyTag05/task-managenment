import * as attendanceService from "../services/attendanceService.js";

// CHECK IN

export const checkIn = async (req, res) => {
  try {
    const { employeeId, shiftId } = req.body;

    if (
      !Number.isInteger(Number(employeeId)) ||
      Number(employeeId) <= 0 ||
      !Number.isInteger(Number(shiftId)) ||
      Number(shiftId) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid employee ID and shift ID are required",
      });
    }

    const result = await attendanceService.checkInEmployee(
      Number(employeeId),
      Number(shiftId),
    );

    return res.status(201).json({
      success: true,
      message: result.isLate
        ? "Check-in successful. You are marked late."
        : "Check-in successful",
      data: result,
    });
  } catch (error) {
    console.error("Employee Check-in Error:", error);

    const message = error.message;

    const status =
      error.code === "ER_DUP_ENTRY"
        ? 409
        : message.includes("already marked")
          ? 409
          : message.includes("not found")
            ? 404
            : message.includes("Invalid")
              ? 400
              : message.includes("not a working day")
                ? 400
                : 500;

    return res.status(status).json({
      success: false,
      message:
        error.code === "ER_DUP_ENTRY"
          ? "Attendance already marked for today"
          : status === 500
            ? "Failed to check in"
            : message,
    });
  }
};

// CHECK OUT

export const checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;

    if (!Number.isInteger(Number(employeeId)) || Number(employeeId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid employee ID is required",
      });
    }

    const result = await attendanceService.checkOutEmployee(Number(employeeId));

    return res.status(200).json({
      success: true,
      message: result.isEarlyCheckout
        ? "Check-out successful. Early checkout recorded."
        : "Check-out successful",
      data: result,
    });
  } catch (error) {
    console.error("Employee Check-out Error:", error);

    const status = error.message.includes("No active check-in") ? 400 : 500;

    return res.status(status).json({
      success: false,
      message: status === 400 ? error.message : "Failed to check out",
    });
  }
};

// EMPLOYEE ATTENDANCE HISTORY

export const getMyAttendance = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!Number.isInteger(Number(employeeId)) || Number(employeeId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const attendance = await attendanceService.getEmployeeAttendance(
      Number(employeeId),
    );

    return res.status(200).json({
      success: true,
      message: "Attendance history fetched successfully",
      data: attendance,
    });
  } catch (error) {
    console.error("Get Employee Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance history",
    });
  }
};

// ADMIN - ALL ATTENDANCE

export const getAttendanceReport = async (req, res) => {
  try {
    const attendance = await attendanceService.getAllAttendance(req.query);

    return res.status(200).json({
      success: true,
      message: "Attendance records fetched successfully",
      data: attendance,
    });
  } catch (error) {
    console.error("Get Attendance Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
    });
  }
};
