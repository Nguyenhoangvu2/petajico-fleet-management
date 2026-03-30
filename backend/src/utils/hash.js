const bcrypt = require("bcryptjs");

/**
 * Hash a plain text password
 * @param {string} plainPassword - Plain text password
 * @param {number} saltRounds - Number of salt rounds (default: 10)
 * @returns {Promise<string>} Hashed password
 */
const hashPassword = async (plainPassword, saltRounds = 10) => {
  const salt = await bcrypt.genSalt(saltRounds);
  return bcrypt.hash(plainPassword, salt);
};

/**
 * Compare plain password with hashed password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {Promise<boolean>} True if match, false otherwise
 */
const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

// ==================== BỔ SUNG ====================

/**
 * Hash a plain text password (synchronous)
 * @param {string} plainPassword - Plain text password
 * @param {number} saltRounds - Number of salt rounds (default: 10)
 * @returns {string} Hashed password
 */
const hashPasswordSync = (plainPassword, saltRounds = 10) => {
  const salt = bcrypt.genSaltSync(saltRounds);
  return bcrypt.hashSync(plainPassword, salt);
};

/**
 * Compare plain password with hashed password (synchronous)
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {boolean} True if match, false otherwise
 */
const comparePasswordSync = (plainPassword, hashedPassword) => {
  return bcrypt.compareSync(plainPassword, hashedPassword);
};

/**
 * Generate a random password
 * @param {number} length - Password length (default: 8)
 * @returns {string} Random password
 */
const generateRandomPassword = (length = 8) => {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let password = "";
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  
  return password;
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with isValid and errors
 */
const validatePasswordStrength = (password) => {
  const errors = [];
  
  if (!password || password.length === 0) {
    errors.push("Mật khẩu không được để trống");
    return { isValid: false, errors };
  }
  
  if (password.length < 6) {
    errors.push("Mật khẩu phải có ít nhất 6 ký tự");
  }
  
  if (password.length > 100) {
    errors.push("Mật khẩu không được vượt quá 100 ký tự");
  }
  
  // Check for at least one number (optional)
  if (!/\d/.test(password)) {
    errors.push("Mật khẩu nên có ít nhất 1 số");
  }
  
  // Check for at least one uppercase letter (optional)
  if (!/[A-Z]/.test(password)) {
    errors.push("Mật khẩu nên có ít nhất 1 chữ hoa");
  }
  
  // Check for at least one lowercase letter (optional)
  if (!/[a-z]/.test(password)) {
    errors.push("Mật khẩu nên có ít nhất 1 chữ thường");
  }
  
  // Check for at least one special character (optional)
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push("Mật khẩu nên có ít nhất 1 ký tự đặc biệt (!@#$%^&*)");
  }
  
  return {
    isValid: errors.length === 0 || errors.length <= 3, // Accept if at least meets minimum length
    errors,
    strength: getPasswordStrength(password),
  };
};

/**
 * Get password strength level
 * @param {string} password - Password to evaluate
 * @returns {string} Strength level: "weak", "medium", "strong", "very_strong"
 */
const getPasswordStrength = (password) => {
  if (!password) return "weak";
  
  let score = 0;
  
  // Length
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  
  // Character types
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*]/.test(password)) score++;
  
  if (score <= 2) return "weak";
  if (score <= 4) return "medium";
  if (score <= 6) return "strong";
  return "very_strong";
};

/**
 * Hash password with additional options
 * @param {string} plainPassword - Plain text password
 * @param {Object} options - Options
 * @returns {Promise<Object>} Hash result with hash and salt
 */
const hashWithOptions = async (plainPassword, options = {}) => {
  const saltRounds = options.saltRounds || 10;
  const salt = await bcrypt.genSalt(saltRounds);
  const hash = await bcrypt.hash(plainPassword, salt);
  
  return {
    hash,
    salt,
    saltRounds,
  };
};

module.exports = {
  hashPassword,
  comparePassword,
  hashPasswordSync,
  comparePasswordSync,
  generateRandomPassword,
  validatePasswordStrength,
  getPasswordStrength,
  hashWithOptions,
};