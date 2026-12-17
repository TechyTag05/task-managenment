import { loginService } from "../services/authService.js";

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await loginService(email, password);

    return res.status(200).json({
      status: 200,
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    return res.status(401).json({
      status: 401,
      success: false,
      message: error.message || "Login failed",
    });
  }
};
