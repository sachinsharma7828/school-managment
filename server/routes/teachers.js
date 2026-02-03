const express = require("express");
const router = express.Router();
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const Class = require("../models/Class");
const Notice = require("../models/Notice");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const { registerUser } = require("../utils/userHelpers");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = "uploads/teachers";
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// GET teacher profile and stats
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.id });
        if (!teacher) return res.status(404).json({ error: "Teacher record not found" });

        // Find classes assigned to this teacher
        const classes = await Class.find({ teacher: teacher._id }).populate("students");

        // Count unique students across all classes
        const studentIds = new Set();
        classes.forEach(c => {
            c.students.forEach(s => studentIds.add(s._id.toString()));
        });

        const notices = await Notice.find({
            $or: [{ audience: "All" }, { audience: "Teacher" }]
        }).sort({ createdAt: -1 }).limit(5);

        res.json({
            teacher,
            totalStudents: studentIds.size,
            classes: classes.map(c => ({
                id: c._id,
                name: c.name,
                studentCount: c.students.length
            })),
            notices
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET all teachers (Admin/Teacher)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const teachers = await Teacher.find();
        res.json(teachers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET specific teacher by ID
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ error: "Teacher not found" });
        res.json(teacher);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE teacher profile
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!teacher) return res.status(404).json({ error: "Teacher not found" });

        // Sync email with User model if it changed
        if (req.body.email) {
            await User.findByIdAndUpdate(teacher.userId, { email: req.body.email });
        }
        res.json(teacher);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPLOAD profile picture or documents
router.post("/upload/:id", authMiddleware, upload.single("file"), async (req, res) => {
    try {
        const { type } = req.body; // 'picture' or 'document'
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ error: "Teacher not found" });

        const filePath = `/uploads/teachers/${req.file.filename}`;

        if (type === "picture") {
            teacher.profilePicture = filePath;
        } else {
            teacher.documents.push({
                label: req.body.label || req.file.originalname,
                url: filePath
            });
        }

        await teacher.save();
        res.json(teacher);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /teachers/add-student
router.post("/add-student", authMiddleware, async (req, res) => {
    try {
        const {
            name, email, parentName, parentPhone, alternatePhone,
            studentClass, dob, caste, branch, password
        } = req.body;

        const result = await registerUser({
            name, email, role: "Student", password,
            parentName, parentPhone, alternatePhone,
            class: studentClass, dob, caste, branch
        });

        res.status(201).json({ message: "Student created successfully", ...result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
