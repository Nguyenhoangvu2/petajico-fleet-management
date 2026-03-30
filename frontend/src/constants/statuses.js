// ==================== VEHICLE STATUSES ====================
export const VEHICLE_STATUS_LABELS = {
  available: 'Có sẵn',
  active: 'Đang hoạt động',
  assigned: 'Đã phân công',
  maintenance: 'Đang bảo trì',
  repairing: 'Đang sửa chữa',
  inactive: 'Ngừng hoạt động',
  pending: 'Chờ duyệt',
};

export const VEHICLE_STATUS_COLORS = {
  available: 'success',
  active: 'info',
  assigned: 'warning',
  maintenance: 'warning',
  repairing: 'danger',
  inactive: 'danger',
  pending: 'warning',
};

// ==================== MAINTENANCE STATUSES ====================
export const MAINTENANCE_STATUS_LABELS = {
  pending: 'Chờ thực hiện',
  in_progress: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const MAINTENANCE_STATUS_COLORS = {
  pending: 'warning',
  in_progress: 'info',
  completed: 'success',
  cancelled: 'danger',
};

// ==================== MAINTENANCE TYPES ====================
export const MAINTENANCE_TYPE_LABELS = {
  regular: 'Bảo trì định kỳ',
  emergency: 'Bảo trì khẩn cấp',
  repair: 'Sửa chữa',
};

export const MAINTENANCE_TYPE_COLORS = {
  regular: 'info',
  emergency: 'danger',
  repair: 'warning',
};

// ==================== PART STATUSES ====================
export const PART_STATUS_LABELS = {
  available: 'Còn hàng',
  installed: 'Đã lắp đặt',
  damaged: 'Hư hỏng',
  replaced: 'Đã thay thế',
  out_of_stock: 'Hết hàng',
};

export const PART_STATUS_COLORS = {
  available: 'success',
  installed: 'info',
  damaged: 'danger',
  replaced: 'warning',
  out_of_stock: 'danger',
};

// ==================== ASSIGNMENT STATUSES ====================
export const ASSIGNMENT_STATUS_LABELS = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  active: 'Đang hoạt động',
  inactive: 'Kết thúc',
};

export const ASSIGNMENT_STATUS_COLORS = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  active: 'info',
  inactive: 'secondary',
};

// ==================== USER STATUSES ====================
export const USER_STATUS_LABELS = {
  active: 'Hoạt động',
  inactive: 'Đã khóa',
};

export const USER_STATUS_COLORS = {
  active: 'success',
  inactive: 'danger',
};

// ==================== USER ROLES ====================
export const USER_ROLE_LABELS = {
  admin: 'Quản trị viên',
  user: 'Người dùng',
};

export const USER_ROLE_COLORS = {
  admin: 'purple',
  user: 'info',
};

// ==================== DATA FROM image.png ====================

/**
 * Raw data from image.png
 */
export const TABLE_DATA_FROM_IMAGE = [
  { year: 2016, status: 'Đã Phân Công', updateDate: '30/03' },
  { year: 2026, status: 'Đang Hoạt Động', updateDate: '29/03' },
  { year: 2026, status: 'Có Sẵn', updateDate: '29/03' },
  { year: 2021, status: 'Đang Bảo Trì', updateDate: '29/03' },
  { year: 2026, status: 'Đang Hoạt Động', updateDate: '29/03' },
  { year: 2026, status: 'Đang Hoạt Đồng', updateDate: '29/03' },
];

/**
 * Map Vietnamese status labels to status keys
 */
