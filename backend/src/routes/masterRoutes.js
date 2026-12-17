import express from "express";

import {
  getAllMasters,
  createMaster,
  updateMaster,
  deleteMaster,
} from "../controller/masterController.js   ";

const router = express.Router();

router.get("/", getAllMasters);
router.post("/", createMaster);
router.put("/:id", updateMaster);
router.delete("/:id", deleteMaster);

export default router;
