const UserService = require("./user.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getUsers = asyncHandler(async (req, res) => {
  const data = await UserService.getUsers(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.LIST_FETCHED || "Lấy danh sách người dùng thành công"
  );
});

const getUserDetail = asyncHandler(async (req, res) => {
  const data = await UserService.getUserById(req.params.id, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.FETCHED || "Lấy thông tin người dùng thành công"
  );
});

const createUser = asyncHandler(async (req, res) => {
  const data = await UserService.createUser(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.CREATED || "Tạo người dùng thành công",
    201
  );
});

const updateUser = asyncHandler(async (req, res) => {
  const data = await UserService.updateUser(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.UPDATED || "Cập nhật người dùng thành công"
  );
});

const deleteUser = asyncHandler(async (req, res) => {
  await UserService.deleteUser(req.params.id, req.user);

  return success(
    res,
    null,
    MESSAGES.USER?.DELETED || "Xóa người dùng thành công"
  );
});

// ==================== BỔ SUNG THÊM ====================

// Cập nhật vai trò người dùng (chỉ admin)
const updateUserRole = asyncHandler(async (req, res) => {
  const data = await UserService.updateUserRole(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.ROLE_UPDATED || "Cập nhật vai trò người dùng thành công"
  );
});

// Khóa/Mở khóa tài khoản người dùng (chỉ admin)
const toggleUserStatus = asyncHandler(async (req, res) => {
  const data = await UserService.toggleUserStatus(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.UPDATED || "Cập nhật trạng thái người dùng thành công"
  );
});

// Đặt lại mật khẩu (chỉ admin)
const resetUserPassword = asyncHandler(async (req, res) => {
  const data = await UserService.resetUserPassword(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.PASSWORD_RESET || "Đặt lại mật khẩu thành công"
  );
});

// Lấy danh sách hoạt động của user (admin giám sát)
const getUserActivities = asyncHandler(async (req, res) => {
  const data = await UserService.getUserActivities(
    req.params.id,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.FETCHED || "Lấy danh sách hoạt động của người dùng thành công"
  );
});

// Lấy danh sách phương tiện user đang sử dụng
const getUserVehicles = asyncHandler(async (req, res) => {
  const data = await UserService.getUserVehicles(
    req.params.id,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.USER?.FETCHED || "Lấy danh sách phương tiện của người dùng thành công"
  );
});

// Lấy thống kê user (chỉ admin)
const getUserStats = asyncHandler(async (req, res) => {
  const data = await UserService.getUserStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.FETCHED || "Lấy thống kê người dùng thành công"
  );
});

module.exports = {
  getUsers,
  getUserDetail,
  createUser,
  updateUser,
  deleteUser,
  updateUserRole,        // Thêm mới - chỉ admin
  toggleUserStatus,      // Thêm mới - chỉ admin
  resetUserPassword,     // Thêm mới - chỉ admin
  getUserActivities,     // Thêm mới - admin giám sát
  getUserVehicles,       // Thêm mới
  getUserStats,          // Thêm mới - chỉ admin
};