/**
 * Pad number with leading zero
 * @param {number} value - Number to pad
 * @returns {string} Padded string
 */
const pad = (value) => String(value).padStart(2, "0");

/**
 * Format date to YYYY-MM-DD
 * @param {Date|string} date - Date to format
 * @returns {string|null} Formatted date or null
 */
const formatDate = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());

  return `${year}-${month}-${day}`;
};

/**
 * Format date time to YYYY-MM-DD HH:MM:SS
 * @param {Date|string} date - Date to format
 * @returns {string|null} Formatted datetime or null
 */
const formatDateTime = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// ==================== BỔ SUNG ====================

/**
 * Format date to DD/MM/YYYY (Vietnamese format)
 * @param {Date|string} date - Date to format
 * @returns {string|null} Formatted date or null
 */
const formatDateVN = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());

  return `${day}/${month}/${year}`;
};

/**
 * Format date time to DD/MM/YYYY HH:MM:SS (Vietnamese format)
 * @param {Date|string} date - Date to format
 * @returns {string|null} Formatted datetime or null
 */
const formatDateTimeVN = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

/**
 * Format time only HH:MM:SS
 * @param {Date|string} date - Date to format
 * @returns {string|null} Formatted time or null
 */
const formatTime = (date) => {
  if (!date) return null;

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return null;

  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return `${hours}:${minutes}:${seconds}`;
};

/**
 * Get start of day (00:00:00)
 * @param {Date|string} date - Date
 * @returns {Date} Start of day
 */
const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Get end of day (23:59:59)
 * @param {Date|string} date - Date
 * @returns {Date} End of day
 */
const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

/**
 * Get start of week (Monday)
 * @param {Date|string} date - Date
 * @returns {Date} Start of week
 */
const startOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

/**
 * Get end of week (Sunday)
 * @param {Date|string} date - Date
 * @returns {Date} End of week
 */
const endOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() + (7 - day);
  return new Date(d.setDate(diff));
};

/**
 * Get start of month
 * @param {Date|string} date - Date
 * @returns {Date} Start of month
 */
const startOfMonth = (date) => {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

/**
 * Get end of month
 * @param {Date|string} date - Date
 * @returns {Date} End of month
 */
const endOfMonth = (date) => {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
};

/**
 * Get start of year
 * @param {Date|string} date - Date
 * @returns {Date} Start of year
 */
const startOfYear = (date) => {
  const d = new Date(date);
  return new Date(d.getFullYear(), 0, 1);
};

/**
 * Get end of year
 * @param {Date|string} date - Date
 * @returns {Date} End of year
 */
const endOfYear = (date) => {
  const d = new Date(date);
  return new Date(d.getFullYear(), 11, 31);
};

/**
 * Get relative time (e.g., "2 ngày trước", "vừa xong")
 * @param {Date|string} date - Date to compare
 * @returns {string} Relative time in Vietnamese
 */
const getRelativeTime = (date) => {
  if (!date) return "";

  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";

  const now = new Date();
  const diffMs = now - d;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return "vừa xong";
  if (diffMin < 60) return `${diffMin} phút trước`;
  if (diffHour < 24) return `${diffHour} giờ trước`;
  if (diffDay === 1) return "hôm qua";
  if (diffDay < 7) return `${diffDay} ngày trước`;
  if (diffWeek === 1) return "1 tuần trước";
  if (diffWeek < 4) return `${diffWeek} tuần trước`;
  if (diffMonth === 1) return "1 tháng trước";
  if (diffMonth < 12) return `${diffMonth} tháng trước`;
  if (diffYear === 1) return "1 năm trước";
  return `${diffYear} năm trước`;
};

/**
 * Check if date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if today
 */
const isToday = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

/**
 * Check if date is this week
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if this week
 */
const isThisWeek = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const start = startOfWeek(new Date());
  const end = endOfWeek(new Date());
  return d >= start && d <= end;
};

/**
 * Check if date is this month
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if this month
 */
const isThisMonth = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const now = new Date();
  return (
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
};

/**
 * Check if date is this year
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if this year
 */
const isThisYear = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const now = new Date();
  return d.getFullYear() === now.getFullYear();
};

module.exports = {
  pad,
  formatDate,
  formatDateTime,
  formatDateVN,
  formatDateTimeVN,
  formatTime,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  getRelativeTime,
  isToday,
  isThisWeek,
  isThisMonth,
  isThisYear,
};