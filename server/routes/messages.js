const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
    try {
        const [messages] = await pool.query(
            `SELECT m.*, c.make, c.model 
             FROM messages m 
             LEFT JOIN cars c ON m.car_id = c.id 
             ORDER BY m.created_at DESC`
        );
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { car_id, car_name, name, email, phone, message } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Name, email and message are required' });
        }
        
        const [result] = await pool.query(
            'INSERT INTO messages (car_id, car_name, name, email, phone, message) VALUES (?, ?, ?, ?, ?, ?)',
            [car_id || null, car_name || null, name, email, phone || '', message]
        );
        
        res.status(201).json({ id: result.insertId, message: 'Message sent successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id/read', authMiddleware, async (req, res) => {
    try {
        await pool.query('UPDATE messages SET is_read = TRUE WHERE id = ?', [req.params.id]);
        res.json({ message: 'Message marked as read' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM messages WHERE id = ?', [req.params.id]);
        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
