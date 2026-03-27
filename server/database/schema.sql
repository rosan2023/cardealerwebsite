-- Car Dealer Database Schema

CREATE DATABASE IF NOT EXISTS car_dealer;
USE car_dealer;

DROP TABLE IF EXISTS car_images;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS cars;
DROP TABLE IF EXISTS contact_info;
DROP TABLE IF EXISTS admins;

-- Cars table
CREATE TABLE cars (
    id INT AUTO_INCREMENT PRIMARY KEY,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    price_hkd DECIMAL(12, 2) NOT NULL,
    mileage INT NOT NULL,
    color VARCHAR(30) NOT NULL,
    fuel_type VARCHAR(20) NOT NULL,
    transmission VARCHAR(20) NOT NULL,
    engine VARCHAR(50),
    horsepower INT,
    description TEXT,
    features TEXT,
    status ENUM('available', 'sold', 'reserved') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Car images table (multiple images per car)
CREATE TABLE car_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    car_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);

-- Messages table
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    car_id INT,
    car_name VARCHAR(100),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE SET NULL
);

-- Contact info table
CREATE TABLE contact_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(100),
    address TEXT,
    phone VARCHAR(30),
    email VARCHAR(100),
    whatsapp VARCHAR(30),
    operating_hours TEXT,
    map_embed TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Admins table
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default contact info
INSERT INTO contact_info (company_name, address, phone, email, whatsapp, operating_hours) 
VALUES ('TopCar Dealer HK', '123 Auto Street, Mong Kok, Kowloon, Hong Kong', '+852 2345 6789', 'info@topcardealer.hk', '+852 9123 4567', 'Mon-Sat: 9:00 AM - 7:00 PM, Sun: 10:00 AM - 5:00 PM');

-- Insert default admin (password: admin123)
INSERT INTO admins (username, password_hash) 
VALUES ('admin', '$2a$10$sSVsN1BvqZIUeHywJa/Rl.zK60.mm30rGqJuvgBGIy4h8iivdZ6JK');

-- Insert sample cars
INSERT INTO cars (make, model, year, price_hkd, mileage, color, fuel_type, transmission, engine, horsepower, description, features) VALUES
('Porsche', '911 Carrera', 2023, 1480000, 5000, 'Silver', 'Petrol', 'PDK', '3.0L Twin-Turbo', 450, 'Stunning silver Porsche 911 Carrera with low mileage. Premium sports car with exceptional performance and luxury features.', 'Sport Chrono Package, Bose Surround Sound, Heated Seats, Sunroof, Navigation'),
('BMW', 'M4 Competition', 2022, 980000, 12000, 'Blue', 'Petrol', 'Automatic', '3.0L Twin-Turbo', 510, 'Fierce BMW M4 Competition in vibrant blue. Track-ready performance with everyday usability.', 'M Driver Package, Adaptive Suspension, Carbon Fiber Roof, Harman Kardon'),
('Mercedes-Benz', 'AMG GT', 2023, 1350000, 3000, 'Black', 'Petrol', 'DCT', '4.0L Twin-Turbo', 522, 'Elegant Mercedes-AMG GT in classic black. German engineering at its finest.', 'AMG Performance Exhaust, Active Aerodynamics, Burmester Sound, 360 Camera'),
('Toyota', 'Land Cruiser', 2024, 850000, 1000, 'White', 'Hybrid', 'Automatic', '3.5L Hybrid', 450, 'Brand new Toyota Land Cruiser Hybrid. The ultimate luxury SUV for Hong Kong roads.', '4WD, Towing Package, JBL Sound, Wireless Charging, Panoramic Roof'),
('Tesla', 'Model S Plaid', 2023, 880000, 8000, 'Red', 'Electric', 'Single-Speed', 'Tri Motor', 1020, 'Incredible Tesla Model S Plaid with over 1000hp. The future of performance.', 'Autopilot, Full Self-Driving, 17 Display, Premium Audio'),
('Audi', 'R8', 2022, 2100000, 6000, 'Yellow', 'Petrol', 'S-Tronic', '5.2L V10', 620, 'Exotic Audi R8 V10 in stunning yellow. Supercar performance with everyday usability.', 'Carbon Ceramic Brakes, Bang Olufsen, Sport Seats, Virtual Cockpit'),
('Honda', 'Civic Type R', 2024, 520000, 500, 'Championship White', 'Petrol', 'Manual', '2.0L Turbo', 315, 'New Honda Civic Type R in iconic Championship White. Pure driving excitement.', 'Limited Slip Differential, Alcantara Interior, Brembo Brakes, Performance Data Logger'),
('Mazda', 'MX-5 RF', 2023, 380000, 3000, 'Soul Red', 'Petrol', 'Automatic', '2.0L Skyactiv', 184, 'Gorgeous Mazda MX-5 RF with retractable hardtop in Soul Red Crystal.', 'Bose Audio, Heated Seats, Apple CarPlay, Adaptive LED');

-- Insert sample images for each car
INSERT INTO car_images (car_id, image_url, is_primary, sort_order) VALUES
(1, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800', TRUE, 1),
(1, 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', FALSE, 2),
(2, 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800', TRUE, 1),
(2, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', FALSE, 2),
(3, 'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=800', TRUE, 1),
(3, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800', FALSE, 2),
(4, 'https://images.unsplash.com/photo-1625231334168-2e3c5d7d6b88?w=800', TRUE, 1),
(4, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800', FALSE, 2),
(5, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800', TRUE, 1),
(5, 'https://images.unsplash.com/photo-1554744512-d6c603f27c54?w=800', FALSE, 2),
(6, 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', TRUE, 1),
(6, 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800', FALSE, 2),
(7, 'https://images.unsplash.com/photo-1679239313346-a83da5b42dec?w=800', TRUE, 1),
(7, 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800', FALSE, 2),
(8, 'https://images.unsplash.com/photo-1655720031554-a929595ffad7?w=800', TRUE, 1),
(8, 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800', FALSE, 2);
