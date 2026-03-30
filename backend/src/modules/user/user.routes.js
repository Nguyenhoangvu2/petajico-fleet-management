const router = require("express").Router();

const UserController = require("./user.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const UserValidation = require("./user.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware.authMiddleware); // Sửa: gọi đúng function

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================
// Lấy danh sách người dùng (admin thấy tất cả, user chỉ thấy mình)
router.get(
  "/",
  userRoleMiddleware,
  validateMiddleware(UserValidation.getUsers),
  UserController.getUsers
);

// Lấy chi tiết người dùng
router.get(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(UserValidation.getUserDetail),
  UserController.getUserDetail
);

// ==================== CHỈ ADMIN ====================
// Tạo người dùng mới
router.post(
  "/",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.createUser),
  UserController.createUser
);

// Cập nhật người dùng
router.put(
  "/:id",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.updateUser),
  UserController.updateUser
);

// Xóa người dùng
router.delete(
  "/:id",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.deleteUser),
  UserController.deleteUser
);

// Cập nhật vai trò người dùng
router.patch(
  "/:id/role",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.updateUserRole),
  UserController.updateUserRole
);

// Khóa/Mở khóa tài khoản
router.patch(
  "/:id/status",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.toggleUserStatus),
  UserController.toggleUserStatus
);

// Đặt lại mật khẩu
router.post(
  "/:id/reset-password",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.resetUserPassword),
  UserController.resetUserPassword
);

// Lấy danh sách hoạt động của user
router.get(
  "/:id/activities",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.getUserActivities),
  UserController.getUserActivities
);

// Lấy danh sách phương tiện user đang sử dụng
router.get(
  "/:id/vehicles",
  adminOnlyMiddleware,
  validateMiddleware(UserValidation.getUserVehicles),
  UserController.getUserVehicles
);

// Thống kê user
router.get(
  "/stats",
  adminOnlyMiddleware,
  UserController.getUserStats
);

module.exports = router;