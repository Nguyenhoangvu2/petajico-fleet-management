const VEHICLE_STATUS = {
  ACTIVE: "active",           // Đang hoạt động
  MAINTENANCE: "maintenance", // Đang bảo trì/sửa chữa
  INACTIVE: "inactive",       // Không hoạt động (đã thanh lý/ngưng sử dụng)
  ASSIGNED: "assigned",       // Đã phân công (đang được sử dụng)
  AVAILABLE: "available",     // Có sẵn (chưa phân công)
  REPAIRING: "repairing",     // Đang sửa chữa (chi tiết hơn maintenance)
  PENDING: "pending",         // Chờ phê duyệt (nếu có quy trình)
};

module.exports = VEHICLE_STATUS;