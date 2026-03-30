const PartModel = require("./part.model");
const MESSAGES = require("../../constants/messages");
const ACTIVITY_TYPES = require("../../constants/activityTypes");
const { getPagination, getPagingData } = require("../../utils/pagination");
const {
  buildWhereClause,
  buildSearchClause,
} = require("../../utils/queryBuilder");
const { pool } = require("../../config/db");
const ROLES = require("../../constants/roles");

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createActivityLog = async ({ userId, action, vehicleId, description }) => {
  try {
    await pool.query(
      `
      INSERT INTO activity_logs (
        user_id,
        vehicle_id,
        action,
        description,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
      `,
      [userId || null, vehicleId || null, action, description || null]
    );
  } catch (error) {
    console.error("Create activity log failed:", error.message);
  }
};

// Lấy danh sách phụ tùng (có phân quyền)
const getParts = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.vehicle_id) filters["p.vehicle_id"] = query.vehicle_id;
  if (query.maintenance_id) filters["p.maintenance_id"] = query.maintenance_id;
  if (query.status) filters["p.status"] = query.status;
  if (query.category) filters["p.category"] = query.category;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);

  // CHỈNH SỬA: Chỉ tìm kiếm trên các cột của bảng parts
  const { clause: searchClause, values: searchValues } = buildSearchClause(
    ["p.name", "p.part_number", "p.supplier", "p.note"],
    query.keyword || ""
  );

  // Phân quyền: user chỉ thấy phụ tùng của xe mình đang sử dụng
  let userCondition = "";
  let userValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    userCondition = "p.vehicle_id IN (SELECT vehicle_id FROM assignments WHERE user_id = ? AND status = 'approved')";
    userValues.push(currentUser.id);
  }

  // Xây dựng conditions
  const conditions = [];
  const allValues = [...userValues];

  if (userCondition) {
    conditions.push(userCondition);
  }

  // Xử lý baseWhere - loại bỏ từ "WHERE" nếu có
  let cleanBaseWhere = baseWhere;
  if (cleanBaseWhere && cleanBaseWhere.trim().toUpperCase().startsWith("WHERE")) {
    cleanBaseWhere = cleanBaseWhere.trim().substring(5).trim();
  }
  if (cleanBaseWhere && cleanBaseWhere !== '') {
    conditions.push(cleanBaseWhere);
    allValues.push(...baseValues);
  }

  // Xử lý searchClause - loại bỏ dấu ngoặc
  let cleanSearchClause = searchClause;
  if (cleanSearchClause && cleanSearchClause.startsWith('(') && cleanSearchClause.endsWith(')')) {
    cleanSearchClause = cleanSearchClause.substring(1, cleanSearchClause.length - 1);
  }
  if (cleanSearchClause && cleanSearchClause !== '') {
    conditions.push(cleanSearchClause);
    allValues.push(...searchValues);
  }

  // Tạo WHERE clause - KHÔNG thêm "WHERE" ở đây, để model tự thêm
  const whereClause = conditions.length ? conditions.join(" AND ") : "";

  console.log("WHERE CLAUSE:", whereClause);
  console.log("VALUES:", allValues);

  const [items, totalItems] = await Promise.all([
    PartModel.findAll({
      where: whereClause,
      values: allValues,
      limit,
      offset,
    }),
    PartModel.countAll({
      where: whereClause,
      values: allValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};
// Lấy chi tiết phụ tùng (có phân quyền)
const getPartById = async (id, currentUser = null) => {
  const part = await PartModel.findById(id);

  if (!part) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // User chỉ được xem phụ tùng của xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN && part.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, part.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem phụ tùng này",
        403
      );
    }
  }

  return part;
};

// Tạo phụ tùng mới (user được phép)
const createPart = async (payload, currentUser) => {
  const vehicleExists = await PartModel.existsVehicle(payload.vehicle_id);
  if (!vehicleExists) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN && payload.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, payload.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền thêm phụ tùng cho xe này",
        403
      );
    }
  }

  const maintenanceExists = await PartModel.existsMaintenance(
    payload.maintenance_id
  );
  if (!maintenanceExists && payload.maintenance_id) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  const partId = await PartModel.create({
    vehicle_id: payload.vehicle_id || null,
    maintenance_id: payload.maintenance_id || null,
    name: payload.name,
    part_number: payload.part_number,
    quantity: payload.quantity || 0,
    unit_price: payload.unit_price || 0,
    supplier: payload.supplier,
    installed_date: payload.installed_date,
    note: payload.note,
    status: payload.status || "available",
    category: payload.category,
    min_quantity: payload.min_quantity || 0,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.PART?.CREATE || "PART_CREATE",
    vehicleId: payload.vehicle_id,
    description: `Thêm phụ tùng #${partId}: ${payload.name}`,
  });

  return getPartById(partId, currentUser);
};

