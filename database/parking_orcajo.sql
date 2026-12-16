CREATE DATABASE IF NOT EXISTS parking_orcajo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parking_orcajo;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS parking_slots;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','attendant','user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE parking_slots (
  slot_id INT AUTO_INCREMENT PRIMARY KEY,
  slot_number VARCHAR(20) NOT NULL UNIQUE,
  location VARCHAR(100) NOT NULL,
  slot_type ENUM('Regular','PWD','VIP','Motorcycle') NOT NULL DEFAULT 'Regular',
  status ENUM('Available','Reserved','Occupied','Maintenance') NOT NULL DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reservations (
  reservation_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  slot_id INT NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  duration_hours INT NOT NULL DEFAULT 1,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending','Confirmed','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reservation_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  CONSTRAINT fk_reservation_slot FOREIGN KEY (slot_id) REFERENCES parking_slots(slot_id)
);

CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('Cash','GCash','Card') NOT NULL DEFAULT 'Cash',
  payment_status ENUM('Paid','Pending','Failed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_reservation FOREIGN KEY (reservation_id) REFERENCES reservations(reservation_id)
);

-- Admin and attendant accounts are created securely by backend/seed.js.
-- Regular users must register through the Create account form in the application.

INSERT INTO parking_slots (slot_number,location,slot_type,status) VALUES
('A-01','Ground Floor','Regular','Available'),
('A-02','Ground Floor','Regular','Available'),
('A-03','Ground Floor','VIP','Available'),
('A-04','Ground Floor','PWD','Available'),
('A-05','Ground Floor','Regular','Occupied'),
('A-06','Ground Floor','Regular','Available'),
('B-01','Second Floor','Regular','Available'),
('B-02','Second Floor','Motorcycle','Available'),
('B-03','Second Floor','VIP','Available'),
('B-04','Second Floor','Regular','Maintenance'),
('B-05','Second Floor','PWD','Available'),
('B-06','Second Floor','Regular','Available');
