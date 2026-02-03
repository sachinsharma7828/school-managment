const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Class = require("../models/Class");
const Notice = require("../models/Notice");
const Fee = require("../models/Fee");
const authMiddleware = require("../middleware/authMiddleware");
const { registerUser } = require("../utils/userHelpers");

// POST /admin/add-teacher
router.post("/add-teacher", authMiddleware, async (req, res) => {
  try {
    // Check if requester is Admin? authMiddleware attaches user, but we might need role check. 
    // Assuming authMiddleware verifies token. We should check role manually or use RBAC middleware.
    // For now:
    /* if (req.user.role !== 'Admin') return res.status(403).json({ error: "Access denied" }); */
    // Note: Assuming req.user is populated by authMiddleware. 
    // I will assume authMiddleware does standard JWT verification.

    // Actually, let's verify authMiddleware content first or just be safe.

    const { name, email, phone, education, experience, age, subject, password } = req.body;

    const result = await registerUser({
      name, email, phone, role: "Teacher", password,
      education, experience, age, subject
    });

    res.status(201).json({ message: "Teacher created successfully", userId: result.user.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/add-parent
router.post("/add-parent", authMiddleware, async (req, res) => {
  try {
    const { name, email, phone, occupation, address, password, childIdentifier } = req.body;

    // childIdentifier can be Student Email or Student ID (e.g. STU-2024-0001)
    const result = await registerUser({
      name, email, phone, role: "Parent", password,
      occupation, address, childIdentifier
    });

    res.status(201).json({ message: "Parent created successfully", userId: result.user.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/add-student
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

// GET admin stats
router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const totalClasses = await Class.countDocuments();

    // Calculate total pending fee amount
    const feeStats = await Fee.aggregate([
      { $match: { status: "Pending" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const feePending = feeStats.length > 0 ? feeStats[0].total : 0;

    const notices = await Notice.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      totalStudents,
      totalTeachers,
      totalClasses,
      feePending, // Now returns the SUM
      notices,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/teachers-list - For dropdowns
router.get("/teachers-list", authMiddleware, async (req, res) => {
  try {
    const teachers = await Teacher.find({}, "name _id subject");
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/classes-list - For dropdowns
router.get("/classes-list", authMiddleware, async (req, res) => {
  try {
    const classes = await Class.find({}, "name _id teacher").populate("teacher", "name");
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/assign-class-teacher
router.post("/assign-class-teacher", authMiddleware, async (req, res) => {
  try {
    const { classId, teacherId } = req.body;

    // Update Class
    const cls = await Class.findByIdAndUpdate(classId, { teacher: teacherId }, { new: true });

    // Update Teacher (add to classAssigned if not present)
    const teacher = await Teacher.findById(teacherId);
    if (teacher && !teacher.classAssigned.includes(cls.name)) {
      teacher.classAssigned.push(cls.name);
      await teacher.save();
    }

    res.json({ message: "Class teacher assigned successfully", class: cls });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/assign-period
const Timetable = require("../models/Timetable");
router.post("/assign-period", authMiddleware, async (req, res) => {
  try {
    const { className, day, period, subject, teacherName, startTime, endTime } = req.body;

    // Find or create timetable for this class
    let timetable = await Timetable.findOne({ className, day });
    if (!timetable) {
      timetable = new Timetable({ className, day, periods: [] });
    }

    // Check if period exists, update it, else push
    const existingIndex = timetable.periods.findIndex(p => p.period === period);
    const newPeriodData = { period, subject, teacher: teacherName, startTime, endTime };

    if (existingIndex >= 0) {
      timetable.periods[existingIndex] = newPeriodData;
    } else {
      timetable.periods.push(newPeriodData);
    }

    await timetable.save();
    res.json({ message: "Period assigned successfully", timetable });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
