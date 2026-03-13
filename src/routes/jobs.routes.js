const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authenticate = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

router.post("/jobs", authenticate, authorize(["customer"]), async (req,res)=>{
  try{

    const { title, description, location, budget } = req.body;

    const result = await pool.query(
      `INSERT INTO jobs (customer_id,title,description,location,budget)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [req.user.id,title,description,location,budget]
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
/**
 * Professional applies for job
 */
router.post(
  "/jobs/:id/apply",
  authenticate,
  authorize(["professional"]),
  async (req, res) => {

    try {

      const jobId = req.params.id;
      const { proposal } = req.body;

      const result = await pool.query(
        `INSERT INTO job_applications (job_id, professional_id, proposal)
         VALUES ($1,$2,$3)
         RETURNING *`,
        [jobId, req.user.id, proposal]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0]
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
/**
 * Customer views applicants for a job
 */
router.get(
  "/jobs/:id/applications",
  authenticate,
  authorize(["customer"]),
  async (req, res) => {

    try {

      const jobId = req.params.id;

      const result = await pool.query(
        `SELECT 
            ja.id,
            ja.proposal,
            ja.status,
            u.id AS professional_id,
            u.name,
            u.email
         FROM job_applications ja
         JOIN users u ON ja.professional_id = u.id
         WHERE ja.job_id = $1`,
        [jobId]
      );

      res.json({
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

  }
);
/**
 * Customer assigns job to professional
 */
router.put(
  "/jobs/:jobId/assign/:professionalId",
  authenticate,
  authorize(["customer"]),
  async (req, res) => {

    try {

      const { jobId, professionalId } = req.params;

      await pool.query(
        "UPDATE jobs SET status='assigned' WHERE id=$1",
        [jobId]
      );

      await pool.query(
        "UPDATE job_applications SET status='accepted' WHERE job_id=$1 AND professional_id=$2",
        [jobId, professionalId]
      );

      res.json({
        success: true,
        message: "Professional assigned successfully"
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
/**
 * Professional marks job completed
 */
router.put(
  "/jobs/:id/complete",
  authenticate,
  authorize(["professional"]),
  async (req,res)=>{

    try{

      const jobId = req.params.id;

      await pool.query(
        "UPDATE jobs SET completed=true WHERE id=$1",
        [jobId]
      );

      res.json({
        success:true,
        message:"Job marked as completed"
      });

    }catch(err){

      console.error(err);

      res.status(500).json({
        success:false,
        message:"Database error"
      });

    }

});
module.exports = router;