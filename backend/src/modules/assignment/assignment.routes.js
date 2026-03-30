const router = require("express").Router();

const AssignmentController = require("./assignment.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const roleMiddleware = require("../../middlewares/role.middleware");
const validateMiddleware = require("../../middlewares/validate.middleware");
const AssignmentValidation = require("./assignment.validation");
const ROLES = require("../../constants/roles");

// Tất cả routes đều cần xác thực
router.use(authMiddleware);

// ==================== USER VÀ ADMIN ĐỀU ĐƯỢC ====================
// User: xem, sửa, xóa dữ liệu (sẽ xử lý trong controller)
// Admin: giám sát được mọi thay đổi

// Lấy danh sách phân công (admin thấy tất cả, user chỉ thấy của mình)
router.get(
  "/",
  roleMiddleware(ROLES.ADMIN, ROLES.USER),
  validateMiddleware(AssignmentValidation.getAssignments),
  AssignmentController.getAssignments
);

// Lấy chi tiết phân công (admin xem được tất cả, user chỉ xem được của mình)
router.get(
  "/:id",
  roleMiddleware(ROLES.ADMIN, ROLES.USER),
  validateMiddleware(AssignmentValidation.getAssignmentDetail),
  AssignmentController.getAssignmentDetail
);

// Lấy phân công của user hiện tại (cả admin và user đều dùng được)
router.get(
  "/my/assignments",
  roleMiddleware(ROLES.ADMIN, ROLES.USER),
  AssignmentController.getMyAssignments
);

// ==================== CHỈ ADMIN MỚI ĐƯỢC ====================
// Tạo phân công mới (chỉ admin)
router.post(
  "/",
  roleMiddleware(ROLES.ADMIN),
  validateMiddleware(AssignmentValidation.createAssignment),
  AssignmentController.createAssignment
);

// Cập nhật phân công (chỉ admin)
router.put(
  "/:id",
  roleMiddleware(ROLES.ADMIN),
  validateMiddleware(AssignmentValidation.updateAssignment),
  AssignmentController.updateAssignment
);

// Xóa phân công (chỉ admin)
router.delete(
  "/:id",
  roleMiddleware(ROLES.ADMIN),
  validateMiddleware(AssignmentValidation.deleteAssignment),
  AssignmentController.deleteAssignment
);

// Phê duyệt phân công (chỉ admin)
router.patch(
  "/:id/approve",
  roleMiddleware(ROLES.ADMIN),
  AssignmentController.approveAssignment
);

// Từ chối phân công (chỉ admin)
router.patch(
  "/:id/reject",
  roleMiddleware(ROLES.ADMIN),
  AssignmentController.rejectAssignment
);

module.exports = router;