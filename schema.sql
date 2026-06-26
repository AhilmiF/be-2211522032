-- =========================================================
-- Schema Database - Tema: Kopi & Roasting
-- Nama  : Ahmad Hilmi Fahrezi
-- NIM   : 2211522032
-- =========================================================

-- 1. Jalankan ini sebagai root di MariaDB (sesuai kredensial dari asisten)
--    untuk membuat user & database masing-masing.

CREATE DATABASE IF NOT EXISTS db_2211522032;

CREATE USER IF NOT EXISTS 'user_2211522032'@'%' IDENTIFIED BY 'GANTI_DENGAN_PASSWORD_ANDA';
GRANT ALL PRIVILEGES ON db_2211522032.* TO 'user_2211522032'@'%';
FLUSH PRIVILEGES;

-- 2. Pindah ke database yang baru dibuat
USE db_2211522032;

-- 3. Tabel utama: coffee_roasts
CREATE TABLE IF NOT EXISTS coffee_roasts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,          -- nama kopi, misal: "Gayo Natural"
  origin VARCHAR(150) NOT NULL,        -- asal biji kopi, misal: "Aceh, Indonesia"
  roast_level VARCHAR(50) NOT NULL,    -- Light / Medium / Dark
  roast_date DATE,                     -- tanggal roasting dilakukan
  weight_kg DECIMAL(6,2),              -- berat hasil roasting (kg)
  notes TEXT,                          -- catatan rasa/aroma (cupping notes)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. (Opsional) contoh data awal untuk testing manual lewat MySQL client
-- Data ini HANYA untuk uji koneksi, bukan untuk hardcoded di backend.
INSERT INTO coffee_roasts (name, origin, roast_level, roast_date, weight_kg, notes)
VALUES ('Gayo Natural', 'Aceh, Indonesia', 'Medium', '2026-06-10', 5.00, 'Aroma floral, body medium, after taste manis');
