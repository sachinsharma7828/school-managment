const express = require("express");
const { authMiddleware, roleMiddleware } = require("../middleware/auth");
const router = express.Router();

// ✅ Only Admin can access
router.get("/admin", authMiddleware, roleMiddleware(["Admin"]), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

// ✅ Teacher + Admin
router.get(
  "/teacher",
  authMiddleware,
  roleMiddleware(["Admin", "Teacher"]),
  (req, res) => {
    res.json({ message: "Welcome Teacher!" });
  }
);

// ✅ Student only
router.get(
  "/student",
  authMiddleware,
  roleMiddleware(["Student"]),
  (req, res) => {
    res.json({ message: "Welcome Student!" });
  }
);

// ✅ Parent only
router.get(
  "/parent",
  authMiddleware,
  roleMiddleware(["Parent"]),
  (req, res) => {
    res.json({ message: "Welcome Parent!" });
  }
);

module.exports = router;
