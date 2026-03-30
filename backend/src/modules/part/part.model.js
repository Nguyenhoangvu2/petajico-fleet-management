const { pool } = require("../../config/db");

const PartModel = {
 async findAll({ where = "", values = [], limit, offset }) {
  let sql = `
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
      p.category,
      p.min_quantity,
      p.created_at,
      p.updated_at,
      v.name AS vehicle_name,
      v.plate AS vehicle_plate,
      m.title AS maintenance_title
    FROM parts p
    LEFT JOIN vehicles v ON v.id = p.vehicle_id
    LEFT JOIN maintenance m ON m.id = p.maintenance_id
  `;

  // Thêm WHERE chỉ khi có điều kiện
  if (where && where.trim() !== '') {
    sql += ` WHERE ${where}`;
  }
  
  sql += ` ORDER BY p.created_at DESC, p.id DESC`;

  const queryValues = [...values];

  if (typeof limit === "number" && typeof offset === "number") {
    sql += " LIMIT ? OFFSET ?";
    queryValues.push(limit, offset);
  }

  console.log("FINAL SQL:", sql);
  
  const [rows] = await pool.query(sql, queryValues);
  return rows;
},

async countAll({ where = "", values = [] }) {
  let sql = `
    SELECT COUNT(*) AS total
    FROM parts p
    LEFT JOIN vehicles v ON v.id = p.vehicle_id
    LEFT JOIN maintenance m ON m.id = p.maintenance_id
  `;

  if (where && where.trim() !== '') {
    sql += ` WHERE ${where}`;
  }
  
  const [rows] = await pool.query(sql, values);
  return rows[0]?.total || 0;
},

  async findById(id) {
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
        p.category,
        p.min_quantity,
        p.created_at,
        p.updated_at,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate,
        m.title AS maintenance_title
      FROM parts p
      LEFT JOIN vehicles v ON v.id = p.vehicle_id
      LEFT JOIN maintenance m ON m.id = p.maintenance_id
      WHERE p.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  async create(payload) {
    const sql = `
      INSERT INTO parts (
        vehicle_id,
        maintenance_id,
        name,
        part_number,
        quantity,
        unit_price,
        supplier,
        installed_date,
        note,
        status,
        category,
        min_quantity,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id || null,
      payload.maintenance_id || null,
      payload.name,
      payload.part_number || null,
      payload.quantity || 0,
      payload.unit_price || 0,
      payload.supplier || null,
      payload.installed_date || null,
      payload.note || null,
      payload.status || "available",
      payload.category || null,
      payload.min_quantity || 0,
    ]);

    return result.insertId;
  },

  async update(id, payload) {
    const sql = `
      UPDATE parts
      SET
        vehicle_id = ?,
        maintenance_id = ?,
        name = ?,
        part_number = ?,
        quantity = ?,
        unit_price = ?,
        supplier = ?,
        installed_date = ?,
        note = ?,
        status = ?,
        category = ?,
        min_quantity = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    const [result] = await pool.query(sql, [
      payload.vehicle_id || null,
      payload.maintenance_id || null,
      payload.name,
      payload.part_number || null,
      payload.quantity,
      payload.unit_price,
      payload.supplier || null,
      payload.installed_date || null,
      payload.note || null,
      payload.status,
      payload.category || null,
      payload.min_quantity,
      id,
    ]);

    return result.affectedRows;
  },

  async remove(id) {
    const [result] = await pool.query("DELETE FROM parts WHERE id = ?", [id]);
    return result.affectedRows;
  },

  async existsVehicle(vehicleId) {
    if (!vehicleId) return true;
    const [rows] = await pool.query(
      "SELECT id FROM vehicles WHERE id = ? LIMIT 1",
      [vehicleId]
    );
    return !!rows[0];
  },

  async existsMaintenance(maintenanceId) {
    if (!maintenanceId) return true;
    const [rows] = await pool.query(
      "SELECT id FROM maintenance WHERE id = ? LIMIT 1",
      [maintenanceId]
    );
    return !!rows[0];
  },

  // ==================== BỔ SUNG THÊM ====================

  // Cập nhật số lượng tồn kho
  async updateQuantity(id, quantity) {
    const sql = `
      UPDATE parts
      SET quantity = ?, updated_at = NOW()
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [quantity, id]);
    return result.affectedRows;
  },

  // Tăng số lượng (nhập kho)
  async increaseQuantity(id, amount) {
    const sql = `
      UPDATE parts
      SET quantity = quantity + ?, updated_at = NOW()
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [amount, id]);
    return result.affectedRows;
  },

  // Giảm số lượng (xuất kho), kiểm tra tồn kho
  async decreaseQuantity(id, amount) {
    // Kiểm tra tồn kho trước
    const part = await this.findById(id);
    if (!part) {
      throw new Error("Part not found");
    }
    if (part.quantity < amount) {
      throw new Error(`Insufficient stock. Available: ${part.quantity}, Requested: ${amount}`);
    }
    
    const sql = `
      UPDATE parts
      SET quantity = quantity - ?, updated_at = NOW()
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [amount, id]);
    return result.affectedRows;
  },

  // Lấy danh sách phụ tùng sắp hết hàng
  async findLowStock({ where = "", values = [], limit, offset }) {
    let sql = `
      SELECT
        p.id,
        p.name,
        p.part_number,
        p.quantity,
        p.min_quantity,
        p.unit_price,
        p.supplier,
        p.status,
        p.category,
        v.name AS vehicle_name,
        v.plate AS vehicle_plate
      FROM parts p
      LEFT JOIN vehicles v ON v.id = p.vehicle_id
      WHERE p.quantity <= p.min_quantity
        ${where ? `AND ${where}` : ""}
      ORDER BY (p.quantity / NULLIF(p.min_quantity, 0)) ASC, p.created_at DESC
    `;

    const queryValues = [...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  // Lấy danh sách phụ tùng theo danh mục
  async findByCategory(category, { where = "", values = [], limit, offset }) {
    let sql = `
      SELECT
        p.id,
        p.name,
        p.part_number,
        p.quantity,
        p.unit_price,
        p.supplier,
        p.status,
        p.category
      FROM parts p
      WHERE p.category = ? ${where ? `AND ${where}` : ""}
      ORDER BY p.name ASC
    `;

    const queryValues = [category, ...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },

  // Thống kê số lượng theo danh mục
  async countByCategory() {
    const sql = `
      SELECT 
        category,
        COUNT(*) AS count,
        SUM(quantity) AS total_quantity,
        SUM(quantity * unit_price) AS total_value
      FROM parts
      GROUP BY category
      ORDER BY count DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  // Thống kê theo trạng thái
  async countByStatus() {
    const sql = `
      SELECT 
        status,
        COUNT(*) AS count,
        SUM(quantity) AS total_quantity
      FROM parts
      GROUP BY status
      ORDER BY count DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  // Lấy tổng giá trị tồn kho
  async getTotalInventoryValue() {
    const sql = `
      SELECT 
        SUM(quantity * unit_price) AS total_value,
        COUNT(*) AS total_items
      FROM parts
    `;
    const [rows] = await pool.query(sql);
    return rows[0] || { total_value: 0, total_items: 0 };
  },

  // Lấy danh sách phụ tùng theo maintenance_id
  async findByMaintenanceId(maintenanceId) {
    const sql = `
      SELECT
        p.id,
        p.name,
        p.part_number,
        p.quantity,
        p.unit_price,
        p.installed_date,
        p.note
      FROM parts p
      WHERE p.maintenance_id = ?
      ORDER BY p.created_at DESC
    `;
    const [rows] = await pool.query(sql, [maintenanceId]);
    return rows;
  },

  // Tìm kiếm phụ tùng theo tên hoặc mã
  async search(keyword, { where = "", values = [], limit, offset }) {
    let sql = `
      SELECT
        p.id,
        p.name,
        p.part_number,
        p.quantity,
        p.unit_price,
        p.supplier,
        p.status,
        p.category,
        v.name AS vehicle_name
      FROM parts p
      LEFT JOIN vehicles v ON v.id = p.vehicle_id
      WHERE (p.name LIKE ? OR p.part_number LIKE ?)
        ${where ? `AND ${where}` : ""}
      ORDER BY p.name ASC
    `;

    const searchPattern = `%${keyword}%`;
    const queryValues = [searchPattern, searchPattern, ...values];

    if (typeof limit === "number" && typeof offset === "number") {
      sql += " LIMIT ? OFFSET ?";
      queryValues.push(limit, offset);
    }

    const [rows] = await pool.query(sql, queryValues);
    return rows;
  },
};

module.exports = PartModel;