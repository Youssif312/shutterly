// Member 5 - owner of this file. Only Member 5 edits it.
// Contract: ../docs/API_CONTRACT.md
// Reminder: define fixed paths (e.g. '/form-options') BEFORE '/:id' routes.
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// Portfolio image shape: { id, photographer_id, photographer_name, image_url, category }
const SELECT_IMAGE = `
  SELECT pi.id, pi.photographer_id, p.name AS photographer_name, pi.image_url, pi.category
  FROM portfolio_images pi
  JOIN photographers p ON p.id = pi.photographer_id`;

// GET /portfolio?category=   (category optional)
router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    if (category && !rules.CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: 'Invalid category',
        details: [`category must be one of: ${rules.CATEGORIES.join(', ')}`]
      });
    }
    let sql = SELECT_IMAGE;
    const params = [];
    if (category) {
      sql += ' WHERE pi.category = ?';
      params.push(category);
    }
    sql += ' ORDER BY pi.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /portfolio/form-options  -> { photographers: [{id, name}], categories: [...] }
// Must stay BEFORE any '/:id' route
router.get('/form-options', async (req, res, next) => {
  try {
    const [photographers] = await pool.query(
      'SELECT id, name FROM photographers ORDER BY name'
    );
    res.json({ photographers, categories: rules.CATEGORIES });
  } catch (err) {
    next(err);
  }
});

// POST /portfolio  { photographer_id, image_url, category } -> 201 Portfolio image
router.post('/', async (req, res, next) => {
  try {
    const { photographer_id, image_url, category } = req.body || {};
    const details = [];

    const photographerId = Number(photographer_id);
    if (!Number.isInteger(photographerId) || photographerId < 1) {
      details.push('photographer_id is required');
    }
    const url = String(image_url ?? '').trim();
    if (!url) {
      details.push('image_url is required');
    } else if (!/^https?:\/\/\S+$/i.test(url)) {
      details.push('image_url must be a link starting with http:// or https://');
    }
    if (!rules.CATEGORIES.includes(category)) {
      details.push(`category must be one of: ${rules.CATEGORIES.join(', ')}`);
    }
    if (details.length) {
      return res.status(400).json({ error: 'Validation failed', details });
    }

    // Photographer must exist
    const [found] = await pool.query('SELECT id FROM photographers WHERE id = ?', [photographerId]);
    if (found.length === 0) {
      return res.status(400).json({ error: 'Validation failed', details: ['Photographer not found'] });
    }

    const [result] = await pool.query(
      'INSERT INTO portfolio_images (photographer_id, image_url, category) VALUES (?, ?, ?)',
      [photographerId, url, category]
    );
    const [[image]] = await pool.query(`${SELECT_IMAGE} WHERE pi.id = ?`, [result.insertId]);
    res.status(201).json(image);
  } catch (err) {
    next(err);
  }
});

// DELETE /portfolio/:id -> { message: "Image deleted" }
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM portfolio_images WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }
    res.json({ message: 'Image deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
