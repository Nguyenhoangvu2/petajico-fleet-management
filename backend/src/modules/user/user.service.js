const { pool } = require("../../config/db");
const MESSAGES = require("../../constants/messages");
const ACTIVITY_TYPES = require("../../constants/activityTypes");
const ROLES = require("../../constants/roles");
const { hashPassword } = require("../../utils/hash");
const { getPagination, getPagingData } = require("../../utils/pagination");

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const sanitizeUser = (user) => {
  if (!user) return null;

  return {
    id: user.id,
    username: user.username,
    full_name: user.full_name || null,
    email: user.email || null,
    phone: user.phone || null,
    address: user.address || null,
    role: user.role,
    status: user.status || "active",
    created_at: user.created_at || null,
    updated_at: user.updated_at || null,
  };
};

const createActivityLog = async ({ userId, action, vehicleId = null, description }) => {
  try {
    await pool.query(
      `
      INSERT INTO activity_logs (
        user_id,
        vehicle_id,
        action,
        description,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
      `,
      [userId || null, vehicleId, action, description || null]
    );
  } catch (error) {
    console.error("Create activity log failed:", error.message);
  }
};

const findUserByIdRaw = async (id) => {
  const [rows] = await pool.query(
    `
    SELECT
      u.id,
      u.username,
      u.password,
      u.full_name,
      u.email,
      u.phone,
      u.address,
      u.role,
      u.status,
      u.created_at,
      u.updated_at
    FROM users u
    WHERE u.id = ?
    LIMIT 1
    `,
    [id]
  );
  return rows[0] || null;
};

const findUserByUsername = async (username, excludeId = null) => {
  let sql = `
    SELECT u.id, u.username, u.full_name, u.role, u.status
    FROM users u
    WHERE u.username = ?
  `;
  const values = [username];

  if (excludeId) {
    sql += " AND u.id != ?";
    values.push(excludeId);
  }

  sql += " LIMIT 1";
  const [rows] = await pool.query(sql, values);
  return rows[0] || null;
};

const getUsers = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  // Xây dựng conditions và values
  const conditions = [];
  const values = [];

  // Phân quyền: user chỉ thấy thông tin của mình
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    conditions.push("u.id = ?");
    values.push(currentUser.id);
  }

  // Filters
  if (query.role) {
    conditions.push("u.role = ?");
    values.push(query.role);
  }
  if (query.status) {
    conditions.push("u.status = ?");
    values.push(query.status);
  }

  // Search keyword
  if (query.keyword && query.keyword.trim()) {
    const keyword = `%${query.keyword}%`;
    conditions.push("(u.username LIKE ? OR u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)");
    values.push(keyword, keyword, keyword, keyword);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const listSql = `
    SELECT
      u.id,
      u.username,
      u.full_name,
      u.email,
      u.phone,
      u.role,
      u.status,
      u.created_at,
      u.updated_at
    FROM users u
    ${whereClause}
    ORDER BY u.id DESC
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM users u
    ${whereClause}
  `;

  const [[rows], [countRows]] = await Promise.all([
    pool.query(listSql, [...values, limit, offset]),
    pool.query(countSql, values),
  ]);

  return getPagingData(rows, countRows[0]?.total || 0, page, limit);
};

const getUserById = async (id, currentUser = null) => {
  const user = await findUserByIdRaw(id);
  if (!user) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }
  if (currentUser && currentUser.role !== ROLES.ADMIN && currentUser.id !== Number(id)) {
    throw createHttpError(MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem thông tin người dùng khác", 403);
  }
  return sanitizeUser(user);
};

const createUser = async (payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existedUser = await findUserByUsername(payload.username);
  if (existedUser) {
    throw createHttpError(MESSAGES.USER?.ALREADY_EXISTS || "Tên đăng nhập đã tồn tại", 409);
  }

  const hashedPassword = await hashPassword(payload.password);

  const [result] = await pool.query(
    `
    INSERT INTO users (
      username, password, full_name, email, phone, address, role, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
    `,
    [
      payload.username,
      hashedPassword,
      payload.full_name || null,
      payload.email || null,
      payload.phone || null,
      payload.address || null,
      payload.role || ROLES.USER,
    ]
  );

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.USER?.CREATE || "USER_CREATE",
    description: `Admin ${currentUser.username} đã tạo user #${result.insertId}: ${payload.username}`,
  });

  return getUserById(result.insertId, currentUser);
};

const updateUser = async (id, payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existingUser = await findUserByIdRaw(id);
  if (!existingUser) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  await pool.query(
    `
    UPDATE users
    SET
      full_name = ?,
      email = ?,
      phone = ?,
      address = ?,
      updated_at = NOW()
    WHERE id = ?
    `,
    [
      payload.full_name || existingUser.full_name,
      payload.email || existingUser.email,
      payload.phone || existingUser.phone,
      payload.address || existingUser.address,
      id,
    ]
  );

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.USER?.UPDATE || "USER_UPDATE",
    description: `Admin ${currentUser.username} đã cập nhật user #${id}`,
  });

  return getUserById(id, currentUser);
};

