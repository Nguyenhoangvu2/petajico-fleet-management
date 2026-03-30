const ACTIVITY_TYPES = {
  AUTH: {
    LOGIN: "LOGIN",
    LOGOUT: "LOGOUT",
    REGISTER: "REGISTER",
    LOGIN_FAILED: "LOGIN_FAILED",  // Thêm: ghi nhận đăng nhập thất bại
  },

  USER: {
    CREATE: "USER_CREATE",
    UPDATE: "USER_UPDATE",
    DELETE: "USER_DELETE",
    VIEW: "USER_VIEW",
    LIST: "USER_LIST",
    CHANGE_ROLE: "USER_CHANGE_ROLE",  // Thêm: thay đổi quyền user
    CHANGE_PASSWORD: "USER_CHANGE_PASSWORD",  // Thêm: đổi mật khẩu
    RESET_PASSWORD: "USER_RESET_PASSWORD",  // Thêm: reset mật khẩu (admin)
  },

  VEHICLE: {
    CREATE: "VEHICLE_CREATE",
    UPDATE: "VEHICLE_UPDATE",
    DELETE: "VEHICLE_DELETE",
    VIEW: "VEHICLE_VIEW",
    LIST: "VEHICLE_LIST",
    CHANGE_STATUS: "VEHICLE_CHANGE_STATUS",
    ASSIGN: "VEHICLE_ASSIGN",  // Thêm: phân công xe
    UNASSIGN: "VEHICLE_UNASSIGN",  // Thêm: thu hồi xe
  },

  MAINTENANCE: {
    CREATE: "MAINTENANCE_CREATE",
    UPDATE: "MAINTENANCE_UPDATE",
    DELETE: "MAINTENANCE_DELETE",
    VIEW: "MAINTENANCE_VIEW",
    LIST: "MAINTENANCE_LIST",
    SCHEDULE: "MAINTENANCE_SCHEDULE",  // Thêm: lên lịch bảo trì
    COMPLETE: "MAINTENANCE_COMPLETE",  // Thêm: hoàn thành bảo trì
  },

  PART: {
    CREATE: "PART_CREATE",
    UPDATE: "PART_UPDATE",
    DELETE: "PART_DELETE",
    VIEW: "PART_VIEW",
    LIST: "PART_LIST",
    IMPORT: "PART_IMPORT",  // Thêm: nhập kho phụ tùng
    EXPORT: "PART_EXPORT",  // Thêm: xuất kho phụ tùng
  },

  ASSIGNMENT: {
    CREATE: "ASSIGNMENT_CREATE",
    UPDATE: "ASSIGNMENT_UPDATE",
    DELETE: "ASSIGNMENT_DELETE",
    VIEW: "ASSIGNMENT_VIEW",
    LIST: "ASSIGNMENT_LIST",
    APPROVE: "ASSIGNMENT_APPROVE",  // Thêm: phê duyệt phân công
    REJECT: "ASSIGNMENT_REJECT",  // Thêm: từ chối phân công
  },

  BANNER: {  // Thêm mới: quản lý banner
    CREATE: "BANNER_CREATE",
    UPDATE: "BANNER_UPDATE",
    DELETE: "BANNER_DELETE",
    VIEW: "BANNER_VIEW",
    LIST: "BANNER_LIST",
  },

  SETTINGS: {  // Thêm mới: cài đặt hệ thống
    UPDATE: "SETTINGS_UPDATE",
    VIEW: "SETTINGS_VIEW",
  },

  DASHBOARD: {
    VIEW: "DASHBOARD_VIEW",
    EXPORT: "DASHBOARD_EXPORT",  // Thêm: xuất báo cáo
  },

  LOG: {
    VIEW: "LOG_VIEW",
    LIST: "LOG_LIST",
    EXPORT: "LOG_EXPORT",  // Thêm: xuất log
    FILTER: "LOG_FILTER",  // Thêm: lọc log
  },
};

module.exports = ACTIVITY_TYPES;