const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const db = require("../config/database");

// Login route handler
router.post("/", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const findUserQuery = "SELECT * FROM users WHERE email = ? LIMIT 1";
  db.query(findUserQuery, [email], async (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!results || results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = results[0];

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Never send password back
      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profileimg: user.profileimg || null,
        role: user.role || 'CITIZEN', // Include user role
      };

      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: safeUser,
      });
    } catch (compareError) {
      console.error("Password compare error:", compareError);
      return res.status(500).json({
        success: false,
        message: "Failed to login. Please try again.",
      });
    }
  });
});

module.exports = router;

