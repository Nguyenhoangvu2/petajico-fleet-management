const Joi = require("joi");

const idParam = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "any.required": "ID phụ tùng là bắt buộc",
    "number.base": "ID phụ tùng phải là số",
  }),
});

// Create part validation
const createPart = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().allow(null).optional(),
    maintenance_id: Joi.number().integer().positive().allow(null).optional(),
    name: Joi.string().trim().min(2).max(255).required().messages({
      "any.required": "Tên phụ tùng là bắt buộc",
      "string.empty": "Tên phụ tùng không được để trống",
      "string.min": "Tên phụ tùng phải có ít nhất {#limit} ký tự",
      "string.max": "Tên phụ tùng không được vượt quá {#limit} ký tự",
    }),
    part_number: Joi.string().trim().max(100).allow("", null).optional(),
    category: Joi.string().trim().max(100).allow("", null).optional(),
    quantity: Joi.number().integer().min(0).default(0),
    unit_price: Joi.number().min(0).default(0),
    supplier: Joi.string().trim().max(255).allow("", null).optional(),
    installed_date: Joi.date().allow(null).optional(),
    note: Joi.string().allow("", null).max(2000).optional(),
    status: Joi.string()
      .valid("available", "installed", "damaged", "replaced", "out_of_stock")
      .default("available"),
    min_quantity: Joi.number().integer().min(0).default(0),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Update part validation
const updatePart = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().allow(null).optional(),
    maintenance_id: Joi.number().integer().positive().allow(null).optional(),
    name: Joi.string().trim().min(2).max(255).optional(),
    part_number: Joi.string().trim().max(100).allow("", null).optional(),
    category: Joi.string().trim().max(100).allow("", null).optional(),
    quantity: Joi.number().integer().min(0).optional(),
    unit_price: Joi.number().min(0).optional(),
    supplier: Joi.string().trim().max(255).allow("", null).optional(),
    installed_date: Joi.date().allow(null).optional(),
    note: Joi.string().allow("", null).max(2000).optional(),
    status: Joi.string()
      .valid("available", "installed", "damaged", "replaced", "out_of_stock")
      .optional(),
    min_quantity: Joi.number().integer().min(0).optional(),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Delete part validation
const deletePart = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get part detail validation
const getPartDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get parts list validation
const getParts = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    vehicle_id: Joi.number().integer().positive().optional(),
    category: Joi.string().optional(),
    status: Joi.string()
      .valid("available", "installed", "damaged", "replaced", "out_of_stock")
      .optional(),
    keyword: Joi.string().allow("", null).optional(),
    low_stock: Joi.boolean().optional().default(false),
  }).default({}),
});

// Update stock validation
const updateStock = Joi.object({
  body: Joi.object({
    quantity: Joi.number().integer().min(0).required(),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Import stock validation
const importStock = Joi.object({
  body: Joi.object({
    amount: Joi.number().integer().min(1).required(),
    note: Joi.string().max(500).optional().allow("", null),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Export stock validation
const exportStock = Joi.object({
  body: Joi.object({
    amount: Joi.number().integer().min(1).required(),
    note: Joi.string().max(500).optional().allow("", null),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get low stock parts validation
const getLowStockParts = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Get parts by category validation
const getPartsByCategory = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    category: Joi.string().required(),
  }).required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Get part stats validation (admin)
const getPartStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    group_by: Joi.string().valid("category", "status").default("category"),
  }).default({}),
});

module.exports = {
  createPart,
  updatePart,
  deletePart,
  getPartDetail,
  getParts,
  updateStock,
  importStock,
  exportStock,
  getLowStockParts,
  getPartsByCategory,
  getPartStats,
};