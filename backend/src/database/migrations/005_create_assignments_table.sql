-- ==================== 005_create_parts_table.sql ====================
-- Tạo bảng parts (phụ tùng)

CREATE TABLE IF NOT EXISTS parts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NULL,
  maintenance_id INT NULL,
  name VARCHAR(255) NOT NULL,
  part_number VARCHAR(100) NULL,
  category VARCHAR(100) NULL,
  quantity INT DEFAULT 0,
  min_quantity INT DEFAULT 0,
  unit_price DECIMAL(15,2) DEFAULT 0,
  supplier VARCHAR(255) NULL,
  installed_date DATE NULL,
  note TEXT NULL,
  status ENUM('available', 'installed', 'damaged', 'replaced', 'out_of_stock') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL,
  FOREIGN KEY (maintenance_id) REFERENCES maintenance(id) ON DELETE SET NULL,
  INDEX idx_vehicle (vehicle_id),
  INDEX idx_maintenance (maintenance_id),
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_part_number (part_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;