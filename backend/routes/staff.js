const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const db = require("../config/database");
require("dotenv").config();

// Middleware to check if user is staff
const checkStaff = (req, res, next) => {
  const userId = req.query.userId || req.headers["x-user-id"];

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "User ID is required for staff access",
    });
  }

  const checkStaffQuery = "SELECT role, city FROM users WHERE id = ? LIMIT 1";
  db.query(checkStaffQuery, [userId], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userRole = results[0].role;
    if (userRole !== "STAFF") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Staff privileges required.",
      });
    }

    // Attach staff city to request for use in routes
    req.staffCity = results[0].city;
    req.staffId = userId;
    next();
  });
};

// GET Staff dashboard statistics
router.get("/stats", checkStaff, (req, res) => {
  const statsQuery = `
    SELECT 
      (SELECT COUNT(*) FROM complaints WHERE LOWER(city) = LOWER(?)) as total_complaints,
      (SELECT COUNT(*) FROM complaints WHERE LOWER(city) = LOWER(?) AND status = 'Pending') as pending_complaints,
      (SELECT COUNT(*) FROM complaints WHERE LOWER(city) = LOWER(?) AND status = 'In Progress') as in_progress_complaints,
      (SELECT COUNT(*) FROM complaints WHERE LOWER(city) = LOWER(?) AND status = 'Resolved') as resolved_complaints,
      (SELECT COUNT(*) FROM complaints WHERE LOWER(city) = LOWER(?) AND status = 'Rejected') as rejected_complaints,
      (SELECT COUNT(*) FROM users WHERE LOWER(city) = LOWER(?) AND role = 'Citizen') as total_cityusers
  `;

  db.query(
    statsQuery,
    [
      req.staffCity,
      req.staffCity,
      req.staffCity,
      req.staffCity,
      req.staffCity,
      req.staffCity,
    ],
    (err, results) => {
      if (err) {
        console.error("Database query error:", err);
        return res.status(500).json({
          success: false,
          message: "Server error. Please try again later.",
        });
      }

      return res.status(200).json({
        success: true,
        stats: results[0],
      });
    },
  );
});

// GET all complaints for staff's city
router.get("/complaints", checkStaff, (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  const staffCity = req.staffCity;

  if (!staffCity) {
    return res.status(400).json({
      success: false,
      message: "Staff city not found. Please contact administrator.",
    });
  }

  let query = `
    SELECT 
      c.complaint_id as id,
      c.user_id,
      c.name,
      c.waste_type,
      c.location,
      c.city,
      c.pincode,
      c.district,
      c.photos,
      c.status,
      c.created_at,
      c.updated_at,
      u.name as user_name,
      u.email as user_email,
      u.phone as user_phone
    FROM complaints c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE LOWER(c.city) = LOWER(?)
  `;

  const queryParams = [staffCity];

  if (status && status !== "all") {
    query += " AND c.status = ?";
    queryParams.push(status);
  }

  query += " ORDER BY c.created_at DESC LIMIT ? OFFSET ?";
  queryParams.push(parseInt(limit), parseInt(offset));

  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    // Parse photos JSON strings
    const complaints = results.map((complaint) => {
      if (complaint.photos) {
        try {
          complaint.photos = JSON.parse(complaint.photos);
        } catch (e) {
          complaint.photos = [];
        }
      } else {
        complaint.photos = [];
      }
      return complaint;
    });

    // Get total count for pagination
    let countQuery =
      "SELECT COUNT(*) as total FROM complaints WHERE LOWER(city) = LOWER(?)";
    const countParams = [staffCity];
    if (status && status !== "all") {
      countQuery += " AND status = ?";
      countParams.push(status);
    }

    db.query(countQuery, countParams, (err2, countResults) => {
      if (err2) {
        console.error("Database count error:", err2);
        return res.status(500).json({
          success: false,
          message: "Server error. Please try again later.",
        });
      }

      return res.status(200).json({
        success: true,
        complaints,
        pagination: {
          total: countResults[0].total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(countResults[0].total / limit),
        },
      });
    });
  });
});

// GET single complaint by ID (staff view)
router.get("/complaints/:id", checkStaff, (req, res) => {
  const { id } = req.params;
  const staffCity = req.staffCity;

  const query = `
    SELECT 
      c.complaint_id as id,
      c.user_id,
      c.name,
      c.waste_type,
      c.location,
      c.city,
      c.pincode,
      c.district,
      c.photos,
      c.status,
      c.created_at,
      c.updated_at,
      u.name as user_name,
      u.email as user_email,
      u.phone as user_phone
    FROM complaints c
    LEFT JOIN users u ON c.user_id = u.id
    WHERE c.complaint_id = ? AND LOWER(c.city) = LOWER(?)
    LIMIT 1
  `;

  db.query(query, [id, staffCity], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found or not in your city",
      });
    }

    const complaint = results[0];
    if (complaint.photos) {
      try {
        complaint.photos = JSON.parse(complaint.photos);
      } catch (e) {
        complaint.photos = [];
      }
    } else {
      complaint.photos = [];
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  });
});

