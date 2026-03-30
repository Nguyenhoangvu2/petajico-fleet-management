-- ==================== 004_create_maintenance_table.sql ====================
-- Tạo bảng maintenance (bảo trì phương tiện)

CREATE TABLE IF NOT EXISTS maintenance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  cost DECIMAL(15,2) DEFAULT 0,
  maintenance_date DATE NOT NULL,
  completed_date DATE NULL,
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
  type ENUM('regular', 'emergency', 'repair') DEFAULT 'regular',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_vehicle (vehicle_id),
  INDEX idx_status (status),
  INDEX idx_maintenance_date (maintenance_date),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;