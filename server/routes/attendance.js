const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const authMiddleware = require("../middleware/authMiddleware");

// GET attendance for a student (Parent/Admin/Teacher can view)
router.get("/:studentId", authMiddleware, async (req, res) => {
    try {
        const studentId = req.params.studentId;
        const records = await Attendance.find({ studentId }).sort({ createdAt: -1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST mark attendance (Admin/Teacher)
router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role === "Student" || req.user.role === "Parent") {
            return res.status(403).json({ error: "Unauthorized" });
        }
        const { studentId, date, status, time, remarks } = req.body;

        // Check if attendance already exists for this date/student
        const existing = await Attendance.findOne({ studentId, date });
        if (existing) {
            existing.status = status;
            existing.time = time;
            existing.remarks = remarks;
            await existing.save();
            return res.json(existing);
        }

        const attendance = new Attendance({ studentId, date, status, time, remarks });
        await attendance.save();
        res.status(201).json(attendance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
