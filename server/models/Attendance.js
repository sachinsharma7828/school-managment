const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    status: { type: String, enum: ["Present", "Absent", "Late"], default: "Present" },
    time: { type: String, required: true }, // Check-in time, e.g., "08:30 AM"
    remarks: String
}, { timestamps: true });

module.exports = mongoose.model("Attendance", AttendanceSchema);
