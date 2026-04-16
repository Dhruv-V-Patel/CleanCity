const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const db = require("../config/database");
const ResetToken = require('./forgotpass');
 const jwt = require("jsonwebtoken");
require('dotenv').config();

// Login route handler
router.post("/", async (req, res) => {
  const { password, token } = req.body;

  console.log("Received reset password request for password:", password);
  console.log("Received reset password request for token:", token);
  console.log("Decoded token:", ResetToken.resetToken);

  if (!token, !password) {
    return res.status(400).json({
      success: false,
      message: "Password is required",
    });
  }

  try{
    // const decoded = JSON.parse(
    //     Buffer.from(token, "base64").toString("utf-8")
    // );

    const decoded = jwt.verify(token, process.env.RESET_TOKEN);
    // console.log("Decoded token data:", decoded);
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const updateQuery = "UPDATE users SET password = ? WHERE email = ?";
    db.query(updateQuery, [hashedPassword, decoded.email], (err, result) => {
        if (err) {
            console.error("Error updating password:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to update password",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });
    });
  }catch(err){
    console.error("Error decoding token:", err);
    return res.status(400).json({   
        success: false,
        message: "Invalid reset token, Please request a new password reset",
    });
  }
  

});

module.exports = router;

