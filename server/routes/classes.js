const express = require("express");
const router = express.Router();
const Class = require("../models/Class");
const authMiddleware = require("../middleware/authMiddleware");

// GET all classes
router.get("/", authMiddleware, async (req, res) => {
    try {
        const classes = await Class.find().populate("teacher students");
        res.json(classes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create class
router.post("/", authMiddleware, async (req, res) => {
    try {
        const newClass = new Class(req.body);
        await newClass.save();
        res.status(201).json(newClass);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