export const STATUS_LABEL_TO_KEY = {
  'Có sẵn': 'available',
  'Đang hoạt động': 'active',
  'Đang Hoạt Động': 'active',
  'Đang Hoạt Đồng': 'active',
  'Đã phân công': 'assigned',
  'Đã Phân Công': 'assigned',
  'Đang bảo trì': 'maintenance',
  'Đang Bảo Trì': 'maintenance',
  'Đang sửa chữa': 'repairing',
  'Ngừng hoạt động': 'inactive',
  'Chờ duyệt': 'pending',
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Get Bootstrap badge class for status
 * @param {string} type - Status type (vehicle, maintenance, part, assignment, user)
 * @param {string} status - Status value
 * @returns {string} Bootstrap badge class
 */
export const getStatusBadgeClass = (type, status) => {
  const colors = {
    vehicle: VEHICLE_STATUS_COLORS,
    maintenance: MAINTENANCE_STATUS_COLORS,
    part: PART_STATUS_COLORS,
    assignment: ASSIGNMENT_STATUS_COLORS,
    user: USER_STATUS_COLORS,
  };
  return colors[type]?.[status] || 'secondary';
};

/**
 * Get status label by status value
 * @param {string} type - Status type
 * @param {string} status - Status value
 * @returns {string} Status label
 */
export const getStatusLabel = (type, status) => {
  const labels = {
    vehicle: VEHICLE_STATUS_LABELS,
    maintenance: MAINTENANCE_STATUS_LABELS,
    part: PART_STATUS_LABELS,
    assignment: ASSIGNMENT_STATUS_LABELS,
    user: USER_STATUS_LABELS,
  };
  return labels[type]?.[status] || status || '-';
};

/**
 * Get status color class by Vietnamese label (for table data)
 * @param {string} label - Vietnamese status label
 * @returns {string} Bootstrap color class
 */
export const getStatusClassByLabel = (label) => {
  const key = STATUS_LABEL_TO_KEY[label?.trim()] || 'inactive';
  return VEHICLE_STATUS_COLORS[key] || 'secondary';
};

/**
 * Get full badge HTML/component props for table data
 * @param {string} label - Vietnamese status label
 * @returns {Object} Badge props
 */
export const getTableBadgeProps = (label) => {
  const colorClass = getStatusClassByLabel(label);
  return {
    className: `badge bg-${colorClass}`,
    text: label,
  };
};

/**
 * Process table data with status classes
 * @returns {Array} Processed data with badge class
 */
export const processImageTableData = () => {
  return TABLE_DATA_FROM_IMAGE.map(row => ({
    ...row,
    statusClass: getStatusClassByLabel(row.status),
    badgeClass: `badge bg-${getStatusClassByLabel(row.status)}`,
  }));
};

/**
 * Get statistics from image.png data
 * @returns {Object} Statistics object
 */
export const getImageTableStats = () => {
  const processed = processImageTableData();
  
  const stats = {
    total: processed.length,
    byYear: {},
    byStatus: {},
    byUpdateDate: {},
  };
  
  processed.forEach(item => {
    stats.byYear[item.year] = (stats.byYear[item.year] || 0) + 1;
    stats.byStatus[item.status] = (stats.byStatus[item.status] || 0) + 1;
    stats.byUpdateDate[item.updateDate] = (stats.byUpdateDate[item.updateDate] || 0) + 1;
  });
  
  return stats;
};

// Export processed data
export const PROCESSED_TABLE_DATA = processImageTableData();
export const TABLE_STATISTICS = getImageTableStats();

// ==================== EXPORT DEFAULT ====================
export default {
  VEHICLE_STATUS_LABELS,
  VEHICLE_STATUS_COLORS,
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_STATUS_COLORS,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_TYPE_COLORS,
  PART_STATUS_LABELS,
  PART_STATUS_COLORS,
  ASSIGNMENT_STATUS_LABELS,
  ASSIGNMENT_STATUS_COLORS,
  USER_STATUS_LABELS,
  USER_STATUS_COLORS,
  USER_ROLE_LABELS,
  USER_ROLE_COLORS,
  TABLE_DATA_FROM_IMAGE,
  STATUS_LABEL_TO_KEY,
  PROCESSED_TABLE_DATA,
  TABLE_STATISTICS,
  getStatusBadgeClass,
  getStatusLabel,
  getStatusClassByLabel,
  getTableBadgeProps,
  processImageTableData,
  getImageTableStats,
};