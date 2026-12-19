import * as dashboardService from "../services/dashboardService.js";

export const getDashboard = async (req, res) => {
  try {
    const { id, role } = req.params;

    const dashboardData = await dashboardService.getDashboardData(id, role);

    return res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
    });
  }
};
