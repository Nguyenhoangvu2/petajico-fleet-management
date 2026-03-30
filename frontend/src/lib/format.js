/**
 * Format date to Vietnamese format (DD/MM/YYYY)
 * @param {string|Date} value - Date to format
 * @param {string} format - Format type: 'date', 'datetime', 'time'
 * @returns {string} Formatted date string
 */
export function formatDate(value, format = 'date') {
  if (!value) return '-';
  
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  
  const options = {
    date: { day: '2-digit', month: '2-digit', year: 'numeric' },
    datetime: { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' },
    time: { hour: '2-digit', minute: '2-digit', second: '2-digit' },
  };
  
  return new Intl.DateTimeFormat('vi-VN', options[format]).format(date);
}

/**
 * Format date to DD/MM/YYYY
 * @param {string|Date} value - Date to format
 * @returns {string} Formatted date
 */
export function formatDateShort(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

/**
 * Format date to YYYY-MM-DD (for input date)
 * @param {string|Date} value - Date to format
 * @returns {string} Formatted date for input
 */
export function formatDateForInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

/**
 * Format date to DD/MM/YYYY HH:MM:SS
 * @param {string|Date} value - Date to format
 * @returns {string} Formatted datetime
 */
export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

/**
 * Format time only (HH:MM:SS)
 * @param {string|Date} value - Date to format
 * @returns {string} Formatted time
 */
export function formatTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

/**
 * Format currency to VND
 * @param {number|string} value - Amount to format
 * @param {boolean} showSymbol - Whether to show VND symbol
 * @returns {string} Formatted currency
 */
export function formatCurrency(value, showSymbol = true) {
  const amount = Number(value || 0);
  if (isNaN(amount)) return '0 ₫';
  
  const formatted = new Intl.NumberFormat('vi-VN', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
  
  return showSymbol ? formatted : formatted + ' ₫';
}

/**
 * Format number with thousand separators
 * @param {number|string} value - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export function formatNumber(value, decimals = 0) {
  const num = Number(value || 0);
  if (isNaN(num)) return '0';
  
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Format percentage
 * @param {number|string} value - Percentage value
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted percentage
 */
export function formatPercent(value, decimals = 1) {
  const num = Number(value || 0);
  if (isNaN(num)) return '0%';
  
  return new Intl.NumberFormat('vi-VN', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num / 100);
}

/**
 * Format phone number (10-11 digits)
 * @param {string} value - Phone number
 * @returns {string} Formatted phone number
 */
export function formatPhone(value) {
  if (!value) return '-';
  const phone = value.toString().replace(/\D/g, '');
  
  if (phone.length === 10) {
    return phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  if (phone.length === 11) {
    return phone.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3');
  }
  return value;
}

/**
 * Format number to compact form (1.2K, 1.5M, etc.)
 * @param {number} value - Number to format
 * @returns {string} Compact number
 */
export function formatCompactNumber(value) {
  const num = Number(value || 0);
  if (isNaN(num)) return '0';
  
  const formatter = new Intl.NumberFormat('vi-VN', {
    notation: 'compact',
    compactDisplay: 'short',
  });
  
  return formatter.format(num);
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @returns {string} Truncated text
 */
export function truncate(text, length = 50) {
  if (!text) return '-';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

/**
 * Capitalize first letter of each word
 * @param {string} text - Text to capitalize
 * @returns {string} Capitalized text
 */
export function capitalize(text) {
  if (!text) return '-';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted file size
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Format distance in kilometers
 * @param {number} meters - Distance in meters
 * @returns {string} Formatted distance
 */
export function formatDistance(meters) {
  const km = meters / 1000;
  if (km < 1) return `${Math.round(meters)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Format duration in seconds to human readable
 * @param {number} seconds - Duration in seconds
 * @returns {string} Human readable duration
 */
export function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} giây`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ`;
  return `${Math.floor(seconds / 86400)} ngày`;
}

/**
 * Get relative time (e.g., "2 phút trước", "hôm qua")
 * @param {string|Date} date - Date to compare
 * @returns {string} Relative time
 */
export function formatRelativeTime(date) {
  if (!date) return '-';
  
  const now = new Date();
  const target = new Date(date);
  const diffMs = now - target;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  
  if (diffSec < 60) return 'vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  if (diffHour < 24) return `${diffHour} giờ trước`;
  if (diffDay === 1) return 'hôm qua';
  if (diffDay < 7) return `${diffDay} ngày trước`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} tuần trước`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} tháng trước`;
  return `${Math.floor(diffDay / 365)} năm trước`;
}

/**
 * Normalize list response from API
 * @param {Object} payload - API response payload
 * @returns {Object} Normalized list data
 */
export function normalizeListPayload(payload) {
  const data = payload?.data || payload || {};
  
  if (Array.isArray(data)) {
    return { 
      items: data, 
      totalItems: data.length, 
      totalPages: 1, 
      currentPage: 1 
    };
  }
  
  return {
    items: data.items || [],
    totalItems: data.totalItems || data.total || 0,
    totalPages: data.totalPages || Math.ceil((data.total || 0) / (data.limit || 10)) || 1,
    currentPage: data.currentPage || data.page || 1,
    limit: data.limit || 10,
  };
}

/**
 * Format status to display text
 * @param {string} status - Status code
 * @param {Object} statusMap - Mapping of status to label
 * @returns {string} Formatted status
 */
export function formatStatus(status, statusMap = {}) {
  if (!status) return '-';
  return statusMap[status] || status;
}

/**
 * Format role to display text
 * @param {string} role - Role code
 * @returns {string} Formatted role
 */
export function formatRole(role) {
  const roleMap = {
    admin: 'Quản trị viên',
    user: 'Người dùng',
  };
  return roleMap[role] || role;
}

export default {
  formatDate,
  formatDateShort,
  formatDateForInput,
  formatDateTime,
  formatTime,
  formatCurrency,
  formatNumber,
  formatPercent,
  formatPhone,
  formatCompactNumber,
  truncate,
  capitalize,
  formatFileSize,
  formatDistance,
  formatDuration,
  formatRelativeTime,
  normalizeListPayload,
  formatStatus,
  formatRole,
};