// PUT update complaint status (staff)
router.put("/complaints/:id/status", checkStaff, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const staffCity = req.staffCity;

  const validStatuses = ["Pending", "In Progress", "Resolved", "Rejected"];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message:
        "Valid status is required (Pending, In Progress, Resolved, Rejected)",
    });
  }

  const updateQuery = `
    UPDATE complaints 
    SET status = ?, updated_at = NOW() 
    WHERE complaint_id = ? AND LOWER(city) = LOWER(?)
  `;

  db.query(updateQuery, [status, id, staffCity], (err, result) => {
    if (err) {
      console.error("Database update error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!result || result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found or not in your city",
      });
    }

    // Fetch updated complaint
    const selectQuery = `
      SELECT 
        c.complaint_id as id,
        c.user_id,
        c.name,
        c.waste_type,
        c.location,
        c.city,
        c.pincode,
        c.district,
        c.photos,
        c.status,
        c.created_at,
        c.updated_at,
        u.name as user_name,
        u.email as user_email,
        u.phone as user_phone
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.complaint_id = ? AND LOWER(c.city) = LOWER(?)
      LIMIT 1
    `;

    db.query(selectQuery, [id, staffCity], (err2, results2) => {
      if (err2) {
        console.error("Database query error:", err2);
        return res.status(500).json({
          success: false,
          message: "Status updated but failed to retrieve complaint.",
        });
      }

      const complaint = results2[0];
      if (complaint.photos) {
        try {
          complaint.photos = JSON.parse(complaint.photos);
        } catch (e) {
          complaint.photos = [];
        }
      } else {
        complaint.photos = [];
      }

      // console.log("User Name:", complaint.user_name);
      // console.log("User Email:", complaint.user_email);
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: `CleanCity <${process.env.EMAIL_USER}>`,
        to: complaint.user_email,
        subject: "Complaint Status Update",
         html: `
      <div style="font-family: Arial, sans-serif; max-width:600px; margin:auto; padding:20px; border:1px solid #eee; border-radius:10px;">
        
        <h2 style="color:#2c7be5; text-align:center;">Complaint Status Update</h2>

        <p>Dear <strong>${complaint.user_name}</strong>,</p>

        <p>Your complaint status has been updated.</p>

        <div style="background:#f8f9fa; padding:15px; border-radius:8px; margin:20px 0;">
          <p><strong>Complaint ID:</strong> ${complaint.id}</p>
          <p><strong>Waste Type:</strong> ${complaint.waste_type}</p>
          <p><strong>Location:</strong> ${complaint.location}</p>
          <p>
            <strong>Status:</strong> 
            <span style="color:${
              complaint.status === "Resolved" ? "green" :
              complaint.status === "Rejected" ? "red" : "#f39c12"
            }; font-weight:bold;">
              ${complaint.status}
            </span>
          </p>
        </div>

        <p>We are working to resolve your complaint as quickly as possible.</p>

        <p>Thank you for helping keep the city clean 🙌</p>

        <hr />

        <p style="font-size:14px; color:#777;">
          Clean City Team
        </p>

      </div>
      `,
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

      return res.status(200).json({
        success: true,
        message: "Complaint status updated successfully",
        complaint,
      });
    });
  });
});

// GET all users
router.get("/users", checkStaff, (req, res) => {
  const { page = 1, limit = 20, search = "" } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.phone,
      u.profileimg,
      u.role,
      u.created_at,
      (SELECT COUNT(*) FROM complaints WHERE user_id = u.id) as complaint_count
    FROM users u WHERE LOWER(u.city) = LOWER(?) AND u.role = 'CITIZEN'
  `;

  const queryParams = [req.staffCity];

  if (search) {
    query += " AND u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?";
    const searchTerm = `%${search}%`;
    queryParams.push(searchTerm, searchTerm, searchTerm);
  }

  query += " ORDER BY u.created_at DESC LIMIT ? OFFSET ?";
  queryParams.push(parseInt(limit), parseInt(offset));

  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    // Get total count for pagination
    let countQuery = "SELECT COUNT(*) as total FROM users";
    const countParams = [];
    if (search) {
      countQuery += " WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?";
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    db.query(countQuery, countParams, (err2, countResults) => {
      if (err2) {
        console.error("Database count error:", err2);
        return res.status(500).json({
          success: false,
          message: "Server error. Please try again later.",
        });
      }

      return res.status(200).json({
        success: true,
        users: results,
        pagination: {
          total: countResults[0].total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(countResults[0].total / limit),
        },
      });
    });
  });
});

// GET single user by ID
router.get("/users/:id", checkStaff, (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.phone,
      u.profileimg,
      u.created_at,
      (SELECT COUNT(*) FROM complaints WHERE user_id = u.id) as complaint_count
    FROM users u
    WHERE u.id = ?
    LIMIT 1
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: results[0],
    });
  });
});

// PUT update user
router.put("/users/:id", checkStaff, (req, res) => {
  const { id } = req.params;
  const { name, email, phone } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: "Name, email, and phone are required",
    });
  }

  const updateQuery = `
    UPDATE users 
    SET name = ?, email = ?, phone = ? 
    WHERE id = ?
  `;

  db.query(updateQuery, [name, email, phone, id], (err, result) => {
    if (err) {
      console.error("Database update error:", err);
      // Check for duplicate email
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!result || result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Fetch updated user
    const selectQuery = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.profileimg,
        u.created_at,
        (SELECT COUNT(*) FROM complaints WHERE user_id = u.id) as complaint_count
      FROM users u
      WHERE u.id = ?
      LIMIT 1
    `;

    db.query(selectQuery, [id], (err2, results2) => {
      if (err2) {
        console.error("Database query error:", err2);
        return res.status(500).json({
          success: false,
          message: "User updated but failed to retrieve details.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "User updated successfully",
        user: results2[0],
      });
    });
  });
});

// DELETE user
router.delete("/users/:id", checkStaff, (req, res) => {
  const { id } = req.params;

  const deleteQuery = "DELETE FROM users WHERE id = ?";

  db.query(deleteQuery, [id], (err, result) => {
    if (err) {
      console.error("Database delete error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error. Please try again later.",
      });
    }

    if (!result || result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  });
});

module.exports = router;
