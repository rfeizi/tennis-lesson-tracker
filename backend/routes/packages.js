const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all packages
router.get('/', async (req, res) => {
  try {
    let query, params;
    
    if (req.userRole === 'admin') {
      query = `SELECT p.*, c.name as client_name 
       FROM packages p 
       LEFT JOIN clients c ON p.client_id = c.id 
       ORDER BY p.purchased_date DESC`;
      params = [];
    } else {
      query = `SELECT p.*, c.name as client_name 
       FROM packages p 
       LEFT JOIN clients c ON p.client_id = c.id 
       WHERE c.user_id = $1
       ORDER BY p.purchased_date DESC`;
      params = [req.userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get packages by client
router.get('/client/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    let query, params;
    
    if (req.userRole === 'admin') {
      query = 'SELECT * FROM packages WHERE client_id = $1 ORDER BY purchased_date DESC';
      params = [clientId];
    } else {
      query = `SELECT p.* FROM packages p
       LEFT JOIN clients c ON p.client_id = c.id
       WHERE p.client_id = $1 AND c.user_id = $2
       ORDER BY p.purchased_date DESC`;
      params = [clientId, req.userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single package
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let query, params;
    
    if (req.userRole === 'admin') {
      query = `SELECT p.*, c.name as client_name 
       FROM packages p 
       LEFT JOIN clients c ON p.client_id = c.id 
       WHERE p.id = $1`;
      params = [id];
    } else {
      query = `SELECT p.*, c.name as client_name 
       FROM packages p 
       LEFT JOIN clients c ON p.client_id = c.id 
       WHERE p.id = $1 AND c.user_id = $2`;
      params = [id, req.userId];
    }
    
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create package
router.post('/', async (req, res) => {
  try {
    const { client_id, package_size, price, notes } = req.body;
    
    const result = await pool.query(
      `INSERT INTO packages (client_id, package_size, price, remaining_credits, notes) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [client_id, package_size, price, package_size, notes]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update package
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { package_size, price, remaining_credits, notes } = req.body;
    
    const result = await pool.query(
      `UPDATE packages 
       SET package_size = $1, price = $2, remaining_credits = $3, notes = $4
       WHERE id = $5 
       RETURNING *`,
      [package_size, price, remaining_credits, notes, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Decrement package credits
router.post('/:id/decrement', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `UPDATE packages 
       SET remaining_credits = GREATEST(remaining_credits - 1, 0)
       WHERE id = $1 
       RETURNING *`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete package
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM packages WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }
    
    res.json({ message: 'Package deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
