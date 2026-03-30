const Joi = require("joi");

// Login validation
const login = Joi.object({
  body: Joi.object({
    username: Joi.string().required().messages({
      "any.required": "Tên đăng nhập là bắt buộc",
      "string.empty": "Tên đăng nhập không được để trống",
    }),
    password: Joi.string().required().messages({
      "any.required": "Mật khẩu là bắt buộc",
      "string.empty": "Mật khẩu không được để trống",
    }),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Get profile validation
const getProfile = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Register validation (chỉ admin)
const register = Joi.object({
  body: Joi.object({
    username: Joi.string().min(3).max(50).required().messages({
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

// Update profile validation
const updateProfile = Joi.object({
  body: Joi.object({
    full_name: Joi.string().max(100).optional().allow("", null),
    email: Joi.string().email().optional().allow("", null),
    phone: Joi.string().max(20).optional().allow("", null),
    address: Joi.string().max(255).optional().allow("", null),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Change password validation
const changePassword = Joi.object({
  body: Joi.object({
    old_password: Joi.string().required().messages({
      "any.required": "Mật khẩu cũ là bắt buộc",
    }),
    new_password: Joi.string().min(6).required().messages({
      "any.required": "Mật khẩu mới là bắt buộc",
      "string.min": "Mật khẩu mới phải có ít nhất {#limit} ký tự",
    }),
    confirm_password: Joi.string().valid(Joi.ref("new_password")).required().messages({
      "any.only": "Xác nhận mật khẩu không khớp",
      "any.required": "Vui lòng xác nhận mật khẩu mới",
    }),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

module.exports = {
  login,
  getProfile,
  register,
  updateProfile,
  changePassword,
};