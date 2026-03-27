const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

async function getCarImages(carId) {
    const [images] = await pool.query(
        'SELECT * FROM car_images WHERE car_id = ? ORDER BY sort_order ASC',
        [carId]
    );
    return images;
}

router.get('/', async (req, res) => {
    try {
        const [cars] = await pool.query(
            'SELECT * FROM cars WHERE status = ? ORDER BY created_at DESC',
            ['available']
        );
        
        for (let car of cars) {
            const images = await getCarImages(car.id);
            car.images = images;
            car.image_url = images.length > 0 ? images.find(i => i.is_primary)?.image_url || images[0].image_url : null;
            if (car.features && typeof car.features === 'string') {
                car.features = car.features.split(',').map(f => f.trim()).filter(f => f);
            }
        }
        
        res.json(cars);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [cars] = await pool.query('SELECT * FROM cars WHERE id = ?', [req.params.id]);
        if (cars.length === 0) {
            return res.status(404).json({ error: 'Car not found' });
        }
        const car = cars[0];
        const images = await getCarImages(car.id);
        car.images = images;
        car.image_url = images.length > 0 ? images.find(i => i.is_primary)?.image_url || images[0].image_url : null;
        if (car.features && typeof car.features === 'string') {
            car.features = car.features.split(',').map(f => f.trim()).filter(f => f);
        }
        res.json(car);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', authMiddleware, async (req, res) => {
    try {
        const { make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, features, status, images } = req.body;
        
        const featuresText = Array.isArray(features) ? features.join(', ') : (features || '');
        
        const [result] = await pool.query(
            `INSERT INTO cars (make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, features, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, featuresText, status || 'available']
        );
        
        const carId = result.insertId;
        
        if (images && Array.isArray(images) && images.length > 0) {
            for (let i = 0; i < images.length; i++) {
                await pool.query(
                    'INSERT INTO car_images (car_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
                    [carId, images[i].url, images[i].is_primary || (i === 0), i]
                );
            }
        }
        
        res.status(201).json({ id: carId, message: 'Car added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, features, status, images } = req.body;
        
        const featuresText = Array.isArray(features) ? features.join(', ') : (features || '');
        
        await pool.query(
            `UPDATE cars SET make = ?, model = ?, year = ?, price_hkd = ?, mileage = ?, color = ?, fuel_type = ?, transmission = ?, engine = ?, horsepower = ?, description = ?, features = ?, status = ? WHERE id = ?`,
            [make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, featuresText, status, req.params.id]
        );
        
        if (images !== undefined) {
            await pool.query('DELETE FROM car_images WHERE car_id = ?', [req.params.id]);
            
            if (Array.isArray(images) && images.length > 0) {
                for (let i = 0; i < images.length; i++) {
                    await pool.query(
                        'INSERT INTO car_images (car_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
                        [req.params.id, images[i].url, images[i].is_primary || (i === 0), i]
                    );
                }
            }
        }
        
        res.json({ message: 'Car updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM cars WHERE id = ?', [req.params.id]);
        res.json({ message: 'Car deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/:id/images', authMiddleware, async (req, res) => {
    try {
        const { url, is_primary } = req.body;
        
        if (!url) {
            return res.status(400).json({ error: 'Image URL is required' });
        }
        
        const [existing] = await pool.query('SELECT COUNT(*) as count FROM car_images WHERE car_id = ?', [req.params.id]);
        const isPrimary = is_primary || existing[0].count === 0;
        
        if (isPrimary) {
            await pool.query('UPDATE car_images SET is_primary = FALSE WHERE car_id = ?', [req.params.id]);
        }
        
        await pool.query(
            'INSERT INTO car_images (car_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
            [req.params.id, url, isPrimary, existing[0].count]
        );
        
        res.status(201).json({ message: 'Image added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id/images/:imageId', authMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM car_images WHERE id = ? AND car_id = ?', [req.params.imageId, req.params.id]);
        res.json({ message: 'Image deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
