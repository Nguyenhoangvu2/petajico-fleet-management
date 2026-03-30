const Joi = require("joi");

// Get logs validation
const getLogs = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    user_id: Joi.number().integer().positive().optional(),
    action: Joi.string().optional(),
    keyword: Joi.string().allow("", null).optional(),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
  }).default({}),
});

// Get log detail validation
const getLogDetail = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }).required(),
  query: Joi.object({}).default({}),
});

// Create log validation
const createLog = Joi.object({
  body: Joi.object({
    user_id: Joi.number().integer().positive().allow(null).optional(),
    vehicle_id: Joi.number().integer().positive().allow(null).optional(),
    action: Joi.string().required(),
    description: Joi.string().allow("", null).optional(),
  }).required(),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

// Get logs by user validation
const getLogsByUser = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    userId: Joi.number().integer().positive().required(),
  }).required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
  }).default({}),
});

// Get logs by action validation
const getLogsByAction = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({
    action: Joi.string().required(),
  }).required(),
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10),
  }).default({}),
});

// Get log statistics validation
const getLogStatistics = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    group_by: Joi.string().valid("action", "date", "user").default("action"),
  }).default({}),
});

// Export logs validation
const exportLogs = Joi.object({
  body: Joi.object({}).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({
    format: Joi.string().valid("csv", "excel", "json").default("csv"),
    start_date: Joi.date().optional(),
    end_date: Joi.date().optional(),
    user_id: Joi.number().integer().positive().optional(),
    action: Joi.string().optional(),
  }).default({}),
});

// Clear old logs validation
const clearOldLogs = Joi.object({
  body: Joi.object({
    days: Joi.number().integer().min(1).max(365).default(30),
  }).default({}),
  params: Joi.object({}).default({}),
  query: Joi.object({}).default({}),
});

module.exports = {
  getLogs,
  getLogDetail,
  createLog,
  getLogsByUser,
  getLogsByAction,
  getLogStatistics,
  exportLogs,
  clearOldLogs,
};