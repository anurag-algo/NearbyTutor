import Teacher from "../models/Teacher.js";

// 🔹 Create / Update Teacher Profile
export const createTeacherProfile = async (req, res) => {
  try {
    const {
      subjects,
      experience,
      mode,
      pricePerHour,
      bio,
      latitude,
      longitude,
    } = req.body;

    const existingTeacher = await Teacher.findOne({ userId: req.user.id });

    if (existingTeacher) {
      // Update existing
      existingTeacher.subjects = subjects;
      existingTeacher.experience = experience;
      existingTeacher.mode = mode;
      existingTeacher.pricePerHour = pricePerHour;
      existingTeacher.bio = bio;
      existingTeacher.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
      await existingTeacher.save();
      res.status(200).json(existingTeacher);
    } else {
      // Create new
      const teacher = await Teacher.create({
        userId: req.user.id,
        subjects,
        experience,
        mode,
        pricePerHour,
        bio,
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
      });
      res.status(201).json(teacher);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔍 Search Nearby Teachers
export const searchTeachers = async (req, res) => {
  try {
    let {
      latitude,
      longitude,
      subject,
      minPrice,
      maxPrice,
      minRating,
      page = 1,
      limit = 5,
      sortBy = "rating",
    } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const query = {};

    // 🎯 Filters
    if (subject) {
      query.subjects = { $regex: new RegExp(subject, "i") };
    }

    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = parseInt(minPrice);
      if (maxPrice) query.pricePerHour.$lte = parseInt(maxPrice);
    }

    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    // 📊 Sorting options
    let sortOption = {};
    if (sortBy === "price") sortOption.pricePerHour = 1;
    else if (sortBy === "experience") sortOption.experience = -1;
    else sortOption.rating = -1; // default

    // If location is provided, use geo query; otherwise skip location filter
    if (latitude && longitude) {
      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: 5000,
        },
      };
    }

    const teachers = await Teacher.find(query)
      .populate("userId", "name email")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Teacher.countDocuments(query);

    res.json({
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      teachers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔎 Get teacher by ID
export const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate(
      "userId",
      "name email",
    );
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
