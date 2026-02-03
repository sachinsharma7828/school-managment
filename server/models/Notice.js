const mongoose = require("mongoose");

const NoticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    text: { type: String, required: true },
    audience: { type: String, enum: ["All", "Teacher", "Student", "Parent"], default: "All" },
    category: { type: String, enum: ["Latest", "Upcoming"], default: "Latest" },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Notice", NoticeSchema);
