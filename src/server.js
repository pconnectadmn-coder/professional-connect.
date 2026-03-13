const express = require("express");
const app = express();

app.use(express.json());

// ✅ Import routes
const systemRoutes = require("./routes/system.routes");
const userRoutes = require("./routes/users.routes");
const professionalRoutes = require("./routes/professional.routes");
const jobsRoutes = require("./routes/jobs.routes");
const adminRoutes = require("./routes/admin.routes");
// ✅ Use routes
app.use("/api/v1", systemRoutes);
app.use("/api/v1", userRoutes);
app.use("/api/v1", professionalRoutes);
app.use("/api/v1", jobsRoutes);
app.use("/api/v1", adminRoutes);
// ✅ Root route
app.get("/", (req, res) => {
  res.send("Professional Connect backend is running!");
});

// ✅ DB connection
const pool = require("./config/db");

pool.connect()
  .then(() => console.log("PostgreSQL connected"))
  .catch(err => console.error("DB connection error", err));

// ✅ Server listen (ONLY ONCE)
const PORT = 3000;

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});