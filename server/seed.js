const pool = require("./config/db");
const bcrypt = require("bcrypt");

async function seedDatabase() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const email = "demo@example.com";
    const password = "Demo@123";

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      ["Demo User", email, hashedPassword]
    );

    const userId = userResult.rows[0].id;

    const readings = [
      ["2026-12-20", "Morning fasting", 95],
      ["2026-12-20", "After breakfast", 145],
      ["2026-12-20", "After lunch", 130],
      ["2026-12-20", "After dinner", 120],

      ["2026-12-21", "Morning fasting", 90],
      ["2026-12-21", "After breakfast", 140],
      ["2026-12-21", "After lunch", 125],
      ["2026-12-21", "After dinner", 115],

      ["2026-12-22", "Morning fasting", 92],
      ["2026-12-22", "After breakfast", 150],
      ["2026-12-22", "After lunch", 135],
      ["2026-12-22", "After dinner", 110]
    ];

    for (const reading of readings) {
      await client.query(
        `INSERT INTO glucose_readings
         (user_id, reading_date, slot, glucose_value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, slot)
         DO NOTHING`,
        [userId, ...reading]
      );
    }

    await client.query("COMMIT");

    console.log("Database seeded successfully!");
    console.log("Demo Email:", email);
    console.log("Demo Password:", password);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();