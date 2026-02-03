const express = require("express");
const router = express.Router();
const Salary = require("../models/Salary");
const authMiddleware = require("../middleware/authMiddleware");

// GET salaries
// GET salaries
router.get("/", authMiddleware, async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === "Teacher") {
            filter = { teacher: req.user.id };
        } else if (req.user.role !== "Admin") {
            return res.json([]);
        }
        const salaries = await Salary.find(filter).populate("teacher", "name email role");
        res.json(salaries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create salary (Admin only)
router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({ error: "Only Admin can disburse salaries" });
        }
        const salary = new Salary(req.body);
        await salary.save();
        res.status(201).json(salary);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT update salary (Admin only)
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({ error: "Only Admin can update salary status" });
        }
        const salary = await Salary.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(salary);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
