const db = require('./db');

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        const { id } = req.query;

        if (req.method === 'GET') {
            const [messages] = await db.query(`
                SELECT m.*, c.make, c.model 
                FROM messages m 
                LEFT JOIN cars c ON m.car_id = c.id 
                ORDER BY m.created_at DESC
            `);
            return res.json(messages);
        }
        
        if (req.method === 'POST') {
            const { car_id, car_name, name, email, phone, message } = req.body;
            
            if (!name || !email || !message) {
                return res.status(400).json({ error: 'Name, email and message are required' });
            }
            
            await db.query(
                'INSERT INTO messages (car_id, car_name, name, email, phone, message) VALUES (?, ?, ?, ?, ?, ?)',
                [car_id || null, car_name || null, name, email, phone || '', message]
            );
            
            return res.status(201).json({ message: 'Message sent successfully' });
        }
        
        if (req.method === 'PUT' && id) {
            await db.query('UPDATE messages SET is_read = TRUE WHERE id = ?', [id]);
            return res.json({ message: 'Message marked as read' });
        }
        
        if (req.method === 'DELETE' && id) {
            await db.query('DELETE FROM messages WHERE id = ?', [id]);
            return res.json({ message: 'Message deleted successfully' });
        }
        
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        await db.quit();
    }
};
