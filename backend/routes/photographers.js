
const express = require('express');
const pool = require('../db');
const rules = require('../lib/rules');

const router = express.Router();

// 1. Get all photographers
router.get('/', async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, bio, email, phone, photo_url FROM photographers'
        );

        res.status(200).json(rows);
    } catch (err) {
        next(err);
    }
});

// 2. Get photographer packages
router.get('/:id/packages', async (req, res, next) => {
    try {
        const id = req.params.id;

        const [photographers] = await pool.query(
            'SELECT id FROM photographers WHERE id = ?', [id]
        );

        if (photographers.length === 0) {
            return res.status(404).json({
                error: 'Photographer not found'
            });
        }

        const [packages] = await pool.query(
            `SELECT p.id, p.photographer_id,
             ph.name AS photographer_name,
             p.name, p.description, p.category,
             p.price, p.hours, p.image_url
             FROM packages p
             JOIN photographers ph ON p.photographer_id = ph.id
             WHERE p.photographer_id = ?`,
            [id]
        );

        res.status(200).json(packages);
    } catch (err) {
        next(err);
    }
});

// 3. Create photographer
router.post('/', async (req, res, next) => {
    try {
        const { name, bio, email, phone, photo_url } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Name is required'
            });
        }

        if (email && !rules.isValidEmail(email)) {
            return res.status(400).json({
                error: 'Invalid email'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO photographers
             (name, bio, email, phone, photo_url)
             VALUES (?, ?, ?, ?, ?)`,
            [
                name.trim(),
                bio || null,
                email || null,
                phone || null,
                photo_url || null
            ]
        );

        const [rows] = await pool.query(
            `SELECT id, name, bio, email, phone, photo_url
             FROM photographers WHERE id = ?`,
            [result.insertId]
        );

        res.status(201).json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// 4. Update photographer
router.put('/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const { name, bio, email, phone, photo_url } = req.body;

        const [photographers] = await pool.query(
            'SELECT id FROM photographers WHERE id = ?', [id]
        );

        if (photographers.length === 0) {
            return res.status(404).json({
                error: 'Photographer not found'
            });
        }

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Name is required'
            });
        }

        if (email && !rules.isValidEmail(email)) {
            return res.status(400).json({
                error: 'Invalid email'
            });
        }

        await pool.query(
            `UPDATE photographers
             SET name = ?, bio = ?, email = ?,
             phone = ?, photo_url = ?
             WHERE id = ?`,
            [
                name.trim(),
                bio || null,
                email || null,
                phone || null,
                photo_url || null,
                id
            ]
        );

        const [rows] = await pool.query(
            `SELECT id, name, bio, email, phone, photo_url
             FROM photographers WHERE id = ?`,
            [id]
        );

        res.status(200).json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// 5. Delete photographer
router.delete('/:id', async (req, res, next) => {
    try {
        const id = req.params.id;

        const [photographers] = await pool.query(
            'SELECT id FROM photographers WHERE id = ?', [id]
        );

        if (photographers.length === 0) {
            return res.status(404).json({
                error: 'Photographer not found'
            });
        }

        const [packages] = await pool.query(
            'SELECT id FROM packages WHERE photographer_id = ?', [id]
        );

        if (packages.length > 0) {
            return res.status(409).json({
                error: 'Photographer has packages'
            });
        }

        await pool.query(
            'DELETE FROM photographers WHERE id = ?', [id]
        );

        res.status(200).json({
            message: 'Photographer deleted'
        });
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                error: 'Photographer has packages'
            });
        }

        next(err);
    }
});

module.exports = router;
