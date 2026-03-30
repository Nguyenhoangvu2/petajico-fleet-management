const VehicleModel = require("./vehicle.model");
const MESSAGES = require("../../constants/messages");
const ACTIVITY_TYPES = require("../../constants/activityTypes");
const VEHICLE_STATUS = require("../../constants/vehicleStatus");
const ROLES = require("../../constants/roles");
const { getPagination, getPagingData } = require("../../utils/pagination");
const { buildWhereClause, buildSearchClause } = require("../../utils/queryBuilder");
const { pool } = require("../../config/db");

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

const getVehicles = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.status) filters["v.status"] = query.status;
  if (query.type) filters["v.type"] = query.type;
  if (query.brand) filters["v.brand"] = query.brand;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);
  const { clause: searchClause, values: searchValues } = buildSearchClause(
    ["v.name", "v.plate", "v.type", "v.model", "v.brand", "v.note"],
    query.keyword || ""
  );

  // Phân quyền: user chỉ thấy xe mình đang sử dụng
  let userCondition = "";
  let userValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    userCondition = "v.id IN (SELECT vehicle_id FROM assignments WHERE user_id = ? AND status = 'approved')";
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

  // Xử lý searchClause
  let cleanSearchClause = searchClause;
  if (cleanSearchClause) {
    // Loại bỏ dấu ngoặc nếu có
    if (cleanSearchClause.startsWith('(') && cleanSearchClause.endsWith(')')) {
      cleanSearchClause = cleanSearchClause.substring(1, cleanSearchClause.length - 1);
    }
    if (cleanSearchClause !== '') {
      conditions.push(cleanSearchClause);
      allValues.push(...searchValues);
    }
  }

  const whereClause = conditions.length ? conditions.join(" AND ") : "";

  const [items, totalItems] = await Promise.all([
    VehicleModel.findAll({
      where: whereClause,
      values: allValues,
      limit,
      offset,
    }),
    VehicleModel.countAll({
      where: whereClause,
      values: allValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};
// Lấy chi tiết phương tiện (cơ bản)
const getVehicleById = async (id, currentUser = null) => {
  const vehicle = await VehicleModel.findById(id);

  if (!vehicle) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // User chỉ được xem xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem phương tiện này",
        403
      );
    }
  }

  return vehicle;
};

// Lấy chi tiết phương tiện (kèm thông tin liên quan)
const getVehicleDetail = async (id, currentUser = null) => {
  const vehicle = await getVehicleById(id, currentUser);

  // Phân quyền cho các thông tin liên quan
  let maintenances = [];
  let parts = [];
  let assignments = [];
  let logs = [];

  if (currentUser && currentUser.role === ROLES.ADMIN) {
    // Admin thấy tất cả
    const [m, p, a, l] = await Promise.all([
      VehicleModel.getMaintenances(id),
      VehicleModel.getParts(id),
      VehicleModel.getAssignments(id),
      VehicleModel.getLogs(id),
    ]);
    maintenances = m;
    parts = p;
    assignments = a;
    logs = l;
  } else {
    // User chỉ thấy thông tin liên quan đến mình
    const [m, p, a, l] = await Promise.all([
      VehicleModel.getMaintenances(id),
      VehicleModel.getParts(id),
      VehicleModel.getAssignments(id, { where: "user_id = ?", values: [currentUser.id] }),
      VehicleModel.getLogs(id, { where: "user_id = ?", values: [currentUser.id] }),
    ]);
    maintenances = m;
    parts = p;
    assignments = a;
    logs = l;
  }

  return {
    vehicle,
    maintenances,
    parts,
    assignments,
    logs,
  };
};

// Tạo phương tiện mới (user được phép)
const createVehicle = async (payload, currentUser) => {
  const existed = await VehicleModel.findByPlate(payload.plate);
  if (existed) {
    throw createHttpError(
      MESSAGES.VEHICLE?.ALREADY_EXISTS || "Biển số xe đã tồn tại",
      400
    );
  }

  const vehicleId = await VehicleModel.create({
    name: payload.name,
    plate: payload.plate,
    type: payload.type,
    model: payload.model,
    brand: payload.brand,
    year: payload.year,
    color: payload.color,
    capacity: payload.capacity,
    status: payload.status || VEHICLE_STATUS.AVAILABLE,
    note: payload.note,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.VEHICLE?.CREATE || "VEHICLE_CREATE",
    vehicleId,
    description: `Thêm phương tiện #${vehicleId}: ${payload.name} - ${payload.plate}`,
  });

  return getVehicleById(vehicleId, currentUser);
};

