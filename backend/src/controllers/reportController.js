
const pool = require("../config/db");

// Validate selected date
const isValidDate = (date) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Generate glucose report
const getReport = async (req, res, reportType) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const userId = req.user.id;

    let rangeQuery;

    if (reportType === "daily") {
      rangeQuery = `
        SELECT
          $2::date AS start_date,
          $2::date + INTERVAL '1 day' AS end_date
      `;
    } else if (reportType === "month-to-date") {
      rangeQuery = `
        SELECT
          DATE_TRUNC('month', $2::date)::date AS start_date,
          $2::date + INTERVAL '1 day' AS end_date
      `;
    } else {
      rangeQuery = `
        SELECT
          (DATE_TRUNC('month', $2::date) - INTERVAL '1 month')::date AS start_date,
          DATE_TRUNC('month', $2::date)::date AS end_date
      `;
    }

    // Calculate report summary
    const summaryResult = await pool.query(
      `
        WITH date_range AS (
          ${rangeQuery}
        )
        SELECT
          MAX(r.glucose_value) AS highest,
          MIN(r.glucose_value) AS lowest,
          ROUND(AVG(r.glucose_value)::numeric, 1) AS average,
          COUNT(r.id) AS total_readings,
          date_range.start_date,
          (date_range.end_date - INTERVAL '1 day')::date AS end_date
        FROM date_range
        LEFT JOIN readings r
          ON r.user_id = $1
          AND r.reading_date >= date_range.start_date
          AND r.reading_date < date_range.end_date
        GROUP BY date_range.start_date, date_range.end_date
      `,
      [userId, date]
    );

    const summary = summaryResult.rows[0];

    // Get individual daily readings
    let readings = [];

    if (reportType === "daily") {
      const readingsResult = await pool.query(
        `
          SELECT id, reading_date, time_slot, glucose_value
          FROM readings
          WHERE user_id = $1
          AND reading_date = $2
          ORDER BY
            CASE time_slot
              WHEN 'Morning (fasting)' THEN 1
              WHEN 'After breakfast' THEN 2
              WHEN 'After lunch' THEN 3
              WHEN 'After dinner' THEN 4
            END
        `,
        [userId, date]
      );

      readings = readingsResult.rows;
    }

    // Get average glucose value for each date in the report period
    const trendResult = await pool.query(
      `
        WITH date_range AS (
          ${rangeQuery}
        )
        SELECT
          r.reading_date,
          ROUND(AVG(r.glucose_value)::numeric, 1) AS average
        FROM readings r
        CROSS JOIN date_range
        WHERE r.user_id = $1
          AND r.reading_date >= date_range.start_date
          AND r.reading_date < date_range.end_date
        GROUP BY r.reading_date
        ORDER BY r.reading_date ASC
      `,
      [userId, date]
    );

    const trend = trendResult.rows.map((row) => ({
      reading_date: row.reading_date,
      average: Number(row.average),
    }));

    // Return report
    return res.status(200).json({
      success: true,
      report_type: reportType,

      period: {
        start_date: summary.start_date,
        end_date: summary.end_date,
      },

      summary: {
        highest:
          Number(summary.total_readings) > 0
            ? Number(summary.highest)
            : null,
        lowest:
          Number(summary.total_readings) > 0
            ? Number(summary.lowest)
            : null,
        average:
          summary.average === null
            ? null
            : Number(summary.average),
        total_readings: Number(summary.total_readings),
      },

      readings,
      trend,

      message:
        Number(summary.total_readings) === 0
          ? "No glucose readings found for this period."
          : "Glucose report generated successfully.",
    });
  } catch (error) {
    console.error("Report error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate glucose report.",
    });
  }
};

// Daily report
const getDailyReport = (req, res) => {
  return getReport(req, res, "daily");
};

// Month-to-date report
const getMonthToDateReport = (req, res) => {
  return getReport(req, res, "month-to-date");
};

// Previous month report
const getMonthlyReport = (req, res) => {
  return getReport(req, res, "monthly");
};

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
};
