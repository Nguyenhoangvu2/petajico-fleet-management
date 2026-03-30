const MESSAGES = require("../constants/messages");

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || MESSAGES.COMMON?.SERVER_ERROR || "Lỗi máy chủ nội bộ";
  let errors = err.errors || null;

  // Xử lý lỗi validation từ Joi
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = MESSAGES.COMMON?.VALIDATION_FAILED || "Dữ liệu không hợp lệ";
    errors = err.details?.map(e => ({
      field: e.path.join("."),
      message: e.message,
    })) || null;
  }

  // Xử lý lỗi database
  if (err.code === "ER_DUP_ENTRY") {
    statusCode = 409;
    message = "Dữ liệu đã tồn tại";
  }

  if (err.code === "ER_NO_REFERENCED_ROW") {
    statusCode = 400;
    message = "Dữ liệu tham chiếu không tồn tại";
  }

  // Log lỗi chi tiết
  if (process.env.NODE_ENV !== "production" || statusCode >= 500) {
    console.error("=== ERROR LOG ===");
    console.error("Time:", new Date().toISOString());
    console.error("Status:", statusCode);
    console.error("Message:", err.message);
    console.error("Stack:", err.stack);
    console.error("Method:", req.method);
    console.error("URL:", req.originalUrl);
    console.error("IP:", req.ip);
    console.error("User:", req.user?.id || "anonymous");
    console.error("================\n");
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

module.exports = errorMiddleware;
module.exports.AppError = AppError;