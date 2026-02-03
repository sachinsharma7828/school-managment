const express = require("express");
const router = express.Router();
const Fee = require("../models/Fee");
const Student = require("../models/Student");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// GET all fees (Filtered by role)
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

        const fees = await Fee.find(filter).populate("student");
        res.json(fees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create fee record
router.post("/", authMiddleware, async (req, res) => {
    try {
        const newFee = new Fee(req.body);
        await newFee.save();
        res.status(201).json(newFee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
