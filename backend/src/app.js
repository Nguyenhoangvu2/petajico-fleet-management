const express = require("express");
const corsConfig = require("./config/cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

const routes = require("./routes");
const notFoundMiddleware = require("./middlewares/notFound.middleware");
const errorMiddleware = require("./middlewares/error.middleware");
const { logRequest, logResponse } = require("./utils/logger");

const app = express();

// ==================== SECURITY MIDDLEWARES ====================
app.use(helmet());

// ==================== CORS ====================
app.use(corsConfig);

// ==================== BODY PARSERS ====================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ==================== COMPRESSION ====================
app.use(compression());

// ==================== LOGGING ====================
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Custom request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  logRequest(req);
  
  res.on("finish", () => {
    const duration = Date.now() - start;
    logResponse(req, res, duration);
  });
  
  next();
});

// ==================== HEALTH CHECK ====================
app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Petajico backend is running",
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ==================== API ROUTES ====================
app.use("/api", routes);

// ==================== ERROR HANDLING ====================
// 404 handler - phải là function
app.use(notFoundMiddleware);

// Global error handler - phải là function
app.use(errorMiddleware);

module.exports = app;