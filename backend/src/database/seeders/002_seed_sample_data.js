// seeds/002_seed_sample_data.js
const bcrypt = require("bcryptjs");
const { pool } = require("../../config/db");
const { logInfo, logError, createLogger } = require("../../utils/logger");

const logger = createLogger("Seeder");

/**
 * Seed sample users
 */
const seedSampleUsers = async () => {
  const users = [
    {
      username: "user1",
      password: "user123",
      full_name: "Nguyễn Văn A",
      email: "user1@example.com",
      phone: "0901234567",
      role: "user",
    },
    {
      username: "user2",
      password: "user123",
      full_name: "Trần Thị B",
      email: "user2@example.com",
      phone: "0901234568",
      role: "user",
    },
    {
      username: "user3",
      password: "user123",
      full_name: "Lê Văn C",
      email: "user3@example.com",
      phone: "0901234569",
      role: "user",
    },
  ];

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
        ) VALUES (?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
        `,
        [user.username, hashedPassword, user.full_name, user.email, user.phone, user.role]
      );
      logger.info(`✅ Created user: ${user.username}`);
    }
  }
};

/**
 * Seed sample vehicles
 */
const seedSampleVehicles = async () => {
  const vehicles = [
    {
      name: "Toyota Camry",
      plate: "ABC-123",
      type: "Sedan",
      brand: "Toyota",
      model: "Camry 2.5Q",
      year: 2023,
      color: "Đen",
      capacity: 5,
      status: "available",
    },
    {
      name: "Honda CR-V",
      plate: "XYZ-789",
      type: "SUV",
      brand: "Honda",
      model: "CR-V 1.5L",
      year: 2023,
      color: "Trắng",
      capacity: 7,
      status: "available",
    },
    {
      name: "Ford Ranger",
      plate: "DEF-456",
      type: "Pickup",
      brand: "Ford",
      model: "Ranger Wildtrak",
      year: 2022,
      color: "Xám",
      capacity: 5,
      status: "maintenance",
    },
    {
      name: "Hyundai Grand i10",
      plate: "GHI-789",
      type: "Hatchback",
      brand: "Hyundai",
      model: "Grand i10 1.0L",
      year: 2023,
      color: "Đỏ",
      capacity: 5,
      status: "available",
    },
    {
      name: "Kia Seltos",
      plate: "JKL-012",
      type: "SUV",
      brand: "Kia",
      model: "Seltos 1.5L",
      year: 2023,
      color: "Cam",
      capacity: 5,
      status: "active",
    },
  ];

  for (const vehicle of vehicles) {
    const [existing] = await pool.query(
      "SELECT id FROM vehicles WHERE plate = ? LIMIT 1",
      [vehicle.plate]
    );

    if (existing.length === 0) {
      await pool.query(
        `
        INSERT INTO vehicles (
          name, plate, type, brand, model, year, color, capacity, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `,
        [
          vehicle.name,
          vehicle.plate,
          vehicle.type,
          vehicle.brand,
          vehicle.model,
          vehicle.year,
          vehicle.color,
          vehicle.capacity,
          vehicle.status,
        ]
      );
      logger.info(`✅ Created vehicle: ${vehicle.name} (${vehicle.plate})`);
    }
  }
};

/**
 * Seed sample assignments
 */
const seedSampleAssignments = async () => {
  // Lấy user và vehicle
  const [users] = await pool.query("SELECT id FROM users WHERE role = 'user' LIMIT 2");
  const [vehicles] = await pool.query("SELECT id FROM vehicles WHERE status = 'available' LIMIT 2");

  if (users.length === 0 || vehicles.length === 0) {
    logger.warn("Not enough users or vehicles to create assignments");
    return;
  }

  const assignments = [
    {
      vehicle_id: vehicles[0]?.id,
      user_id: users[0]?.id,
      assigned_date: new Date(),
      note: "Phân công xe cho nhân viên",
      status: "approved",
    },
  ];

  for (const assignment of assignments) {
    if (!assignment.vehicle_id || !assignment.user_id) continue;

    const [existing] = await pool.query(
      `SELECT id FROM assignments 
       WHERE vehicle_id = ? AND user_id = ? AND status = 'approved'`,
      [assignment.vehicle_id, assignment.user_id]
    );

    if (existing.length === 0) {
      await pool.query(
        `
        INSERT INTO assignments (
          vehicle_id, user_id, assigned_date, note, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        `,
        [
          assignment.vehicle_id,
          assignment.user_id,
          assignment.assigned_date,
          assignment.note,
          assignment.status,
        ]
      );
      logger.info(`✅ Created assignment: vehicle ${assignment.vehicle_id} -> user ${assignment.user_id}`);
      
      // Cập nhật trạng thái xe thành active
      await pool.query(
        "UPDATE vehicles SET status = 'active' WHERE id = ?",
        [assignment.vehicle_id]
      );
    }
  }
};

/**
 * Seed sample maintenance records
 */
const seedSampleMaintenance = async () => {
  const [vehicles] = await pool.query("SELECT id FROM vehicles LIMIT 2");

  if (vehicles.length === 0) return;

  const maintenances = [
    {
      vehicle_id: vehicles[0]?.id,
      title: "Thay dầu động cơ",
      description: "Thay dầu nhớt động cơ và lọc dầu",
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
      maintenance_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 ngày sau
      status: "pending",
      type: "regular",
    },
  ];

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
    logger.info(`✅ Created maintenance: ${maintenance.title}`);
  }
};

/**
 * Seed all sample data
 */
const seedSampleData = async () => {
  try {
    logger.info("🌱 Seeding sample data...");
    
    await seedSampleUsers();
    await seedSampleVehicles();
    await seedSampleAssignments();
    await seedSampleMaintenance();
    
    logger.info("✅ Sample data seeding completed!");
    
  } catch (error) {
    logError("Failed to seed sample data:", error.message);
    throw error;
  }
};

module.exports = seedSampleData;