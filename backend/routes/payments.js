const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all payments
router.get('/', async (req, res) => {
  try {
    let query, params;
    
    if (req.userRole === 'admin') {
      query = `SELECT pay.*, pkg.client_id, c.name as client_name 
       FROM payments pay
       LEFT JOIN packages pkg ON pay.package_id = pkg.id
       LEFT JOIN clients c ON pkg.client_id = c.id
       ORDER BY pay.payment_date DESC`;
      params = [];
    } else {
      query = `SELECT pay.*, pkg.client_id, c.name as client_name 
       FROM payments pay
       LEFT JOIN packages pkg ON pay.package_id = pkg.id
       LEFT JOIN clients c ON pkg.client_id = c.id
       WHERE c.user_id = $1
       ORDER BY pay.payment_date DESC`;
      params = [req.userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get payments by package
router.get('/package/:packageId', async (req, res) => {
  try {
    const { packageId } = req.params;
    const result = await pool.query(
      'SELECT * FROM payments WHERE package_id = $1 ORDER BY payment_date DESC',
      [packageId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single payment
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM payments WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create payment
router.post('/', async (req, res) => {
  try {
    const { package_id, amount, payment_method, status, receipt_note } = req.body;
    
    const result = await pool.query(
      `INSERT INTO payments (package_id, amount, payment_method, status, receipt_note) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [package_id, amount, payment_method, status || 'unpaid', receipt_note]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, payment_method, status, receipt_note } = req.body;
    
    const result = await pool.query(
      `UPDATE payments 
       SET amount = $1, payment_method = $2, status = $3, receipt_note = $4
       WHERE id = $5 
       RETURNING *`,
      [amount, payment_method, status, receipt_note, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete payment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM payments WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
