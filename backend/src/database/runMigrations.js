// src/database/runMigrations.js
const fs = require("fs");
const path = require("path");
const { pool, testConnection } = require("../config/db");
const { logInfo, logError, logWarn, createLogger } = require("../utils/logger");

const logger = createLogger("Migration");
const migrationsDir = __dirname; // Thư mục hiện tại

/**
 * Create migrations tracking table if not exists
 */
const createMigrationsTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  logger.info("✅ Migrations table ready");
};

/**
 * Get list of executed migrations
 */
const getExecutedMigrations = async () => {
  const [rows] = await pool.query("SELECT name FROM migrations ORDER BY id ASC");
  return rows.map(row => row.name);
};

/**
 * Get list of migration files (numbered: 001_xxx.sql, 002_xxx.sql, etc.)
 */
const getMigrationFiles = () => {
  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith(".sql") && /^\d{3}_.*\.sql$/.test(file))
    .sort(); // Sort by name (001, 002, ...)
  
  return files;
};

/**
 * Execute a single SQL file
 */
const executeMigrationFile = async (filePath, fileName) => {
  const sql = fs.readFileSync(filePath, "utf8");
  
  // Split SQL statements by semicolon, but preserve DELIMITER statements
  const statements = sql
    .split(";")
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0 && !stmt.startsWith("--"));
  
  for (const statement of statements) {
    try {
      await pool.query(statement);
    } catch (error) {
      // Ignore "already exists" errors for tables
      if (error.message.includes("already exists") && 
          (statement.toLowerCase().includes("create table") || 
           statement.toLowerCase().includes("create index"))) {
        logger.warn(`⚠️  ${error.message}`);
        continue;
      }
      throw error;
    }
  }
};

/**
 * Run all migrations
 */
const runMigrations = async () => {
  try {
    logger.info("🚀 Starting migrations...");
    
    // Test database connection
    await testConnection();
    logger.info("✅ Database connected");
    
    // Create migrations table
    await createMigrationsTable();
    
    // Get executed migrations
    const executed = await getExecutedMigrations();
    logger.info(`📋 Executed migrations: ${executed.length}`);
    
    // Get migration files
    const files = getMigrationFiles();
    logger.info(`📁 Found migration files: ${files.length}`);
    
    if (files.length === 0) {
      logger.warn("No migration files found");
      return;
    }
    
    // Run pending migrations
    let executedCount = 0;
    
    for (const file of files) {
      if (executed.includes(file)) {
        logger.info(`⏭️  Skipping ${file} (already executed)`);
        continue;
      }
      
      logger.info(`📀 Running migration: ${file}`);
      const filePath = path.join(migrationsDir, file);
      
      try {
        await executeMigrationFile(filePath, file);
        
        // Record migration
        await pool.query("INSERT INTO migrations (name) VALUES (?)", [file]);
        
        logger.info(`✅ Completed migration: ${file}`);
        executedCount++;
      } catch (error) {
        logger.error(`❌ Failed migration: ${file}`);
        logger.error(`   Error: ${error.message}`);
        throw error;
      }
    }
    
    logger.info(`🎉 Migrations completed! (${executedCount} new, ${executed.length} existing)`);
    
  } catch (error) {
    logger.error("Migration failed:", error.message);
    logger.error(error.stack);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Run if called directly
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };