const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Add Glucose Reading API
router.post("/add", authMiddleware, async (req, res) => {
	try {
		const { reading_date, slot, glucose_value } = req.body;

		if (!reading_date || !slot || !glucose_value) {
			return res.status(400).json({
				message: "All fields are required"
			});
		}

		const result = await pool.query(
			`INSERT INTO glucose_readings
			(user_id, reading_date, slot, glucose_value)
			VALUES ($1, $2, $3, $4)
			RETURNING *`,
			[req.user.id, reading_date, slot, glucose_value]
		);

		res.status(201).json({
			message: "Glucose reading added successfully",
			reading: result.rows[0]
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			message: "Failed to add glucose reading"
		});
	}
});

// Get All Glucose Readings API
router.get("/all", authMiddleware, async (req, res) => {
    try {
        console.log("Logged in user:", req.user);
        const result = await pool.query(
            `SELECT * FROM glucose_readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Glucose readings fetched successfully",
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch glucose readings"
        });
    }
});

router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM glucose_readings WHERE id = $1 AND user_id = $2",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.status(200).json({
            message: "Reading fetched successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, slot, glucose_value } = req.body;

        const result = await pool.query(
            `UPDATE glucose_readings
             SET reading_date = $1,
                 slot = $2,
                 glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, slot, glucose_value, id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update reading"
        });
    }
});

router.patch("/:id/glucose", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { glucose_value } = req.body;

        if (
            glucose_value === undefined ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be between 40 and 600"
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

        res.status(200).json({
            message: "Glucose level updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update glucose level"
        });
    }
});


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

        res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete reading"
        });
    }
});
module.exports = router;
