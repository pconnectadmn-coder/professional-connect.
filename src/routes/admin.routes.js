const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authenticate = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

/**
 * Admin dashboard analytics
 */
router.get(
  "/admin/dashboard",
  authenticate,
  authorize(["admin"]),
  async (req, res) => {

    try {

      const users = await pool.query("SELECT COUNT(*) FROM users");
      const professionals = await pool.query("SELECT COUNT(*) FROM users WHERE role='professional'");
      const jobs = await pool.query("SELECT COUNT(*) FROM jobs");
      const completedJobs = await pool.query("SELECT COUNT(*) FROM jobs WHERE completed=true");
      const reviews = await pool.query("SELECT COUNT(*) FROM reviews");

      res.json({
        success: true,
        data: {
          total_users: users.rows[0].count,
          total_professionals: professionals.rows[0].count,
          total_jobs: jobs.rows[0].count,
          completed_jobs: completedJobs.rows[0].count,
          total_reviews: reviews.rows[0].count
        }
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        success: false,
        message: "Database error"
      });

    }

  }
);

module.exports = router;