const express = require("express");
const router = express.Router();
const db = require("../config/database");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");
require('dotenv').config();

// Login route handler
router.post("/", (req, res) => {
  const { email } = req.body;

//   console.log("Received forgot password request for email:", email);


  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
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
        message: "Invalid email address",
      });
    }

    const user = results[0];
    const resetToken = jwt.sign({
        id: user.id,
        email: user.email
    }, process.env.RESET_TOKEN, { expiresIn: "5m" });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // const resetLink = `http://localhost:5173/ResetPassword?token=${Buffer.from(JSON.stringify(resetToken)).toString('base64')}`;

    const resetLink = `http://localhost:5173/ResetPassword?token=${resetToken}`;
    const mailOptions = {
      from: `CleanCity <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Password Reset Request",
      text: `You requested a password reset. Click the link below to reset your password:\n\n${resetLink}\n\nIf you did not request this, please ignore this email.`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        //console.error("Error sending email:", error);
        return res.status(500).json({
          success: false,
          message: "Failed to send reset email. Please try again later.",
        });
      }
      console.log("Email sent:", info.response);
    });


    // Here you would send the resetLink to the user's email address using your email service
    //console.log(`Password reset link for ${email}: ${resetLink}`);

    return res.status(200).json({
        success: true,
        message: "Reset Password Email sent successfully",
        resetLink: resetLink
    }); 
  });
});

module.exports = router;

