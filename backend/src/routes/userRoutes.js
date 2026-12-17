import express from "express";
import {
  createUser,
  editUser,
  getAllUsers,
  removeUser,
} from "../controller/userController.js";

const router = express.Router();

router.post("/", createUser);
router.put("/:id", editUser);
router.get("/", getAllUsers);
router.delete("/:id", removeUser);
export default router;
