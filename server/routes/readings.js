const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const validSlots = [
  "Morning fasting",
  "After breakfast",
  "After lunch",
  "After dinner"
];

// Validate glucose value
const validateGlucose = (value) => {
  if (
    value === undefined ||
    value === null ||
    value === "" ||
    !Number.isInteger(Number(value)) ||
    Number(value) < 40 ||
    Number(value) > 600
  ) {
    return "Glucose value must be a whole number between 40 and 600";
  }

  return null;
};

// Validate date
const validateDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return "Please enter a valid date";
  }

  const parsedDate = new Date(date);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return "Please enter a valid date";
  }

  // Current date in Indian Standard Time
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  if (date > today) {
    return "Future dates are not allowed";
  }

  return null;
};

// Validate all reading fields
const validateReading = (
  reading_date,
  slot,
  glucose_value
) => {
  const dateError = validateDate(reading_date);

  if (dateError) return dateError;

  if (!validSlots.includes(slot)) {
    return "Please select a valid time slot";
  }

  return validateGlucose(glucose_value);
};

// Handle database errors
const handleDatabaseError = (error, res, message) => {
  console.error(error);

  if (error.code === "23505") {
    return res.status(409).json({
      message:
        "A reading already exists for this date and slot"
    });
  }

  return res.status(500).json({ message });
};

// Add Glucose Reading API
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { reading_date, slot, glucose_value } = req.body;

    const validationError = validateReading(
      reading_date,
      slot,
      glucose_value
    );

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const result = await pool.query(
      `INSERT INTO glucose_readings
       (user_id, reading_date, slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, reading_date, slot, glucose_value]
    );

    return res.status(201).json({
      message: "Glucose reading added successfully",
      reading: result.rows[0]
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to add glucose reading"
    );
  }
});

// Get All Glucose Readings API
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM glucose_readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      message: "Glucose readings fetched successfully",
      readings: result.rows
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to fetch glucose readings"
    });
  }
});

// Get Single Reading API
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT * FROM glucose_readings
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found"
      });
    }

    return res.status(200).json({
      message: "Reading fetched successfully",
      reading: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error"
    });
  }
});

// Update Reading API
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reading_date, slot, glucose_value } = req.body;

    const validationError = validateReading(
      reading_date,
      slot,
      glucose_value
    );

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const result = await pool.query(
      `UPDATE glucose_readings
       SET reading_date = $1,
           slot = $2,
           glucose_value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [
        reading_date,
        slot,
        glucose_value,
        id,
        req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found"
      });
    }

    return res.status(200).json({
      message: "Reading updated successfully",
      reading: result.rows[0]
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to update reading"
    );
  }
});

// Update Only Glucose Value API
router.patch(
  "/:id/glucose",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { glucose_value } = req.body;

      const validationError =
        validateGlucose(glucose_value);

      if (validationError) {
        return res.status(400).json({
          message: validationError
        });
      }

      const result = await pool.query(
        `UPDATE glucose_readings
         SET glucose_value = $1
         WHERE id = $2 AND user_id = $3
         RETURNING *`,
        [glucose_value, id, req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Reading not found"
        });
      }

      return res.status(200).json({
        message: "Glucose level updated successfully",
        reading: result.rows[0]
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to update glucose level"
      });
    }
  }
);

// Delete Reading API
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM glucose_readings
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found"
      });
    }

    return res.status(200).json({
      message: "Reading deleted successfully"
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to delete reading"
    });
  }
});

module.exports = router;