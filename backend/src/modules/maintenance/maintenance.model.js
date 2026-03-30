const { pool } = require("../../config/db");

const MaintenanceModel = {
  async findAll({ where = "", values = [], limit, offset }) {
    // Xử lý where - loại bỏ từ "WHERE" nếu có
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        m.id,
        m.vehicle_id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.type,
        m.created_at,
        m.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        v.status AS vehicle_status
      FROM maintenance m
      LEFT JOIN vehicles v ON v.id = m.vehicle_id
    `;
    
    // Thêm WHERE chỉ khi có điều kiện
    if (cleanWhere && cleanWhere.trim() !== '') {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    sql += ` ORDER BY m.maintenance_date DESC, m.id DESC`;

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
      FROM maintenance m
      LEFT JOIN vehicles v ON v.id = m.vehicle_id
    `;
    
    if (cleanWhere && cleanWhere.trim() !== '') {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    const [rows] = await pool.query(sql, values);
    return rows[0]?.total || 0;
  },
  async findById(id) {
    const sql = `
      SELECT
        m.id,
        m.vehicle_id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.type,
        m.created_at,
        m.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        v.status AS vehicle_status
      FROM maintenance m
      LEFT JOIN vehicles v ON v.id = m.vehicle_id
      WHERE m.id = ?
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  async create(payload) {
    const sql = `
      INSERT INTO maintenance (
        vehicle_id,
        title,
        description,
        cost,
        maintenance_date,
        status,
        type,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id,
      payload.title,
      payload.description || null,
      payload.cost || 0,
      payload.maintenance_date,
      payload.status || "pending",
      payload.type || "regular",
    ]);

    return result.insertId;
  },

  async update(id, payload) {
    const sql = `
      UPDATE maintenance
      SET
        vehicle_id = ?,
        title = ?,
        description = ?,
        cost = ?,
        maintenance_date = ?,
        status = ?,
        type = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id,
      payload.title,
      payload.description || null,
      payload.cost,
      payload.maintenance_date,
      payload.status,
      payload.type,
      id,
    ]);

    return result.affectedRows;
  },

  async remove(id) {
    const [result] = await pool.query("DELETE FROM maintenance WHERE id = ?", [id]);
    return result.affectedRows;
  },

  async existsVehicle(vehicleId) {
    const [rows] = await pool.query(
      "SELECT id FROM vehicles WHERE id = ? LIMIT 1",
      [vehicleId]
    );
    return !!rows[0];
  },

  // ==================== BỔ SUNG ====================

  async findByVehicleId(vehicleId, { where = "", values = [], limit, offset }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        m.id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.type,
        m.created_at,
        m.updated_at
      FROM maintenance m
      WHERE m.vehicle_id = ?
    `;
    
    const queryValues = [vehicleId];
    
    if (cleanWhere && cleanWhere !== '') {
      sql += ` AND ${cleanWhere}`;
      queryValues.push(...values);
    }
    
    sql += ` ORDER BY m.maintenance_date DESC, m.id DESC`;
    
    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async findUpcoming({ where = "", values = [], limit, offset }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        m.id,
        m.vehicle_id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.type,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM maintenance m
      LEFT JOIN vehicles v ON v.id = m.vehicle_id
      WHERE m.status IN ('pending', 'in_progress') 
        AND m.maintenance_date >= CURDATE()
    `;
    
    const queryValues = [...values];
    
    if (cleanWhere && cleanWhere !== '') {
      sql += ` AND ${cleanWhere}`;
      queryValues.push(...values);
    }
    
    sql += ` ORDER BY m.maintenance_date ASC, m.id DESC`;
    
    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async findOverdue({ where = "", values = [], limit, offset }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        m.id,
        m.vehicle_id,
        m.title,
        m.description,
        m.cost,
        m.maintenance_date,
        m.status,
        m.type,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        DATEDIFF(CURDATE(), m.maintenance_date) AS overdue_days
      FROM maintenance m
      LEFT JOIN vehicles v ON v.id = m.vehicle_id
      WHERE m.status IN ('pending', 'in_progress') 
        AND m.maintenance_date < CURDATE()
    `;
    
    const queryValues = [...values];
    
    if (cleanWhere && cleanWhere !== '') {
      sql += ` AND ${cleanWhere}`;
      queryValues.push(...values);
    }
    
    sql += ` ORDER BY m.maintenance_date ASC, m.id DESC`;
    
    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async updateStatus(id, status) {
    const sql = `
      UPDATE maintenance
      SET status = ?, updated_at = NOW()
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [status, id]);
    return result.affectedRows;
  },

  async complete(id, completedDate = null) {
    const sql = `
      UPDATE maintenance
      SET status = 'completed', completed_date = ?, updated_at = NOW()
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [completedDate || new Date(), id]);
    return result.affectedRows;
  },

  async countByStatus({ startDate, endDate, vehicleId = null }) {
    let sql = `
      SELECT 
        status,
        COUNT(*) AS count,
        SUM(cost) AS total_cost
      FROM maintenance
      WHERE 1=1
    `;
    const values = [];

    if (startDate) {
      sql += " AND maintenance_date >= ?";
      values.push(startDate);
    }
    if (endDate) {
      sql += " AND maintenance_date <= ?";
      values.push(endDate);
    }
    if (vehicleId) {
      sql += " AND vehicle_id = ?";
      values.push(vehicleId);
    }

    sql += " GROUP BY status ORDER BY count DESC";

    const [rows] = await pool.query(sql, values);
    return rows;
  },

  async getTotalCost({ startDate, endDate, vehicleId = null }) {
    let sql = `
      SELECT 
        SUM(cost) AS total_cost,
        COUNT(*) AS total_count
      FROM maintenance
      WHERE status = 'completed'
    `;
    const values = [];

    if (startDate) {
      sql += " AND maintenance_date >= ?";
      values.push(startDate);
    }
    if (endDate) {
      sql += " AND maintenance_date <= ?";
      values.push(endDate);
    }
    if (vehicleId) {
      sql += " AND vehicle_id = ?";
      values.push(vehicleId);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0] || { total_cost: 0, total_count: 0 };
  },
};

module.exports = MaintenanceModel;