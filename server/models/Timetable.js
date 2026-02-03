const mongoose = require("mongoose");

const TimetableSchema = new mongoose.Schema({
  className: { type: String, required: true },
  section: { type: String },
  day: { type: String, required: true }, // Monday, Tuesday etc.
  periods: [
    {
      period: String,
      subject: String,
      teacher: String, // teacher name
      startTime: String,
      endTime: String,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Timetable", TimetableSchema);
