const router = require("express").Router();

const LogController = require("./log.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const LogValidation = require("./log.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware.authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================

// Lấy danh sách log
router.get(
  "/",
  userRoleMiddleware,
  validateMiddleware(LogValidation.getLogs),
  LogController.getLogs
);

// Lấy chi tiết log
router.get(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(LogValidation.getLogDetail),
  LogController.getLogDetail
);

// ==================== CHỈ ADMIN ====================

// Lấy log theo user cụ thể
router.get(
  "/user/:userId",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.getLogsByUser),
  LogController.getLogsByUser
);

// Lấy log theo action
router.get(
  "/action/:action",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.getLogsByAction),
  LogController.getLogsByAction
);

// Thống kê log
router.get(
  "/statistics",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.getLogStatistics),
  LogController.getLogStatistics
);

// Xuất log
router.get(
  "/export",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.exportLogs),
  LogController.exportLogs
);

// Xóa log cũ
router.delete(
  "/clear",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.clearOldLogs),
  LogController.clearOldLogs
);

// Tạo log (API cho hệ thống)
router.post(
  "/",
  adminOnlyMiddleware,
  validateMiddleware(LogValidation.createLog),
  LogController.createLog
);

module.exports = router;