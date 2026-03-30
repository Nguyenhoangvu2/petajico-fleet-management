const router = require("express").Router();

const VehicleController = require("./vehicle.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const VehicleValidation = require("./vehicle.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================
// User: xem, sửa, xóa dữ liệu (được ghi log để admin giám sát)
// Admin: full quyền

// Lấy danh sách phương tiện
router.get(
  "/",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehicles),
  VehicleController.getVehicles
);

// Lấy chi tiết phương tiện
router.get(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehicleDetail),
  VehicleController.getVehicleDetail
);

// Lấy danh sách phương tiện theo trạng thái
router.get(
  "/status/:status",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehiclesByStatus),
  VehicleController.getVehiclesByStatus
);

// Lấy danh sách phương tiện đang được sử dụng
router.get(
  "/active",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getActiveVehicles),
  VehicleController.getActiveVehicles
);

// Lấy danh sách phương tiện có thể phân công
router.get(
  "/available",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getAvailableVehicles),
  VehicleController.getAvailableVehicles
);

// Lấy lịch sử phân công của phương tiện
router.get(
  "/:id/assignments",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehicleAssignmentHistory),
  VehicleController.getVehicleAssignmentHistory
);

// Lấy lịch sử bảo trì của phương tiện
router.get(
  "/:id/maintenance",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehicleMaintenanceHistory),
  VehicleController.getVehicleMaintenanceHistory
);

// Lấy danh sách phụ tùng của phương tiện
router.get(
  "/:id/parts",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.getVehicleParts),
  VehicleController.getVehicleParts
);

// Tạo phương tiện mới (user được phép tạo)
router.post(
  "/",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.createVehicle),
  VehicleController.createVehicle
);

// Cập nhật phương tiện (user được phép cập nhật)
router.put(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.updateVehicle),
  VehicleController.updateVehicle
);

// Xóa phương tiện (user được phép xóa)
router.delete(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.deleteVehicle),
  VehicleController.deleteVehicle
);

// Cập nhật trạng thái phương tiện (user được phép)
router.patch(
  "/:id/status",
  userRoleMiddleware,
  validateMiddleware(VehicleValidation.updateVehicleStatus),
  VehicleController.updateVehicleStatus
);

// ==================== CHỈ ADMIN ====================

// Phân công phương tiện cho user (chỉ admin)
router.post(
  "/:id/assign",
  adminOnlyMiddleware,
  validateMiddleware(VehicleValidation.assignVehicle),
  VehicleController.assignVehicle
);

// Thu hồi phương tiện (chỉ admin)
router.post(
  "/:id/unassign",
  adminOnlyMiddleware,
  validateMiddleware(VehicleValidation.unassignVehicle),
  VehicleController.unassignVehicle
);

// Thống kê phương tiện (chỉ admin)
router.get(
  "/stats",
  adminOnlyMiddleware,
  VehicleController.getVehicleStats
);

module.exports = router;