const deleteUser = async (id, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existingUser = await findUserByIdRaw(id);
  if (!existingUser) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  if (currentUser.id === Number(id)) {
    throw createHttpError(MESSAGES.USER?.CANNOT_DELETE_SELF || "Bạn không thể xóa tài khoản của chính mình", 400);
  }

  await pool.query("DELETE FROM users WHERE id = ?", [id]);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.USER?.DELETE || "USER_DELETE",
    description: `Admin ${currentUser.username} đã xóa user #${id}: ${existingUser.username}`,
  });

  return true;
};

const updateUserRole = async (id, payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existingUser = await findUserByIdRaw(id);
  if (!existingUser) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  if (currentUser.id === Number(id)) {
    throw createHttpError(MESSAGES.USER?.CANNOT_CHANGE_OWN_ROLE || "Bạn không thể thay đổi vai trò của chính mình", 400);
  }

  await pool.query("UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?", [payload.role, id]);

  await createActivityLog({
    userId: currentUser?.id,
    action: "USER_CHANGE_ROLE",
    description: `Admin ${currentUser.username} đã đổi role user #${id} thành ${payload.role}`,
  });

  return getUserById(id, currentUser);
};

const toggleUserStatus = async (id, payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existingUser = await findUserByIdRaw(id);
  if (!existingUser) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  if (currentUser.id === Number(id)) {
    throw createHttpError("Bạn không thể khóa tài khoản của chính mình", 400);
  }

  await pool.query("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?", [payload.status, id]);

  await createActivityLog({
    userId: currentUser?.id,
    action: "USER_TOGGLE_STATUS",
    description: `Admin ${currentUser.username} đã ${payload.status === "active" ? "mở khóa" : "khóa"} user #${id}`,
  });

  return getUserById(id, currentUser);
};

const resetUserPassword = async (id, payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const existingUser = await findUserByIdRaw(id);
  if (!existingUser) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  const hashedPassword = await hashPassword(payload.new_password);
  await pool.query("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?", [hashedPassword, id]);

  await createActivityLog({
    userId: currentUser?.id,
    action: "USER_RESET_PASSWORD",
    description: `Admin ${currentUser.username} đã đặt lại mật khẩu cho user #${id}`,
  });

  return getUserById(id, currentUser);
};

const getUserActivities = async (id, query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const { page, limit, offset } = getPagination(query);

  const conditions = ["al.user_id = ?"];
  const values = [id];

  if (query.start_date) {
    conditions.push("DATE(al.created_at) >= ?");
    values.push(query.start_date);
  }
  if (query.end_date) {
    conditions.push("DATE(al.created_at) <= ?");
    values.push(query.end_date);
  }
  if (query.action) {
    conditions.push("al.action = ?");
    values.push(query.action);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const listSql = `
    SELECT al.id, al.action, al.description, al.created_at, v.name AS vehicle_name, v.plate AS vehicle_plate
    FROM activity_logs al
    LEFT JOIN vehicles v ON v.id = al.vehicle_id
    ${whereClause}
    ORDER BY al.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM activity_logs al
    ${whereClause}
  `;

  const [[rows], [countRows]] = await Promise.all([
    pool.query(listSql, [...values, limit, offset]),
    pool.query(countSql, values),
  ]);

  return getPagingData(rows, countRows[0]?.total || 0, page, limit);
};

const getUserVehicles = async (id, query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const { page, limit, offset } = getPagination(query);

  const conditions = ["a.user_id = ? AND a.status = 'approved'"];
  const values = [id];

  if (query.status) {
    conditions.push("v.status = ?");
    values.push(query.status);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const listSql = `
    SELECT v.id, v.name, v.plate, v.status, v.brand, v.model, a.assigned_date, a.note AS assignment_note
    FROM assignments a
    INNER JOIN vehicles v ON v.id = a.vehicle_id
    ${whereClause}
    ORDER BY a.assigned_date DESC
    LIMIT ? OFFSET ?
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM assignments a
    INNER JOIN vehicles v ON v.id = a.vehicle_id
    ${whereClause}
  `;

  const [[rows], [countRows]] = await Promise.all([
    pool.query(listSql, [...values, limit, offset]),
    pool.query(countSql, values),
  ]);

  return getPagingData(rows, countRows[0]?.total || 0, page, limit);
};

const getUserStats = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }

  const [roleStats] = await pool.query(`
    SELECT role, COUNT(*) AS count FROM users GROUP BY role
  `);

  const [statusStats] = await pool.query(`
    SELECT status, COUNT(*) AS count FROM users GROUP BY status
  `);

  const [total] = await pool.query(`SELECT COUNT(*) AS total FROM users`);

  return {
    total: total[0]?.total || 0,
    role_stats: roleStats,
    status_stats: statusStats,
  };
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserRole,
  toggleUserStatus,
  resetUserPassword,
  getUserActivities,
  getUserVehicles,
  getUserStats,
};