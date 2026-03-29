import Review from "../models/Review.js";
import Teacher from "../models/Teacher.js";

// ⭐ Add Review
export const addReview = async (req, res) => {
  try {
    const { teacherId, rating, comment } = req.body;

    // only students can review
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can review" });
    }

    const review = await Review.create({
      studentId: req.user.id,
      teacherId,
      rating,
      comment,
    });

    // 🔥 Recalculate rating
    const reviews = await Review.find({ teacherId });

    const avgRating =
      reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

    await Teacher.findByIdAndUpdate(teacherId, {
      rating: avgRating,
      reviewsCount: reviews.length,
    });

    res.status(201).json(review);
  } catch (error) {
    // duplicate review error
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already reviewed this teacher",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// 📄 Get Reviews of a Teacher
export const getTeacherReviews = async (req, res) => {
  try {
    const { teacherId } = req.params;

    const reviews = await Review.find({ teacherId }).populate(
      "studentId",
      "name",
    );

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
