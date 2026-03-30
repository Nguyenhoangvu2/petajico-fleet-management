const MaintenanceModel = require("./maintenance.model");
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

// Lấy danh sách bảo trì (có phân quyền: user chỉ thấy của mình)
const getMaintenances = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.vehicle_id) filters["m.vehicle_id"] = query.vehicle_id;
  if (query.status) filters["m.status"] = query.status;
  if (query.type) filters["m.type"] = query.type;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);
  const { clause: searchClause, values: searchValues } = buildSearchClause(
    ["m.title", "m.description", "v.name", "v.plate"],
    query.keyword || ""
  );

  // Xây dựng conditions
  const conditions = [];
  const allValues = [];

  // Filters
  if (baseWhere) {
    let cleanBaseWhere = baseWhere;
    if (cleanBaseWhere && cleanBaseWhere.trim().toUpperCase().startsWith("WHERE")) {
      cleanBaseWhere = cleanBaseWhere.trim().substring(5).trim();
    }
    if (cleanBaseWhere && cleanBaseWhere !== '') {
      conditions.push(cleanBaseWhere);
      allValues.push(...baseValues);
    }
  }

  // Search
  if (searchClause) {
    let cleanSearchClause = searchClause;
    if (cleanSearchClause && cleanSearchClause.startsWith('(') && cleanSearchClause.endsWith(')')) {
      cleanSearchClause = cleanSearchClause.substring(1, cleanSearchClause.length - 1);
    }
    if (cleanSearchClause && cleanSearchClause !== '') {
      conditions.push(cleanSearchClause);
      allValues.push(...searchValues);
    }
  }

  const whereClause = conditions.length ? conditions.join(" AND ") : "";

  const [items, totalItems] = await Promise.all([
    MaintenanceModel.findAll({
      where: whereClause,
      values: allValues,
      limit,
      offset,
    }),
    MaintenanceModel.countAll({
      where: whereClause,
      values: allValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy chi tiết bảo trì (có phân quyền)
const getMaintenanceById = async (id, currentUser = null) => {
  const maintenance = await MaintenanceModel.findById(id);

  if (!maintenance) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  // User chỉ được xem bảo trì của xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, maintenance.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem lịch bảo trì này",
        403
      );
    }
  }

  return maintenance;
};

// Tạo bảo trì mới (user được phép)
const createMaintenance = async (payload, currentUser) => {
  const vehicleExists = await MaintenanceModel.existsVehicle(payload.vehicle_id);

  if (!vehicleExists) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, payload.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền tạo bảo trì cho xe này",
        403
      );
    }
  }

  const maintenanceId = await MaintenanceModel.create({
    vehicle_id: payload.vehicle_id,
    title: payload.title,
    description: payload.description,
    cost: payload.cost || 0,
    maintenance_date: payload.maintenance_date,
    status: payload.status || "pending",
    type: payload.type || "regular",
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.MAINTENANCE?.CREATE || "MAINTENANCE_CREATE",
    vehicleId: payload.vehicle_id,
    description: `Tạo lịch bảo trì #${maintenanceId} cho xe ${payload.vehicle_id}`,
  });

  return getMaintenanceById(maintenanceId, currentUser);
};

// Cập nhật bảo trì (user được phép)
const updateMaintenance = async (id, payload, currentUser) => {
  const existing = await MaintenanceModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, existing.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật lịch bảo trì này",
        403
      );
    }
  }

  const vehicleExists = await MaintenanceModel.existsVehicle(payload.vehicle_id);

  if (!vehicleExists) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  await MaintenanceModel.update(id, {
    vehicle_id: payload.vehicle_id,
    title: payload.title,
    description: payload.description,
    cost: payload.cost,
    maintenance_date: payload.maintenance_date,
    status: payload.status,
    type: payload.type,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.MAINTENANCE?.UPDATE || "MAINTENANCE_UPDATE",
    vehicleId: payload.vehicle_id,
    description: `Cập nhật lịch bảo trì #${id}`,
  });

  return getMaintenanceById(id, currentUser);
};

