const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Student = require("../models/Student");
const User = require("../models/User");
const Result = require("../models/Result");
const Fee = require("../models/Fee");
const Class = require("../models/Class");
const Teacher = require("../models/Teacher");
const Assignment = require("../models/Assignment");
const Parent = require("../models/Parent"); // Added Parent model
const bcrypt = require("bcryptjs");
const { ObjectId } = require("mongoose").Types;

// GET all students
router.get("/", authMiddleware, async (req, res) => {
  try {
    const students = await Student.find().populate("userId").populate("parentId", "name email");
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET student by logged in userId
router.get("/me", authMiddleware, async (req, res) => {
  try {
    let student;
    if (req.user.role === "Student") {
      student = await Student.findOne({ userId: req.user.id }).populate("userId");
    } else if (req.user.role === "Parent") {
      // Try to find via Parent profile first (new system)
      const parentProfile = await Parent.findOne({ userId: req.user.id });

      if (parentProfile && parentProfile.children && parentProfile.children.length > 0) {
        student = await Student.findById(parentProfile.children[0]).populate("userId");
      }

      // Fallback: Check if linked directly in Student model (parentId or legacy fields)
      if (!student) {
        student = await Student.findOne({
          $or: [
            { parentId: req.user.id },
            { "parent.email": req.user.email } // Legacy support
          ]
        }).populate("userId");
      }
    }

    if (!student) return res.status(404).json({ error: "Student record not found" });

    // Fetch related records
    const [results, fees, classes] = await Promise.all([
      Result.find({ student: student._id }),
      Fee.find({ student: student._id }),
      Class.find({ students: student._id }).populate("teacher")
    ]);

    const teachers = classes.map(c => c.teacher).filter(t => t);

    res.json({
      student: {
        ...student._doc,
        name: student.userId.name,
        email: student.userId.email,
        className: student.className // Ensure className is included
      },
      results,
      fees,
      teachers,
      assignments: [], // Frontend handles this if needed, or fetch here
      documents: [],
      timetable: [],
    });
  } catch (err) {
    console.error("STUDENT_ME_ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /students/profile - Secure update for logged-in student
router.put("/profile", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "Student") return res.status(403).json({ error: "Access denied" });

    // Find student profile by userId
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) return res.status(404).json({ error: "Student profile not found" });

    // Only allow updating alternatePhone (and maybe others?)
    if (req.body.alternatePhone) student.alternatePhone = req.body.alternatePhone;

    // If we want to allow updating other fields safely:
    // if (req.body.parentPhone) student.parentPhone = req.body.parentPhone;

    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// POST create student
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, email, password, ...rest } = req.body;

    let userId = req.body.userId;

    // If password provided, create a User account first
    if (email && password && !userId) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        userId = existingUser._id;
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
          name,
          email,
          password: hashedPassword,
          role: "Student"
        });
        userId = newUser._id;
      }
    }

    if (!userId) {
      return res.status(400).json({ error: "UserId is required or provide email/password to create account" });
    }

    const student = new Student({
      userId,
      name,
      email,
      ...rest
    });
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    console.error("STUDENT_SAVE_ERROR:", err.message);
    res.status(400).json({ error: err.message });
  }
});

// PUT update student
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE student
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
