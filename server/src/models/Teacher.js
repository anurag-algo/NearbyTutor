import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subjects: [String],
    experience: Number,
    mode: {
      type: [String],
      enum: ["online", "offline"],
    },
    pricePerHour: Number,
    bio: String,

    // 🔥 GEO LOCATION
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },

    rating: {
      type: Number,
      default: 0,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// 🔥 REQUIRED FOR GEO SEARCH
teacherSchema.index({ location: "2dsphere" });

const Teacher = mongoose.model("Teacher", teacherSchema);

teacherSchema.index({ pricePerHour: 1 });
teacherSchema.index({ rating: -1 });
teacherSchema.index({ subjects: 1 });

export default Teacher;
