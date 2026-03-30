const AssignmentModel = require("./assignment.model");
const MESSAGES = require("../../constants/messages");
const ACTIVITY_TYPES = require("../../constants/activityTypes");
const { getPagination, getPagingData } = require("../../utils/pagination");
const { buildWhereClause, buildSearchClause } = require("../../utils/queryBuilder");
const { pool } = require("../../config/db");

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createActivityLog = async ({ userId, action, assignmentId, vehicleId, description }) => {
  try {
    await pool.query(
      `
      INSERT INTO activity_logs (
        user_id,
        action,
        vehicle_id,
        description,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
      `,
      [userId || null, action, vehicleId || null, description || `Assignment #${assignmentId}`]
    );
  } catch (error) {
    console.error("Create activity log failed:", error.message);
  }
};

const listAssignments = async (query = {}, currentUser = null) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.vehicle_id) filters["a.vehicle_id"] = query.vehicle_id;
  if (query.user_id) filters["a.user_id"] = query.user_id;
  if (query.status) filters["a.status"] = query.status;

  let finalWhere = "";
  let finalValues = [];

  // Phân quyền: admin thấy tất cả, user chỉ thấy của mình
  if (currentUser && currentUser.role !== ROLES.ADMIN) {
    finalWhere = "WHERE a.user_id = ?";
    finalValues.push(currentUser.id);
  }

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);
  const { clause: searchClause, values: searchValues } = buildSearchClause(
    ["v.name", "v.plate", "u.username", "a.note"],
    query.keyword || ""
  );

  let tempWhere = finalWhere;
  let tempValues = [...finalValues];

  if (baseWhere) {
    if (tempWhere) {
      tempWhere += ` AND ${baseWhere}`;
    } else {
      tempWhere = `WHERE ${baseWhere}`;
    }
    tempValues.push(...baseValues);
  }

  if (searchClause) {
    if (tempWhere) {
      tempWhere += ` AND ${searchClause}`;
    } else {
      tempWhere = `WHERE ${searchClause}`;
    }
    tempValues.push(...searchValues);
  }

  const [items, totalItems] = await Promise.all([
    AssignmentModel.findAll({
      where: tempWhere,
      values: tempValues,
      limit,
      offset,
    }),
    AssignmentModel.countAll({
      where: tempWhere,
      values: tempValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};
const getAssignmentById = async (id, currentUser) => {
  const assignment = await AssignmentModel.findById(id);

  if (!assignment) {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.NOT_FOUND || "Không tìm thấy phân công",
      404
    );
  }

  // User chỉ được xem phân công của mình
  if (currentUser?.role !== "admin" && assignment.user_id !== currentUser?.id) {
    throw createHttpError(
      MESSAGES.PERMISSION?.DENIED || "Bạn không có quyền xem phân công này",
      403
    );
  }

  return assignment;
};

// BỔ SUNG: Lấy phân công của user hiện tại
const getMyAssignments = async (userId, query = {}) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.status) filters["a.status"] = query.status;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);

  let finalWhere = "WHERE a.user_id = ?";
  let finalValues = [userId];

  if (baseWhere) {
    finalWhere += ` AND ${baseWhere}`;
    finalValues.push(...baseValues);
  }

  const [items, totalItems] = await Promise.all([
    AssignmentModel.findByUserId(userId, {
      where: baseWhere,
      values: baseValues,
      limit,
      offset,
    }),
    AssignmentModel.countAll({
      where: finalWhere,
      values: finalValues,
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

// BỔ SUNG: Lấy phân công theo phương tiện (chỉ admin)
const getAssignmentsByVehicle = async (vehicleId, query = {}) => {
  const { page, limit, offset } = getPagination(query);

  const filters = {};
  if (query.status) filters["a.status"] = query.status;

  const { where: baseWhere, values: baseValues } = buildWhereClause(filters);

  const [items, totalItems] = await Promise.all([
    AssignmentModel.findByVehicleId(vehicleId, {
      where: baseWhere,
      values: baseValues,
      limit,
      offset,
    }),
    AssignmentModel.countAll({
      where: `WHERE a.vehicle_id = ? ${baseWhere ? `AND ${baseWhere}` : ""}`,
      values: [vehicleId, ...baseValues],
    }),
  ]);

  return getPagingData(items, totalItems, page, limit);
};

const createAssignment = async (payload, currentUser) => {
  // Chỉ admin mới tạo được, nhưng vẫn kiểm tra
  if (currentUser?.role !== "admin") {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const vehicleExists = await AssignmentModel.existsVehicle(payload.vehicle_id);
  if (!vehicleExists) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  const userExists = await AssignmentModel.existsUser(payload.user_id);
  if (!userExists) {
    throw createHttpError(
      MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng",
      404
    );
  }

  const activeVehicleAssignment = await AssignmentModel.findActiveByVehicleId(payload.vehicle_id);
  if (activeVehicleAssignment && payload.status === "active") {
    throw createHttpError("Phương tiện đã được phân công cho người dùng khác", 400);
  }

  const activeUserAssignment = await AssignmentModel.findActiveByUserId(payload.user_id);
  if (activeUserAssignment && payload.status === "active") {
    throw createHttpError("Người dùng đã được phân công phương tiện khác", 400);
  }

  const assignmentId = await AssignmentModel.create({
    vehicle_id: payload.vehicle_id,
    user_id: payload.user_id,
    assigned_date: payload.assigned_date,
    note: payload.note,
    status: payload.status || "pending", // Mặc định là pending chờ duyệt
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.ASSIGNMENT?.CREATE || "ASSIGNMENT_CREATE",
    assignmentId,
    vehicleId: payload.vehicle_id,
    description: `Tạo phân công #${assignmentId}`,
  });

  return getAssignmentById(assignmentId, currentUser);
};

const updateAssignment = async (id, payload, currentUser) => {
  // Chỉ admin mới cập nhật được
  if (currentUser?.role !== "admin") {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const existing = await AssignmentModel.findById(id);
  if (!existing) {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.NOT_FOUND || "Không tìm thấy phân công",
      404
    );
  }

  const vehicleExists = await AssignmentModel.existsVehicle(payload.vehicle_id);
  if (!vehicleExists) {
    throw createHttpError(
      MESSAGES.VEHICLE?.NOT_FOUND || "Không tìm thấy phương tiện",
      404
    );
  }

  const userExists = await AssignmentModel.existsUser(payload.user_id);
  if (!userExists) {
    throw createHttpError(
      MESSAGES.USER?.NOT_FOUND || "Không tìm thấy người dùng",
      404
    );
  }

  if (payload.status === "active") {
    const activeVehicleAssignment = await AssignmentModel.findActiveByVehicleId(payload.vehicle_id);
    if (activeVehicleAssignment && Number(activeVehicleAssignment.id) !== Number(id)) {
      throw createHttpError("Phương tiện đã được phân công cho người dùng khác", 400);
    }

    const activeUserAssignment = await AssignmentModel.findActiveByUserId(payload.user_id);
    if (activeUserAssignment && Number(activeUserAssignment.id) !== Number(id)) {
      throw createHttpError("Người dùng đã được phân công phương tiện khác", 400);
    }
  }

  await AssignmentModel.update(id, {
    vehicle_id: payload.vehicle_id,
    user_id: payload.user_id,
    assigned_date: payload.assigned_date,
    note: payload.note,
    status: payload.status,
  });

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.ASSIGNMENT?.UPDATE || "ASSIGNMENT_UPDATE",
    assignmentId: id,
    vehicleId: payload.vehicle_id,
    description: `Cập nhật phân công #${id}`,
  });

  return getAssignmentById(id, currentUser);
};

const deleteAssignment = async (id, currentUser) => {
  // Chỉ admin mới xóa được
  if (currentUser?.role !== "admin") {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const existing = await AssignmentModel.findById(id);
  if (!existing) {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.NOT_FOUND || "Không tìm thấy phân công",
      404
    );
  }

  await AssignmentModel.remove(id);

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.ASSIGNMENT?.DELETE || "ASSIGNMENT_DELETE",
    assignmentId: id,
    vehicleId: existing.vehicle_id,
    description: `Xóa phân công #${id}`,
  });

  return true;
};

// BỔ SUNG: Phê duyệt phân công (chỉ admin)
const approveAssignment = async (id, currentUser) => {
  if (currentUser?.role !== "admin") {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const assignment = await AssignmentModel.findById(id);
  if (!assignment) {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.NOT_FOUND || "Không tìm thấy phân công",
      404
    );
  }

  if (assignment.status === "approved") {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.ALREADY_APPROVED || "Phân công đã được phê duyệt trước đó",
      400
    );
  }

  // Kiểm tra phương tiện đã được phân công chưa
  const activeVehicleAssignment = await AssignmentModel.findActiveByVehicleId(assignment.vehicle_id);
  if (activeVehicleAssignment) {
    throw createHttpError("Phương tiện đã được phân công cho người dùng khác", 400);
  }

  // Kiểm tra user đã được phân công chưa
  const activeUserAssignment = await AssignmentModel.findActiveByUserId(assignment.user_id);
  if (activeUserAssignment) {
    throw createHttpError("Người dùng đã được phân công phương tiện khác", 400);
  }

  await AssignmentModel.updateStatus(id, "approved");

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.ASSIGNMENT?.APPROVE || "ASSIGNMENT_APPROVE",
    assignmentId: id,
    vehicleId: assignment.vehicle_id,
    description: `Phê duyệt phân công #${id}`,
  });

  return getAssignmentById(id, currentUser);
};