// Cập nhật phương tiện (user được phép)
const updateVehicle = async (id, payload, currentUser) => {
  const existing = await VehicleModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra quyền: user chỉ được cập nhật xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật phương tiện này",
        403
      );
    }
  }

  // Kiểm tra biển số trùng
  if (payload.plate && payload.plate !== existing.plate) {
    const existed = await VehicleModel.findByPlate(payload.plate, id);
    if (existed) {
      throw createHttpError(
        MESSAGES.VEHICLE?.ALREADY_EXISTS || "Biển số xe đã tồn tại",
        400
      );
    }
  }

  await VehicleModel.update(id, {
    name: payload.name || existing.name,
    plate: payload.plate || existing.plate,
    type: payload.type !== undefined ? payload.type : existing.type,
    model: payload.model !== undefined ? payload.model : existing.model,
    brand: payload.brand !== undefined ? payload.brand : existing.brand,
    year: payload.year !== undefined ? payload.year : existing.year,
    color: payload.color !== undefined ? payload.color : existing.color,
    capacity: payload.capacity !== undefined ? payload.capacity : existing.capacity,
    status: payload.status || existing.status,
    note: payload.note !== undefined ? payload.note : existing.note,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.VEHICLE?.UPDATE || "VEHICLE_UPDATE",
    vehicleId: id,
    description: `Cập nhật phương tiện #${id}`,
  });

  return getVehicleById(id, currentUser);
};

// Xóa phương tiện (user được phép)
const deleteVehicle = async (id, currentUser) => {
  const existing = await VehicleModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra quyền: user chỉ được xóa xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xóa phương tiện này",
        403
      );
    }
  }

  // Kiểm tra xe có đang được sử dụng không
  const isInUse = await VehicleModel.isVehicleInUse(id);
  if (isInUse) {
    throw createHttpError(
      MESSAGES.VEHICLE?.CANNOT_DELETE_ASSIGNED || "Không thể xóa phương tiện đang được sử dụng",
      400
    );
  }

  await VehicleModel.remove(id);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.VEHICLE?.DELETE || "VEHICLE_DELETE",
    vehicleId: id,
    description: `Xóa phương tiện #${id}: ${existing.name}`,
  });

  return true;
};

// ==================== BỔ SUNG THÊM ====================

// Cập nhật trạng thái phương tiện (user được phép)
const updateVehicleStatus = async (id, payload, currentUser) => {
  const existing = await VehicleModel.findById(id);

  if (!existing) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra quyền: user chỉ được cập nhật xe mình đang sử dụng
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    const [userVehicle] = await pool.query(
      `SELECT vehicle_id FROM assignments 
       WHERE user_id = ? AND vehicle_id = ? AND status = 'approved'`,
      [currentUser.id, id]
    );
    
    if (!userVehicle.length) {
      throw createHttpError(
        MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền cập nhật trạng thái phương tiện này",
        403
      );
    }
  }

  await VehicleModel.updateStatus(id, payload.status);

  await createActivityLog({
    userId: currentUser?.id,
    action: "VEHICLE_STATUS_UPDATE",
    vehicleId: id,
    description: `Cập nhật trạng thái phương tiện #${id} thành ${payload.status}${payload.reason ? `: ${payload.reason}` : ""}`,
  });

  return getVehicleById(id, currentUser);
};

