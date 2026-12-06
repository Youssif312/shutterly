-- Shutterly (Project 25): shared schema + seed data (5+ rows in every table).
-- Run (XAMPP MySQL):  mysql -u root -p < database/schema.sql   (or import it in phpMyAdmin)
-- Safe to re-run: it drops and recreates everything.

DROP DATABASE IF EXISTS photo_studio;
CREATE DATABASE photo_studio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE photo_studio;

CREATE TABLE photographers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  bio TEXT,
  email VARCHAR(150),
  phone VARCHAR(20),
  photo_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  photographer_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  category ENUM('weddings','products','portraits') NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  hours INT NOT NULL DEFAULT 1,            -- hours included in the package
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Rule: a photographer with packages cannot be deleted (API returns 409)
  FOREIGN KEY (photographer_id) REFERENCES photographers(id) ON DELETE RESTRICT
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_number VARCHAR(20) UNIQUE,       -- 'BK-00001', set right after INSERT
  package_id INT NULL,
  package_name VARCHAR(150) NOT NULL,      -- snapshot, so history survives package deletion
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(11) NOT NULL,
  email VARCHAR(150),
  session_date DATE NOT NULL,
  extra_hours INT NOT NULL DEFAULT 0,
  location VARCHAR(255) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('requested','confirmed','done','cancelled') NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Rule: deleting a package keeps its bookings (package_id becomes NULL)
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
);

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Extra table for Member 5 (portfolio)
CREATE TABLE portfolio_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  photographer_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  category ENUM('weddings','products','portraits') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (photographer_id) REFERENCES photographers(id) ON DELETE CASCADE
);

-- ===================== SEED DATA =====================

INSERT INTO photographers (name, bio, email, phone, photo_url) VALUES
('Omar Hassan', 'Wedding photographer with 8 years of experience capturing natural moments.', 'omar@studio.test',  '01011111111', 'https://picsum.photos/seed/omar/300/300'),
('Salma Adel',  'Product and commercial photography for online brands and shops.',            'salma@studio.test', '01022222222', 'https://picsum.photos/seed/salma/300/300'),
('Karim Nabil', 'Portrait and family photographer, indoor studio and outdoor sessions.',      'karim@studio.test', '01033333333', 'https://picsum.photos/seed/karim/300/300'),
('Mariam Tarek', 'Newborn and kids photography with a gentle, patient style.',               'mariam@studio.test','01044444444', 'https://picsum.photos/seed/mariam/300/300'),
('Youssef Wael', 'Travel and lifestyle photographer for events and brand stories.',          'youssefw@studio.test','01055555555','https://picsum.photos/seed/youssefw/300/300');

INSERT INTO packages (photographer_id, name, description, category, price, hours, image_url) VALUES
(1, 'Classic Wedding Day',      'Full wedding day coverage with 300 edited photos.',          'weddings',  8000.00, 8,  'https://picsum.photos/seed/pkg1/600/400'),
(1, 'Premium Wedding + Teaser', 'Two shooters, album, and a short video teaser.',             'weddings', 12000.00, 10, 'https://picsum.photos/seed/pkg2/600/400'),
(2, 'Product Catalog Shoot',    'Up to 40 products on white and styled backgrounds.',         'products',  3000.00, 4,  'https://picsum.photos/seed/pkg3/600/400'),
(2, 'E-commerce Starter',       '15 products, clean background, fast delivery.',              'products',  1500.00, 2,  'https://picsum.photos/seed/pkg4/600/400'),
(3, 'Portrait Studio Session',  'One-hour studio session with 15 retouched photos.',          'portraits', 1200.00, 1,  'https://picsum.photos/seed/pkg5/600/400'),
(3, 'Family Portrait Outdoor',  'Outdoor family session at a location of your choice.',       'portraits', 2400.00, 2,  'https://picsum.photos/seed/pkg6/600/400');

-- total = price + extra_hours * price / package hours
-- Dates are relative to today so "upcoming" always has data.
INSERT INTO bookings (booking_number, package_id, package_name, customer_name, phone, email, session_date, extra_hours, location, total, status, created_at) VALUES
('BK-00001', 1, 'Classic Wedding Day',      'Mona Ibrahim', '01012345678', 'mona@example.com',  DATE_ADD(CURDATE(), INTERVAL 10 DAY), 2, 'Cairo, Nile Hall',          10000.00, 'confirmed', NOW() - INTERVAL 2 DAY),
('BK-00002', 3, 'Product Catalog Shoot',    'Ahmed Samir',  '01123456789', 'ahmed@example.com', DATE_ADD(CURDATE(), INTERVAL 5 DAY),  0, 'Giza, Studio 7',           3000.00,  'requested', NOW() - INTERVAL 1 DAY),
('BK-00003', 5, 'Portrait Studio Session',  'Laila Fathy',  '01234567890', 'laila@example.com', DATE_ADD(CURDATE(), INTERVAL 20 DAY), 1, 'Maadi, Studio',            2400.00,  'requested', NOW()),
('BK-00004', 2, 'Premium Wedding + Teaser', 'Hana Yasser',  '01512345678', 'hana@example.com',  DATE_SUB(CURDATE(), INTERVAL 15 DAY), 0, 'Alexandria, Seaside Hotel', 12000.00, 'done',      NOW() - INTERVAL 40 DAY),
('BK-00005', 4, 'E-commerce Starter',       'Tarek Gamal',  '01098765432', 'tarek@example.com', DATE_ADD(CURDATE(), INTERVAL 8 DAY),  3, 'Nasr City, Office',        3750.00,  'cancelled', NOW() - INTERVAL 3 DAY),
('BK-00006', 6, 'Family Portrait Outdoor',  'Dina Mostafa', '01187654321', 'dina@example.com',  DATE_SUB(CURDATE(), INTERVAL 3 DAY),  1, 'Al-Azhar Park',            3600.00,  'done',      NOW() - INTERVAL 12 DAY);

INSERT INTO messages (name, email, message, is_read) VALUES
('Sara Ali',     'sara@example.com',    'Do you offer engagement photo sessions?',          0),
('Youssef Adel', 'youssef@example.com', 'Can I get a discount for a long wedding session?', 0),
('Nour Hany',    'nour@example.com',    'Thanks for the great portraits last week!',        1),
('Ola Magdy',    'ola@example.com',     'What is the delivery time for edited photos?',     0),
('Adam Reda',    'adam@example.com',    'Do you travel to Alexandria for sessions?',        1);

INSERT INTO portfolio_images (photographer_id, image_url, category) VALUES
(1, 'https://picsum.photos/seed/pf1/800/600', 'weddings'),
(1, 'https://picsum.photos/seed/pf2/800/600', 'weddings'),
(2, 'https://picsum.photos/seed/pf3/800/600', 'products'),
(2, 'https://picsum.photos/seed/pf4/800/600', 'products'),
(3, 'https://picsum.photos/seed/pf5/800/600', 'portraits'),
(3, 'https://picsum.photos/seed/pf6/800/600', 'portraits');
