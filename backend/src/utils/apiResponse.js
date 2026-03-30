/**
 * Response helper functions
 * All messages are in Vietnamese for better user experience
 */

/**
 * Success response
 * @param {Object} res - Express response object
 * @param {*} data - Data to return
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const success = (res, data = null, message = "Thành công", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 400)
 * @param {*} errors - Detailed errors (optional)
 */
const error = (res, message = "Lỗi", statusCode = 400, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};

/**
 * Created response (201)
 * @param {Object} res - Express response object
 * @param {*} data - Data to return
 * @param {string} message - Success message
 */
const created = (res, data = null, message = "Tạo thành công") => {
  return success(res, data, message, 201);
};

/**
 * Updated response (200)
 * @param {Object} res - Express response object
 * @param {*} data - Data to return
 * @param {string} message - Success message
 */
const updated = (res, data = null, message = "Cập nhật thành công") => {
  return success(res, data, message, 200);
};

/**
 * Deleted response (200)
 * @param {Object} res - Express response object
 * @param {string} message - Success message
 */
const deleted = (res, message = "Xóa thành công") => {
  return success(res, null, message, 200);
};

/**
 * Not found response (404)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const notFound = (res, message = "Không tìm thấy tài nguyên") => {
  return error(res, message, 404);
};

/**
 * Unauthorized response (401)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const unauthorized = (res, message = "Chưa đăng nhập") => {
  return error(res, message, 401);
};

/**
 * Forbidden response (403)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const forbidden = (res, message = "Bạn không có quyền thực hiện hành động này") => {
  return error(res, message, 403);
};

/**
 * Validation error response (422)
 * @param {Object} res - Express response object
 * @param {*} errors - Validation errors
 * @param {string} message - Error message
 */
const validationError = (res, errors, message = "Dữ liệu không hợp lệ") => {
  return error(res, message, 422, errors);
};

/**
 * Bad request response (400)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const badRequest = (res, message = "Yêu cầu không hợp lệ") => {
  return error(res, message, 400);
};

/**
 * Conflict response (409)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const conflict = (res, message = "Dữ liệu đã tồn tại") => {
  return error(res, message, 409);
};

/**
 * Server error response (500)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 */
const serverError = (res, message = "Lỗi máy chủ nội bộ") => {
  return error(res, message, 500);
};

/**
 * Paginated response
 * @param {Object} res - Express response object
 * @param {Array} items - List of items
 * @param {number} total - Total items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {string} message - Success message
 */
const paginated = (res, items, total, page, limit, message = "Lấy dữ liệu thành công") => {
  return res.status(200).json({
    success: true,
    message,
    data: items,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
};

module.exports = {
  success,
  error,
  created,
  updated,
  deleted,
  notFound,
  unauthorized,
  forbidden,
  validationError,
  badRequest,
  conflict,
  serverError,
  paginated,
};