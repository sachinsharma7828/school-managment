const express = require("express");
const router = express.Router();
const Result = require("../models/Result");
const Student = require("../models/Student");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// GET results
router.get("/", authMiddleware, async (req, res) => {
    try {
        let filter = {};
        const { role, id } = req.user;

        if (role === "Student") {
            const student = await Student.findOne({ userId: id });
            if (!student) return res.json([]);
            filter = { student: student._id };
        } else if (role === "Parent") {
            const user = await User.findById(id);
            if (!user) return res.json([]);
            const students = await Student.find({ "parent.email": user.email });
            const studentIds = students.map(s => s._id);
            filter = { student: { $in: studentIds } };
        }
        // Admin & Teacher see all

        const results = await Result.find(filter).populate("student");
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET results for currently logged in student
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.id });
        if (!student) return res.json([]);
        const results = await Result.find({ student: student._id }).populate("student");
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create result (Teacher/Admin only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin" && req.user.role !== "Teacher") {
            return res.status(403).json({ error: "Only staff can post results" });
        }
        const result = new Result(req.body);
        await result.save();
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
