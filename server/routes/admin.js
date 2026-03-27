const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/database');

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        
        const [admins] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
        
        if (admins.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const admin = admins[0];
        const isValid = await bcrypt.compare(password, admin.password_hash);
        
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;
        
        res.json({ message: 'Login successful', username: admin.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

router.get('/check', (req, res) => {
    if (req.session.adminId) {
        res.json({ authenticated: true, username: req.session.adminUsername });
    } else {
        res.json({ authenticated: false });
    }
});

router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        
        const passwordHash = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, passwordHash]);
        
        res.status(201).json({ message: 'Admin registered successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/stats', async (req, res) => {
    try {
        if (!req.session.adminId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const [carCount] = await pool.query('SELECT COUNT(*) as count FROM cars');
        const [messageCount] = await pool.query('SELECT COUNT(*) as count FROM messages WHERE is_read = FALSE');
        const [availableCars] = await pool.query('SELECT COUNT(*) as count FROM cars WHERE status = ?', ['available']);
        
        res.json({
            totalCars: carCount[0].count,
            unreadMessages: messageCount[0].count,
            availableCars: availableCars[0].count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/change-password', async (req, res) => {
    try {
        if (!req.session.adminId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const { currentPassword, newPassword } = req.body;
        
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current and new password are required' });
        }
        
        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters' });
        }
        
        const [admins] = await pool.query('SELECT * FROM admins WHERE id = ?', [req.session.adminId]);
        
        if (admins.length === 0) {
            return res.status(404).json({ error: 'Admin not found' });
        }
        
        const admin = admins[0];
        const isValid = await bcrypt.compare(currentPassword, admin.password_hash);
        
        if (!isValid) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }
        
        const newPasswordHash = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [newPasswordHash, req.session.adminId]);
        
        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
