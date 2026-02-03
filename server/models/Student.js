const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: String,
  email: String,
  phone: String,
  className: String,
  section: String,
  rollNo: String,
  dob: String,
  gender: { type: String, enum: ["Male", "Female", "Other"] },
  bloodGroup: String,
  address: String,
  admissionDate: { type: Date, default: Date.now },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  parent: {
    name: String,
    phone: String,
    email: String,
    occupation: String,
  },
  emergencyContact: String,
  alternatePhone: String,
  caste: String,
  branch: String, // For students above 10th
  parentName: String,
  parentPhone: String,
});

module.exports = mongoose.model("Student", studentSchema);
