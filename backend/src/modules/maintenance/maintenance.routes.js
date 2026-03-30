const router = require("express").Router();

const MaintenanceController = require("./maintenance.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const MaintenanceValidation = require("./maintenance.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================
// User: xem, sửa, xóa dữ liệu (được ghi log để admin giám sát)
// Admin: full quyền

// Lấy danh sách bảo trì (admin thấy tất cả, user thấy của mình hoặc phương tiện mình quản lý)
router.get(
  "/",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.getMaintenances),
  MaintenanceController.getMaintenances
);

// Lấy chi tiết bảo trì
router.get(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.getMaintenanceDetail),
  MaintenanceController.getMaintenanceDetail
);

// Lấy danh sách bảo trì theo phương tiện
router.get(
  "/vehicle/:vehicleId",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.getMaintenancesByVehicle),
  MaintenanceController.getMaintenancesByVehicle
);

// Lấy danh sách bảo trì sắp tới
router.get(
  "/upcoming",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.getUpcomingMaintenances),
  MaintenanceController.getUpcomingMaintenances
);

// Lấy danh sách bảo trì quá hạn
router.get(
  "/overdue",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.getOverdueMaintenances),
  MaintenanceController.getOverdueMaintenances
);

// Tạo bảo trì mới (user được phép tạo)
router.post(
  "/",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.createMaintenance),
  MaintenanceController.createMaintenance
);

// Cập nhật bảo trì (user được phép cập nhật)
router.put(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.updateMaintenance),
  MaintenanceController.updateMaintenance
);

// Xóa bảo trì (user được phép xóa)
router.delete(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.deleteMaintenance),
  MaintenanceController.deleteMaintenance
);

// Hoàn thành bảo trì (user được phép cập nhật)
router.patch(
  "/:id/complete",
  userRoleMiddleware,
  validateMiddleware(MaintenanceValidation.completeMaintenance),
  MaintenanceController.completeMaintenance
);

// ==================== CHỈ ADMIN ====================

// Thống kê bảo trì (chỉ admin)
router.get(
  "/stats",
  adminOnlyMiddleware,
  MaintenanceController.getMaintenanceStats
);

module.exports = router;