import express from "express";

import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAttendanceReport,
} from "../controller/attendanceController.js";

const router = express.Router();

router.post("/check-in", checkIn);

router.post("/check-out", checkOut);

router.get("/my/:employeeId", getMyAttendance);

router.get("/", getAttendanceReport);

export default router;
