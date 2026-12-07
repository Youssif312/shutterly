// Member 5 - owner of this file. Only Member 5 edits it.
// Contract: ../docs/API_CONTRACT.md
// Reminder: define fixed paths (e.g. '/') BEFORE '/:id' routes.
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// GET /stats
// { photographers_count, bookings_this_month, upcoming_sessions, income, latest_bookings: [Booking x5] }
// Definitions come from docs/TEAM_RULES.md
router.get('/', async (req, res, next) => {
  try {
    // 1) Number of photographers
    const [[photographers]] = await pool.query(
      'SELECT COUNT(*) AS count FROM photographers'
    );

    // 2) Bookings created this month (any status)
    const [[thisMonth]] = await pool.query(
      `SELECT COUNT(*) AS count FROM bookings
       WHERE YEAR(created_at) = YEAR(CURDATE())
         AND MONTH(created_at) = MONTH(CURDATE())`
    );

    // 3) Upcoming sessions: date today or later, still requested/confirmed
    const [[upcoming]] = await pool.query(
      `SELECT COUNT(*) AS count FROM bookings
       WHERE session_date >= CURDATE() AND status IN (?)`,
      [rules.CANCELLABLE_STATUSES] // ['requested', 'confirmed']
    );

    // 4) Income: SUM(total) of every booking that is not cancelled
    //    COALESCE turns NULL (no bookings) into 0
    const [[income]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS total FROM bookings
       WHERE status <> 'cancelled'`
    );

    // 5) Latest 5 bookings, newest first (full Booking shape)
    const [latest] = await pool.query(
      `SELECT id, booking_number, package_id, package_name, customer_name, phone, email,
              session_date, extra_hours, location, total, status, created_at
       FROM bookings
       ORDER BY created_at DESC, id DESC
       LIMIT 5`
    );

    res.json({
      photographers_count: photographers.count,
      bookings_this_month: thisMonth.count,
      upcoming_sessions: upcoming.count,
      income: Number(income.total),
      latest_bookings: latest
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
