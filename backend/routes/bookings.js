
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


// POST /bookings
router.post('/', async (req, res) => {
    let connection;

    try {
        const {
            customer_name,
            phone,
            email,
            package_id,
            session_date,
            extra_hours = 0,
            location
        } = req.body || {};

       // 1. Validate customer name
const namePattern = /^\p{L}[\p{L}\p{M}\s'-]*$/u;

if (typeof customer_name !== 'string' ||
    customer_name.trim().length < 2 ||
    customer_name.trim().length > 100 ||
    !namePattern.test(customer_name.trim())) {

    return res.status(400).json({
        error: 'Enter a valid customer name using letters only'
    });
}

        // 2. Validate phone
        if (typeof phone !== 'string' ||
            !rules.isValidPhone(phone)) {
            return res.status(400).json({
                error: 'Phone must be 11 digits and start with 01'
            });
        }

        // 3. Validate email if provided
        if (email != null && email !== '' &&
            (typeof email !== 'string' ||
             email.length > 150 ||
             !rules.isValidEmail(email))) {
            return res.status(400).json({
                error: 'Invalid email address'
            });
        }

        // 4. Validate package ID
        if (!Number.isInteger(package_id) ||
            package_id <= 0) {
            return res.status(400).json({
                error: 'Invalid package ID'
            });
        }

        // 5. Validate session date
        if (typeof session_date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(session_date) ||
            !rules.isDateAtLeast2DaysAhead(session_date)) {
            return res.status(400).json({
                error: 'Session date must be at least 2 days ahead'
            });
        }

        const parsedDate = new Date(session_date + 'T00:00:00Z');

        if (isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== session_date) {
            return res.status(400).json({
                error: 'Invalid session date'
            });
        }

        // 6. Validate extra hours
        if (!Number.isInteger(extra_hours) ||
            extra_hours < 0 ||
            extra_hours > 5) {
            return res.status(400).json({
                error: 'Extra hours must be an integer between 0 and 5'
            });
        }

        // 7. Validate location
        if (typeof location !== 'string' ||
            !location.trim() ||
            location.trim().length > 255) {
            return res.status(400).json({
                error: 'Valid location is required'
            });
        }

        // 8. Start transaction
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 9. Get package details
        const [packages] = await connection.query(
            'SELECT id, name, price, hours FROM packages WHERE id = ?',
            [package_id]
        );

        if (packages.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                error: 'Package not found'
            });
        }

        const selectedPackage = packages[0];

        // 10. Calculate total
        const total = rules.calcTotal(
            selectedPackage.price,
            selectedPackage.hours,
            extra_hours
        );

        // 11. Insert booking
        const [result] = await connection.query(
            `INSERT INTO bookings
            (
                package_id,
                package_name,
                customer_name,
                phone,
                email,
                session_date,
                extra_hours,
                location,
                total,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                package_id,
                selectedPackage.name,
                customer_name.trim(),
                phone,
                email || null,
                session_date,
                extra_hours,
                location.trim(),
                total,
                'requested'
            ]
        );

        // 12. Generate booking number
        const bookingId = result.insertId;

        const bookingNumber =
            'BK-' + String(bookingId).padStart(5, '0');

        // 13. Update booking number
        await connection.query(
            'UPDATE bookings SET booking_number = ? WHERE id = ?',
            [bookingNumber, bookingId]
        );

        // 14. Save transaction
        await connection.commit();

        // 15. Return successful response
        res.status(201).json({
            id: bookingId,
            booking_number: bookingNumber,
            total: total,
            status: 'requested',
            message: 'Booking created'
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error(error);

        res.status(500).json({
            error: 'Failed to create booking'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

// PATCH /bookings/:id/status
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        // 1. Validate the new status
        if (!rules.BOOKING_STATUSES.includes(status)) {
            return res.status(400).json({
                error: 'Invalid booking status'
            });
        }

        // 2. Get the current booking
        const [rows] = await pool.query(
            'SELECT * FROM bookings WHERE id = ?',
            [id]
        );

        // 3. Check if booking exists
        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        const booking = rows[0];

        // 4. Check cancellation rules
        if (status === 'cancelled' &&
            !rules.CANCELLABLE_STATUSES.includes(booking.status)) {
            return res.status(409).json({
                error: 'This booking cannot be cancelled'
            });
        }

        // 5. Update booking status
        const [result] = await pool.query(
            `UPDATE bookings SET status = ?
             WHERE id = ? AND status = ?`,
            [status, id, booking.status]
        );

        if (result.affectedRows === 0) {
            return res.status(409).json({
                error: 'Booking changed or no longer exists'
            });
        }

        // 6. Get updated booking
        const [updatedRows] = await pool.query(
            'SELECT * FROM bookings WHERE id = ?',
            [id]
        );

        // 7. Return updated booking
        res.status(200).json(updatedRows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to update booking status'
        });
    }
});

// DELETE /bookings/:id
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Delete the booking
        const [result] = await pool.query(
            'DELETE FROM bookings WHERE id = ?',
            [id]
        );

        // Check if booking exists
        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Return success response
        res.status(200).json({
            message: 'Booking deleted'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to delete booking'
        });
    }
});

   module.exports = router;
