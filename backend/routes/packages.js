// Member 1 - owner of this file. Only Member 1 edits it.
// Contract: ../docs/API_CONTRACT.md
// Reminder: define fixed paths (e.g. '/form-options') BEFORE '/:id' routes.
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// Shared SELECT: a package plus its photographer's name (cross-feature data comes from a JOIN)
const BASE_SELECT = `
  SELECT p.id, p.photographer_id, ph.name AS photographer_name, p.name, p.description,
         p.category, p.price, p.hours, p.image_url
  FROM packages p
  JOIN photographers ph ON ph.id = p.photographer_id`;

const badRequest = (res, details) =>
  res.status(400).json({ error: 'Validation failed', details });

// Reads and checks the request body. Returns { data, details }.
function validatePackage(body) {
  const b = body || {};
  const data = {
    photographer_id: Number(b.photographer_id),
    name: String(b.name ?? '').trim(),
    description: String(b.description ?? '').trim(),
    category: b.category,
    price: Number(b.price),
    hours: Number(b.hours),
    image_url: String(b.image_url ?? '').trim()
  };
  const details = [];
  if (!Number.isInteger(data.photographer_id) || data.photographer_id < 1) details.push('Photographer is required');
  if (!data.name) details.push('Name is required');
  else if (data.name.length > 150) details.push('Name must be 150 characters or fewer');
  if (!rules.CATEGORIES.includes(data.category)) details.push(`Category must be one of: ${rules.CATEGORIES.join(', ')}`);
  if (!(data.price > 0)) details.push('Price must be greater than 0');
  else if (data.price > 99999999.99) details.push('Price is too large');
  if (!Number.isInteger(data.hours) || data.hours < 1) details.push('Hours must be a whole number of at least 1');
  if (data.image_url.length > 500) details.push('Image URL must be 500 characters or fewer');
  return { data, details };
}

async function photographerExists(id) {
  const [rows] = await pool.query('SELECT id FROM photographers WHERE id = ?', [id]);
  return rows.length > 0;
}

async function findPackage(id) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE p.id = ?`, [id]);
  return rows[0] || null;
}

// GET /packages?category=&min_price=&max_price=&search=
router.get('/', async (req, res, next) => {
  try {
    const { category, min_price, max_price, search } = req.query;
    const where = [];
    const params = [];

    if (category) {
      if (!rules.CATEGORIES.includes(category)) return badRequest(res, ['Unknown category']);
      where.push('p.category = ?');
      params.push(category);
    }
    if (min_price !== undefined && min_price !== '') {
      if (isNaN(Number(min_price))) return badRequest(res, ['min_price must be a number']);
      where.push('p.price >= ?');
      params.push(Number(min_price));
    }
    if (max_price !== undefined && max_price !== '') {
      if (isNaN(Number(max_price))) return badRequest(res, ['max_price must be a number']);
      where.push('p.price <= ?');
      params.push(Number(max_price));
    }
    if (search && String(search).trim()) {
      where.push('(p.name LIKE ? OR p.description LIKE ?)');
      const like = `%${String(search).trim()}%`;
      params.push(like, like);
    }

    const sql = `${BASE_SELECT}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY p.id`;
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /packages/form-options  (must stay above '/:id')
router.get('/form-options', async (req, res, next) => {
  try {
    const [photographers] = await pool.query('SELECT id, name FROM photographers ORDER BY name');
    res.json({ photographers, categories: rules.CATEGORIES });
  } catch (err) {
    next(err);
  }
});

// GET /packages/:id
router.get('/:id', async (req, res, next) => {
  try {
    const pkg = await findPackage(req.params.id);
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
});

// POST /packages
router.post('/', async (req, res, next) => {
  try {
    const { data, details } = validatePackage(req.body);
    if (details.length) return badRequest(res, details);
    if (!(await photographerExists(data.photographer_id))) {
      return badRequest(res, ['Photographer does not exist']);
    }
    const [result] = await pool.query(
      `INSERT INTO packages (photographer_id, name, description, category, price, hours, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.photographer_id, data.name, data.description, data.category, data.price, data.hours, data.image_url]
    );
    res.status(201).json(await findPackage(result.insertId));
  } catch (err) {
    next(err);
  }
});

// PUT /packages/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!(await findPackage(id))) return res.status(404).json({ error: 'Package not found' });

    const { data, details } = validatePackage(req.body);
    if (details.length) return badRequest(res, details);
    if (!(await photographerExists(data.photographer_id))) {
      return badRequest(res, ['Photographer does not exist']);
    }
    await pool.query(
      `UPDATE packages
       SET photographer_id = ?, name = ?, description = ?, category = ?, price = ?, hours = ?, image_url = ?
       WHERE id = ?`,
      [data.photographer_id, data.name, data.description, data.category, data.price, data.hours, data.image_url, id]
    );
    res.json(await findPackage(id));
  } catch (err) {
    next(err);
  }
});

// DELETE /packages/:id
// Bookings are kept: the foreign key sets bookings.package_id to NULL and
// bookings.package_name still holds the name (see schema.sql / TEAM_RULES.md).
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM packages WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Package not found' });
    res.json({ message: 'Package deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
