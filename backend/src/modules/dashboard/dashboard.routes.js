const router = require("express").Router();

const DashboardController = require("./dashboard.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const DashboardValidation = require("./dashboard.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================

// Dashboard tổng quan (admin thấy tất cả, user thấy dữ liệu của mình)
router.get(
  "/overview",
  userRoleMiddleware,
  DashboardController.getDashboardOverview
);

// Dashboard riêng cho user (thống kê cá nhân)
router.get(
  "/my-dashboard",
  userRoleMiddleware,
  DashboardController.getUserDashboard
);

// ==================== CHỈ ADMIN ====================

// Thống kê hoạt động của user (admin giám sát)
router.get(
  "/user-activity",
  adminOnlyMiddleware,
  validateMiddleware(DashboardValidation.getUserActivityStats),
  DashboardController.getUserActivityStats
);

// Thống kê phương tiện
router.get(
  "/vehicle-stats",
  adminOnlyMiddleware,
  validateMiddleware(DashboardValidation.getVehicleStats),
  DashboardController.getVehicleStats
);

// Thống kê bảo trì
router.get(
  "/maintenance-stats",
  adminOnlyMiddleware,
  validateMiddleware(DashboardValidation.getMaintenanceStats),
  DashboardController.getMaintenanceStats
);

// Xuất báo cáo
router.get(
  "/export",
  adminOnlyMiddleware,
  validateMiddleware(DashboardValidation.exportReport),
  DashboardController.exportReport
);

module.exports = router;