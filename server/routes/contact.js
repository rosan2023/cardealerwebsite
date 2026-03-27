const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

router.get('/', async (req, res) => {
    try {
        const [info] = await pool.query('SELECT * FROM contact_info LIMIT 1');
        if (info.length === 0) {
            return res.json({});
        }
        res.json(info[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/', authMiddleware, async (req, res) => {
    try {
        const { company_name, address, phone, email, whatsapp, operating_hours, map_embed } = req.body;
        
        const [existing] = await pool.query('SELECT id FROM contact_info LIMIT 1');
        
        if (existing.length === 0) {
            await pool.query(
                'INSERT INTO contact_info (company_name, address, phone, email, whatsapp, operating_hours, map_embed) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [company_name, address, phone, email, whatsapp, operating_hours, map_embed]
            );
        } else {
            await pool.query(
                'UPDATE contact_info SET company_name = ?, address = ?, phone = ?, email = ?, whatsapp = ?, operating_hours = ?, map_embed = ? WHERE id = ?',
                [company_name, address, phone, email, whatsapp, operating_hours, map_embed, existing[0].id]
            );
        }
        
        res.json({ message: 'Contact info updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
