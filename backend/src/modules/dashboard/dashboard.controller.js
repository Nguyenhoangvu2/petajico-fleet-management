const DashboardService = require("./dashboard.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getDashboardOverview = asyncHandler(async (req, res) => {
  // Truyền query params (range, chart_type) vào service
  const data = await DashboardService.getOverview(req.user, req.query);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.FETCHED || "Lấy dữ liệu tổng quan thành công"
  );
});

// BỔ SUNG: Thống kê hoạt động của user (dành cho admin giám sát)
const getUserActivityStats = asyncHandler(async (req, res) => {
  const data = await DashboardService.getUserActivityStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.FETCHED || "Lấy thống kê hoạt động người dùng thành công"
  );
});

// BỔ SUNG: Thống kê theo phương tiện
const getVehicleStats = asyncHandler(async (req, res) => {
  const data = await DashboardService.getVehicleStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.FETCHED || "Lấy thống kê phương tiện thành công"
  );
});

// BỔ SUNG: Thống kê bảo trì
const getMaintenanceStats = asyncHandler(async (req, res) => {
  const data = await DashboardService.getMaintenanceStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.FETCHED || "Lấy thống kê bảo trì thành công"
  );
});

// BỔ SUNG: Xuất báo cáo (dành cho admin)
const exportReport = asyncHandler(async (req, res) => {
  const data = await DashboardService.exportReport(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.EXPORTED || "Xuất báo cáo thành công"
  );
});

// BỔ SUNG: Thống kê tổng quan cho user (chỉ thấy dữ liệu liên quan)
const getUserDashboard = asyncHandler(async (req, res) => {
  const data = await DashboardService.getUserDashboard(req.user.id, req.query);

  return success(
    res,
    data,
    MESSAGES.DASHBOARD?.FETCHED || "Lấy dữ liệu tổng quan thành công"
  );
});

module.exports = {
  getDashboardOverview,
  getUserActivityStats,
  getVehicleStats,
  getMaintenanceStats,
  exportReport,
  getUserDashboard,
};