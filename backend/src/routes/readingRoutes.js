
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    addReading,
    getReadings,
    updateReading,
    deleteReading,
} = require("../controllers/readingController");

// Protected route: Add glucose reading
router.post("/", authenticateToken, addReading);

// Get all glucose readings
router.get("/", authenticateToken, getReadings);

// Update glucose reading
router.put("/:id", authenticateToken, updateReading)

// Deletee glucose reading

router.delete("/:id", authenticateToken, deleteReading)

module.exports = router;
