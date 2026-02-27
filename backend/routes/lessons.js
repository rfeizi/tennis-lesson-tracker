const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all lessons
router.get('/', async (req, res) => {
  try {
    let query, params;
    
    if (req.userRole === 'admin') {
      query = `SELECT l.*, c.name as client_name 
       FROM lessons l 
       LEFT JOIN clients c ON l.client_id = c.id 
       ORDER BY l.lesson_date DESC`;
      params = [];
    } else {
      query = `SELECT l.*, c.name as client_name 
       FROM lessons l 
       LEFT JOIN clients c ON l.client_id = c.id 
       WHERE c.user_id = $1
       ORDER BY l.lesson_date DESC`;
      params = [req.userId];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get lessons by client
router.get('/client/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const result = await pool.query(
      'SELECT * FROM lessons WHERE client_id = $1 ORDER BY lesson_date DESC',
      [clientId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single lesson
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT l.*, c.name as client_name 
       FROM lessons l 
       LEFT JOIN clients c ON l.client_id = c.id 
       WHERE l.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create lesson
router.post('/', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { 
      client_id, 
      package_id, 
      lesson_date, 
      location, 
      court, 
      lesson_type, 
      drills, 
      focus_areas, 
      next_session_plan,
      status 
    } = req.body;
    
    await client.query('BEGIN');
    
    // Create lesson
    const lessonResult = await client.query(
      `INSERT INTO lessons 
       (client_id, package_id, lesson_date, location, court, lesson_type, drills, focus_areas, next_session_plan, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [client_id, package_id, lesson_date, location, court, lesson_type, drills, focus_areas, next_session_plan, status || 'scheduled']
    );
    
    // If package_id is provided and status is 'completed', decrement credits
    if (package_id && status === 'completed') {
      await client.query(
        'UPDATE packages SET remaining_credits = GREATEST(remaining_credits - 1, 0) WHERE id = $1',
        [package_id]
      );
    }
    
    await client.query('COMMIT');
    res.status(201).json(lessonResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// Update lesson
router.put('/:id', async (req, res) => {
  const dbClient = await pool.connect();
  
  try {
    const { id } = req.params;
    const { 
      lesson_date, 
      location, 
      court, 
      lesson_type, 
      drills, 
      focus_areas, 
      next_session_plan,
      status,
      package_id
    } = req.body;
    
    await dbClient.query('BEGIN');
    
    // Get current lesson status
    const currentLesson = await dbClient.query('SELECT status, package_id FROM lessons WHERE id = $1', [id]);
    
    if (currentLesson.rows.length === 0) {
      await dbClient.query('ROLLBACK');
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    const oldStatus = currentLesson.rows[0].status;
    const oldPackageId = currentLesson.rows[0].package_id;
    
    // Update lesson
    const result = await dbClient.query(
      `UPDATE lessons 
       SET lesson_date = $1, location = $2, court = $3, lesson_type = $4, 
           drills = $5, focus_areas = $6, next_session_plan = $7, status = $8, package_id = $9
       WHERE id = $10 
       RETURNING *`,
      [lesson_date, location, court, lesson_type, drills, focus_areas, next_session_plan, status, package_id, id]
    );
    
    // Handle credit changes
    if (oldStatus !== 'completed' && status === 'completed' && package_id) {
      // Decrement credits when marking as completed
      await dbClient.query(
        'UPDATE packages SET remaining_credits = GREATEST(remaining_credits - 1, 0) WHERE id = $1',
        [package_id]
      );
    } else if (oldStatus === 'completed' && status !== 'completed' && oldPackageId) {
      // Increment credits when unmarking as completed
      await dbClient.query(
        'UPDATE packages SET remaining_credits = remaining_credits + 1 WHERE id = $1',
        [oldPackageId]
      );
    }
    
    await dbClient.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await dbClient.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    dbClient.release();
  }
});

// Delete lesson
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    
    await client.query('BEGIN');
    
    // Get lesson details before deleting
    const lessonResult = await client.query('SELECT status, package_id FROM lessons WHERE id = $1', [id]);
    
    if (lessonResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    const { status, package_id } = lessonResult.rows[0];
    
    // If lesson was completed, restore credit
    if (status === 'completed' && package_id) {
      await client.query(
        'UPDATE packages SET remaining_credits = remaining_credits + 1 WHERE id = $1',
        [package_id]
      );
    }
    
    // Delete lesson
    await client.query('DELETE FROM lessons WHERE id = $1', [id]);
    
    await client.query('COMMIT');
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

module.exports = router;
