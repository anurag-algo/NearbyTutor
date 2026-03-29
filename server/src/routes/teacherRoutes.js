import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createTeacherProfile,
  searchTeachers,
  getTeacherById,
} from "../controllers/teacherController.js";

const router = express.Router();

// Protected
router.post("/profile", protect, createTeacherProfile);

// Public
router.get("/search", searchTeachers);
router.get("/:id", getTeacherById);

export default router;
