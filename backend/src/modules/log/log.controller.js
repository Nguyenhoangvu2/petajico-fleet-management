const LogService = require("./log.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getLogs = asyncHandler(async (req, res) => {
  const data = await LogService.getLogs(req.query, req.user);
  return success(res, data, MESSAGES.LOG?.LIST_FETCHED || "Lấy danh sách nhật ký thành công");
});

const getLogDetail = asyncHandler(async (req, res) => {
  const data = await LogService.getLogById(req.params.id, req.user);
  return success(res, data, MESSAGES.LOG?.FETCHED || "Lấy thông tin nhật ký thành công");
});

const createLog = asyncHandler(async (req, res) => {
  const data = await LogService.createLog(req.body, req.user);
  return success(res, data, MESSAGES.COMMON?.CREATED || "Tạo nhật ký thành công", 201);
});

const getLogsByUser = asyncHandler(async (req, res) => {
  const data = await LogService.getLogsByUser(req.params.userId, req.query, req.user);
  return success(res, data, MESSAGES.LOG?.LIST_FETCHED || "Lấy danh sách nhật ký theo người dùng thành công");
});

const getLogsByAction = asyncHandler(async (req, res) => {
  const data = await LogService.getLogsByAction(req.params.action, req.query, req.user);
  return success(res, data, MESSAGES.LOG?.LIST_FETCHED || "Lấy danh sách nhật ký theo hành động thành công");
});

const getLogStatistics = asyncHandler(async (req, res) => {
  const data = await LogService.getLogStatistics(req.query, req.user);
  return success(res, data, MESSAGES.LOG?.FETCHED || "Lấy thống kê nhật ký thành công");
});

const exportLogs = asyncHandler(async (req, res) => {
  const data = await LogService.exportLogs(req.query, req.user);
  return success(res, data, MESSAGES.LOG?.EXPORTED || "Xuất nhật ký thành công");
});

const clearOldLogs = asyncHandler(async (req, res) => {
  const data = await LogService.clearOldLogs(req.body, req.user);
  return success(res, data, MESSAGES.LOG?.CLEARED || "Xóa nhật ký cũ thành công");
});

// Đảm bảo tất cả functions được export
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