// Lấy danh sách phương tiện theo trạng thái
const getVehiclesByStatus = async (status, query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  let finalWhere = "";
  let finalValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    finalWhere = `id IN (
      SELECT vehicle_id FROM assignments WHERE user_id = ? AND status = 'approved'
    )`;
    finalValues.push(currentUser.id);
  }

  const [items, totalItems] = await Promise.all([
    VehicleModel.findByStatus(status, {
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    VehicleModel.countAll({
      where: `WHERE status = ? ${finalWhere ? `AND ${finalWhere}` : ""}`,
      values: [status, ...finalValues],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách phương tiện đang được sử dụng
const getActiveVehicles = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  let finalWhere = "";
  let finalValues = [];

  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    finalWhere = `user_id = ?`;
    finalValues.push(currentUser.id);
  }

  const [items, totalItems] = await Promise.all([
    VehicleModel.findActiveVehicles({
      where: finalWhere,
      values: finalValues,
      limit,
      offset,
    }),
    VehicleModel.countAll({
      where: `WHERE status = 'active' AND id IN (
        SELECT vehicle_id FROM assignments WHERE status = 'approved'
        ${finalWhere ? `AND ${finalWhere}` : ""}
      )`,
      values: finalValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách phương tiện có thể phân công
const getAvailableVehicles = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  // User không cần lọc vì chỉ admin mới phân công
  const [items, totalItems] = await Promise.all([
    VehicleModel.findAvailableVehicles({
      limit,
      offset,
    }),
    VehicleModel.countAll({
      where: "WHERE status = 'available' AND id NOT IN (SELECT vehicle_id FROM assignments WHERE status = 'approved' AND (end_date IS NULL OR end_date > NOW()))",
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Phân công phương tiện cho user (chỉ admin)
const assignVehicle = async (id, payload, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const vehicle = await VehicleModel.findById(id);
  if (!vehicle) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Kiểm tra xe có đang được sử dụng không
  const isInUse = await VehicleModel.isVehicleInUse(id);
  if (isInUse) {
    throw createHttpError("Phương tiện đang được sử dụng", 400);
  }

  // Kiểm tra user tồn tại
  const [user] = await pool.query(
    "SELECT id, username FROM users WHERE id = ? AND status = 'active'",
    [payload.user_id]
  );
  if (!user.length) {
    throw createHttpError("Không tìm thấy người dùng hoặc tài khoản đã bị khóa", 404);
  }

  // Tạo phân công mới
  const [result] = await pool.query(
    `
    INSERT INTO assignments (
      vehicle_id,
      user_id,
      assigned_date,
      note,
      status,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, 'approved', NOW(), NOW())
    `,
    [id, payload.user_id, payload.assigned_date, payload.note || null]
  );

  // Cập nhật trạng thái xe thành active
  await VehicleModel.updateStatus(id, "active");

  await createActivityLog({
    userId: currentUser.id,
    action: "VEHICLE_ASSIGN",
    vehicleId: id,
    description: `Admin ${currentUser.username} đã phân công xe #${id} cho user ${user[0].username}`,
  });

  return getVehicleById(id, currentUser);
};

// Thu hồi phương tiện (chỉ admin)
const unassignVehicle = async (id, currentUser) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const vehicle = await VehicleModel.findById(id);
  if (!vehicle) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  // Tìm phân công đang hoạt động
  const [assignment] = await pool.query(
    `SELECT id, user_id FROM assignments 
     WHERE vehicle_id = ? AND status = 'approved' 
       AND (end_date IS NULL OR end_date > NOW())
     LIMIT 1`,
    [id]
  );

  if (!assignment.length) {
    throw createHttpError("Phương tiện không đang được phân công", 400);
  }

  // Cập nhật phân công: kết thúc
  await pool.query(
    `UPDATE assignments 
     SET end_date = NOW(), status = 'inactive', updated_at = NOW()
     WHERE id = ?`,
    [assignment[0].id]
  );

  // Cập nhật trạng thái xe thành available
  await VehicleModel.updateStatus(id, "available");

  await createActivityLog({
    userId: currentUser.id,
    action: "VEHICLE_UNASSIGN",
    vehicleId: id,
    description: `Admin ${currentUser.username} đã thu hồi xe #${id}`,
  });

  return getVehicleById(id, currentUser);
};

// Lấy lịch sử phân công của phương tiện
const getVehicleAssignmentHistory = async (id, query = {}, currentUser = null) => {
  const vehicle = await getVehicleById(id, currentUser);
  const { page, limit, offset } = getPagination(query);

  const [items, totalItems] = await Promise.all([
    VehicleModel.getAssignments(id, { limit, offset }),
    VehicleModel.countAll({
      where: `WHERE id = ?`,
      values: [id],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy lịch sử bảo trì của phương tiện
const getVehicleMaintenanceHistory = async (id, query = {}, currentUser = null) => {
  const vehicle = await getVehicleById(id, currentUser);
  const { page, limit, offset } = getPagination(query);

  const [items, totalItems] = await Promise.all([
    VehicleModel.getMaintenances(id, { limit, offset }),
    VehicleModel.countAll({
      where: `WHERE id = ?`,
      values: [id],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Lấy danh sách phụ tùng của phương tiện
const getVehicleParts = async (id, query = {}, currentUser = null) => {
  const vehicle = await getVehicleById(id, currentUser);
  const { page, limit, offset } = getPagination(query);

  const [items, totalItems] = await Promise.all([
    VehicleModel.getParts(id, { limit, offset }),
    VehicleModel.countAll({
      where: `WHERE id = ?`,
      values: [id],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// Thống kê phương tiện (chỉ admin)
const getVehicleStats = async (query = {}, currentUser = null) => {
  if (!currentUser || currentUser.role !== ROLES.ADMIN) {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const [statusStats, typeStats, brandStats, totalActive, totalMaintenance, totalAssigned] = await Promise.all([
    VehicleModel.countByStatus(),
    VehicleModel.countByType(),
    VehicleModel.countByBrand(),
    VehicleModel.getTotalActive(),
    VehicleModel.getTotalMaintenance(),
    VehicleModel.getTotalAssigned(),
  ]);

  return {
    total: {
      active: totalActive,
      maintenance: totalMaintenance,
      assigned: totalAssigned,
    },
    status_stats: statusStats,
    type_stats: typeStats,
    brand_stats: brandStats,
  };
};

module.exports = {
  getVehicles,
  getVehicleById,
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