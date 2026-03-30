// src/database/runSeeders.js
const { pool, testConnection } = require("../config/db");
const { logInfo, logError, createLogger } = require("../utils/logger");
const bcrypt = require("bcryptjs");

const logger = createLogger("Seeder");

/**
 * Seed admin user
 */
const seedAdmin = async () => {
  try {
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ? LIMIT 1",
      ["admin"]
    );

    if (existing.length > 0) {
      logger.info("Admin user already exists, skipping...");
      return;
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    await pool.query(
      `
      INSERT INTO users (
        username, password, full_name, email, role, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'active', NOW(), NOW())
      `,
      ["admin", hashedPassword, "Quản trị viên", "admin@petajico.com", "admin"]
    );

    logger.info("✅ Admin user created");
    logger.info("   Username: admin");
    logger.info("   Password: admin123");
  } catch (error) {
    logger.error("Failed to seed admin:", error.message);
    throw error;
  }
};

/**
 * Seed sample users
 */
const seedSampleUsers = async () => {
  const users = [
    { username: "user1", password: "user123", full_name: "Nguyễn Văn A", email: "user1@example.com", phone: "0901234567" },
    { username: "user2", password: "user123", full_name: "Trần Thị B", email: "user2@example.com", phone: "0901234568" },
    { username: "user3", password: "user123", full_name: "Lê Văn C", email: "user3@example.com", phone: "0901234569" },
  ];

  let created = 0;

  for (const user of users) {
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ? LIMIT 1",
      [user.username]
    );

    if (existing.length === 0) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await pool.query(
        `
        INSERT INTO users (
          username, password, full_name, email, phone, role, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 'user', 'active', NOW(), NOW())
        `,
        [user.username, hashedPassword, user.full_name, user.email, user.phone]
      );
      created++;
    }
  }

  if (created > 0) {
    logger.info(`✅ Created ${created} sample users`);
  }
};

/**
 * Seed sample vehicles
 */
const seedSampleVehicles = async () => {
  const vehicles = [
    { name: "Toyota Camry", plate: "ABC-123", brand: "Toyota", model: "Camry 2.5Q", year: 2023, color: "Đen", capacity: 5, status: "available" },
    { name: "Honda CR-V", plate: "XYZ-789", brand: "Honda", model: "CR-V 1.5L", year: 2023, color: "Trắng", capacity: 7, status: "available" },
    { name: "Ford Ranger", plate: "DEF-456", brand: "Ford", model: "Ranger Wildtrak", year: 2022, color: "Xám", capacity: 5, status: "maintenance" },
    { name: "Hyundai Grand i10", plate: "GHI-789", brand: "Hyundai", model: "Grand i10 1.0L", year: 2023, color: "Đỏ", capacity: 5, status: "available" },
    { name: "Kia Seltos", plate: "JKL-012", brand: "Kia", model: "Seltos 1.5L", year: 2023, color: "Cam", capacity: 5, status: "active" },
    { name: "Mazda CX-5", plate: "MNO-345", brand: "Mazda", model: "CX-5 2.0L", year: 2023, color: "Xanh", capacity: 5, status: "available" },
    { name: "VinFast VF8", plate: "PQR-678", brand: "VinFast", model: "VF8 Plus", year: 2024, color: "Đen", capacity: 5, status: "available" },
  ];

  let created = 0;

  for (const vehicle of vehicles) {
    const [existing] = await pool.query(
      "SELECT id FROM vehicles WHERE plate = ? LIMIT 1",
      [vehicle.plate]
    );

    if (existing.length === 0) {
      await pool.query(
        `
        INSERT INTO vehicles (
          name, plate, brand, model, year, color, capacity, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `,
        [
          vehicle.name,
          vehicle.plate,
          vehicle.brand,
          vehicle.model,
          vehicle.year,
          vehicle.color,
          vehicle.capacity,
          vehicle.status,
        ]
      );
      created++;
    }
  }

  if (created > 0) {
    logger.info(`✅ Created ${created} sample vehicles`);
  }
};

/**
 * Seed sample maintenance records
 */
const seedSampleMaintenance = async () => {
  const [vehicles] = await pool.query("SELECT id FROM vehicles WHERE status != 'maintenance' LIMIT 2");

  if (vehicles.length === 0) {
    logger.warn("No vehicles found for maintenance seeding");
    return;
  }

  const maintenances = [
    {
      vehicle_id: vehicles[0]?.id,
      title: "Thay dầu động cơ",
      description: "Thay dầu nhớt động cơ và lọc dầu định kỳ",
      cost: 500000,
      maintenance_date: new Date(),
      status: "completed",
      type: "regular",
    },
    {
      vehicle_id: vehicles[1]?.id,
      title: "Kiểm tra phanh",
      description: "Kiểm tra và bảo dưỡng hệ thống phanh",
      cost: 300000,
      maintenance_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "pending",
      type: "regular",
    },
  ];

  let created = 0;

  for (const maintenance of maintenances) {
    if (!maintenance.vehicle_id) continue;

    await pool.query(
      `
      INSERT INTO maintenance (
        vehicle_id, title, description, cost, maintenance_date, status, type, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `,
      [
        maintenance.vehicle_id,
        maintenance.title,
        maintenance.description,
        maintenance.cost,
        maintenance.maintenance_date,
        maintenance.status,
        maintenance.type,
      ]
    );
    created++;
  }

  if (created > 0) {
    logger.info(`✅ Created ${created} sample maintenance records`);
  }
};

/**
 * Run all seeders
 */
const runSeeders = async () => {
  try {
    logger.info("🌱 Starting seeders...");
    
    // Test database connection
    await testConnection();
    logger.info("✅ Database connected");
    
    // Run seeders in order
    await seedAdmin();
    await seedSampleUsers();
    await seedSampleVehicles();
    await seedSampleMaintenance();
    
    logger.info("🎉 All seeders completed successfully!");
    
  } catch (error) {
    logger.error("Seeder failed:", error.message);
    logger.error(error.stack);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Run if called directly
if (require.main === module) {
  runSeeders();
}

module.exports = { runSeeders, seedAdmin, seedSampleUsers, seedSampleVehicles, seedSampleMaintenance };