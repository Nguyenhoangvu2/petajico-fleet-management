const MESSAGES = require("../constants/messages");
const ROLES = require("../constants/roles");

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.AUTH?.UNAUTHORIZED || "Chưa đăng nhập",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      let message = MESSAGES.AUTH?.FORBIDDEN || "Bạn không có quyền thực hiện hành động này";
      
      if (req.user.role === ROLES.USER) {
        message = "Chức năng này chỉ dành cho quản trị viên";
      }
      
      return res.status(403).json({
        success: false,
        message,
      });
    }

    next();
  };
};

const userRoleMiddleware = roleMiddleware(ROLES.USER, ROLES.ADMIN);
const adminOnlyMiddleware = roleMiddleware(ROLES.ADMIN);

module.exports = roleMiddleware;
module.exports.userRoleMiddleware = userRoleMiddleware;
module.exports.adminOnlyMiddleware = adminOnlyMiddleware;