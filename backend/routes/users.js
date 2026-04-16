const express = require("express");
const router = express.Router();
const db = require("../config/database");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcrypt");

// Get user profile by id (safe fields only)
router.get("/:id", (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ success: false, message: "User id is required" });
  }

  const q = "SELECT id, name, email, phone, profileimg, role FROM users WHERE id = ? LIMIT 1";
  db.query(q, [id], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ success: false, message: "Server error. Please try again later." });
    }
    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, user: results[0] });
  });
});

// Update user profile by id (safe fields only)
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name, phone } = req.body || {};

  if (!id) {
    return res.status(400).json({ success: false, message: "User id is required" });
  }
  if (!name || !phone) {
    return res.status(400).json({ success: false, message: "Name and phone are required" });
  }

  const updateQ = "UPDATE users SET name = ?, phone = ? WHERE id = ?";
  db.query(updateQ, [name, phone, id], (err, result) => {
    if (err) {
      console.error("Database update error:", err);
      return res.status(500).json({ success: false, message: "Server error. Please try again later." });
    }
    if (!result || result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const selectQ = "SELECT id, name, email, phone, profileimg, role FROM users WHERE id = ? LIMIT 1";
    db.query(selectQ, [id], (err2, results2) => {
      if (err2) {
        console.error("Database query error:", err2);
        return res.status(500).json({ success: false, message: "Server error. Please try again later." });
      }
      return res.status(200).json({ success: true, message: "Profile updated", user: results2[0] });
    });
  });
});

const uploadDir = path.join(__dirname, "..", "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    return cb(new Error("Invalid file type"));
  },
});

router.put("/:id/avatar", upload.single("avatar"), (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ success: false, message: "User id is required" });
  }
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  const relativePath = `/uploads/${req.file.filename}`;
  const updateQ = "UPDATE users SET profileimg = ? WHERE id = ?";

  db.query(updateQ, [relativePath, id], (err, result) => {
    if (err) {
      console.error("Database update error:", err);
      return res.status(500).json({ success: false, message: "Server error. Please try again later." });
    }
    if (!result || result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const selectQ = "SELECT id, name, email, phone, profileimg, role FROM users WHERE id = ? LIMIT 1";
    db.query(selectQ, [id], (err2, results2) => {
      if (err2) {
        console.error("Database query error:", err2);
        return res.status(500).json({ success: false, message: "Server error. Please try again later." });
      }
      return res.status(200).json({ success: true, message: "Avatar updated", user: results2[0] });
    });
  });
});

// Change password route
router.put("/:id/password", async (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body || {};

  if (!id) {
    return res.status(400).json({ success: false, message: "User id is required" });
  }
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: "Current password and new password are required" });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: "New password must be at least 6 characters long" });
  }

  // First, verify the current password
  const getUserQuery = "SELECT password FROM users WHERE id = ? LIMIT 1";
  db.query(getUserQuery, [id], async (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ success: false, message: "Server error. Please try again later." });
    }
    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const user = results[0];
    try {
      // Verify current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: "Current password is incorrect" });
      }

      // Hash new password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      const updateQ = "UPDATE users SET password = ? WHERE id = ?";
      db.query(updateQ, [hashedPassword, id], (err2, result) => {
        if (err2) {
          console.error("Database update error:", err2);
          return res.status(500).json({ success: false, message: "Server error. Please try again later." });
        }
        if (!result || result.affectedRows === 0) {
          return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({ success: true, message: "Password updated successfully" });
      });
    } catch (hashError) {
      console.error("Password hashing error:", hashError);
      return res.status(500).json({ success: false, message: "Failed to process password. Please try again." });
    }
  })
});

module.exports = router;

