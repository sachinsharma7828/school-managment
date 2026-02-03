const mongoose = require("mongoose");

const AssignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  subject: { type: String },
  dueDate: { type: String }, // Keeping as string for simplicity in form
  className: { type: String },
  assignedToStudentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" }, // Optional: for individual assignment
  studentName: { type: String }, // Optional: for UI display if individual
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Assignment", AssignmentSchema);
