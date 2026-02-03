const express = require("express");
const router = express.Router();
const Notice = require("../models/Notice");
const authMiddleware = require("../middleware/authMiddleware");

// Debug logging
console.log(">>> Loading Notices Router");
router.use((req, res, next) => {
    console.log(`[Notices Router] ${req.method} ${req.originalUrl}`);
    next();
});

// GET all notices (with optional category filter)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { category } = req.query;
        let query = {};
        if (category) query.category = category;

        const notices = await Notice.find(query).sort({ createdAt: -1 });
        res.json(notices);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create notice (Admin only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        console.log("Creating notice:", req.body);
        if (req.user.role !== "Admin") {
            return res.status(403).json({ error: "Only Admin can post notices" });
        }
        const newNotice = new Notice(req.body);
        await newNotice.save();
        res.status(201).json(newNotice);
    } catch (err) {
        console.error("POST /notices error:", err);
        res.status(500).json({ error: err.message });
    }
});

// PUT update notice (Admin only)
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        console.log(`Updating notice ${req.params.id}:`, req.body);

        // Validate ID format (optional but good)
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ error: "Invalid ID format" });
        }

        if (req.user.role !== "Admin") {
            return res.status(403).json({ error: "Only Admin can edit notices" });
        }
        const { title, text, audience, category } = req.body;
        const updatedNotice = await Notice.findByIdAndUpdate(
            req.params.id,
            { title, text, audience, category },
            { new: true, runValidators: true }
        );

        if (!updatedNotice) {
            return res.status(404).json({ error: "Notice not found" });
        }
        res.json(updatedNotice);
    } catch (err) {
        console.error("PUT /notices/:id error:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE notice (Admin only)
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({ error: "Only Admin can remove notices" });
        }
        await Notice.findByIdAndDelete(req.params.id);
        res.json({ message: "Notice removed successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
