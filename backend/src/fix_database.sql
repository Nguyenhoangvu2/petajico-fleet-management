-- fix_database.sql
USE petajico;

-- Thêm cột cho bảng parts
ALTER TABLE parts ADD COLUMN IF NOT EXISTS category VARCHAR(100) NULL AFTER part_number;
ALTER TABLE parts ADD COLUMN IF NOT EXISTS min_quantity INT DEFAULT 0 AFTER quantity;

-- Thêm cột cho bảng maintenance
ALTER TABLE maintenance ADD COLUMN IF NOT EXISTS type ENUM('regular', 'emergency', 'repair') DEFAULT 'regular' AFTER status;
ALTER TABLE maintenance ADD COLUMN IF NOT EXISTS completed_date DATE NULL AFTER maintenance_date;

-- Thêm cột cho bảng vehicles (nếu thiếu)
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS color VARCHAR(50) NULL AFTER year;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS capacity INT NULL AFTER color;

-- Thêm cột cho bảng users (nếu thiếu)
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(100) NULL AFTER full_name;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL AFTER email;
ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(255) NULL AFTER phone;
ALTER TABLE users ADD COLUMN IF NOT EXISTS status ENUM('active', 'inactive') DEFAULT 'active';

-- Kiểm tra kết quả
SELECT '✅ Parts table:' as '';
DESCRIBE parts;

SELECT '✅ Maintenance table:' as '';
DESCRIBE maintenance;

SELECT '✅ Vehicles table:' as '';
DESCRIBE vehicles;

SELECT '✅ Users table:' as '';
DESCRIBE users;