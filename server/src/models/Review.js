import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: String,
  },
  { timestamps: true },
);

// 🔥 prevent duplicate review (1 student → 1 teacher)
reviewSchema.index({ studentId: 1, teacherId: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