// Cập nhật phụ tùng (user được phép)
const updatePart = async (id, payload, currentUser) => {
  const existing = await PartModel.findById(id);
  if (!existing) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN && existing.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, existing.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật phụ tùng này",
        403
      );
    }
  }

  const vehicleExists = await PartModel.existsVehicle(payload.vehicle_id);
  if (!vehicleExists && payload.vehicle_id) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  const maintenanceExists = await PartModel.existsMaintenance(
    payload.maintenance_id
  );
  if (!maintenanceExists && payload.maintenance_id) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  await PartModel.update(id, {
    vehicle_id: payload.vehicle_id || null,
    maintenance_id: payload.maintenance_id || null,
    name: payload.name,
    part_number: payload.part_number,
    quantity: payload.quantity,
    unit_price: payload.unit_price,
    supplier: payload.supplier,
    installed_date: payload.installed_date,
    note: payload.note,
    status: payload.status,
    category: payload.category,
    min_quantity: payload.min_quantity,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.PART?.UPDATE || "PART_UPDATE",
    vehicleId: payload.vehicle_id || existing.vehicle_id,
    description: `Cập nhật phụ tùng #${id}`,
  });

  return getPartById(id, currentUser);
};

// Xóa phụ tùng (user được phép)
const deletePart = async (id, currentUser) => {
  const existing = await PartModel.findById(id);
  if (!existing) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN && existing.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, existing.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xóa phụ tùng này",
        403
      );
    }
  }

  await PartModel.remove(id);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.PART?.DELETE || "PART_DELETE",
    vehicleId: existing.vehicle_id,
    description: `Xóa phụ tùng #${id}: ${existing.name}`,
  });

  return true;
};

// ==================== BỔ SUNG THÊM ====================

// Cập nhật số lượng tồn kho
const updateStock = async (id, payload, currentUser) => {
  const part = await PartModel.findById(id);
  if (!part) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // Kiểm tra quyền
  if (currentUser && currentUser.role !== ROLES.ADMIN && part.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, part.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật tồn kho phụ tùng này",
        403
      );
    }
  }

  await PartModel.updateQuantity(id, payload.quantity);

  await createActivityLog({
    userId: currentUser?.id,
    action: "PART_UPDATE_STOCK",
    vehicleId: part.vehicle_id,
    description: `Cập nhật tồn kho phụ tùng #${id}: ${part.name} -> ${payload.quantity}`,
  });

  return getPartById(id, currentUser);
};

// Nhập kho (tăng số lượng)
const importStock = async (id, payload, currentUser) => {
  const part = await PartModel.findById(id);
  if (!part) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // Kiểm tra quyền
  if (currentUser && currentUser.role !== ROLES.ADMIN && part.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, part.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền nhập kho phụ tùng này",
        403
      );
    }
  }

  const amount = payload.amount || 1;
  await PartModel.increaseQuantity(id, amount);

  await createActivityLog({
    userId: currentUser?.id,
    action: "PART_IMPORT",
    vehicleId: part.vehicle_id,
    description: `Nhập kho phụ tùng #${id}: ${part.name} +${amount}`,
  });

  return getPartById(id, currentUser);
};

// Xuất kho (giảm số lượng)
const exportStock = async (id, payload, currentUser) => {
  const part = await PartModel.findById(id);
  if (!part) {
    throw createHttpError(
      MESSAGES.PART?.NOT_FOUND || "Không tìm thấy phụ tùng",
      404
    );
  }

  // Kiểm tra quyền
  if (currentUser && currentUser.role !== ROLES.ADMIN && part.vehicle_id) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, part.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xuất kho phụ tùng này",
        403
      );
    }
  }

  const amount = payload.amount || 1;
  try {
    await PartModel.decreaseQuantity(id, amount);
  } catch (error) {
    throw createHttpError(error.message, 400);
  }

  await createActivityLog({
    userId: currentUser?.id,
    action: "PART_EXPORT",
    vehicleId: part.vehicle_id,
    description: `Xuất kho phụ tùng #${id}: ${part.name} -${amount}`,
  });

  return getPartById(id, currentUser);
};

// Lấy danh sách phụ tùng sắp hết hàng
const getLowStockParts = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  let finalWhere = "";
  let finalValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    finalWhere = `vehicle_id IN (
      SELECT vehicle_id FROM assignments WHERE user_id = ? AND status = 'approved'
    )`;
    finalValues.push(currentUser.id);
  }

  const [items, totalItems] = await Promise.all([
    PartModel.findLowStock({
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    PartModel.countAll({
      where: `WHERE quantity <= min_quantity ${finalWhere ? `AND ${finalWhere}` : ""}`,
      values: finalValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách phụ tùng theo danh mục
const getPartsByCategory = async (category, query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  let finalWhere = "";
  let finalValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    finalWhere = `vehicle_id IN (
      SELECT vehicle_id FROM assignments WHERE user_id = ? AND status = 'approved'
    )`;
    finalValues.push(currentUser.id);
  }

  const [items, totalItems] = await Promise.all([
    PartModel.findByCategory(category, {
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    PartModel.countAll({
      where: `WHERE category = ? ${finalWhere ? `AND ${finalWhere}` : ""}`,
      values: [category, ...finalValues],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Thống kê phụ tùng (chỉ admin)
const getPartStats = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const [categoryStats, statusStats, inventoryValue] = await Promise.all([
    PartModel.countByCategory(),
    PartModel.countByStatus(),
    PartModel.getTotalInventoryValue(),
  ]);

  return {
    category_stats: categoryStats,
    status_stats: statusStats,
    inventory: {
      total_value: inventoryValue.total_value,
      total_items: inventoryValue.total_items,
    },
  };
};

module.exports = {
  getParts,
  getPartById,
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