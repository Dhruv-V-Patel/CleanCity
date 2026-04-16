const express = require("express");
const router = express.Router();
const db = require("../config/database");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Function to generate unique complaint ID: CMP<time><date><randomno>
// Format: CMP + HHMMSS + DDMMYYYY + random number (4-6 digits)
const generateComplaintId = () => {
  const now = new Date();
  
  // Get time in HHMMSS format
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const time = `${hours}${minutes}${seconds}`;
  
  // Get date in DDMMYYYY format
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear());
  const date = `${day}${month}${year}`;
  
  // Generate random number (4-6 digits)
  const randomNo = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  
  return `CMP${time}${date}${randomNo}`;
};

// Function to check if complaint ID already exists
const checkComplaintIdExists = (complaintId, callback) => {
  const q = `SELECT complaint_id FROM complaints WHERE complaint_id = ? LIMIT 1`;
  db.query(q, [complaintId], (err, results) => {
    if (err) {
      return callback(err, null);
    }
    return callback(null, results.length > 0);
  });
};

// Function to generate unique complaint ID with collision check
const generateUniqueComplaintId = (callback, maxAttempts = 10) => {
  let attempts = 0;
  
  const tryGenerate = () => {
    const complaintId = generateComplaintId();
    checkComplaintIdExists(complaintId, (err, exists) => {
      if (err) {
        return callback(err, null);
      }
      
      if (exists && attempts < maxAttempts) {
        attempts++;
        // If ID exists, try again with a new random number
        setTimeout(tryGenerate, 10);
      } else if (exists) {
        // If max attempts reached, add more randomness
        const now = new Date();
        const extraRandom = Math.floor(Math.random() * 1000000);
        const complaintId = `CMP${now.getHours()}${now.getMinutes()}${now.getSeconds()}${now.getDate()}${now.getMonth() + 1}${now.getFullYear()}${extraRandom}`;
        return callback(null, complaintId);
      } else {
        return callback(null, complaintId);
      }
    });
  };
  
  tryGenerate();
};

// Configure multer for complaint image uploads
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
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB per file
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    return cb(new Error("Invalid file type. Only JPG, PNG, and WEBP are allowed."));
  },
});

// GET all complaints for a specific user
router.get("/user/:userId", (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res.status(400).json({ success: false, message: "User id is required" });
  }

  const q = `
    SELECT 
      complaint_id, 
      user_id, 
      name, 
      waste_type, 
      location, 
      city, 
      pincode, 
      district, 
      photos, 
      status, 
      created_at, 
      updated_at
    FROM complaints 
    WHERE user_id = ? 
    ORDER BY created_at DESC
  `;
  
  db.query(q, [userId], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Server error. Please try again later." 
      });
    }
    
    // Parse photos JSON strings if they exist and map complaint_id to id
    const complaints = results.map(complaint => {
      if (complaint.photos) {
        try {
          complaint.photos = JSON.parse(complaint.photos);
        } catch (e) {
          complaint.photos = [];
        }
      } else {
        complaint.photos = [];
      }
      // Map complaint_id to id for frontend compatibility
      complaint.id = complaint.complaint_id;
      return complaint;
    });
    
    return res.status(200).json({ success: true, complaints });
  });
});

// GET a single complaint by ID
router.get("/:id", (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ success: false, message: "Complaint id is required" });
  }

  const q = `
    SELECT 
      complaint_id, 
      user_id, 
      name, 
      waste_type, 
      location, 
      city, 
      pincode, 
      district, 
      photos, 
      status, 
      created_at, 
      updated_at
    FROM complaints 
    WHERE complaint_id = ? 
    LIMIT 1
  `;
  
  db.query(q, [id], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Server error. Please try again later." 
      });
    }
    
    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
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
    // Map complaint_id to id for frontend compatibility
    complaint.id = complaint.complaint_id;
    
    return res.status(200).json({ success: true, complaint });
  });
});

// POST create a new complaint
router.post("/", upload.array("images", 10), (req, res) => {
  const { userId, name, wasteType, location, city, pincode, district } = req.body;

  // Validate required fields
  if (!userId || !name || !wasteType || !location || !city || !pincode || !district) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  // Validate images
  if (!req.files || req.files.length < 2) {
    return res.status(400).json({
      success: false,
      message: "Please upload at least 2 images",
    });
  }

  // Prepare image paths
  const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
  const photosJson = JSON.stringify(imagePaths);

  // Generate unique complaint ID
  generateUniqueComplaintId((err, complaintId) => {
    if (err) {
      console.error("Error generating complaint ID:", err);
      // Clean up uploaded files on error
      req.files.forEach(file => {
        const filePath = path.join(uploadDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
      return res.status(500).json({
        success: false,
        message: "Failed to generate complaint ID. Please try again.",
      });
    }

    if (!complaintId) {
      // Clean up uploaded files on error
      req.files.forEach(file => {
        const filePath = path.join(uploadDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
      return res.status(500).json({
        success: false,
        message: "Failed to generate unique complaint ID. Please try again.",
      });
    }

    // Insert complaint into database with custom complaint_id
    const insertQ = `
      INSERT INTO complaints 
      (complaint_id, user_id, name, waste_type, location, city, pincode, district, photos, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    `;

    db.query(
      insertQ,
      [complaintId, userId, name, wasteType, location, city, pincode, district, photosJson],
      (err, result) => {
        if (err) {
          console.error("Database insert error:", err);
          // Clean up uploaded files on error
          req.files.forEach(file => {
            const filePath = path.join(uploadDir, file.filename);
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          });
          return res.status(500).json({
            success: false,
            message: "Failed to create complaint. Please try again.",
          });
        }

        // Fetch the created complaint using custom complaint_id
        const selectQ = `
          SELECT 
            complaint_id, 
            user_id, 
            name, 
            waste_type, 
            location, 
            city, 
            pincode, 
            district, 
            photos, 
            status, 
            created_at, 
            updated_at
          FROM complaints 
          WHERE complaint_id = ? 
          LIMIT 1
        `;

        db.query(selectQ, [complaintId], (err2, results2) => {
          if (err2) {
            console.error("Database query error:", err2);
            return res.status(500).json({
              success: false,
              message: "Complaint created but failed to retrieve details.",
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
          // Map complaint_id to id for frontend compatibility
          complaint.id = complaint.complaint_id;

          return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaint,
          });
        });
      }
    );
  });
});

module.exports = router;
