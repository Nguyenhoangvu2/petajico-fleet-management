const Joi = require("joi");

const idParam = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "any.required": "ID người dùng là bắt buộc",
    "number.base": "ID người dùng phải là số",
  }),
});

// ==================== VALIDATION CƠ BẢN ====================

// Create user validation (chỉ admin)
const createUser = Joi.object({
  body: Joi.object({
    username: Joi.string().trim().min(3).max(50).required().messages({
      "any.required": "Tên đăng nhập là bắt buộc",
      "string.min": "Tên đăng nhập phải có ít nhất {#limit} ký tự",
      "string.max": "Tên đăng nhập không được vượt quá {#limit} ký tự",
    }),
    password: Joi.string().min(6).required().messages({
      "any.required": "Mật khẩu là bắt buộc",
      "string.min": "Mật khẩu phải có ít nhất {#limit} ký tự",
    }),
    full_name: Joi.string().max(100).optional().allow("", null),
    email: Joi.string().email().optional().allow("", null),
    phone: Joi.string().max(20).optional().allow("", null),
    role: Joi.string().valid("admin", "user").default("user"),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Update user validation (chỉ admin)
const updateUser = Joi.object({
  body: Joi.object({
    full_name: Joi.string().max(100).optional().allow("", null),
    email: Joi.string().email().optional().allow("", null),
    phone: Joi.string().max(20).optional().allow("", null),
    address: Joi.string().max(255).optional().allow("", null),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Delete user validation
const deleteUser = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get user detail validation
const getUserDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get users list validation
const getUsers = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    role: Joi.string().valid("admin", "user").optional(),
    status: Joi.string().valid("active", "inactive").optional(),
    keyword: Joi.string().allow("", null).optional(),
  }).default({}),
});

// ==================== VALIDATION BỔ SUNG ====================

// Update user role validation (chỉ admin)
const updateUserRole = Joi.object({
  body: Joi.object({
    role: Joi.string().valid("admin", "user").required().messages({
      "any.required": "Vai trò là bắt buộc",
      "any.only": "Vai trò không hợp lệ",
    }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Toggle user status validation (chỉ admin)
const toggleUserStatus = Joi.object({
  body: Joi.object({
    status: Joi.string().valid("active", "inactive").required().messages({
      "any.required": "Trạng thái là bắt buộc",
      "any.only": "Trạng thái không hợp lệ",
    }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Reset user password validation (chỉ admin)
const resetUserPassword = Joi.object({
  body: Joi.object({
    new_password: Joi.string().min(6).required().messages({
      "any.required": "Mật khẩu mới là bắt buộc",
      "string.min": "Mật khẩu mới phải có ít nhất {#limit} ký tự",
    }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get user activities validation (admin giám sát)
const getUserActivities = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    action: Joi.string().optional(),
  }).default({}),
});

// Get user vehicles validation
const getUserVehicles = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string().valid("active", "inactive").optional(),
  }).default({}),
});

module.exports = {
  // Cơ bản
  createUser,
  updateUser,
  deleteUser,
  getUserDetail,
  getUsers,
  // Bổ sung
  updateUserRole,
  toggleUserStatus,
  resetUserPassword,
  getUserActivities,
  getUserVehicles,
};