const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authenticate = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

/**
 * CREATE PROFESSIONAL PROFILE
 */
router.post(
  "/professional/profile",
  authenticate,
  authorize(["professional"]),
  
  async (req, res) => {
    const { title, skills, experience, hourly_rate } = req.body;

    try {const result = await pool.query(
        `INSERT INTO professionals (user_id, title, skills, experience, hourly_rate)
         VALUES ($1,$2,$3,$4,$5)
         RETURNING *`,
        [req.user.id, title, skills, experience, hourly_rate]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0]
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ success:false, message:"DB error" });
    }
  }
);

/**
 * GET MY PROFESSIONAL PROFILE
 */
/**
 * GET /api/v1/professionals
 * Search professionals with filters
 */
router.get("/professionals", async (req, res) => {
  try {

    const { location, title, experience } = req.query;

    let query = `
      SELECT
        p.id,
        u.name,
        p.title,
        p.skills,
        p.experience,
        p.hourly_rate,
        p.location,
        p.bio
      FROM professionals p
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;

    const values = [];
    let index = 1;

    if (location) {
      query += ` AND p.location ILIKE $${index}`;
      values.push(`%${location}%`);
      index++;
    }

    if (title) {
      query += ` AND p.title ILIKE $${index}`;
      values.push(`%${title}%`);
      index++;
    }

    if (experience) {
      query += ` AND p.experience >= $${index}`;
      values.push(experience);
      index++;
    }

    query += " ORDER BY p.id DESC";

    const result = await pool.query(query, values);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});
/**
 * GET Professional Rating
 */
router.get("/professional/:id/rating", async (req, res) => {

  try {

    const professionalId = req.params.id;

    const result = await pool.query(
      `SELECT 
        AVG(rating) AS average_rating,
        COUNT(*) AS total_reviews
       FROM reviews
       WHERE professional_id=$1`,
      [professionalId]
    );

    res.json({
      success: true,
      professional_id: professionalId,
      average_rating: result.rows[0].average_rating,
      total_reviews: result.rows[0].total_reviews
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: "Database error"
    });

  }

});
module.exports = router;
/**
 * POST /api/v1/reviews
 * Customer leaves review for professional
 */
router.post("/reviews", authenticate, authorize(["customer"]), async (req,res)=>{
  try{

    const { professional_id, rating, comment } = req.body;

    const result = await pool.query(
      `INSERT INTO reviews (professional_id, customer_id, rating, comment)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [professional_id, req.user.id, rating, comment]
    );

    res.status(201).json({
      success:true,
      data: result.rows[0]
    });

  }catch(err){
    console.error(err);
    res.status(500).json({
      success:false,
      message:"Database error"
    });
  }
});