const mongoose = require("mongoose");

const FeeSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["Paid", "Pending"], default: "Pending" },
    paymentDate: { type: Date },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Fee", FeeSchema);
