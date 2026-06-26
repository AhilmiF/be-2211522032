const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

const STUDENT = {
  name: 'Ahmad Hilmi Fahrezi',
  nim: '2211522032',
};

// Field yang diizinkan dari body request (whitelist sederhana)
function pickFields(body) {
  const { name, origin, roast_level, roast_date, weight_kg, notes } = body;
  return { name, origin, roast_level, roast_date, weight_kg, notes };
}

function validate(data, { partial = false } = {}) {
  const errors = [];
  if (!partial || data.name !== undefined) {
    if (!data.name || typeof data.name !== 'string') {
      errors.push('name wajib diisi (string)');
    }
  }
  if (!partial || data.origin !== undefined) {
    if (!data.origin || typeof data.origin !== 'string') {
      errors.push('origin wajib diisi (string)');
    }
  }
  if (!partial || data.roast_level !== undefined) {
    const allowed = ['Light', 'Medium', 'Dark'];
    if (!data.roast_level || !allowed.includes(data.roast_level)) {
      errors.push('roast_level wajib salah satu dari: Light, Medium, Dark');
    }
  }
  return errors;
}

// GET /coffees - menampilkan seluruh data
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM coffee_roasts ORDER BY id DESC'
    );
    return res.json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve data',
    });
  }
});

// GET /coffees/:id - menampilkan detail data
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM coffee_roasts WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Data not found',
      });
    }

    return res.json({
      status: 'success',
      message: 'Data retrieved successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve data',
    });
  }
});

// POST /coffees - menambahkan data
router.post('/', async (req, res) => {
  try {
    const data = pickFields(req.body);
    const errors = validate(data);

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO coffee_roasts (name, origin, roast_level, roast_date, weight_kg, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.origin,
        data.roast_level,
        data.roast_date || null,
        data.weight_kg || null,
        data.notes || null,
      ]
    );

    const [rows] = await pool.query(
      'SELECT * FROM coffee_roasts WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Data created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create data',
    });
  }
});

// PUT /coffees/:id - mengubah data
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = pickFields(req.body);

    const [existing] = await pool.query(
      'SELECT * FROM coffee_roasts WHERE id = ?',
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Data not found',
      });
    }

    const errors = validate(data, { partial: true });
    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors,
      });
    }

    const current = existing[0];
    const merged = {
      name: data.name ?? current.name,
      origin: data.origin ?? current.origin,
      roast_level: data.roast_level ?? current.roast_level,
      roast_date: data.roast_date ?? current.roast_date,
      weight_kg: data.weight_kg ?? current.weight_kg,
      notes: data.notes ?? current.notes,
    };

    await pool.query(
      `UPDATE coffee_roasts
       SET name = ?, origin = ?, roast_level = ?, roast_date = ?, weight_kg = ?, notes = ?
       WHERE id = ?`,
      [
        merged.name,
        merged.origin,
        merged.roast_level,
        merged.roast_date,
        merged.weight_kg,
        merged.notes,
        id,
      ]
    );

    const [rows] = await pool.query(
      'SELECT * FROM coffee_roasts WHERE id = ?',
      [id]
    );

    return res.json({
      status: 'success',
      message: 'Data updated successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update data',
    });
  }
});

// DELETE /coffees/:id - menghapus data
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query(
      'SELECT * FROM coffee_roasts WHERE id = ?',
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Data not found',
      });
    }

    await pool.query('DELETE FROM coffee_roasts WHERE id = ?', [id]);

    return res.json({
      status: 'success',
      message: 'Data deleted successfully',
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete data',
    });
  }
});

module.exports = router;
