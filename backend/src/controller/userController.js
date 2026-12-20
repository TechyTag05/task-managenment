import bcrypt from "bcryptjs";
import * as userService from "../services/userService.js";

export const createUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      employee_code,
      mobile_number,
      role,
      password,
    } = req.body;

    if (
      !first_name ||
      !last_name ||
      !employee_code ||
      !mobile_number ||
      !role ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
        status: 400,
      });
    }

    if (!["admin", "employee"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
        status: 400,
      });
    }

    const result = await userService.addUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      userId: result.insertId,
      status: 201,
    });
  } catch (error) {
    return res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
      success: false,
      message:
        error.code === "ER_DUP_ENTRY"
          ? "Email, employee code or mobile number already exists"
          : error.message,
      status: error.code === "ER_DUP_ENTRY" ? 409 : 500,
    });
  }
};

export const editUser = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      first_name,
      last_name,
      email,
      employee_code,
      mobile_number,
      role,
      password,
    } = req.body;

    if (
      !first_name ||
      !last_name ||
      !employee_code ||
      !mobile_number ||
      !role ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["admin", "employee"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const result = await userService.updateUser(id, req.body);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (error) {
    console.error("Update User Error:", error);

    return res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
      success: false,
      message:
        error.code === "ER_DUP_ENTRY"
          ? "Email or mobile number already exists"
          : "Failed to update user",
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsersService();
    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
      status: 200,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      status: 500,
    });
  }
};

export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const deleted = await userService.deleteUser(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};
