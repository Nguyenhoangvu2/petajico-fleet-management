/**
 * Safely convert value to number with fallback
 * @param {any} value - Value to convert
 * @param {number} fallback - Fallback value (default: 0)
 * @returns {number} Safe number
 */
export function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Safely convert value to integer
 * @param {any} value - Value to convert
 * @param {number} fallback - Fallback value (default: 0)
 * @returns {number} Safe integer
 */
export function safeInteger(value, fallback = 0) {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Safely convert value to float
 * @param {any} value - Value to convert
 * @param {number} fallback - Fallback value (default: 0)
 * @returns {number} Safe float
 */
export function safeFloat(value, fallback = 0) {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Round number to specified decimals
 * @param {number} value - Number to round
 * @param {number} decimals - Number of decimal places (default: 0)
 * @returns {number} Rounded number
 */
export function round(value, decimals = 0) {
  const num = safeNumber(value);
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Format number with thousand separators
 * @param {number} value - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export function formatNumber(value, decimals = 0) {
  const num = safeNumber(value);
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Format number as percentage
 * @param {number} value - Value to format (0-100)
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Formatted percentage
 */
export function formatPercent(value, decimals = 1) {
  const num = safeNumber(value);
  return new Intl.NumberFormat('vi-VN', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num / 100);
}

/**
 * Format currency (VND)
 * @param {number} value - Amount
 * @param {boolean} showSymbol - Whether to show ₫ symbol
 * @returns {string} Formatted currency
 */
export function formatCurrency(value, showSymbol = true) {
  const num = safeNumber(value);
  const formatted = new Intl.NumberFormat('vi-VN', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
  
  return showSymbol ? formatted : formatted + ' ₫';
}

/**
 * Format compact number (1K, 1.2M, 1.5B)
 * @param {number} value - Number to format
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Compact number
 */
export function formatCompact(value, decimals = 1) {
  const num = safeNumber(value);
  
  if (Math.abs(num) >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(decimals) + 'B';
  }
  if (Math.abs(num) >= 1_000_000) {
    return (num / 1_000_000).toFixed(decimals) + 'M';
  }
  if (Math.abs(num) >= 1_000) {
    return (num / 1_000).toFixed(decimals) + 'K';
  }
  return num.toString();
}

/**
 * Calculate percentage
 * @param {number} part - Part value
 * @param {number} total - Total value
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {number} Percentage
 */
export function calculatePercentage(part, total, decimals = 1) {
  if (total === 0) return 0;
  const percent = (safeNumber(part) / safeNumber(total)) * 100;
  return round(percent, decimals);
}

/**
 * Clamp number between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
  const num = safeNumber(value);
  return Math.min(Math.max(num, min), max);
}

/**
 * Get random integer between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random integer
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Add commas to number (thousand separators)
 * @param {number} value - Number to format
 * @returns {string} Number with commas
 */
export function addCommas(value) {
  const num = safeNumber(value);
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Remove commas and non-digit characters from string
 * @param {string} value - String with commas
 * @returns {number} Clean number
 */
export function removeCommas(value) {
  if (!value) return 0;
  const cleaned = value.toString().replace(/[^\d.-]/g, '');
  return safeNumber(cleaned);
}

/**
 * Check if value is a valid number
 * @param {any} value - Value to check
 * @returns {boolean} True if valid number
 */
export function isValidNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) && !Number.isNaN(num);
}

/**
 * Format number with leading zeros
 * @param {number} value - Number to format
 * @param {number} length - Desired length
 * @returns {string} Padded number
 */
export function padNumber(value, length = 2) {
  const num = safeNumber(value);
  return num.toString().padStart(length, '0');
}

/**
 * Convert bytes to human readable format
 * @param {number} bytes - Bytes value
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Human readable size
 */
export function formatBytes(bytes, decimals = 2) {
  const num = safeNumber(bytes);
  if (num === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(num) / Math.log(k));
  
  return parseFloat((num / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
}

/**
 * Sum array of numbers
 * @param {Array} arr - Array of numbers
 * @returns {number} Sum
 */
export function sum(arr) {
  if (!Array.isArray(arr)) return 0;
  return arr.reduce((acc, val) => acc + safeNumber(val), 0);
}

/**
 * Average of array of numbers
 * @param {Array} arr - Array of numbers
 * @returns {number} Average
 */
export function average(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return 0;
  return sum(arr) / arr.length;
}

/**
 * Min value from array
 * @param {Array} arr - Array of numbers
 * @returns {number} Minimum value
 */
export function min(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return 0;
  return Math.min(...arr.map(v => safeNumber(v)));
}

/**
 * Max value from array
 * @param {Array} arr - Array of numbers
 * @returns {number} Maximum value
 */
export function max(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return 0;
  return Math.max(...arr.map(v => safeNumber(v)));
}

/**
 * Check if number is between range (inclusive)
 * @param {number} value - Value to check
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {boolean} True if in range
 */
export function isBetween(value, min, max) {
  const num = safeNumber(value);
  return num >= min && num <= max;
}

/**
 * Get ordinal suffix for number (1st, 2nd, 3rd)
 * @param {number} value - Number
 * @returns {string} Number with ordinal suffix
 */
export function getOrdinal(value) {
  const num = safeNumber(value);
  const s = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default {
  safeNumber,
  safeInteger,
  safeFloat,
  round,
  formatNumber,
  formatPercent,
  formatCurrency,
  formatCompact,
  calculatePercentage,
  clamp,
  randomInt,
  addCommas,
  removeCommas,
  isValidNumber,
  padNumber,
  formatBytes,
  sum,
  average,
  min,
  max,
  isBetween,
  getOrdinal,
};