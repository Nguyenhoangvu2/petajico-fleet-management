const Joi = require("joi");

const idParam = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// Create maintenance validation
const createMaintenance = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().required(),
    title: Joi.string().trim().min(2).max(255).required(),
    description: Joi.string().allow("", null).max(2000).optional(),
    cost: Joi.number().min(0).default(0),
    maintenance_date: Joi.date().required(),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").default("pending"),
    type: Joi.string().valid("regular", "emergency", "repair").default("regular"),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Update maintenance validation
const updateMaintenance = Joi.object({
  body: Joi.object({
    vehicle_id: Joi.number().integer().positive().required(),
    title: Joi.string().trim().min(2).max(255).required(),
    description: Joi.string().allow("", null).max(2000).optional(),
    cost: Joi.number().min(0).required(),
    maintenance_date: Joi.date().required(),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").required(),
    type: Joi.string().valid("regular", "emergency", "repair").optional(),
  }).required(),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Delete maintenance validation
const deleteMaintenance = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get maintenance detail validation
const getMaintenanceDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get maintenances list validation
const getMaintenances = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    vehicle_id: Joi.number().integer().positive().optional(),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").optional(),
    type: Joi.string().valid("regular", "emergency", "repair").optional(),
    keyword: Joi.string().allow("", null).optional(),
  }).default({}),
});

// Complete maintenance validation
const completeMaintenance = Joi.object({
  body: Joi.object({
    completed_date: Joi.date().optional(),
    notes: Joi.string().max(1000).optional().allow("", null),
  }).default({}),
  params: idParam.required(),
  query: Joi.object({}).default({}),
});

// Get maintenances by vehicle validation
const getMaintenancesByVehicle = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    vehicleId: Joi.number().integer().positive().required(),
  }).required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    status: Joi.string().valid("pending", "in_progress", "completed", "cancelled").optional(),
  }).default({}),
});

// Get upcoming maintenances validation
const getUpcomingMaintenances = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    days: Joi.number().integer().min(1).max(365).optional().default(30),
  }).default({}),
});

// Get overdue maintenances validation
const getOverdueMaintenances = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Get maintenance stats validation
const getMaintenanceStats = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    vehicle_id: Joi.number().integer().positive().optional(),
  }).default({}),
});

module.exports = {
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  getMaintenanceDetail,
  getMaintenances,
  completeMaintenance,
  getMaintenancesByVehicle,
  getUpcomingMaintenances,
  getOverdueMaintenances,
  getMaintenanceStats,
};