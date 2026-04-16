const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const db = require("../config/database");

// Signup route handler
router.post("/", async (req, res) => {
  const { name, email, phone, password, role, city, pincode } = req.body;

  // Validate input
  if (!name || !email || !phone || !password || !city || !pincode) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  // Check if user already exists
  const checkUserQuery = "SELECT * FROM users WHERE email = ? OR phone = ?";
  db.query(checkUserQuery, [email, phone], async (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (results.length > 0) {
      const existingUser = results[0];
      if (existingUser.email === email) {
        return res.status(400).json({
          success: false,
          message: "Email already registered",
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Phone number already registered",
        });
      }
    }

    try {
      // Hash password before storing
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Check if city and pincode columns exist
      const checkColumnsQuery = `
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'users' 
        AND COLUMN_NAME IN ('city', 'pincode')
      `;
      
      db.query(checkColumnsQuery, (checkErr, columnResults) => {
        if (checkErr) {
          console.error("Error checking columns:", checkErr);
          // Continue with basic insert if check fails
        }

        const existingColumns = columnResults ? columnResults.map(row => row.COLUMN_NAME.toLowerCase()) : [];
        const hasCity = existingColumns.includes('city');
        const hasPincode = existingColumns.includes('pincode');

        // Insert new user with hashed password and role (default to 'CITIZEN' if not provided)
        // Role must be one of: 'CITIZEN', 'STAFF', 'ADMIN' (ENUM constraint)
        const userRole = (role && ['CITIZEN', 'STAFF', 'ADMIN'].includes(role.toUpperCase())) 
          ? role.toUpperCase() 
          : 'CITIZEN';
        
        // Build query dynamically based on available columns
        let insertUserQuery;
        let insertValues;
        
        if (hasCity && hasPincode) {
          insertUserQuery = "INSERT INTO users (name, email, phone, password, role, city, pincode) VALUES (?, ?, ?, ?, ?, ?, ?)";
          insertValues = [name, email, phone, hashedPassword, userRole, city, pincode];
        } else {
          // If columns don't exist, return error
          return res.status(500).json({
            success: false,
            message: "Database configuration error. City and pincode fields are required.",
          });
        }

        db.query(
          insertUserQuery,
          insertValues,
          (err, results) => {
            if (err) {
              console.error("Database insert error:", err);
              console.error("Error details:", err.message);
              console.error("SQL State:", err.sqlState);
              console.error("Error Code:", err.code);
              console.error("Query:", insertUserQuery);
              console.error("Values:", insertValues);
              return res.status(500).json({
                success: false,
                message: "Failed to create account. Please try again.",
                error: process.env.NODE_ENV === 'development' ? err.message : undefined
              });
            }

            res.status(201).json({
              success: true,
              message: "Account created successfully",
              userId: results.insertId,
            });
          },
        );
      });

      //  console.log('User data to insert:', { name, email, phone, password: hashedPassword });
      //  res.status(201).json({
      //    success: true,
      //    message: 'Account created successfully'
      //  });
    } catch (hashError) {
      console.error("Password hashing error:", hashError);
      return res.status(500).json({
        success: false,
        message: "Failed to process password. Please try again.",
      });
    }
  });
});

module.exports = router;
