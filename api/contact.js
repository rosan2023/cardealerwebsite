const db = require('./db');

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        if (req.method === 'GET') {
            const [info] = await db.query('SELECT * FROM contact_info LIMIT 1');
            if (info.length === 0) {
                return res.json({});
            }
            return res.json(info[0]);
        }
        
        if (req.method === 'PUT') {
            const { company_name, address, phone, email, whatsapp, operating_hours, map_embed } = req.body;
            
            const [existing] = await db.query('SELECT id FROM contact_info LIMIT 1');
            
            if (existing.length === 0) {
                await db.query(
                    'INSERT INTO contact_info (company_name, address, phone, email, whatsapp, operating_hours, map_embed) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [company_name, address, phone, email, whatsapp, operating_hours, map_embed]
                );
            } else {
                await db.query(
                    'UPDATE contact_info SET company_name = ?, address = ?, phone = ?, email = ?, whatsapp = ?, operating_hours = ?, map_embed = ? WHERE id = ?',
                    [company_name, address, phone, email, whatsapp, operating_hours, map_embed, existing[0].id]
                );
            }
            
            return res.json({ message: 'Contact info updated successfully' });
        }
        
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        await db.quit();
    }
};
