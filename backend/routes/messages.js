// Member 4 - owner of this file. Only Member 4 edits it.
// Contract: ../docs/API_CONTRACT.md
// Reminder: define fixed paths (e.g. '/') BEFORE '/:id' routes.
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// Columns of one message, in the shape the contract promises
const BASE_SELECT = 'SELECT id, name, email, message, is_read, created_at FROM messages';

// Letters (English or Arabic), spaces, hyphens and apostrophes; must start with a letter
const NAME_REGEX = /^\p{L}[\p{L}\p{M}\s'-]*$/u;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
const MAX_MESSAGE_LENGTH = 1000;

const badRequest = (res, details) =>
  res.status(400).json({ error: 'Validation failed', details });

function isStrictEmail(email) {
  if (!rules.isValidEmail(email) || !EMAIL_REGEX.test(email)) return false;
  if (email.includes('..') || email.startsWith('.') || email.includes('.@')) return false;
  return true;
}

function parseId(raw) {
  return /^\d+$/.test(String(raw)) && Number(raw) > 0 ? Number(raw) : null;
}

// Reads and checks the request body. Returns { data, details }.
function validateMessage(body) {
  const b = body || {};
  const details = [];

  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim() : '';
  const message = typeof b.message === 'string' ? b.message.trim() : '';

  if (typeof b.name !== 'string' || !name) {
    details.push('Name is required');
  } else if (name.length < 2) {
    details.push('Name must be at least 2 characters');
  } else if (name.length > 100) {
    details.push('Name must be 100 characters or fewer');
  } else if (!NAME_REGEX.test(name)) {
    details.push('Name must contain letters only');
  }

  if (typeof b.email !== 'string' || !email) {
    details.push('Email is required');
  } else if (email.length > 150) {
    details.push('Email must be 150 characters or fewer');
  } else if (!isStrictEmail(email)) {
    details.push('Email is not valid');
  }

  if (typeof b.message !== 'string' || !message) {
    details.push('Message is required');
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    details.push(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer`);
  }

  return { data: { name, email, message }, details };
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
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid message id' });

    const [result] = await pool.query('UPDATE messages SET is_read = 1 WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
    res.json(await findMessage(id));
  } catch (err) {
    next(err);
  }
});

// DELETE /messages/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid message id' });

    const [result] = await pool.query('DELETE FROM messages WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
