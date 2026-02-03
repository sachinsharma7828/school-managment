const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
dotenv.config();

dotenv.config();
const app = express();

// CORS configuration - allows both local and production frontend
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174", // backup local port
  process.env.FRONTEND_URL, // production frontend URL (Netlify)
].filter(Boolean); // remove undefined values

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, // allow credentials (cookies, auth headers)
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use((req, res, next) => {
  console.log(`>>> ${req.method} ${req.url}`);
  next();
});

// Connect DB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("Mongo err", err.message));

// Routes
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/students");
const adminRoutes = require("./routes/admin");
const classRoutes = require("./routes/classes");
const noticeRoutes = require("./routes/notices");
const feeRoutes = require("./routes/fees");
const resultRoutes = require("./routes/results");

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/fees", require("./routes/fees"));
app.use("/api/results", resultRoutes);
app.use("/api/salaries", require("./routes/salaries"));
app.use("/api/assignments", require("./routes/assignments"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/teachers", require("./routes/teachers"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
