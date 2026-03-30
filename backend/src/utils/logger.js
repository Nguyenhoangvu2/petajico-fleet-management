/**
 * Logger utility with different log levels and formatting
 * Supports development and production environments
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4,
};

// Get log level from environment (default: INFO)
const currentLogLevel = process.env.LOG_LEVEL 
  ? LOG_LEVELS[process.env.LOG_LEVEL.toUpperCase()] 
  : LOG_LEVELS.INFO;

/**
 * Format log message with timestamp and level
 * @param {string} level - Log level
 * @param {Array} args - Arguments to log
 * @returns {Array} Formatted arguments
 */
const formatLog = (level, ...args) => {
  const timestamp = new Date().toISOString();
  return [`[${level}]`, timestamp, ...args];
};

/**
 * Check if should log based on level
 * @param {number} level - Log level to check
 * @returns {boolean}
 */
const shouldLog = (level) => {
  return level >= currentLogLevel;
};

/**
 * Debug log - only in development
 * @param {...any} args - Arguments to log
 */
const logDebug = (...args) => {
  if (shouldLog(LOG_LEVELS.DEBUG) && process.env.NODE_ENV !== "production") {
    console.debug(...formatLog("DEBUG", ...args));
  }
};

/**
 * Info log
 * @param {...any} args - Arguments to log
 */
const logInfo = (...args) => {
  if (shouldLog(LOG_LEVELS.INFO)) {
    console.log(...formatLog("INFO", ...args));
  }
};

/**
 * Warn log
 * @param {...any} args - Arguments to log
 */
const logWarn = (...args) => {
  if (shouldLog(LOG_LEVELS.WARN)) {
    console.warn(...formatLog("WARN", ...args));
  }
};

/**
 * Error log
 * @param {...any} args - Arguments to log
 */
const logError = (...args) => {
  if (shouldLog(LOG_LEVELS.ERROR)) {
    console.error(...formatLog("ERROR", ...args));
  }
};

// ==================== BỔ SUNG ====================

/**
 * Log API request
 * @param {Object} req - Express request object
 */
const logRequest = (req) => {
  if (shouldLog(LOG_LEVELS.INFO)) {
    logInfo(`${req.method} ${req.originalUrl} - IP: ${req.ip} - User: ${req.user?.id || "anonymous"}`);
  }
};

/**
 * Log API response
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {number} duration - Request duration in ms
 */
const logResponse = (req, res, duration) => {
  if (shouldLog(LOG_LEVELS.INFO)) {
    const statusColor = res.statusCode >= 500 ? "🔴" : res.statusCode >= 400 ? "🟡" : "🟢";
    logInfo(`${statusColor} ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  }
};

/**
 * Log database query
 * @param {string} query - SQL query
 * @param {Array} params - Query parameters
 * @param {number} duration - Query duration in ms
 */
const logQuery = (query, params = [], duration) => {
  if (shouldLog(LOG_LEVELS.DEBUG)) {
    logDebug(`SQL: ${query}`, { params, duration: `${duration}ms` });
  }
};

/**
 * Log user action
 * @param {number} userId - User ID
 * @param {string} action - Action performed
 * @param {Object} details - Additional details
 */
const logUserAction = (userId, action, details = {}) => {
  if (shouldLog(LOG_LEVELS.INFO)) {
    logInfo(`User ${userId} - ${action}`, details);
  }
};

/**
 * Log with colored output (for development)
 * @param {string} level - Log level
 * @param {...any} args - Arguments to log
 */
const logColored = (level, ...args) => {
  if (process.env.NODE_ENV === "production") return;
  
  const colors = {
    DEBUG: "\x1b[36m", // Cyan
    INFO: "\x1b[32m",  // Green
    WARN: "\x1b[33m",  // Yellow
    ERROR: "\x1b[31m", // Red
    RESET: "\x1b[0m",  // Reset
  };
  
  const color = colors[level] || colors.RESET;
  const timestamp = new Date().toISOString();
  
  console.log(`${color}[${level}]${colors.RESET} ${timestamp}`, ...args);
};

/**
 * Log with emoji indicators
 * @param {string} type - Log type
 * @param {...any} args - Arguments to log
 */
const logWithEmoji = (type, ...args) => {
  if (process.env.NODE_ENV === "production") return;
  
  const emojis = {
    start: "🚀",
    success: "✅",
    error: "❌",
    warning: "⚠️",
    info: "ℹ️",
    db: "📀",
    auth: "🔐",
    user: "👤",
    vehicle: "🚗",
    maintenance: "🔧",
    part: "⚙️",
  };
  
  const emoji = emojis[type] || "📝";
  console.log(`${emoji} ${new Date().toISOString()}`, ...args);
};

/**
 * Log startup information
 * @param {Object} config - Server configuration
 */
const logStartup = (config) => {
  logWithEmoji("start", "Server starting...");
  logInfo(`Environment: ${process.env.NODE_ENV || "development"}`);
  logInfo(`Port: ${config.PORT}`);
  logInfo(`Database: ${config.DB_HOST}:${config.DB_PORT}/${config.DB_NAME}`);
  logWithEmoji("success", "Server started successfully!");
};

/**
 * Log shutdown information
 */
const logShutdown = () => {
  logWithEmoji("warning", "Server shutting down...");
};

/**
 * Log uncaught exception
 * @param {Error} error - Error object
 */
const logUncaughtException = (error) => {
  logError("Uncaught Exception:", error.message);
  logError(error.stack);
  logWithEmoji("error", "Server crashed!");
};

/**
 * Log unhandled rejection
 * @param {Error} error - Error object
 */
const logUnhandledRejection = (error) => {
  logError("Unhandled Rejection:", error.message);
  logError(error.stack);
};

/**
 * Create a logger instance with context
 * @param {string} context - Context name (e.g., "AuthService", "VehicleController")
 * @returns {Object} Logger with context
 */
const createLogger = (context) => {
  return {
    debug: (...args) => logDebug(`[${context}]`, ...args),
    info: (...args) => logInfo(`[${context}]`, ...args),
    warn: (...args) => logWarn(`[${context}]`, ...args),
    error: (...args) => logError(`[${context}]`, ...args),
    userAction: (userId, action, details) => logUserAction(userId, `${context} - ${action}`, details),
  };
};

module.exports = {
  // Level constants
  LOG_LEVELS,
  
  // Basic logging
  logDebug,
  logInfo,
  logWarn,
  logError,
  
  // Extended logging
  logRequest,
  logResponse,
  logQuery,
  logUserAction,
  logColored,
  logWithEmoji,
  logStartup,
  logShutdown,
  logUncaughtException,
  logUnhandledRejection,
  
  // Factory
  createLogger,
};