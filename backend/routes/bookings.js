
// Member 2 - Bookings

const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// GET /bookings/package-options
router.get('/package-options', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, price, hours FROM packages'
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to load package options'
        });
    }
});




// GET /bookings
router.get('/', async (req, res) => {
    try {
        const { search, status } = req.query;

        let sql = 'SELECT * FROM bookings WHERE 1=1';
        const params = [];

        // Search by phone or email
        if (search) {
            sql += ' AND (phone LIKE ? OR email LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        // Filter by booking status
        if (status) {
            if (!rules.BOOKING_STATUSES.includes(status)) {
                return res.status(400).json({
                    error: 'Invalid booking status'
                });
            }

            sql += ' AND status = ?';
            params.push(status);
        }

        // Newest bookings first
        sql += ' ORDER BY created_at DESC, id DESC';

        const [rows] = await pool.query(sql, params);

        res.status(200).json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to load bookings'
        });
    }
});

// GET /bookings/:id
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(
            'SELECT * FROM bookings WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to load booking'
        });
    }
});
   module.exports = router;
