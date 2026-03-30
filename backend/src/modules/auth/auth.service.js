const { pool } = require("../../config/db");
const { comparePassword, hashPassword } = require("../../utils/hash");
const { signToken } = require("../../utils/jwt");
const MESSAGES = require("../../constants/messages");
const ACTIVITY_TYPES = require("../../constants/activityTypes");
const ROLES = require("../../constants/roles");

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createActivityLog = async ({ userId, action, vehicleId = null, description = null }) => {
  try {
    await pool.query(
      `
      INSERT INTO activity_logs (
        user_id,
        action,
        vehicle_id,
        description,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
      `,
      [userId || null, action, vehicleId, description]
    );
  } catch (error) {
    console.error("Create activity log failed:", error.message);
  }
};

const sanitizeUser = (user) => {
  if (!user) return null;

  return {
    id: user.id,
    username: user.username,
    full_name: user.full_name || null,
    email: user.email || null,
    phone: user.phone || null,
    role: user.role,
    created_at: user.created_at || null,
    updated_at: user.updated_at || null,
  };
};

const login = async ({ username, password }) => {
  const [rows] = await pool.query(
    `
    SELECT id, username, password, full_name, email, phone, role, created_at, updated_at
    FROM users
    WHERE username = ?
    LIMIT 1
    `,
    [username]
  );

  const user = rows[0];

  if (!user) {
    throw createHttpError(
      MESSAGES.AUTH?.INVALID_CREDENTIALS || "Tên đăng nhập hoặc mật khẩu không đúng",
      401
    );
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw createHttpError(
      MESSAGES.AUTH?.INVALID_CREDENTIALS || "Tên đăng nhập hoặc mật khẩu không đúng",
      401
    );
  }

  const token = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
  });

  await createActivityLog({
    userId: user.id,
    action: ACTIVITY_TYPES.AUTH?.LOGIN || "LOGIN",
    description: `Người dùng ${user.username} đã đăng nhập`,
  });

  return {
    user: sanitizeUser(user),
    token,
  };
};

const getProfile = async (userId) => {
  const [rows] = await pool.query(
    `
    SELECT id, username, full_name, email, phone, role, created_at, updated_at
    FROM users
    WHERE id = ?
    LIMIT 1
    `,
    [userId]
  );

  const user = rows[0];

  if (!user) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  return sanitizeUser(user);
};

// BỔ SUNG: Đăng ký tài khoản mới (chỉ admin)
const register = async (payload, currentUser) => {
  // Kiểm tra quyền admin
  if (currentUser?.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  // Kiểm tra username đã tồn tại chưa
  const [existingUser] = await pool.query(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    [payload.username]
  );

  if (existingUser.length > 0) {
    throw createHttpError(
      MESSAGES.USER?.ALREADY_EXISTS || "Tên đăng nhập đã tồn tại",
      409
    );
  }

  // Mã hóa mật khẩu
  const hashedPassword = await hashPassword(payload.password);

  // Tạo user mới
  const [result] = await pool.query(
    `
    INSERT INTO users (
      username,
      password,
      full_name,
      email,
      phone,
      role,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `,
    [
      payload.username,
      hashedPassword,
      payload.full_name || null,
      payload.email || null,
      payload.phone || null,
      payload.role || ROLES.USER,
    ]
  );

  const newUserId = result.insertId;

  // Ghi log hoạt động
  await createActivityLog({
    userId: currentUser.id,
    action: ACTIVITY_TYPES.USER?.CREATE || "USER_CREATE",
    description: `Admin ${currentUser.username} đã tạo tài khoản ${payload.username} với role ${payload.role || ROLES.USER}`,
  });

  // Lấy thông tin user vừa tạo
  return getProfile(newUserId);
};

// BỔ SUNG: Đổi mật khẩu
const changePassword = async (userId, payload) => {
  // Lấy thông tin user hiện tại
  const [rows] = await pool.query(
    "SELECT password FROM users WHERE id = ? LIMIT 1",
    [userId]
  );

  if (!rows.length) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  const user = rows[0];

  // Kiểm tra mật khẩu cũ
  const isPasswordValid = await comparePassword(payload.old_password, user.password);
  if (!isPasswordValid) {
    throw createHttpError("Mật khẩu cũ không đúng", 400);
  }

  // Mã hóa mật khẩu mới
  const hashedNewPassword = await hashPassword(payload.new_password);

  // Cập nhật mật khẩu
  await pool.query(
    "UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?",
    [hashedNewPassword, userId]
  );

  // Ghi log hoạt động
  await createActivityLog({
    userId,
    action: ACTIVITY_TYPES.USER?.CHANGE_PASSWORD || "USER_CHANGE_PASSWORD",
    description: `Người dùng #${userId} đã đổi mật khẩu`,
  });

  return true;
};

// BỔ SUNG: Cập nhật thông tin cá nhân
const updateProfile = async (userId, payload, currentUser) => {
  // Kiểm tra user tồn tại
  const [rows] = await pool.query(
    "SELECT id FROM users WHERE id = ? LIMIT 1",
    [userId]
  );

  if (!rows.length) {
    throw createHttpError(MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng", 404);
  }

  // User chỉ được cập nhật thông tin của chính mình
  if (currentUser?.role !== ROLES.ADMIN && currentUser?.id !== userId) {
    throw createHttpError(
      MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật thông tin người dùng khác",
      403
    );
  }

  // Xây dựng câu lệnh update động
  const updateFields = [];
  const updateValues = [];

  if (payload.full_name !== undefined) {
    updateFields.push("full_name = ?");
    updateValues.push(payload.full_name);
  }
  if (payload.email !== undefined) {
    updateFields.push("email = ?");
    updateValues.push(payload.email);
  }
  if (payload.phone !== undefined) {
    updateFields.push("phone = ?");
    updateValues.push(payload.phone);
  }
  if (payload.address !== undefined) {
    updateFields.push("address = ?");
    updateValues.push(payload.address);
  }

  if (updateFields.length === 0) {
    return getProfile(userId);
  }

  updateFields.push("updated_at = NOW()");
  updateValues.push(userId);

  await pool.query(
    `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`,
    updateValues
  );

  // Ghi log hoạt động
  await createActivityLog({
    userId: currentUser.id,
    action: ACTIVITY_TYPES.USER?.UPDATE || "USER_UPDATE",
    description: `Người dùng #${userId} đã cập nhật thông tin cá nhân`,
  });

  return getProfile(userId);
};

// BỔ SUNG: Đăng xuất
const logout = async (userId) => {
  await createActivityLog({
    userId,
    action: ACTIVITY_TYPES.AUTH?.LOGOUT || "LOGOUT",
    description: `Người dùng #${userId} đã đăng xuất`,
  });

  return true;
};

module.exports = {
  login,
  getProfile,
  register,
  changePassword,
  updateProfile,
  logout,
};