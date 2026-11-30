
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const authenticateToken = require("./middleware/authMiddleware");
const readingRoutes = require("./routes/readingRoutes");
const reportRoutes = require("./routes/reportRoutes");
const pool = require("./config/db");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

// Your existing GET / and GET /db-test routes go here.
// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Sweety Blood Glucose Tracker API",
  });
});


app.get(
  "/api/protected",
  authenticateToken,
  (req, res) => {
  res.status(200).json({
    success: true,
    message: "You have accessed a protected route!",
    user: req.user,
  });
});


// Test database connection
app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database"
    );

    res.status(200).json({
      success: true,
      message: "Database connected successfully!",
      database: result.rows[0].database,
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Start server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
