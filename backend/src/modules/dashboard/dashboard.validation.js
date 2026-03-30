const Joi = require("joi");

// Validation cho thống kê hoạt động user
const getUserActivityStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional().messages({
      "date.base": "Ngày bắt đầu không hợp lệ",
    }),
    end_date: Joi.date().optional().messages({
      "date.base": "Ngày kết thúc không hợp lệ",
    }),
    user_id: Joi.number().integer().positive().optional(),
    action: Joi.string().optional(),
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Validation cho thống kê phương tiện
const getVehicleStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    status: Joi.string().valid("active", "maintenance", "inactive", "available").optional(),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
  }).default({}),
});

// Validation cho thống kê bảo trì
const getMaintenanceStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").optional(),
  }).default({}),
});

// Validation cho xuất báo cáo
const exportReport = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    type: Joi.string().valid("vehicles", "maintenance", "assignments", "users", "logs").required().messages({
      "any.required": "Vui lòng chọn loại báo cáo",
      "any.only": "Loại báo cáo không hợp lệ",
    }),
    format: Joi.string().valid("csv", "excel", "pdf").default("csv"),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
  }).default({}),
});

module.exports = {
  getUserActivityStats,
  getVehicleStats,
  getMaintenanceStats,
  exportReport,
};