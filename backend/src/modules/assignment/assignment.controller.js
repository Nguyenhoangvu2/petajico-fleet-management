const AssignmentService = require("./assignment.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getAssignments = asyncHandler(async (req, res) => {
  const data = await AssignmentService.listAssignments(req.query);

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.LIST_FETCHED || "Lấy danh sách phân công thành công"
  );
});

const getAssignmentDetail = asyncHandler(async (req, res) => {
  const data = await AssignmentService.getAssignmentById(req.params.id);

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.FETCHED || "Lấy thông tin phân công thành công"
  );
});

const createAssignment = asyncHandler(async (req, res) => {
  const data = await AssignmentService.createAssignment(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.CREATED || "Tạo phân công thành công",
    201
  );
});

const updateAssignment = asyncHandler(async (req, res) => {
  const data = await AssignmentService.updateAssignment(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.UPDATED || "Cập nhật phân công thành công"
  );
});

const deleteAssignment = asyncHandler(async (req, res) => {
  await AssignmentService.deleteAssignment(req.params.id, req.user);

  return success(
    res,
    null,
    MESSAGES.ASSIGNMENT?.DELETED || "Xóa phân công thành công"
  );
});

// ============= BỔ SUNG THÊM =============

// Phê duyệt phân công (chỉ admin)
const approveAssignment = asyncHandler(async (req, res) => {
  const data = await AssignmentService.approveAssignment(
    req.params.id,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.APPROVED || "Phê duyệt phân công thành công"
  );
});

// Từ chối phân công (chỉ admin)
const rejectAssignment = asyncHandler(async (req, res) => {
  const data = await AssignmentService.rejectAssignment(
    req.params.id,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.REJECTED || "Từ chối phân công thành công"
  );
});

// Lấy phân công theo user (để user xem phân công của mình)
const getMyAssignments = asyncHandler(async (req, res) => {
  const data = await AssignmentService.getAssignmentsByUser(req.user.id, req.query);

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.LIST_FETCHED || "Lấy danh sách phân công thành công"
  );
});

// Lấy phân công theo phương tiện
const getAssignmentsByVehicle = asyncHandler(async (req, res) => {
  const data = await AssignmentService.getAssignmentsByVehicle(
    req.params.vehicleId,
    req.query
  );

  return success(
    res,
    data,
    MESSAGES.ASSIGNMENT?.LIST_FETCHED || "Lấy danh sách phân công thành công"
  );
});

module.exports = {
  getAssignments,
  getAssignmentDetail,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  approveAssignment,      // Thêm mới
  rejectAssignment,       // Thêm mới
  getMyAssignments,       // Thêm mới
  getAssignmentsByVehicle, // Thêm mới
};