// Xóa bảo trì (user được phép)
const deleteMaintenance = async (id, currentUser) => {
  const existing = await MaintenanceModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, existing.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xóa lịch bảo trì này",
        403
      );
    }
  }

  await MaintenanceModel.remove(id);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.MAINTENANCE?.DELETE || "MAINTENANCE_DELETE",
    vehicleId: existing.vehicle_id,
    description: `Xóa lịch bảo trì #${id}`,
  });

  return true;
};

// ==================== BỔ SUNG THÊM ====================

// Hoàn thành bảo trì (user được phép)
const completeMaintenance = async (id, payload, currentUser) => {
  const existing = await MaintenanceModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.MAINTENANCE?.NOT_FOUND || "Không tìm thấy lịch bảo trì",
      404
    );
  }

  // Kiểm tra user có quyền với xe này không (nếu không phải admin)
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, existing.vehicle_id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền hoàn thành lịch bảo trì này",
        403
      );
    }
  }

  await MaintenanceModel.complete(id, payload.completed_date);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.MAINTENANCE?.COMPLETE || "MAINTENANCE_COMPLETE",
    vehicleId: existing.vehicle_id,
    description: `Hoàn thành bảo trì #${id}`,
  });

  return getMaintenanceById(id, currentUser);
};

// Lấy danh sách bảo trì theo phương tiện
const getMaintenancesByVehicle = async (vehicleId, query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  // Kiểm tra quyền (user chỉ xem được xe mình đang dùng)
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, vehicleId]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem bảo trì của xe này",
        403
      );
    }
  }

  const filters = {};
  if (query.status) filters["status"] = query.status;
  if (query.type) filters["type"] = query.type;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);

  const [items, totalItems] = await Promise.all([
    MaintenanceModel.findByVehicleId(vehicleId, {
      where: baseWhere,
      values: baseValues,
      limit,
      offset,
    }),
    MaintenanceModel.countAll({
      where: `WHERE vehicle_id = ? ${baseWhere ? `AND ${baseWhere}` : ""}`,
      values: [vehicleId, ...baseValues],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách bảo trì sắp tới
const getUpcomingMaintenances = async (query = {}, currentUser = null) => {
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
    MaintenanceModel.findUpcoming({
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    MaintenanceModel.countAll({
      where: `WHERE status IN ('pending', 'in_progress') 
        AND maintenance_date >= CURDATE() 
        ${finalWhere ? `AND ${finalWhere}` : ""}`,
      values: finalValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách bảo trì quá hạn
const getOverdueMaintenances = async (query = {}, currentUser = null) => {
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
    MaintenanceModel.findOverdue({
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    MaintenanceModel.countAll({
      where: `WHERE status IN ('pending', 'in_progress') 
        AND maintenance_date < CURDATE() 
        ${finalWhere ? `AND ${finalWhere}` : ""}`,
      values: finalValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Thống kê bảo trì (chỉ admin)
const getMaintenanceStats = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const { start_date, end_date, vehicle_id } = query;

  const [statusStats, typeStats, totalCost] = await Promise.all([
    MaintenanceModel.countByStatus({ startDate: start_date, endDate: end_date, vehicleId: vehicle_id }),
    MaintenanceModel.countByType({ startDate: start_date, endDate: end_date, vehicleId: vehicle_id }),
    MaintenanceModel.getTotalCost({ startDate: start_date, endDate: end_date, vehicleId: vehicle_id }),
  ]);

  return {
    status_stats: statusStats,
    type_stats: typeStats,
    total_cost: totalCost.total_cost,
    total_count: totalCost.total_count,
  };
};

module.exports = {
  getMaintenances,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  completeMaintenance,           // Thêm mới
  getMaintenancesByVehicle,      // Thêm mới
  getUpcomingMaintenances,       // Thêm mới
  getOverdueMaintenances,        // Thêm mới
  getMaintenanceStats,           // Thêm mới
};