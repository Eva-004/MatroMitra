
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import multer from "multer"; 
import path from "path";
dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));


app.post("/api/register/user", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const [rows] = await pool.query("SELECT * FROM userss WHERE email = ?", [email]);
    if (rows.length > 0) return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO userss (name,email,password) VALUES (?,?,?)", [name,email,hashedPassword]);

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", detail: err.message });
  }
});

app.post("/api/register/guide", async (req, res) => {
  const { name, email, password, phone, location, nid, dob, gender, nationality } = req.body;
  try {
    const [rows] = await pool.query("SELECT * FROM guidess WHERE email = ?", [email]);
    if (rows.length > 0) return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO guidess (name,email,password,phone,location,nid,dob,gender,nationality) VALUES (?,?,?,?,?,?,?,?,?)",
      [name,email,hashedPassword,phone,location,nid,dob,gender,nationality]
    );

    res.status(201).json({ message: "Guide registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", detail: err.message });
  }
});


app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    let [rows] = await pool.query("SELECT * FROM userss WHERE email = ?", [email]);
    if (rows.length > 0) {
      const user = rows[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ message: "Invalid credentials" });
      return res.json({ message: "Login successful", type: "user", name: user.name });
    }

    [rows] = await pool.query("SELECT * FROM guidess WHERE email = ?", [email]);
    if (rows.length > 0) {
      const guide = rows[0];
      const match = await bcrypt.compare(password, guide.password);
      if (!match) return res.status(400).json({ message: "Invalid credentials" });
      
      
      return res.json({ 
          message: "Login successful", 
          type: "guide", 
          name: guide.name, 
          id: guide.id 
      });
    }

    res.status(400).json({ message: "Email not found" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", detail: err.message });
  }
});
app.get('/api/emergency', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, type, phone, description, source, district
       FROM emergency_contacts
       ORDER BY FIELD(type, "national","police","fire","ambulance","rab","hotline"), name ASC`
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error('DB error:', err);
    res.status(500).json({ ok: false, error: 'Server DB error'});
  }
});

app.get("/api/guides/search", async (req, res) => {
  const location_input = req.query.location;

  if (!location_input) {
    return res.status(400).json({ ok: false, message: "Location parameter is required" });
  }

  
  const search_term = location_input.toLowerCase().trim();

  try {
    
    const [rows] = await pool.query(
      `SELECT id, name, profile_pic, phone, location, fee_per_hr, is_available, gender
       FROM guidess 
       WHERE location = ? OR location_normalized = ?`,
      [location_input, search_term]
    );

    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("Guide Search DB error:", err);
    res.status(500).json({ ok: false, error: "Server DB error" });
  }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 1000000 }, 
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb('Error: Only image files (jpeg, jpg, png, gif) are allowed!');
    }
});

app.use('/uploads', express.static('uploads'));

app.get("/api/guide/profile/:guideId", async (req, res) => {
    const { guideId } = req.params;
    try {
        const [rows] = await pool.query(
            `SELECT id, name, email, phone, location, fee_per_hr, is_available, profile_pic, nid, gender, dob, nationality
             FROM guidess 
             WHERE id = ?`,
            [guideId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ ok: false, message: "Guide not found" });
        }

        res.json({ ok: true, data: rows[0] });
    } catch (err) {
        console.error("Guide Fetch DB error:", err);
        res.status(500).json({ ok: false, error: "Server DB error" });
    }
});

app.put("/api/guide/profile/:guideId", upload.single('profile_pic'), async (req, res) => {
    const { guideId } = req.params;
    
    const profile_pic_path = req.file ? req.file.path : req.body.current_profile_pic; 
    
    const { fee_per_hr, is_available } = req.body; 

    try {
        const [result] = await pool.query(
            `UPDATE guidess 
             SET profile_pic = ?, fee_per_hr = ?, is_available = ?, updated_at = NOW()
             WHERE id = ?`,
            [profile_pic_path, fee_per_hr, is_available, guideId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ ok: false, message: "Guide not found or no change made." });
        }

        const new_pic_url = profile_pic_path && profile_pic_path !== req.body.current_profile_pic 
                            ? `http://localhost:5000/${profile_pic_path}` 
                            : null;
        
        res.json({ ok: true, message: "Profile updated successfully.", new_pic_url: new_pic_url });
    } catch (err) {
        console.error("Guide Update DB error:", err);
        res.status(500).json({ ok: false, error: "Server DB error" });
    }
});