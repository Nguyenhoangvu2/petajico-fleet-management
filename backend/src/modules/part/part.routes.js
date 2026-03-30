const router = require("express").Router();

const PartController = require("./part.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { userRoleMiddleware, adminOnlyMiddleware } = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const PartValidation = require("./part.validation");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================
// User: xem, sửa, xóa dữ liệu (được ghi log để admin giám sát)
// Admin: full quyền

// Lấy danh sách phụ tùng
router.get(
  "/",
  userRoleMiddleware,
  validateMiddleware(PartValidation.getParts),
  PartController.getParts
);

// Lấy chi tiết phụ tùng
router.get(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(PartValidation.getPartDetail),
  PartController.getPartDetail
);

// Lấy danh sách phụ tùng sắp hết hàng
router.get(
  "/low-stock",
  userRoleMiddleware,
  validateMiddleware(PartValidation.getLowStockParts),
  PartController.getLowStockParts
);

// Lấy danh sách phụ tùng theo danh mục
router.get(
  "/category/:category",
  userRoleMiddleware,
  validateMiddleware(PartValidation.getPartsByCategory),
  PartController.getPartsByCategory
);

// Tạo phụ tùng mới (user được phép tạo)
router.post(
  "/",
  userRoleMiddleware,
  validateMiddleware(PartValidation.createPart),
  PartController.createPart
);

// Cập nhật phụ tùng (user được phép cập nhật)
router.put(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(PartValidation.updatePart),
  PartController.updatePart
);

// Xóa phụ tùng (user được phép xóa)
router.delete(
  "/:id",
  userRoleMiddleware,
  validateMiddleware(PartValidation.deletePart),
  PartController.deletePart
);

// Cập nhật tồn kho (user được phép)
router.patch(
  "/:id/stock",
  userRoleMiddleware,
  validateMiddleware(PartValidation.updateStock),
  PartController.updateStock
);

// Nhập kho (tăng số lượng) - user được phép
router.post(
  "/:id/import",
  userRoleMiddleware,
  validateMiddleware(PartValidation.importStock),
  PartController.importStock
);

// Xuất kho (giảm số lượng) - user được phép
router.post(
  "/:id/export",
  userRoleMiddleware,
  validateMiddleware(PartValidation.exportStock),
  PartController.exportStock
);

// ==================== CHỈ ADMIN ====================

// Thống kê phụ tùng (chỉ admin)
router.get(
  "/stats",
  adminOnlyMiddleware,
  PartController.getPartStats
);

module.exports = router;