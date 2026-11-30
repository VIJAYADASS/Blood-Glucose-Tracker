
const pool = require("../config/db");

// Allowed glucose reading slots
const validTimeSlots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];

// ======================================
// 1. ADD GLUCOSE READING
// ======================================

const addReading = async (req, res) => {
  try {
    const { reading_date, time_slot, glucose_value } = req.body;

    // Validate required fields
    if (
      !reading_date ||
      !time_slot ||
      glucose_value === undefined ||
      glucose_value === null ||
      glucose_value === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Date, time slot and glucose value are required.",
      });
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(reading_date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const parsedDate = new Date(`${reading_date}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== reading_date
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid calendar date.",
      });
    }

    // Date cannot be in the future
    const today = new Date().toISOString().slice(0, 10);

    if (reading_date > today) {
      return res.status(400).json({
        success: false,
        message: "Date cannot be in the future.",
      });
    }

    // Validate time slot
    if (!validTimeSlots.includes(time_slot)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid time slot.",
      });
    }

    // Validate glucose value
    if (
      !Number.isInteger(glucose_value) ||
      glucose_value < 40 ||
      glucose_value > 600
    ) {
      return res.status(400).json({
        success: false,
        message: "Value must be between 40 and 600 mg/dl.",
      });
    }

    // Get logged-in user ID from JWT
    const userId = req.user.id;

    // Check duplicate reading
    const existingReading = await pool.query(
      `SELECT id FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND time_slot = $3`,
      [userId, reading_date, time_slot]
    );

    if (existingReading.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: `You already have an ${time_slot} reading for this date.`,
      });
    }

    // Check daily reading limit
    const dailyCount = await pool.query(
      `SELECT COUNT(*) AS total
       FROM readings
       WHERE user_id = $1
       AND reading_date = $2`,
      [userId, reading_date]
    );

    if (Number(dailyCount.rows[0].total) >= 4) {
      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    // Insert reading into PostgreSQL
    const result = await pool.query(
      `INSERT INTO readings
       (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, reading_date, time_slot,
                 glucose_value, created_at`,
      [userId, reading_date, time_slot, glucose_value]
    );

    return res.status(201).json({
      success: true,
      message: "Glucose reading added successfully!",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("Add reading error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ======================================
// 2. GET ALL GLUCOSE READINGS
// ======================================

const getReadings = async (req, res) => {
  try {
    // Get logged-in user ID from JWT
    const userId = req.user.id;

    // Fetch only this user's readings
    const result = await pool.query(
      `SELECT id, reading_date, time_slot,
              glucose_value, created_at
       FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      readings: result.rows,
    });

  } catch (error) {
    console.error("Get readings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch glucose readings.",
    });
  }
};


// ======================================
// 3. UPDATE GLUCOSE READING
// ======================================

const updateReading = async (req, res) => {
  try {
    const { id } = req.params;
    const { reading_date, time_slot, glucose_value } = req.body;

    // 1. Validate reading ID
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
      });
    }

    // 2. Validate required fields
    if (
      !reading_date ||
      !time_slot ||
      glucose_value === undefined ||
      glucose_value === null ||
      glucose_value === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Date, time slot and glucose value are required.",
      });
    }

    // 3. Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(reading_date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const parsedDate = new Date(`${reading_date}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== reading_date
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid calendar date.",
      });
    }

    // 4. Date cannot be in the future
    const today = new Date().toISOString().slice(0, 10);

    if (reading_date > today) {
      return res.status(400).json({
        success: false,
        message: "Date cannot be in the future.",
      });
    }

    // 5. Validate time slot
    if (!validTimeSlots.includes(time_slot)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid time slot.",
      });
    }

    // 6. Validate glucose value
    if (
      !Number.isInteger(glucose_value) ||
      glucose_value < 40 ||
      glucose_value > 600
    ) {
      return res.status(400).json({
        success: false,
        message: "Value must be between 40 and 600 mg/dl.",
      });
    }

    // 7. Get logged-in user ID
    const userId = req.user.id;

    // 8. Check whether this reading belongs to the logged-in user
    const existingReading = await pool.query(
      `SELECT id FROM readings
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (existingReading.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    // 9. Check duplicate time slot
    // Exclude the current reading ID
    const duplicateReading = await pool.query(
      `SELECT id FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND time_slot = $3
       AND id <> $4`,
      [userId, reading_date, time_slot, id]
    );

    if (duplicateReading.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: `You already have an ${time_slot} reading for this date.`,
      });
    }

    // 10. Check maximum four readings per day
    // Exclude the current reading from the count
    const dailyCount = await pool.query(
      `SELECT COUNT(*) AS total
       FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND id <> $3`,
      [userId, reading_date, id]
    );

    if (Number(dailyCount.rows[0].total) >= 4) {
      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    // 11. Update reading in PostgreSQL
    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           glucose_value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, reading_date,
                 time_slot, glucose_value, created_at`,
      [reading_date, time_slot, glucose_value, id, userId]
    );

    return res.status(200).json({
      success: true,
      message: "Glucose reading updated successfully!",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("Update reading error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ======================================
// 4. DELETE GLUCOSE READING
// ======================================

const deleteReading = async (req, res) => {
  try {
    // 1. Get reading ID from URL
    const { id } = req.params;

    // 2. Validate reading ID
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
      });
    }

    // 3. Get logged-in user ID from JWT
    const userId = req.user.id;

    // 4. Delete only the reading belonging to this user
    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id, reading_date, time_slot, glucose_value`,
      [id, userId]
    );

    // 5. Check whether a reading was deleted
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    // 6. Return success response
    return res.status(200).json({
      success: true,
      message: "Glucose reading deleted successfully!",
      deletedReading: result.rows[0],
    });

  } catch (error) {
    console.error("Delete reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete glucose reading.",
    });
  }
};


// Export controllers
module.exports = {
  addReading,
    getReadings,
    updateReading,
    deleteReading,
};
