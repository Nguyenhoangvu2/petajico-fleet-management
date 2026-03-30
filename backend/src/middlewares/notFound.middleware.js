const MESSAGES = require("../constants/messages");

const notFoundMiddleware = (req, res) => {
  return res.status(404).json({
    success: false,
    message: MESSAGES.COMMON?.NOT_FOUND || "Không tìm thấy tài nguyên",
    path: req.originalUrl,
    method: req.method,
  });
};

module.exports = notFoundMiddleware;