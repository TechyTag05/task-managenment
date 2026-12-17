import express from "express";

import {
  getTasks,
  addTask,
  editTask,
  removeTask,
  getTaskComments,
  addTaskComment,
} from "../controller/taskController.js";

const router = express.Router();

router.get("/", getTasks);
router.post("/", addTask);
router.put("/:id", editTask);
router.delete("/:id", removeTask);
router.get("/:taskId/comments", getTaskComments);
router.post("/:taskId/comments", addTaskComment);

export default router;
