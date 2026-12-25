const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get Glucose Report
router.get("/", authMiddleware, async (req, res) => {
	try {
		const result = await pool.query(
			`SELECT
				COUNT(*) AS total_readings,
				ROUND(AVG(glucose_value), 2) AS average_glucose,
				MIN(glucose_value) AS lowest_glucose,
				MAX(glucose_value) AS highest_glucose
			 FROM glucose_readings
			 WHERE user_id = $1`,
			[req.user.id]
		);

		res.status(200).json({
			message: "Glucose report fetched successfully",
			report: result.rows[0]
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			message: "Failed to fetch glucose report"
		});
	}
});

router.get("/daily", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                reading_date,
                slot,
                glucose_value
             FROM glucose_readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, slot`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Daily glucose report fetched successfully",
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch daily report"
        });
    }
});

router.get("/monthly", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                TO_CHAR(reading_date, 'YYYY-MM') AS month,
                COUNT(*) AS total_readings,
                ROUND(AVG(glucose_value), 2) AS average_glucose,
                MIN(glucose_value) AS lowest_glucose,
                MAX(glucose_value) AS highest_glucose
             FROM glucose_readings
             WHERE user_id = $1
             GROUP BY TO_CHAR(reading_date, 'YYYY-MM')
             ORDER BY month DESC`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Monthly report fetched successfully",
            reports: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch monthly report"
        });
    }
});

router.get("/date/:date", authMiddleware, async (req, res) => {
    try {
        const { date } = req.params;

        const result = await pool.query(
            `SELECT *
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY created_at DESC`,
            [req.user.id, date]
        );

        res.status(200).json({
            message: "Date-wise report fetched successfully",
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch date-wise report"
        });
    }
});

router.get("/weekly", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                reading_date,
                COUNT(*) AS total_readings,
                ROUND(AVG(glucose_value), 2) AS average_glucose,
                MIN(glucose_value) AS lowest_glucose,
                MAX(glucose_value) AS highest_glucose
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date >= CURRENT_DATE - INTERVAL '6 days'
             AND reading_date <= CURRENT_DATE
             GROUP BY reading_date
             ORDER BY reading_date`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Weekly report fetched successfully",
            reports: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch weekly report"
        });
    }
});

router.get("/statistics", authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                COUNT(*) FILTER (WHERE glucose_value < 70) AS low_readings,
                COUNT(*) FILTER (WHERE glucose_value BETWEEN 70 AND 180) AS target_range_readings,
                COUNT(*) FILTER (WHERE glucose_value > 180) AS high_readings,
                ROUND(AVG(glucose_value), 2) AS average_glucose
             FROM glucose_readings
             WHERE user_id = $1`,
            [req.user.id]
        );

        res.status(200).json({
            message: "Glucose statistics fetched successfully",
            statistics: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch statistics"
        });
    }
});
router.get("/history/page", authMiddleware, async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = 10;
        const offset = (page - 1) * limit;

        const result = await pool.query(
            `SELECT *
             FROM glucose_readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC
             LIMIT $2 OFFSET $3`,
            [req.user.id, limit, offset]
        );

        res.status(200).json({
            message: "Reading history fetched successfully",
            page,
            limit,
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch reading history"
        });
    }
});
router.get("/assignment", authMiddleware, async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Please select a date"
            });
        }

        // Check valid date format and calendar date
        const parsedDate = new Date(date);

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Please enter a valid date"
            });
        }

        const result = await pool.query(
            `WITH selected_date AS (
                SELECT $2::date AS dt
            ),
            ranges AS (
                SELECT
                    'daily' AS report_type,
                    dt AS start_date,
                    dt AS end_date
                FROM selected_date

                UNION ALL

                SELECT
                    'monthToDate',
                    date_trunc('month', dt)::date,
                    dt
                FROM selected_date

                UNION ALL

                SELECT
                    'monthly',
                    (date_trunc('month', dt) - interval '1 month')::date,
                    (date_trunc('month', dt) - interval '1 day')::date
                FROM selected_date
            )
            SELECT
                r.report_type,
                r.start_date,
                r.end_date,
                COUNT(g.glucose_value)::int AS total_readings,
                ROUND(AVG(g.glucose_value), 1) AS average_glucose,
                MIN(g.glucose_value) AS lowest_glucose,
                MAX(g.glucose_value) AS highest_glucose
            FROM ranges r
            LEFT JOIN glucose_readings g
                ON g.user_id = $1
                AND g.reading_date BETWEEN r.start_date AND r.end_date
            GROUP BY
                r.report_type,
                r.start_date,
                r.end_date`,
            [req.user.id, date]
        );

        const dailyReadings = await pool.query(
            `SELECT
                id,
                reading_date,
                slot,
                glucose_value
             FROM glucose_readings
             WHERE user_id = $1
               AND reading_date = $2::date
             ORDER BY CASE slot
                WHEN 'Morning fasting' THEN 1
                WHEN 'After breakfast' THEN 2
                WHEN 'After lunch' THEN 3
                WHEN 'After dinner' THEN 4
                ELSE 5
             END`,
            [req.user.id, date]
        );

        const reports = {};

        result.rows.forEach((row) => {
            reports[row.report_type] = {
                startDate: row.start_date,
                endDate: row.end_date,
                totalReadings: row.total_readings,
                averageGlucose: row.average_glucose,
                lowestGlucose: row.lowest_glucose,
                highestGlucose: row.highest_glucose
            };
        });

        reports.daily.readings = dailyReadings.rows;

        return res.status(200).json({
            message: "Reports fetched successfully",
            reports
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch reports"
        });
    }
});
module.exports = router;
