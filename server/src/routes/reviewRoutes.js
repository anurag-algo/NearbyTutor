import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  addReview,
  getTeacherReviews,
} from "../controllers/reviewController.js";

const router = express.Router();

// add review (protected)
router.post("/", protect, addReview);

// get reviews
router.get("/:teacherId", getTeacherReviews);

export default router;
