const jwt = require("jsonwebtoken");
const env = require("../config/env");

/**
 * Sign a JWT token
 * @param {Object} payload - Token payload (user data)
 * @param {string} expiresIn - Expiration time (default from env)
 * @returns {string} JWT token
 */
const signToken = (payload, expiresIn = env.JWT_EXPIRES_IN || "7d") => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn,
  });
};

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 * @throws {JsonWebTokenError} If token is invalid
 * @throws {TokenExpiredError} If token is expired
 */
const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};

// ==================== BỔ SUNG ====================

/**
 * Decode a JWT token without verification
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded token payload or null
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Check if token is expired
 * @param {string} token - JWT token to check
 * @returns {boolean} True if expired, false otherwise
 */
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

/**
 * Get remaining time of token in seconds
 * @param {string} token - JWT token
 * @returns {number} Remaining time in seconds, 0 if expired or invalid
 */
const getTokenRemainingTime = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return 0;
    
    const currentTime = Math.floor(Date.now() / 1000);
    const remaining = decoded.exp - currentTime;
    
    return remaining > 0 ? remaining : 0;
  } catch (error) {
    return 0;
  }
};

/**
 * Format remaining time to human readable
 * @param {number} seconds - Remaining time in seconds
 * @returns {string} Human readable time
 */
const formatRemainingTime = (seconds) => {
  if (seconds <= 0) return "Đã hết hạn";
  
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (days > 0) return `${days} ngày ${hours} giờ`;
  if (hours > 0) return `${hours} giờ ${minutes} phút`;
  if (minutes > 0) return `${minutes} phút ${secs} giây`;
  return `${secs} giây`;
};

/**
 * Generate refresh token (longer expiration)
 * @param {Object} payload - Token payload
 * @returns {string} Refresh token
 */
const signRefreshToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: "30d", // Refresh token expires in 30 days
  });
};

/**
 * Generate access token (shorter expiration)
 * @param {Object} payload - Token payload
 * @returns {string} Access token
 */
const signAccessToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: "1h", // Access token expires in 1 hour
  });
};

/**
 * Generate both access and refresh tokens
 * @param {Object} payload - Token payload
 * @returns {Object} { accessToken, refreshToken }
 */
const generateTokenPair = (payload) => {
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} Token or null
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") return null;
  
  return parts[1];
};

/**
 * Get user info from token (decoded)
 * @param {string} token - JWT token
 * @returns {Object|null} User info or null
 */
const getUserFromToken = (token) => {
  try {
    const decoded = verifyToken(token);
    return {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };
  } catch (error) {
    return null;
  }
};

module.exports = {
  signToken,
  verifyToken,
  decodeToken,
  isTokenExpired,
  getTokenRemainingTime,
  formatRemainingTime,
  signRefreshToken,
  signAccessToken,
  generateTokenPair,
  extractTokenFromHeader,
  getUserFromToken,
};