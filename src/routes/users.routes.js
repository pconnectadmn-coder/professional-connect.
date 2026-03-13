const pool = require("../config/db");
const authenticate = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const router = express.Router();

const ALLOWED_ROLES = ["customer", "professional", "admin"];

 /**
 * POST /api/v1/users/register
 */
router.post("/users/register", async (req, res) => {
  const { name, email, role, password } = req.body;

  if (!name || !email || !role || !password) {
    return res.status(400).json({
      success: false,
      message: "name, email, role and password required"
    });
  }

  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({
      success: false,
      message: "Invalid role"
    });
  }

  try {
    // ✅ Duplicate email check INSIDE async
    const existing = await pool.query(
      "SELECT id FROM users WHERE email=$1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, role, password)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, role, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: "User registered",
      data: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});
/**
 * POST /api/v1/users/login
 */
router.post("/users/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "email and password are required"
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

    const isValid = bcrypt.compareSync(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      "professional_connect_super_secret_key",
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});

/**
 * ADMIN ONLY
 */
router.get("/users", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role FROM users"
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});

/**
 * PROFESSIONAL DASHBOARD
 */
router.get("/professional/dashboard", authenticate, authorize(["professional"]), (req,res)=>{
  res.json({ success:true, message:"Welcome Professional", user:req.user });
});

/**
 * CUSTOMER DASHBOARD
 */
router.get("/customer/dashboard", authenticate, authorize(["customer"]), (req,res)=>{
  res.json({ success:true, message:"Welcome Customer", user:req.user });
});

module.exports = router;
