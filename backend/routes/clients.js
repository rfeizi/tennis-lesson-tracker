const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all clients
router.get('/', async (req, res) => {
  try {
    let query, params;
    
    if (req.userRole === 'admin') {
      query = 'SELECT * FROM clients ORDER BY created_at DESC';
      params = [];
    } else {
      query = 'SELECT * FROM clients WHERE user_id = $1 ORDER BY created_at DESC';
      params = [req.userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single client
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let query, params;
    
    if (req.userRole === 'admin') {
      query = 'SELECT * FROM clients WHERE id = $1';
      params = [id];
    } else {
      query = 'SELECT * FROM clients WHERE id = $1 AND user_id = $2';
      params = [id, req.userId];
    }
    
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create client
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, level, goals, notes } = req.body;
    
    const result = await pool.query(
      `INSERT INTO clients (user_id, name, email, phone, level, goals, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [req.userId, name, email, phone, level, goals, notes]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update client
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, level, goals, notes } = req.body;
    
    let query, params;
    
    if (req.userRole === 'admin') {
      query = `UPDATE clients 
       SET name = $1, email = $2, phone = $3, level = $4, goals = $5, notes = $6, updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 
       RETURNING *`;
      params = [name, email, phone, level, goals, notes, id];
    } else {
      query = `UPDATE clients 
       SET name = $1, email = $2, phone = $3, level = $4, goals = $5, notes = $6, updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 AND user_id = $8
       RETURNING *`;
      params = [name, email, phone, level, goals, notes, id, req.userId];
    }
    
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete client
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let query, params;
    
    if (req.userRole === 'admin') {
      query = 'DELETE FROM clients WHERE id = $1 RETURNING *';
      params = [id];
    } else {
      query = 'DELETE FROM clients WHERE id = $1 AND user_id = $2 RETURNING *';
      params = [id, req.userId];
    }
    
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
