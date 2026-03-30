const router = require("express").Router();

const AuthController = require("./auth.controller");
const validateMiddleware = require("../../middlewares/validate.middleware");
const authMiddleware = require("../../middlewares/auth.middleware");
const { adminOnlyMiddleware, userRoleMiddleware } = require("../../middlewares/role.middleware");
const AuthValidation = require("./auth.validation");

// ==================== PUBLIC ROUTES ====================
router.post(
  "/login",
  validateMiddleware(AuthValidation.login),
  AuthController.login
);

// ==================== ROUTES CẦN XÁC THỰC ====================
router.use(authMiddleware.authMiddleware); // Sửa: gọi đúng function

router.get(
  "/profile",
  userRoleMiddleware,
  validateMiddleware(AuthValidation.getProfile),
  AuthController.getProfile
);

router.put(
  "/profile",
  userRoleMiddleware,
  validateMiddleware(AuthValidation.updateProfile),
  AuthController.updateProfile
);

router.post(
  "/change-password",
  userRoleMiddleware,
  validateMiddleware(AuthValidation.changePassword),
  AuthController.changePassword
);

router.post(
  "/logout",
  userRoleMiddleware,
  AuthController.logout
);

// ==================== CHỈ ADMIN ====================
router.post(
  "/register",
  adminOnlyMiddleware,
  validateMiddleware(AuthValidation.register),
  AuthController.register
);

module.exports = router;