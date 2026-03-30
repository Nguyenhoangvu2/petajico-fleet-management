-- ==================== 002_create_vehicles_table.sql ====================
-- Tạo bảng vehicles

CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  plate VARCHAR(50) NOT NULL UNIQUE,
  type VARCHAR(100) NULL,
  brand VARCHAR(100) NULL,
  model VARCHAR(100) NULL,
  year INT NULL,
  color VARCHAR(50) NULL,
  capacity INT NULL,
  status ENUM('available', 'active', 'maintenance', 'inactive', 'assigned', 'repairing', 'pending') DEFAULT 'available',
  note TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_plate (plate),
  INDEX idx_status (status),
  INDEX idx_brand (brand)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;