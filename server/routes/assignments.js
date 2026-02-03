const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");

const Student = require("../models/Student");
const User = require("../models/User");

// GET all assignments (Role-based filtering)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { role, id } = req.user;
        let query = {};
        const { className } = req.query; // Admin/Teacher can filter by class

        if (role === "Student") {
            const student = await Student.findOne({ userId: id });
            if (student) {
                // Assignments for whole class OR specific student
                query = {
                    $or: [
                        { className: student.className },
                        { assignedToStudentId: student._id }
                    ]
                };
            } else {
                return res.json([]); // No student profile found
            }
        } else if (role === "Parent") {
            const user = await User.findById(id);
            const student = await Student.findOne({ "parent.email": user.email });
            if (student) {
                query = {
                    $or: [
                        { className: student.className },
                        { assignedToStudentId: student._id }
                    ]
                };
            } else {
                return res.json([]);
            }
        } else {
            // Admin or Teacher
            if (className) query.className = className;
        }

        const assignments = await Assignment.find(query).sort({ createdAt: -1 });
        res.json(assignments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create assignment (Admin/Teacher only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin" && req.user.role !== "Teacher") {
            return res.status(403).json({ error: "Unauthorized" });
        }
        const assignment = new Assignment({
            ...req.body,
            teacherId: req.user.id // If teacher is assigning
        });
        await assignment.save();
        res.status(201).json(assignment);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE assignment
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin" && req.user.role !== "Teacher") {
            return res.status(403).json({ error: "Unauthorized" });
        }
        await Assignment.findByIdAndDelete(req.params.id);
        res.json({ message: "Assignment deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
