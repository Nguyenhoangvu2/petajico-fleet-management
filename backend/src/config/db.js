const mysql = require("mysql2/promise");
const env = require("./env");

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT || 3306,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 5, // Giảm xuống để tránh quá tải freehosting
  queueLimit: 0,
  namedPlaceholders: true,
  // Thêm nếu freehosting yêu cầu SSL (ví dụ: 000webhost)
  ...(env.DB_SSL === "true" && {
    ssl: {
      rejectUnauthorized: false
    }
  })
});

const testConnection = async () => {
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.ping();
    console.log(" MySQL connected successfully");
    console.log(` Database: ${env.DB_NAME} on ${env.DB_HOST}:${env.DB_PORT || 3306}`);
  } catch (error) {
    console.error("❌ MySQL connection failed:", error.message);
    console.error("📋 Please check: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME in .env");
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  pool,
  testConnection,
};