
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} = require("../controllers/reportController");

// Daily report
router.get("/daily", authenticateToken, getDailyReport);

// Month-to-date report
router.get("/month-to-date", authenticateToken, getMonthToDateReport);

// Previous monthly report
router.get("/monthly", authenticateToken, getMonthlyReport);

module.exports = router;
