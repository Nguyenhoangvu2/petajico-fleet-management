const authMiddleware = require("./auth.middleware");
const roleMiddleware = require("./role.middleware");
const validateMiddleware = require("./validate.middleware");
const errorMiddleware = require("./error.middleware");
const notFoundMiddleware = require("./notFound.middleware");

module.exports = {
  authMiddleware: authMiddleware.authMiddleware,
  adminMiddleware: authMiddleware.adminMiddleware,
  roleMiddleware: roleMiddleware,
  userRoleMiddleware: roleMiddleware.userRoleMiddleware,
  adminOnlyMiddleware: roleMiddleware.adminOnlyMiddleware,
  validateMiddleware,
  errorMiddleware,
  notFoundMiddleware,
};