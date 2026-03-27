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
            if (id) {
                const [cars] = await db.query('SELECT * FROM cars WHERE id = ?', [id]);
                if (cars.length === 0) {
                    return res.status(404).json({ error: 'Car not found' });
                }
                const car = cars[0];
                const [images] = await db.query('SELECT * FROM car_images WHERE car_id = ? ORDER BY sort_order ASC', [id]);
                car.images = images;
                car.image_url = images.find(i => i.is_primary)?.image_url || images[0]?.image_url || null;
                if (car.features && typeof car.features === 'string') {
                    car.features = car.features.split(',').map(f => f.trim()).filter(f => f);
                }
                return res.json(car);
            } else {
                const [cars] = await db.query('SELECT * FROM cars WHERE status = ? ORDER BY created_at DESC', ['available']);
                for (let car of cars) {
                    const [images] = await db.query('SELECT * FROM car_images WHERE car_id = ? ORDER BY sort_order ASC', [car.id]);
                    car.images = images;
                    car.image_url = images.find(i => i.is_primary)?.image_url || images[0]?.image_url || null;
                    if (car.features && typeof car.features === 'string') {
                        car.features = car.features.split(',').map(f => f.trim()).filter(f => f);
                    }
                }
                return res.json(cars);
            }
        }
        
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        await db.quit();
    }
};
