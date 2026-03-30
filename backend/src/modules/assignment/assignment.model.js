const { pool } = require("../../config/db");

const AssignmentModel = {
  async findAll({ where = "", values = [], limit, offset }) {
    let sql = `
      SELECT 
        a.id,
        a.vehicle_id,
        a.user_id,
        a.assigned_date,
        a.note,
        a.status,
        a.created_at,
        a.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        u.username,
        u.full_name AS user_full_name,
        u.role AS user_role
      FROM assignments a
      LEFT JOIN vehicles v ON v.id = a.vehicle_id
      LEFT JOIN users u ON u.id = a.user_id
    `;

    // Xử lý where - loại bỏ từ "WHERE" nếu có
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    if (cleanWhere && cleanWhere.trim() !== '') {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    sql += ` ORDER BY a.created_at DESC`;

    const queryValues = [...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async countAll({ where = "", values = [] }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT COUNT(*) AS total
      FROM assignments a
      LEFT JOIN vehicles v ON v.id = a.vehicle_id
      LEFT JOIN users u ON u.id = a.user_id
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
        a.id,
        a.vehicle_id,
        a.user_id,
        a.assigned_date,
        a.note,
        a.status,
        a.created_at,
        a.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        v.status AS vehicle_status,
        u.username,
        u.full_name AS user_full_name,
        u.role AS user_role
      FROM assignments a
      LEFT JOIN vehicles v ON v.id = a.vehicle_id
      LEFT JOIN users u ON u.id = a.user_id
      WHERE a.id = ?
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  async findActiveByVehicleId(vehicleId) {
    const sql = `
      SELECT *
      FROM assignments
      WHERE vehicle_id = ? AND status = 'active'
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [vehicleId]);
    return rows[0] || null;
  },

  async findActiveByUserId(userId) {
    const sql = `
      SELECT *
      FROM assignments
      WHERE user_id = ? AND status = 'active'
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows[0] || null;
  },

  // BỔ SUNG: Lấy phân công theo user (kể cả đã kết thúc)
  async findByUserId(userId, { where = "", values = [], limit, offset }) {
    let sql = `
      SELECT 
        a.id,
        a.vehicle_id,
        a.assigned_date,
        a.note,
        a.status,
        a.created_at,
        a.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        v.status AS vehicle_status
      FROM assignments a
      LEFT JOIN vehicles v ON v.id = a.vehicle_id
      WHERE a.user_id = ? ${where ? `AND ${where}` : ''}
      ORDER BY a.created_at DESC
    `;

    const queryValues = [userId, ...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  // BỔ SUNG: Lấy phân công theo phương tiện
  async findByVehicleId(vehicleId, { where = "", values = [], limit, offset }) {
    let sql = `
      SELECT 
        a.id,
        a.user_id,
        a.assigned_date,
        a.note,
        a.status,
        a.created_at,
        a.updated_at,
        u.username,
        u.full_name AS user_full_name
      FROM assignments a
      LEFT JOIN users u ON u.id = a.user_id
      WHERE a.vehicle_id = ? ${where ? `AND ${where}` : ''}
      ORDER BY a.created_at DESC
    `;

    const queryValues = [vehicleId, ...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  // BỔ SUNG: Cập nhật trạng thái phân công
  async updateStatus(id, status, userId = null) {
    let sql = `
      UPDATE assignments
      SET
        status = ?,
        updated_at = NOW()
      WHERE id = ?
    `;
    const values = [status, id];

    // Nếu có userId thì kiểm tra quyền sở hữu
    if (userId) {
      sql += ` AND user_id = ?`;
      values.push(userId);
    }

    const [result] = await pool.query(sql, values);
    return result.affectedRows;
  },

  // BỔ SUNG: Kiểm tra phân công đã được phê duyệt/chưa
  async findPendingByVehicleId(vehicleId) {
    const sql = `
      SELECT *
      FROM assignments
      WHERE vehicle_id = ? AND status = 'pending'
      ORDER BY created_at DESC
    `;
    const [rows] = await pool.query(sql, [vehicleId]);
    return rows;
  },

  async create(payload) {
    const sql = `
      INSERT INTO assignments (
        vehicle_id,
        user_id,
        assigned_date,
        note,
        status,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id,
      payload.user_id,
      payload.assigned_date || new Date(),
      payload.note || null,
      payload.status || "pending", // Mặc định là pending chờ admin duyệt
    ]);

    return result.insertId;
  },

  async update(id, payload) {
    const sql = `
      UPDATE assignments
      SET
        vehicle_id = ?,
        user_id = ?,
        assigned_date = ?,
        note = ?,
        status = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id,
      payload.user_id,
      payload.assigned_date,
      payload.note || null,
      payload.status,
      id,
    ]);

    return result.affectedRows;
  },

  async remove(id) {
    const [result] = await pool.query(
      "DELETE FROM assignments WHERE id = ?",
      [id]
    );
    return result.affectedRows;
  },

  async existsVehicle(vehicleId) {
    const [rows] = await pool.query(
      "SELECT id FROM vehicles WHERE id = ? LIMIT 1",
      [vehicleId]
    );
    return !!rows[0];
  },

  async existsUser(userId) {
    const [rows] = await pool.query(
      "SELECT id FROM users WHERE id = ? LIMIT 1",
      [userId]
    );
    return !!rows[0];
  },

  // BỔ SUNG: Kiểm tra user có tồn tại và active không
  async existsActiveUser(userId) {
    const [rows] = await pool.query(
      "SELECT id FROM users WHERE id = ? AND status = 'active' LIMIT 1",
      [userId]
    );
    return !!rows[0];
  },

  // BỔ SUNG: Kiểm tra vehicle có tồn tại và active không
  async existsActiveVehicle(vehicleId) {
    const [rows] = await pool.query(
      "SELECT id FROM vehicles WHERE id = ? AND status = 'active' LIMIT 1",
      [vehicleId]
    );
    return !!rows[0];
  },
};

module.exports = AssignmentModel;