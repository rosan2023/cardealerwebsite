const db = require('../db');

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const [carCount] = await db.query('SELECT COUNT(*) as count FROM cars');
        const [messageCount] = await db.query('SELECT COUNT(*) as count FROM messages WHERE is_read = FALSE');
        const [availableCars] = await db.query('SELECT COUNT(*) as count FROM cars WHERE status = ?', ['available']);
        
        return res.json({
            totalCars: carCount[0].count,
            unreadMessages: messageCount[0].count,
            availableCars: availableCars[0].count
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        await db.quit();
    }
};
