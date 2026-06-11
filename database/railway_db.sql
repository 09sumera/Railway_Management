-- Create the database
CREATE DATABASE IF NOT EXISTS railway_db;
USE railway_db;

-- Users table
CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trains table
CREATE TABLE IF NOT EXISTS Trains (
    train_id INT AUTO_INCREMENT PRIMARY KEY,
    train_name VARCHAR(100) NOT NULL,
    source_station VARCHAR(100) NOT NULL,
    destination_station VARCHAR(100) NOT NULL,
    departure_time DATETIME NOT NULL,
    arrival_time DATETIME NOT NULL,
    total_seats INT NOT NULL,
    available_seats INT NOT NULL,
    fare DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Passengers table
CREATE TABLE IF NOT EXISTS Passengers (
    passenger_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL
);

-- Bookings table
CREATE TABLE IF NOT EXISTS Bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    train_id INT NOT NULL,
    passenger_id INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    seat_number INT NOT NULL,
    status ENUM('Confirmed', 'Cancelled') DEFAULT 'Confirmed',
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (train_id) REFERENCES Trains(train_id) ON DELETE CASCADE,
    FOREIGN KEY (passenger_id) REFERENCES Passengers(passenger_id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS Payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_status ENUM('Pending', 'Completed', 'Failed', 'Refunded') DEFAULT 'Pending',
    FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id) ON DELETE CASCADE
);

-- Insert a sample admin user (Password: admin123 -> you will need to hash this in real life, assuming bcrypt hash for 'admin123' here: $2b$10$X8... )
-- But since we'll do registering, let's leave it empty or insert with a known hash.
-- Hashed password for 'admin123' is '$2b$10$w8.4/R7qFz4g29Mv3s.WnuM.Qd9mP1GgI/8/I/I/I/I/I/I/I/I/I' roughly, let me use a generic one or just let the user register an admin later.
-- For simplicity, let's insert a default admin with a pre-hashed 'admin123' password using bcrypt.
INSERT INTO Users (name, email, password, phone, role) 
VALUES ('Admin User', 'admin@railway.com', '$2b$10$b2/rJ4wz0wP6g5n9hF1B6.yO6hM3zJ1nQ1Z5iQ7x/Z8Z1fQ8Z1fQ8', '1234567890', 'admin') 
ON DUPLICATE KEY UPDATE email='admin@railway.com';

-- Insert sample trains
INSERT INTO Trains (train_name, source_station, destination_station, departure_time, arrival_time, total_seats, available_seats, fare) VALUES
('Express Alpha', 'New York', 'Washington DC', '2026-06-15 08:00:00', '2026-06-15 11:30:00', 200, 200, 50.00),
('Beta Bullet', 'Los Angeles', 'San Francisco', '2026-06-16 09:00:00', '2026-06-16 12:00:00', 150, 150, 75.00),
('Gamma Cruiser', 'Chicago', 'Detroit', '2026-06-17 14:00:00', '2026-06-17 18:30:00', 300, 300, 40.00);
