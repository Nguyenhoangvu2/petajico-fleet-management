const ActivityLogModel = require("./activityLog.model");
const MESSAGES = require("../../constants/messages");
const { getPagination, getPagingData } = require("../../utils/pagination");
const { buildWhereClause, buildSearchClause } = require("../../utils/queryBuilder");
const ROLES = require("../../constants/roles");

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getLogs = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  // Xây dựng mảng conditions và values
  const conditions = [];
  const values = [];

  // 1. Phân quyền: user chỉ thấy log của mình
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    conditions.push("al.user_id = ?");
    values.push(currentUser.id);
  }

  // 2. Filters từ query
  if (query.user_id) {
    conditions.push("al.user_id = ?");
    values.push(query.user_id);
  }
  if (query.vehicle_id) {
    conditions.push("al.vehicle_id = ?");
    values.push(query.vehicle_id);
  }
  if (query.action) {
    conditions.push("al.action = ?");
    values.push(query.action);
  }

  // 3. Search keyword - chỉ tìm trên action và description
  if (query.keyword && query.keyword.trim()) {
    const keyword = `%${query.keyword}%`;
    conditions.push("(al.action LIKE ? OR al.description LIKE ?)");
    values.push(keyword, keyword);
  }

  // Tạo WHERE clause
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [items, totalItems] = await Promise.all([
    ActivityLogModel.findAll({
      where: whereClause,
      values: values,
      limit,
      offset,
    }),
    ActivityLogModel.countAll({
      where: whereClause,
      values: values,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

const getLogById = async (id, currentUser = null) => {
  const log = await ActivityLogModel.findById(id);
  if (!log) {
    throw createHttpError(MESSAGES.LOG?.NOT_FOUND || "Không tìm thấy nhật ký", 404);
  }
  if (currentUser && currentUser.role !== ROLES.ADMIN && log.user_id !== currentUser.id) {
    throw createHttpError(MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem nhật ký này", 403);
  }
  return log;
};

const createLog = async (payload, currentUser = null) => {
  const logId = await ActivityLogModel.create({
    user_id: payload.user_id || currentUser?.id || null,
    vehicle_id: payload.vehicle_id || null,
    action: payload.action,
    description: payload.description,
  });
  return ActivityLogModel.findById(logId);
};

const getLogsByUser = async (userId, query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }
  const { page, limit, offset } = getPagination(query);
  
  const conditions = ["al.user_id = ?"];
  const values = [userId];
  
  if (query.start_date) {
    conditions.push("DATE(al.created_at) >= ?");
    values.push(query.start_date);
  }
  if (query.end_date) {
    conditions.push("DATE(al.created_at) <= ?");
    values.push(query.end_date);
  }
  
  const whereClause = `WHERE ${conditions.join(" AND ")}`;
  
  const [items, totalItems] = await Promise.all([
    ActivityLogModel.findByUserId(userId, { where: whereClause, values, limit, offset }),
    ActivityLogModel.countAll({ where: whereClause, values }),
  ]);
  return getPagingData(items, totalItems, page, limit);
};

const getLogsByAction = async (action, query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }
  const { page, limit, offset } = getPagination(query);
  
  const conditions = ["al.action = ?"];
  const values = [action];
  
  if (query.user_id) {
    conditions.push("al.user_id = ?");
    values.push(query.user_id);
  }
  if (query.start_date) {
    conditions.push("DATE(al.created_at) >= ?");
    values.push(query.start_date);
  }
  if (query.end_date) {
    conditions.push("DATE(al.created_at) <= ?");
    values.push(query.end_date);
  }
  
  const whereClause = `WHERE ${conditions.join(" AND ")}`;
  
  const [items, totalItems] = await Promise.all([
    ActivityLogModel.findByAction(action, { where: whereClause, values, limit, offset }),
    ActivityLogModel.countAll({ where: whereClause, values }),
  ]);
  return getPagingData(items, totalItems, page, limit);
};

const getLogStatistics = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }
  return { total: 0, message: "Statistics feature coming soon" };
};

const exportLogs = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }
  return { message: "Export feature coming soon", format: query.format || "csv" };
};

const clearOldLogs = async (payload = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên", 403);
  }
  const days = payload.days || 30;
  return { deleted_count: 0, message: `Clear old logs feature coming soon (older than ${days} days)` };
};

module.exports = {
  getLogs,
  getLogById,
  createLog,
  getLogsByUser,
  getLogsByAction,
  getLogStatistics,
  exportLogs,
  clearOldLogs,
};