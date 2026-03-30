const Joi = require("joi");

const idParam = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// Validation cho tạo phân công
const createAssignment = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn phương tiện",
      "number.base": "ID phương tiện phải là số",
    }),
    user_id: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn người dùng",
      "number.base": "ID người dùng phải là số",
    }),
    assigned_date: Joi.date().required().messages({
      "any.required": "Vui lòng chọn ngày phân công",
      "date.base": "Ngày phân công không hợp lệ",
    }),
    note: Joi.string().allow("", null).max(1000).optional().messages({
      "string.max": "Ghi chú không được vượt quá 1000 ký tự",
    }),
    status: Joi.string()
      .valid("pending", "active", "inactive", "approved", "rejected")
      .default("pending")
      .messages({
        "any.only": "Trạng thái không hợp lệ",
      }),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Validation cho cập nhật phân công
const updateAssignment = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn phương tiện",
      "number.base": "ID phương tiện phải là số",
    }),
    user_id: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn người dùng",
      "number.base": "ID người dùng phải là số",
    }),
    assigned_date: Joi.date().required().messages({
      "any.required": "Vui lòng chọn ngày phân công",
      "date.base": "Ngày phân công không hợp lệ",
    }),
    note: Joi.string().allow("", null).max(1000).optional().messages({
      "string.max": "Ghi chú không được vượt quá 1000 ký tự",
    }),
    status: Joi.string()
      .valid("pending", "active", "inactive", "approved", "rejected")
      .required()
      .messages({
        "any.required": "Vui lòng chọn trạng thái",
        "any.only": "Trạng thái không hợp lệ",
      }),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Validation cho xóa phân công
const deleteAssignment = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Validation cho xem chi tiết phân công
const getAssignmentDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Validation cho danh sách phân công
const getAssignments = Joi.object({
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
    vehicle_id: Joi.number().integer().positive().optional().messages({
      "number.base": "ID phương tiện phải là số",
    }),
    user_id: Joi.number().integer().positive().optional().messages({
      "number.base": "ID người dùng phải là số",
    }),
    status: Joi.string()
      .valid("pending", "active", "inactive", "approved", "rejected")
      .optional()
      .messages({
        "any.only": "Trạng thái không hợp lệ",
      }),
    keyword: Joi.string().allow("", null).optional().messages({
      "string.base": "Từ khóa phải là chuỗi",
    }),
  }).default({}),
});

// BỔ SUNG: Validation cho phê duyệt phân công
const approveAssignment = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// BỔ SUNG: Validation cho từ chối phân công
const rejectAssignment = Joi.object({
  body: Joi.object({
    reason: Joi.string().allow("", null).max(500).optional().messages({
      "string.max": "Lý do từ chối không được vượt quá 500 ký tự",
    }),
  }).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// BỔ SUNG: Validation cho phân công theo user
const getMyAssignments = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string()
      .valid("pending", "active", "inactive", "approved", "rejected")
      .optional(),
  }).default({}),
});

// BỔ SUNG: Validation cho phân công theo phương tiện
const getAssignmentsByVehicle = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    vehicleId: Joi.number().integer().positive().required().messages({
      "any.required": "Vui lòng chọn phương tiện",
      "number.base": "ID phương tiện phải là số",
    }),
  }).required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string()
      .valid("pending", "active", "inactive", "approved", "rejected")
      .optional(),
  }).default({}),
});

module.exports = {
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentDetail,
  getAssignments,
  approveAssignment,        // Thêm mới
  rejectAssignment,         // Thêm mới
  getMyAssignments,         // Thêm mới
  getAssignmentsByVehicle,  // Thêm mới
};