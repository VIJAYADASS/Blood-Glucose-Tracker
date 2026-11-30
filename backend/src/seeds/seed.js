
require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../config/db");

const DEMO_USER = {
  name: "Demo User",
  email: "demo@bloodglucose.com",
  password: "Demo@12345",
};

const timeSlots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];

const sampleValues = [
  [95, 130, 145, 120],
  [102, 138, 150, 125],
  [98, 132, 142, 118],
];

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Hash the demo user's password
    const hashedPassword = await bcrypt.hash(
      DEMO_USER.password,
      12
    );

    // Create or update the demo user
    const userResult = await client.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET
         name = EXCLUDED.name,
         password = EXCLUDED.password
       RETURNING id`,
      [DEMO_USER.name, DEMO_USER.email, hashedPassword]
    );

    const userId = userResult.rows[0].id;

    // Insert sample readings for the last three days
    for (let day = 2; day >= 0; day--) {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - day);

      const readingDate = date.toISOString().split("T")[0];
      const values = sampleValues[2 - day];

      for (let i = 0; i < timeSlots.length; i++) {
        await client.query(
          `INSERT INTO readings
            (user_id, reading_date, time_slot, glucose_value)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, reading_date, time_slot)
           DO UPDATE SET
             glucose_value = EXCLUDED.glucose_value`,
          [userId, readingDate, timeSlots[i], values[i]]
        );
      }
    }

    await client.query("COMMIT");

    console.log("Demo data seeded successfully!");
    console.log("Email:", DEMO_USER.email);
    console.log("Password:", DEMO_USER.password);
    console.log("Sample readings: 12");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();
