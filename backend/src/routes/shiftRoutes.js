import express from "express";

import {
  getShifts,
  addShift,
  editShift,
  removeShift,
} from "../controller/shiftController.js";

const router = express.Router();

router.get("/", getShifts);
router.post("/", addShift);
router.put("/:id", editShift);
router.delete("/:id", removeShift);

export default router;
