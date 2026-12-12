// Member 4 - owner of this file. Only Member 4 edits it.
// Contract: ../docs/API_CONTRACT.md
// Reminder: define fixed paths (e.g. '/') BEFORE '/:id' routes.
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// Columns of one message, in the shape the contract promises
const BASE_SELECT = 'SELECT id, name, email, message, is_read, created_at FROM messages';

const badRequest = (res, details) =>
  res.status(400).json({ error: 'Validation failed', details });

// Reads and checks the request body. Returns { data, details }.
function validateMessage(body) {
  const b = body || {};
  const data = {
    name: String(b.name ?? '').trim(),
    email: String(b.email ?? '').trim(),
    message: String(b.message ?? '').trim()
  };
  const details = [];
  if (!data.name) details.push('Name is required');
  else if (data.name.length > 100) details.push('Name must be 100 characters or fewer');
  if (!data.email) details.push('Email is required');
  else if (!rules.isValidEmail(data.email)) details.push('Email is not valid');
  else if (data.email.length > 150) details.push('Email must be 150 characters or fewer');
  if (!data.message) details.push('Message is required');
  return { data, details };
}

async function findMessage(id) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE id = ?`, [id]);
  return rows[0] || null;
}

// GET /messages            all messages, newest first
// GET /messages?unread=1   only the messages not read yet
router.get('/', async (req, res, next) => {
  try {
    const onlyUnread = req.query.unread === '1';
    const sql = `${BASE_SELECT}${onlyUnread ? ' WHERE is_read = 0' : ''} ORDER BY created_at DESC, id DESC`;
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /messages   body: { name, email, message }
router.post('/', async (req, res, next) => {
  try {
    const { data, details } = validateMessage(req.body);
    if (details.length) return badRequest(res, details);

    const [result] = await pool.query(
      'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
      [data.name, data.email, data.message]
    );
    res.status(201).json({ id: result.insertId, message: 'Message sent' });
  } catch (err) {
    next(err);
  }
});

// PATCH /messages/:id   marks the message as read, returns the updated message
router.patch('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('UPDATE messages SET is_read = 1 WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
    res.json(await findMessage(req.params.id));
  } catch (err) {
    next(err);
  }
});

// DELETE /messages/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM messages WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
