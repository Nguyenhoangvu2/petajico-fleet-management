const VehicleService = require("./vehicle.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getVehicles = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicles(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.LIST_FETCHED || "Lấy danh sách phương tiện thành công"
  );
});

const getVehicleDetail = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicleDetail(req.params.id, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.FETCHED || "Lấy thông tin phương tiện thành công"
  );
});

const createVehicle = asyncHandler(async (req, res) => {
  const data = await VehicleService.createVehicle(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.CREATED || "Thêm phương tiện thành công",
    201
  );
});

const updateVehicle = asyncHandler(async (req, res) => {
  const data = await VehicleService.updateVehicle(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.UPDATED || "Cập nhật phương tiện thành công"
  );
});

const deleteVehicle = asyncHandler(async (req, res) => {
  await VehicleService.deleteVehicle(req.params.id, req.user);

  return success(
    res,
    null,
    MESSAGES.VEHICLE?.DELETED || "Xóa phương tiện thành công"
  );
});

// ==================== BỔ SUNG THÊM ====================

// Cập nhật trạng thái phương tiện
const updateVehicleStatus = asyncHandler(async (req, res) => {
  const data = await VehicleService.updateVehicleStatus(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.STATUS_UPDATED || "Cập nhật trạng thái phương tiện thành công"
  );
});

// Lấy danh sách phương tiện theo trạng thái
const getVehiclesByStatus = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehiclesByStatus(
    req.params.status,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.LIST_FETCHED || "Lấy danh sách phương tiện thành công"
  );
});

// Lấy danh sách phương tiện đang được sử dụng
const getActiveVehicles = asyncHandler(async (req, res) => {
  const data = await VehicleService.getActiveVehicles(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.LIST_FETCHED || "Lấy danh sách phương tiện đang sử dụng thành công"
  );
});

// Lấy danh sách phương tiện có thể phân công
const getAvailableVehicles = asyncHandler(async (req, res) => {
  const data = await VehicleService.getAvailableVehicles(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.LIST_FETCHED || "Lấy danh sách phương tiện có thể phân công thành công"
  );
});

// Phân công phương tiện cho user (admin)
const assignVehicle = asyncHandler(async (req, res) => {
  const data = await VehicleService.assignVehicle(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.ASSIGNED || "Phân công phương tiện thành công"
  );
});

// Thu hồi phương tiện (admin)
const unassignVehicle = asyncHandler(async (req, res) => {
  const data = await VehicleService.unassignVehicle(
    req.params.id,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.UNASSIGNED || "Thu hồi phương tiện thành công"
  );
});

// Lấy lịch sử phân công của phương tiện
const getVehicleAssignmentHistory = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicleAssignmentHistory(
    req.params.id,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.FETCHED || "Lấy lịch sử phân công phương tiện thành công"
  );
});

// Lấy lịch sử bảo trì của phương tiện
const getVehicleMaintenanceHistory = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicleMaintenanceHistory(
    req.params.id,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.FETCHED || "Lấy lịch sử bảo trì phương tiện thành công"
  );
});

// Lấy danh sách phụ tùng của phương tiện
const getVehicleParts = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicleParts(
    req.params.id,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.LIST_FETCHED || "Lấy danh sách phụ tùng của phương tiện thành công"
  );
});

// Thống kê phương tiện (cho dashboard - chỉ admin)
const getVehicleStats = asyncHandler(async (req, res) => {
  const data = await VehicleService.getVehicleStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.VEHICLE?.FETCHED || "Lấy thống kê phương tiện thành công"
  );
});

module.exports = {
  getVehicles,
  getVehicleDetail,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  updateVehicleStatus,           // Thêm mới
  getVehiclesByStatus,           // Thêm mới
  getActiveVehicles,             // Thêm mới
  getAvailableVehicles,          // Thêm mới
  assignVehicle,                 // Thêm mới - admin
  unassignVehicle,               // Thêm mới - admin
  getVehicleAssignmentHistory,   // Thêm mới
  getVehicleMaintenanceHistory,  // Thêm mới
  getVehicleParts,               // Thêm mới
  getVehicleStats,               // Thêm mới - admin
};