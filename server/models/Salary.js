const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema({
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    amount: { type: Number, required: true },
    month: { type: String, required: true },
    year: { type: String, required: true },
    status: { type: String, enum: ["Paid", "Pending"], default: "Pending" },
    paymentDate: { type: Date },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Salary", salarySchema);
