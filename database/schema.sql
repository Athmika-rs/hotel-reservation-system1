-- Hotel Reservation System Database Schema
-- MySQL Workbench

-- Create database
CREATE DATABASE IF NOT EXISTS hotel_reservation_system;
USE hotel_reservation_system;

-- Hotel table
CREATE TABLE hotel (
    hotel_id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer table
CREATE TABLE customer (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone_number VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Room table
CREATE TABLE room (
    room_id INT PRIMARY KEY AUTO_INCREMENT,
    hotel_id INT NOT NULL,
    room_type VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    availability_status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
    room_number VARCHAR(50),
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotel(hotel_id) ON DELETE CASCADE
);

-- Reservation table
CREATE TABLE reservation (
    reservation_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    reservation_status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES room(room_id) ON DELETE CASCADE
);

-- Payment table
CREATE TABLE payment (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    reservation_id INT NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method ENUM('credit_card', 'debit_card', 'paypal', 'cash') NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    amount DECIMAL(10, 2) NOT NULL,
    transaction_id VARCHAR(255),
    FOREIGN KEY (reservation_id) REFERENCES reservation(reservation_id) ON DELETE CASCADE
);

-- Admin table
CREATE TABLE admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample admin (password: admin)
-- Note: In production, use proper password hashing
INSERT INTO admin (username, password) VALUES ('admin', 'admin');

-- Insert sample hotels
INSERT INTO hotel (hotel_name, location, description, image_url) VALUES
('Grand Plaza Hotel', 'New York', 'Luxurious hotel in the heart of Manhattan with stunning city views', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('Oceanview Resort', 'Miami Beach', 'Beachfront resort with private access to pristine beaches', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'),
('Mountain Peak Lodge', 'Denver', 'Cozy mountain lodge with breathtaking mountain views', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'),
('Urban Boutique Hotel', 'Los Angeles', 'Modern boutique hotel in downtown LA with rooftop pool', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'),
('Historic Grand Hotel', 'Boston', 'Historic hotel with elegant architecture and fine dining', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800');

-- Insert sample rooms
INSERT INTO room (hotel_id, room_type, price, availability_status, room_number, image_url) VALUES
(1, 'Standard Room', 150.00, 'available', '101', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600'),
(1, 'Deluxe Room', 250.00, 'available', '201', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600'),
(1, 'Suite', 450.00, 'available', '301', 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600'),
(2, 'Ocean View Room', 300.00, 'available', '201', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600'),
(2, 'Beachfront Suite', 550.00, 'available', '401', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600'),
(3, 'Mountain View Room', 180.00, 'available', '102', 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600'),
(3, 'Deluxe Suite', 320.00, 'available', '202', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600'),
(4, 'City View Room', 200.00, 'available', '301', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600'),
(4, 'Penthouse Suite', 600.00, 'available', '501', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600'),
(5, 'Historic Room', 170.00, 'available', '201', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600');

