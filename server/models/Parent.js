const mongoose = require("mongoose");

const parentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true }, // Not unique globally if multiple parents share email? But User email is unique.
    phone: { type: String },
    occupation: { type: String },
    address: { type: String },
    children: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Parent", parentSchema);
