const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

// POST /auth/signup
// POST /auth/signup - DISABLED
router.post("/signup", async (req, res) => {
  return res.status(403).json({ error: "Public signup is disabled. Please contact Admin." });
});

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email to get role automatically
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const role = user.role; // Extract role from user object

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Invalid credentials" });

    // Create JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Role-based table entry
    if (role === "Student") {
      let student = await Student.findOne({ userId: user._id });
      if (!student) {
        student = await Student.create({
          userId: user._id,
          name: user.name,
          email: user.email,
        });
      }
    } else if (role === "Teacher") {
      let teacher = await Teacher.findOne({ userId: user._id });
      if (!teacher) {
        teacher = await Teacher.create({
          userId: user._id,
          name: user.name,
          email: user.email,
        });
      }
    }
    // Admin and Parent roles can be handled here if specific models are needed, 
    // but for now, we'll stick to User model for them unless they have extra fields.

    // Send response with token and user info
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /auth/users?role=...
router.get("/users", async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /auth/users/:id
router.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });

    let profile = null;
    if (user.role === "Teacher") {
      profile = await Teacher.findOne({ userId: user._id });
    } else if (user.role === "Student") {
      profile = await Student.findOne({ userId: user._id });
    }

    res.json({
      ...user._doc,
      profile
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const authMiddleware = require("../middleware/authMiddleware");

// GET /auth/me - Get current user with profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });

    let profile = null;
    if (user.role === "Teacher") {
      profile = await Teacher.findOne({ userId: user._id });
    } else if (user.role === "Student") {
      profile = await Student.findOne({ userId: user._id });
    }

    res.json({
      ...user._doc,
      profile
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
