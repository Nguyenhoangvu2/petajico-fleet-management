const MESSAGES = {
  COMMON: {
    SUCCESS: "Thành công",
    CREATED: "Tạo thành công",
    UPDATED: "Cập nhật thành công",
    DELETED: "Xóa thành công",
    FETCHED: "Lấy dữ liệu thành công",
    SERVER_ERROR: "Lỗi máy chủ nội bộ",
    NOT_FOUND: "Không tìm thấy tài nguyên",
    VALIDATION_FAILED: "Dữ liệu không hợp lệ",
    BAD_REQUEST: "Yêu cầu không hợp lệ",
    NO_DATA: "Không có dữ liệu",
    EXPORT_SUCCESS: "Xuất dữ liệu thành công",
  },

  AUTH: {
    LOGIN_SUCCESS: "Đăng nhập thành công",
    REGISTER_SUCCESS: "Đăng ký thành công",
    LOGOUT_SUCCESS: "Đăng xuất thành công",
    INVALID_CREDENTIALS: "Tên đăng nhập hoặc mật khẩu không đúng",
    UNAUTHORIZED: "Chưa đăng nhập",
    FORBIDDEN: "Bạn không có quyền truy cập chức năng này",
    INVALID_TOKEN: "Token không hợp lệ",
    TOKEN_MISSING: "Token truy cập không được cung cấp",
    TOKEN_EXPIRED: "Token đã hết hạn",
    ACCOUNT_LOCKED: "Tài khoản đã bị khóa",
    WRONG_PASSWORD: "Mật khẩu không đúng",
  },

  USER: {
    NOT_FOUND: "Không tìm thấy người dùng",
    ALREADY_EXISTS: "Người dùng đã tồn tại",
    CREATED: "Tạo người dùng thành công",
    UPDATED: "Cập nhật người dùng thành công",
    DELETED: "Xóa người dùng thành công",
    FETCHED: "Lấy thông tin người dùng thành công",
    LIST_FETCHED: "Lấy danh sách người dùng thành công",
    ROLE_UPDATED: "Cập nhật quyền người dùng thành công",
    PASSWORD_CHANGED: "Đổi mật khẩu thành công",
    PASSWORD_RESET: "Đặt lại mật khẩu thành công",
    CANNOT_DELETE_SELF: "Không thể xóa tài khoản của chính mình",
    CANNOT_CHANGE_OWN_ROLE: "Không thể thay đổi quyền của chính mình",
  },

  VEHICLE: {
    NOT_FOUND: "Không tìm thấy phương tiện",
    ALREADY_EXISTS: "Phương tiện đã tồn tại",
    CREATED: "Thêm phương tiện thành công",
    UPDATED: "Cập nhật phương tiện thành công",
    DELETED: "Xóa phương tiện thành công",
    FETCHED: "Lấy thông tin phương tiện thành công",
    LIST_FETCHED: "Lấy danh sách phương tiện thành công",
    STATUS_UPDATED: "Cập nhật trạng thái phương tiện thành công",
    ASSIGNED: "Phân công phương tiện thành công",
    UNASSIGNED: "Thu hồi phương tiện thành công",
    ALREADY_ASSIGNED: "Phương tiện đã được phân công",
    CANNOT_DELETE_ASSIGNED: "Không thể xóa phương tiện đang được sử dụng",
  },

  MAINTENANCE: {
    NOT_FOUND: "Không tìm thấy lịch bảo trì",
    CREATED: "Thêm lịch bảo trì thành công",
    UPDATED: "Cập nhật lịch bảo trì thành công",
    DELETED: "Xóa lịch bảo trì thành công",
    FETCHED: "Lấy thông tin bảo trì thành công",
    LIST_FETCHED: "Lấy danh sách bảo trì thành công",
    SCHEDULED: "Lên lịch bảo trì thành công",
    COMPLETED: "Hoàn thành bảo trì thành công",
    OVERDUE: "Bảo trì đã quá hạn",
  },

  PART: {
    NOT_FOUND: "Không tìm thấy phụ tùng",
    CREATED: "Thêm phụ tùng thành công",
    UPDATED: "Cập nhật phụ tùng thành công",
    DELETED: "Xóa phụ tùng thành công",
    FETCHED: "Lấy thông tin phụ tùng thành công",
    LIST_FETCHED: "Lấy danh sách phụ tùng thành công",
    IMPORTED: "Nhập kho phụ tùng thành công",
    EXPORTED: "Xuất kho phụ tùng thành công",
    OUT_OF_STOCK: "Phụ tùng đã hết hàng",
    LOW_STOCK: "Phụ tùng sắp hết hàng",
  },

  ASSIGNMENT: {
    NOT_FOUND: "Không tìm thấy phiếu phân công",
    CREATED: "Tạo phiếu phân công thành công",
    UPDATED: "Cập nhật phiếu phân công thành công",
    DELETED: "Xóa phiếu phân công thành công",
    FETCHED: "Lấy thông tin phân công thành công",
    LIST_FETCHED: "Lấy danh sách phân công thành công",
    APPROVED: "Phê duyệt phân công thành công",
    REJECTED: "Từ chối phân công thành công",
    ALREADY_APPROVED: "Phiếu phân công đã được phê duyệt",
    ALREADY_REJECTED: "Phiếu phân công đã bị từ chối",
  },

  BANNER: {
    NOT_FOUND: "Không tìm thấy banner",
    CREATED: "Thêm banner thành công",
    UPDATED: "Cập nhật banner thành công",
    DELETED: "Xóa banner thành công",
    FETCHED: "Lấy thông tin banner thành công",
    LIST_FETCHED: "Lấy danh sách banner thành công",
    POSITION_UPDATED: "Cập nhật vị trí banner thành công",
  },

  SETTINGS: {
    FETCHED: "Lấy cài đặt hệ thống thành công",
    UPDATED: "Cập nhật cài đặt thành công",
    RESET: "Khôi phục cài đặt mặc định thành công",
  },

  DASHBOARD: {
    FETCHED: "Lấy dữ liệu tổng quan thành công",
    EXPORTED: "Xuất báo cáo thành công",
  },

  LOG: {
    FETCHED: "Lấy nhật ký thành công",
    LIST_FETCHED: "Lấy danh sách nhật ký thành công",
    EXPORTED: "Xuất nhật ký thành công",
    CLEARED: "Xóa nhật ký thành công",
  },

  PERMISSION: {
    DENIED: "Bạn không có quyền thực hiện hành động này",
    ONLY_ADMIN: "Chức năng này chỉ dành cho quản trị viên",
    ONLY_USER: "Chức năng này chỉ dành cho người dùng",
  },
};

module.exports = MESSAGES;