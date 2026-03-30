const http = require("http");
const app = require("./app");
const env = require("./config/env");
const { testConnection, pool } = require("./config/db");
const { logInfo, logError, logStartup, logShutdown, createLogger } = require("./utils/logger");

const PORT = env.PORT || 5000;
const logger = createLogger("Server");

/**
 * Gracefully shutdown server
 * @param {http.Server} server - HTTP server instance
 */
const gracefulShutdown = async (server) => {
  logShutdown();
  
  // Close HTTP server
  server.close(async (err) => {
    if (err) {
      logError("Error closing server:", err.message);
      process.exit(1);
    }
    
    logInfo("HTTP server closed");
    
    // Close database connection pool
    try {
      await pool.end();
      logInfo("Database connection pool closed");
    } catch (dbError) {
      logError("Error closing database pool:", dbError.message);
    }
    
    logInfo("Server shutdown complete");
    process.exit(0);
  });
  
  // Force close after timeout (10 seconds)
  setTimeout(() => {
    logError("Could not close connections in time, forcefully shutting down");
    process.exit(1);
  }, 10000);
};

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();
    logInfo("Database connection established successfully");
    
    // Create HTTP server
    const server = http.createServer(app);
    
    // Start listening
    server.listen(PORT, () => {
      logStartup({
        PORT,
        DB_HOST: env.DB_HOST,
        DB_PORT: env.DB_PORT,
        DB_NAME: env.DB_NAME,
      });
      
      logInfo(`API base URL: http://localhost:${PORT}/api`);
      logInfo(`Health check: http://localhost:${PORT}/health`);
      
      // Log environment
      if (env.NODE_ENV !== "production") {
        logInfo(`Environment: ${env.NODE_ENV}`);
        logInfo(`CORS allowed origins: ${env.CORS_ORIGIN}`);
      }
    });
    
    // Handle server errors
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        logError(`Port ${PORT} is already in use`);
      } else {
        logError("Server error:", error.message);
      }
      process.exit(1);
    });
    
    // Handle graceful shutdown
    const shutdownHandler = () => gracefulShutdown(server);
    
    process.on("SIGTERM", shutdownHandler);
    process.on("SIGINT", shutdownHandler);
    
    return server;
  } catch (error) {
    logError("Failed to start server:", error.message);
    logError(error.stack);
    process.exit(1);
  }
};

// Start server
startServer();

// Export for testing purposes
module.exports = { startServer };