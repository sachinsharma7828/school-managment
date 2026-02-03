const mongoose = require("mongoose");

const TeacherSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  education: { type: String }, // replaces/complements qualification
  experience: { type: String },
  age: { type: Number },
  subject: { type: String },
  gender: { type: String, enum: ["Male", "Female", "Other"] },
  dob: { type: Date },
  profilePicture: { type: String }, // URL/Path to image
  documents: [
    {
      label: { type: String },
      url: { type: String }
    }
  ],
  classAssigned: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Teacher", TeacherSchema);
