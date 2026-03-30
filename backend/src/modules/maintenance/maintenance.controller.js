const MaintenanceService = require("./maintenance.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getMaintenances = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getMaintenances(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.LIST_FETCHED || "Lấy danh sách bảo trì thành công"
  );
});

const getMaintenanceDetail = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getMaintenanceById(req.params.id, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.FETCHED || "Lấy thông tin bảo trì thành công"
  );
});

const createMaintenance = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.createMaintenance(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.CREATED || "Tạo lịch bảo trì thành công",
    201
  );
});

const updateMaintenance = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.updateMaintenance(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.UPDATED || "Cập nhật lịch bảo trì thành công"
  );
});

const deleteMaintenance = asyncHandler(async (req, res) => {
  await MaintenanceService.deleteMaintenance(req.params.id, req.user);

  return success(
    res,
    null,
    MESSAGES.MAINTENANCE?.DELETED || "Xóa lịch bảo trì thành công"
  );
});

// ==================== BỔ SUNG THÊM ====================

// Hoàn thành bảo trì
const completeMaintenance = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.completeMaintenance(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.COMPLETED || "Hoàn thành bảo trì thành công"
  );
});

// Lấy danh sách bảo trì theo phương tiện
const getMaintenancesByVehicle = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getMaintenancesByVehicle(
    req.params.vehicleId,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.LIST_FETCHED || "Lấy danh sách bảo trì theo phương tiện thành công"
  );
});

// Lấy danh sách bảo trì sắp tới (cảnh báo)
const getUpcomingMaintenances = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getUpcomingMaintenances(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.LIST_FETCHED || "Lấy danh sách bảo trì sắp tới thành công"
  );
});

// Lấy danh sách bảo trì quá hạn
const getOverdueMaintenances = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getOverdueMaintenances(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.LIST_FETCHED || "Lấy danh sách bảo trì quá hạn thành công"
  );
});

// Thống kê bảo trì (cho dashboard)
const getMaintenanceStats = asyncHandler(async (req, res) => {
  const data = await MaintenanceService.getMaintenanceStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.MAINTENANCE?.FETCHED || "Lấy thống kê bảo trì thành công"
  );
});

module.exports = {
  getMaintenances,
  getMaintenanceDetail,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  completeMaintenance,           // Thêm mới
  getMaintenancesByVehicle,      // Thêm mới
  getUpcomingMaintenances,       // Thêm mới
  getOverdueMaintenances,        // Thêm mới
  getMaintenanceStats,           // Thêm mới
};