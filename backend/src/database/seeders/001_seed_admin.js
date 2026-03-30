// seeds/001_seed_admin.js
const bcrypt = require("bcryptjs");
const { pool } = require("../../config/db");
const { logInfo, logError, createLogger } = require("../../utils/logger");

const logger = createLogger("Seeder");

/**
 * Seed admin user
 */
const seedAdmin = async () => {
  try {
    // Kiểm tra xem đã có admin chưa
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ? LIMIT 1",
      ["admin"]
    );

    if (existing.length > 0) {
      logger.info("Admin user already exists, skipping...");
      return;
    }

    // Hash password: admin123
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Tạo admin user
    await pool.query(
      `
      INSERT INTO users (
        username, 
        password, 
        full_name, 
        email, 
        role, 
        status,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
      `,
      ["admin", hashedPassword, "Quản trị viên", "admin@petajico.com", "admin", "active"]
    );

    logger.info("✅ Admin user created successfully");
    logger.info("   Username: admin");
    logger.info("   Password: admin123");
    
  } catch (error) {
    logError("Failed to seed admin:", error.message);
    throw error;
  }
};

module.exports = seedAdmin;