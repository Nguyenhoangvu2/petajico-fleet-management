const { verifyToken } = require("../utils/jwt");
const MESSAGES = require("../constants/messages");
const ROLES = require("../constants/roles");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.AUTH?.TOKEN_MISSING || "Token truy cập không được cung cấp",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.AUTH?.TOKEN_MISSING || "Token truy cập không được cung cấp",
      });
    }

    const decoded = verifyToken(token);

    req.user = {
      id: decoded.id,
      role: decoded.role,
      username: decoded.username || null,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: MESSAGES.AUTH?.TOKEN_EXPIRED || "Token đã hết hạn",
      });
    }
    
    return res.status(401).json({
      success: false,
      message: MESSAGES.AUTH?.INVALID_TOKEN || "Token không hợp lệ",
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === ROLES.ADMIN) {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
    });
  }
};

// Export trực tiếp các function
module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.adminMiddleware = adminMiddleware;