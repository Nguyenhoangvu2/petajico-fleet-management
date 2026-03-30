const Joi = require("joi");
const VEHICLE_STATUS = require("../../constants/vehicleStatus");

const idParam = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "any.required": "ID phương tiện là bắt buộc",
    "number.base": "ID phương tiện phải là số",
  }),
});

const statusParam = Joi.object({
  status: Joi.string()
    .valid(...Object.values(VEHICLE_STATUS))
    .required()
    .messages({
      "any.required": "Trạng thái là bắt buộc",
      "any.only": "Trạng thái không hợp lệ",
    }),
});

// ==================== VALIDATION CƠ BẢN ====================

// Create vehicle validation
const createVehicle = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(255).required().messages({
      "any.required": "Tên phương tiện là bắt buộc",
      "string.min": "Tên phương tiện phải có ít nhất {#limit} ký tự",
      "string.max": "Tên phương tiện không được vượt quá {#limit} ký tự",
    }),
    plate: Joi.string().trim().min(3).max(50).required().messages({
      "any.required": "Biển số xe là bắt buộc",
      "string.min": "Biển số xe phải có ít nhất {#limit} ký tự",
      "string.max": "Biển số xe không được vượt quá {#limit} ký tự",
    }),
    type: Joi.string().trim().max(100).allow("", null).optional().messages({
      "string.max": "Loại xe không được vượt quá {#limit} ký tự",
    }),
    model: Joi.string().trim().max(100).allow("", null).optional().messages({
      "string.max": "Model không được vượt quá {#limit} ký tự",
    }),
    brand: Joi.string().trim().max(100).allow("", null).optional().messages({
      "string.max": "Hãng xe không được vượt quá {#limit} ký tự",
    }),
    color: Joi.string().trim().max(50).allow("", null).optional().messages({
      "string.max": "Màu sắc không được vượt quá {#limit} ký tự",
    }),
    year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).allow(null).optional().messages({
      "number.base": "Năm sản xuất phải là số",
      "number.min": "Năm sản xuất phải từ {#limit} trở lên",
      "number.max": "Năm sản xuất không được vượt quá {#limit}",
    }),
    capacity: Joi.number().min(0).allow(null).optional().messages({
      "number.min": "Sức chứa không thể âm",
    }),
    status: Joi.string()
      .valid(...Object.values(VEHICLE_STATUS))
      .default(VEHICLE_STATUS.AVAILABLE)
      .messages({
        "any.only": "Trạng thái không hợp lệ",
      }),
    note: Joi.string().allow("", null).max(2000).optional().messages({
      "string.max": "Ghi chú không được vượt quá {#limit} ký tự",
    }),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Update vehicle validation
const updateVehicle = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(255).optional().messages({
      "string.min": "Tên phương tiện phải có ít nhất {#limit} ký tự",
      "string.max": "Tên phương tiện không được vượt quá {#limit} ký tự",
    }),
    plate: Joi.string().trim().min(3).max(50).optional().messages({
      "string.min": "Biển số xe phải có ít nhất {#limit} ký tự",
      "string.max": "Biển số xe không được vượt quá {#limit} ký tự",
    }),
    type: Joi.string().trim().max(100).allow("", null).optional(),
    model: Joi.string().trim().max(100).allow("", null).optional(),
    brand: Joi.string().trim().max(100).allow("", null).optional(),
    color: Joi.string().trim().max(50).allow("", null).optional(),
    year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).allow(null).optional(),
    capacity: Joi.number().min(0).allow(null).optional(),
    status: Joi.string()
      .valid(...Object.values(VEHICLE_STATUS))
      .optional()
      .messages({
        "any.only": "Trạng thái không hợp lệ",
      }),
    note: Joi.string().allow("", null).max(2000).optional(),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Delete vehicle validation
const deleteVehicle = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get vehicle detail validation
const getVehicleDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get vehicles list validation
const getVehicles = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1).messages({
      "number.base": "Số trang phải là số",
      "number.min": "Số trang phải lớn hơn 0",
    }),
    limit: Joi.number().integer().min(1).max(100).optional().default(10).messages({
      "number.base": "Số lượng phải là số",
      "number.min": "Số lượng phải lớn hơn 0",
      "number.max": "Số lượng không được vượt quá 100",
    }),
    status: Joi.string()
      .valid(...Object.values(VEHICLE_STATUS))
      .optional()
      .messages({
        "any.only": "Trạng thái không hợp lệ",
      }),
    type: Joi.string().trim().max(100).optional(),
    brand: Joi.string().trim().max(100).optional(),
    keyword: Joi.string().allow("", null).optional(),
  }).default({}),
});

// ==================== VALIDATION BỔ SUNG ====================

// Update vehicle status validation
const updateVehicleStatus = Joi.object({
  body: Joi.object({
    status: Joi.string()
      .valid(...Object.values(VEHICLE_STATUS))
      .required()
      .messages({
        "any.required": "Trạng thái là bắt buộc",
        "any.only": "Trạng thái không hợp lệ",
      }),
    reason: Joi.string().max(500).allow("", null).optional().messages({
      "string.max": "Lý do không được vượt quá {#limit} ký tự",
    }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get vehicles by status validation
const getVehiclesByStatus = Joi.object({
  body: Joi.object({}).default({}),
  params: statusParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    keyword: Joi.string().allow("", null).optional(),
  }).default({}),
});

// Get active vehicles validation
const getActiveVehicles = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Get available vehicles validation
const getAvailableVehicles = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Assign vehicle validation (admin)
const assignVehicle = Joi.object({
  body: Joi.object({
    user_id: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn người dùng",
      "number.base": "ID người dùng phải là số",
    }),
    assigned_date: Joi.date().required().messages({
      "any.required": "Ngày phân công là bắt buộc",
      "date.base": "Ngày phân công không hợp lệ",
    }),
    note: Joi.string().max(500).allow("", null).optional().messages({
      "string.max": "Ghi chú không được vượt quá {#limit} ký tự",
    }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Unassign vehicle validation (admin)
const unassignVehicle = Joi.object({
  body: Joi.object({
    note: Joi.string().max(500).allow("", null).optional().messages({
      "string.max": "Ghi chú không được vượt quá {#limit} ký tự",
    }),
  }).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get vehicle assignment history validation
const getVehicleAssignmentHistory = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string().valid("approved", "pending", "rejected", "inactive").optional(),
  }).default({}),
});

// Get vehicle maintenance history validation
const getVehicleMaintenanceHistory = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").optional(),
  }).default({}),
});

// Get vehicle parts validation
const getVehicleParts = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string().valid("available", "installed", "damaged", "replaced").optional(),
  }).default({}),
});

// Get vehicle stats validation (admin)
const getVehicleStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional().messages({
      "date.base": "Ngày bắt đầu không hợp lệ",
    }),
    end_date: Joi.date().optional().messages({
      "date.base": "Ngày kết thúc không hợp lệ",
    }),
    group_by: Joi.string().valid("status", "type", "brand").default("status"),
  }).default({}),
});

module.exports = {
  // Cơ bản
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleDetail,
  getVehicles,
  // Bổ sung
  updateVehicleStatus,
  getVehiclesByStatus,
  getActiveVehicles,
  getAvailableVehicles,
  assignVehicle,
  unassignVehicle,
  getVehicleAssignmentHistory,
  getVehicleMaintenanceHistory,
  getVehicleParts,
  getVehicleStats,
};