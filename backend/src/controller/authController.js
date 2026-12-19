import { loginService } from "../services/authService.js";

export const loginController = async (req, res) => {
  try {
    const { employee_code, password } = req.body;
    console.log("Login Request Body:", req.body);
    if (!employee_code || !password) {
      return res.status(400).json({
        success: false,
        message: "Employee code and password are required",
      });
    }

    const user = await loginService(employee_code, password);

    return res.status(200).json({
      status: 200,
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(401).json({
      status: 401,
      success: false,
      message: error.message || "Login failed",
    });
  }
};