// BỔ SUNG: Từ chối phân công (chỉ admin)
const rejectAssignment = async (id, currentUser) => {
  if (currentUser?.role !== "admin") {
    throw createHttpError(
      MESSAGES.PERMISSION?.ONLY_ADMIN || "Chức năng này chỉ dành cho quản trị viên",
      403
    );
  }

  const assignment = await AssignmentModel.findById(id);
  if (!assignment) {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.NOT_FOUND || "Không tìm thấy phân công",
      404
    );
  }

  if (assignment.status === "rejected") {
    throw createHttpError(
      MESSAGES.ASSIGNMENT?.ALREADY_REJECTED || "Phân công đã bị từ chối trước đó",
      400
    );
  }

  await AssignmentModel.updateStatus(id, "rejected");

  await createActivityLog({
    userId: currentUser?.id,
    action: ACTIVITY_TYPES.ASSIGNMENT?.REJECT || "ASSIGNMENT_REJECT",
    assignmentId: id,
    vehicleId: assignment.vehicle_id,
    description: `Từ chối phân công #${id}`,
  });

  return getAssignmentById(id, currentUser);
};

module.exports = {
  listAssignments,
  getAssignmentById,
  getMyAssignments,
  getAssignmentsByVehicle,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  approveAssignment,
  rejectAssignment,
};