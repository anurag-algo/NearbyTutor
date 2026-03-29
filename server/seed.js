import dotenv from "dotenv";
import bcrypt from "bcrypt";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";
import Teacher from "./src/models/Teacher.js";
import Review from "./src/models/Review.js";

dotenv.config();

const subjects = [
  "Math",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Computer Science",
  "History",
  "Geography",
  "Economics",
  "French",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomCoordinates() {
  const baseLat = 21.2514; // Raipur
  const baseLng = 81.6296;
  const lat = baseLat + (Math.random() - 0.5) * 0.2;
  const lng = baseLng + (Math.random() - 0.5) * 0.2;
  return { lat, lng };
}

function randomMode() {
  const modes = ["online", "offline"];
  const m = [];
  if (Math.random() > 0.2) m.push("online");
  if (Math.random() > 0.2) m.push("offline");
  return m.length ? m : [randomFrom(modes)];
}

async function runSeed() {
  await connectDB();

  console.log("Clearing existing data...");
  await Review.deleteMany({});
  await Teacher.deleteMany({});
  await User.deleteMany({});

  const teacherUsers = [];
  const studentUsers = [];

  console.log("Creating 25 students...");
  for (let i = 1; i <= 25; i++) {
    const hashedPassword = await bcrypt.hash("pass1234", 10);
    const user = await User.create({
      name: `Student ${i}`,
      email: `student${i}@example.com`,
      password: hashedPassword,
      role: "student",
    });
    studentUsers.push(user);
  }

  console.log("Creating 10 teachers with profiles...");
  for (let i = 1; i <= 10; i++) {
    const hashedPassword = await bcrypt.hash("pass1234", 10);
    const user = await User.create({
      name: `Teacher ${i}`,
      email: `teacher${i}@example.com`,
      password: hashedPassword,
      role: "teacher",
    });
    teacherUsers.push(user);

    const countSubjects = randomInt(1, 3);
    const profileSubjects = [];
    while (profileSubjects.length < countSubjects) {
      const s = randomFrom(subjects);
      if (!profileSubjects.includes(s)) profileSubjects.push(s);
    }

    const coords = randomCoordinates();

    await Teacher.create({
      userId: user._id,
      subjects: profileSubjects,
      experience: randomInt(1, 15),
      mode: randomMode(),
      pricePerHour: randomInt(200, 1500),
      bio: `Hi, I am ${user.name}. I teach ${profileSubjects.join(", ")} with more than ${randomInt(1, 15)} years experience.`,
      location: {
        type: "Point",
        coordinates: [coords.lng, coords.lat],
      },
      rating: 0,
      reviewsCount: 0,
    });
  }

  const teachers = await Teacher.find({});

  console.log("Creating reviews so ratings update...");
  for (const teacher of teachers) {
    const reviewsForTeacher = randomInt(3, 8);
    let totalRating = 0;

    const usedStudents = new Set();
    for (let j = 0; j < reviewsForTeacher; j++) {
      let student;
      do {
        student = randomFrom(studentUsers);
      } while (usedStudents.has(student._id.toString()));

      usedStudents.add(student._id.toString());

      const rating = randomInt(3, 5);
      const comment = [
        "Excellent teaching",
        "Very clear and patient",
        "Helped me improve a lot",
        "Super helpful and professional",
        "Happy with the course",
      ][randomInt(0, 4)];

      await Review.create({
        studentId: student._id,
        teacherId: teacher._id,
        rating,
        comment,
      });
      totalRating += rating;
    }

    await Teacher.findByIdAndUpdate(teacher._id, {
      rating: Number((totalRating / reviewsForTeacher).toFixed(1)),
      reviewsCount: reviewsForTeacher,
    });
  }

  console.log("✅ Seed complete: 25 students, 10 teachers, reviews created.");
  process.exit(0);
}

runSeed().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
