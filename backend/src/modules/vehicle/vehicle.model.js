const { pool } = require("../../config/db");

const VehicleModel = {
  async findAll({ where = "", values = [], limit, offset }) {
    // Xử lý where - loại bỏ từ "WHERE" nếu có
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        v.id,
        v.name,
        v.plate,
        v.type,
        v.model,
        v.brand,
        v.year,
        v.color,
        v.capacity,
        v.status,
        v.note,
        v.created_at,
        v.updated_at,
        (SELECT COUNT(*) FROM assignments a WHERE a.vehicle_id = v.id AND a.status = 'approved') AS current_assignments
      FROM vehicles v
    `;
    
    // Thêm WHERE chỉ khi có điều kiện
    if (cleanWhere && cleanWhere.trim() !== '') {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    sql += ` ORDER BY v.updated_at DESC, v.id DESC`;
    
    const queryValues = [...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    console.log("SQL:", sql);
    console.log("Values:", queryValues);
    
    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async countAll({ where = "", values = [] }) {
    // Xử lý where - loại bỏ từ "WHERE" nếu có
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT COUNT(*) AS total
      FROM vehicles v
    `;
    
    if (cleanWhere && cleanWhere.trim() !== '') {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    const [rows] = await pool.query(sql, values);
    return rows[0]?.total || 0;
  },

  // ... các hàm khác giữ nguyên

  async findById(id) {
    const sql = `
      SELECT
        v.id,
        v.name,
        v.plate,
        v.type,
        v.model,
        v.brand,
        v.year,
        v.capacity,
        v.status,
        v.note,
        v.created_at,
        v.updated_at
      FROM vehicles v
      WHERE v.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  async findByPlate(plate, excludeId = null) {
    let sql = `
      SELECT
        id,
        name,
        plate,
        status
      FROM vehicles
      WHERE plate = ?
    `;

    const values = [plate];

    if (excludeId) {
      sql += " AND id != ?";
      values.push(excludeId);
    }

    sql += " LIMIT 1";

    const [rows] = await pool.query(sql, values);
    return rows[0] || null;
  },

  async create(payload) {
    const sql = `
      INSERT INTO vehicles (
        name,
        plate,
        type,
        model,
        brand,
        year,
        capacity,
        status,
        note,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const [result] = await pool.query(sql, [
      payload.name,
      payload.plate,
      payload.type || null,
      payload.model || null,
      payload.brand || null,
      payload.year || null,
      payload.capacity || null,
      payload.status || "available",
      payload.note || null,
    ]);

    return result.insertId;
  },

  async update(id, payload) {
    const sql = `
      UPDATE vehicles
      SET
        name = ?,
        plate = ?,
        type = ?,
        model = ?,
        brand = ?,
        year = ?,
        capacity = ?,
        status = ?,
        note = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    await pool.query(sql, [
      payload.name,
      payload.plate,
      payload.type || null,
      payload.model || null,
      payload.brand || null,
      payload.year || null,
      payload.capacity || null,
      payload.status || "available",
      payload.note || null,
      id,
    ]);
  },

  async remove(id) {
    await pool.query("DELETE FROM vehicles WHERE id = ?", [id]);
  },

  async getMaintenances(vehicleId) {
    const sql = `
      SELECT
        m.id,
        m.vehicle_id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.created_at,
        m.updated_at
      FROM maintenance m
      WHERE m.vehicle_id = ?
      ORDER BY m.maintenance_date DESC, m.id DESC
    `;

    const [rows] = await pool.query(sql, [vehicleId]);
    return rows;
  },

  async getParts(vehicleId) {
    const sql = `
      SELECT
        p.id,
        p.vehicle_id,
        p.maintenance_id,
        p.name,
        p.part_number,
        p.quantity,
        p.unit_price,
        p.supplier,
        p.installed_date,
        p.note,
        p.status,
        p.created_at,
        p.updated_at
      FROM parts p
      WHERE p.vehicle_id = ?
      ORDER BY p.created_at DESC, p.id DESC
    `;

    const [rows] = await pool.query(sql, [vehicleId]);
    return rows;
  },

  async getAssignments(vehicleId) {
    const sql = `
      SELECT
        a.id,
        a.vehicle_id,
        a.user_id,
        a.note,
        a.status,
        a.created_at,
        a.updated_at,
        u.username,
        u.full_name,
        u.role
      FROM assignments a
      LEFT JOIN users u ON u.id = a.user_id
      WHERE a.vehicle_id = ?
      ORDER BY a.created_at DESC, a.id DESC
    `;

    const [rows] = await pool.query(sql, [vehicleId]);
    return rows;
  },

  async getActivityLogs(vehicleId) {
    const sql = `
      SELECT
        l.id,
        l.user_id,
        l.vehicle_id,
        l.action,
        l.description,
        l.created_at,
        u.username,
        u.full_name
      FROM activity_logs l
      LEFT JOIN users u ON u.id = l.user_id
      WHERE l.vehicle_id = ?
      ORDER BY l.created_at DESC, l.id DESC
    `;

    const [rows] = await pool.query(sql, [vehicleId]);
    return rows;
  },

  async getLogs(vehicleId) {
    return this.getActivityLogs(vehicleId);
  },
  
  // Thêm các hàm này
  async isVehicleInUse(vehicleId) {
    const [rows] = await pool.query(
      `SELECT id FROM assignments 
       WHERE vehicle_id = ? AND status = 'approved' 
       LIMIT 1`,
      [vehicleId]
    );
    return rows.length > 0;
  },

  async getCurrentUser(vehicleId) {
    const [rows] = await pool.query(
      `SELECT 
        u.id,
        u.username,
        u.full_name,
        a.assigned_date,
        a.note
      FROM assignments a
      LEFT JOIN users u ON u.id = a.user_id
      WHERE a.vehicle_id = ? AND a.status = 'approved' 
        AND (a.end_date IS NULL OR a.end_date > NOW())
      LIMIT 1`,
      [vehicleId]
    );
    return rows[0] || null;
  },
};

module.exports = VehicleModel;

