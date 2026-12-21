import * as shiftService from "../services/shiftService.js";

export const getShifts = async (req, res) => {
  try {
    const shifts = await shiftService.getAllShifts();

    return res.status(200).json({
      success: true,
      message: "Shifts fetched successfully",
      data: shifts,
    });
  } catch (error) {
    console.error("Get Shifts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch shifts",
    });
  }
};

export const addShift = async (req, res) => {
  try {
    const {
      shift_name,
      start_time,
      end_time,
      working_days,
      break_minutes = 60,
      grace_period_minutes = 10,
    } = req.body;

    if (
      !shift_name ||
      !start_time ||
      !end_time ||
      !Array.isArray(working_days) ||
      working_days.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required shift details",
      });
    }

    const validDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    if (
      working_days.some((day) => !validDays.includes(day)) ||
      new Set(working_days).size !== working_days.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid working days",
      });
    }

    if (
      !Number.isInteger(Number(break_minutes)) ||
      Number(break_minutes) < 0 ||
      !Number.isInteger(Number(grace_period_minutes)) ||
      Number(grace_period_minutes) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid break or grace period",
      });
    }

    const result = await shiftService.createShift({
      ...req.body,
      break_minutes,
      grace_period_minutes,
    });

    return res.status(201).json({
      success: true,
      message: "Shift created successfully",
      shiftId: result.insertId,
    });
  } catch (error) {
    console.error("Create Shift Error:", error);

    return res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
      success: false,
      message:
        error.code === "ER_DUP_ENTRY"
          ? "Shift name already exists"
          : "Failed to create shift",
    });
  }
};

export const editShift = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid shift ID",
      });
    }

    const result = await shiftService.updateShift(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Shift updated successfully",
    });
  } catch (error) {
    console.error("Update Shift Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update shift",
    });
  }
};

export const removeShift = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid shift ID",
      });
    }

    const result = await shiftService.deactivateShift(id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Shift not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Shift deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate Shift Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate shift",
    });
  }
};
