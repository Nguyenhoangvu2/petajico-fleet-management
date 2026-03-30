const PartService = require("./part.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const getParts = asyncHandler(async (req, res) => {
  const data = await PartService.getParts(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.PART?.LIST_FETCHED || "Lấy danh sách phụ tùng thành công"
  );
});

const getPartDetail = asyncHandler(async (req, res) => {
  const data = await PartService.getPartById(req.params.id, req.user);

  return success(
    res,
    data,
    MESSAGES.PART?.FETCHED || "Lấy thông tin phụ tùng thành công"
  );
});

const createPart = asyncHandler(async (req, res) => {
  const data = await PartService.createPart(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.PART?.CREATED || "Thêm phụ tùng thành công",
    201
  );
});

const updatePart = asyncHandler(async (req, res) => {
  const data = await PartService.updatePart(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.UPDATED || "Cập nhật phụ tùng thành công"
  );
});

const deletePart = asyncHandler(async (req, res) => {
  await PartService.deletePart(req.params.id, req.user);

  return success(
    res,
    null,
    MESSAGES.PART?.DELETED || "Xóa phụ tùng thành công"
  );
});

// ==================== BỔ SUNG THÊM ====================

// Cập nhật số lượng tồn kho
const updateStock = asyncHandler(async (req, res) => {
  const data = await PartService.updateStock(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.UPDATED || "Cập nhật tồn kho thành công"
  );
});

// Nhập kho (tăng số lượng)
const importStock = asyncHandler(async (req, res) => {
  const data = await PartService.importStock(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.IMPORTED || "Nhập kho thành công"
  );
});

// Xuất kho (giảm số lượng)
const exportStock = asyncHandler(async (req, res) => {
  const data = await PartService.exportStock(
    req.params.id,
    req.body,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.EXPORTED || "Xuất kho thành công"
  );
});

// Lấy danh sách phụ tùng sắp hết hàng
const getLowStockParts = asyncHandler(async (req, res) => {
  const data = await PartService.getLowStockParts(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.PART?.LIST_FETCHED || "Lấy danh sách phụ tùng sắp hết hàng thành công"
  );
});

// Lấy danh sách phụ tùng theo danh mục
const getPartsByCategory = asyncHandler(async (req, res) => {
  const data = await PartService.getPartsByCategory(
    req.params.category,
    req.query,
    req.user
  );

  return success(
    res,
    data,
    MESSAGES.PART?.LIST_FETCHED || "Lấy danh sách phụ tùng theo danh mục thành công"
  );
});

// Thống kê phụ tùng (cho dashboard)
const getPartStats = asyncHandler(async (req, res) => {
  const data = await PartService.getPartStats(req.query, req.user);

  return success(
    res,
    data,
    MESSAGES.PART?.FETCHED || "Lấy thống kê phụ tùng thành công"
  );
});

module.exports = {
  getParts,
  getPartDetail,
  createPart,
  updatePart,
  deletePart,
  updateStock,           // Thêm mới
  importStock,           // Thêm mới
  exportStock,           // Thêm mới
  getLowStockParts,      // Thêm mới
  getPartsByCategory,    // Thêm mới
  getPartStats,          // Thêm mới
};