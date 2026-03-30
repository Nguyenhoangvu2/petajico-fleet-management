const { pool } = require("../../config/db");

const ActivityLogModel = {
  async findAll({ where = "", values = [], limit, offset }) {
    // Đảm bảo where không chứa "WHERE" ở đầu
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        al.id,
        al.user_id,
        al.vehicle_id,
        al.action,
        al.description,
        al.created_at,
        u.username,
        u.full_name,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM activity_logs al
      LEFT JOIN users u ON u.id = al.user_id
      LEFT JOIN vehicles v ON v.id = al.vehicle_id
    `;
    
    if (cleanWhere) {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    sql += ` ORDER BY al.created_at DESC, al.id DESC`;
    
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
      FROM activity_logs al
    `;
    
    if (cleanWhere) {
      sql += ` WHERE ${cleanWhere}`;
    }
    
    const [rows] = await pool.query(sql, values);
    return rows[0]?.total || 0;
  },

  async findById(id) {
    const sql = `
      SELECT
        al.id,
        al.user_id,
        al.vehicle_id,
        al.action,
        al.description,
        al.created_at,
        u.username,
        u.full_name,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM activity_logs al
      LEFT JOIN users u ON u.id = al.user_id
      LEFT JOIN vehicles v ON v.id = al.vehicle_id
      WHERE al.id = ?
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  async create(payload) {
    const sql = `
      INSERT INTO activity_logs (
        user_id,
        vehicle_id,
        action,
        description,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
    `;
    const [result] = await pool.query(sql, [
      payload.user_id || null,
      payload.vehicle_id || null,
      payload.action,
      payload.description || null,
    ]);
    return result.insertId;
  },

  async findByUserId(userId, { where = "", values = [], limit, offset }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        al.id,
        al.vehicle_id,
        al.action,
        al.description,
        al.created_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM activity_logs al
      LEFT JOIN vehicles v ON v.id = al.vehicle_id
      WHERE al.user_id = ?
    `;
    
    const queryValues = [userId];
    
    if (cleanWhere) {
      sql += ` AND ${cleanWhere}`;
      queryValues.push(...values);
    }
    
    sql += ` ORDER BY al.created_at DESC, al.id DESC`;
    
    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  async findByAction(action, { where = "", values = [], limit, offset }) {
    let cleanWhere = where;
    if (cleanWhere && cleanWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanWhere = cleanWhere.trim().substring(5).trim();
    }
    
    let sql = `
      SELECT
        al.id,
        al.user_id,
        al.vehicle_id,
        al.action,
        al.description,
        al.created_at,
        u.username,
        u.full_name,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM activity_logs al
      LEFT JOIN users u ON u.id = al.user_id
      LEFT JOIN vehicles v ON v.id = al.vehicle_id
      WHERE al.action = ?
    `;
    
    const queryValues = [action];
    
    if (cleanWhere) {
      sql += ` AND ${cleanWhere}`;
      queryValues.push(...values);
    }
    
    sql += ` ORDER BY al.created_at DESC, al.id DESC`;
    
    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },
};

module.exports = ActivityLogModel;