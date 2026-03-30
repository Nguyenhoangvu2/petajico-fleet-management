const cors = require("cors");
const env = require("./env");

// Fallback nếu không có CORS_ORIGIN thì cho phép localhost và domain freehosting mặc định
const corsOriginEnv = env.CORS_ORIGIN || "http://localhost:3000,http://localhost:5173";

const allowedOrigins = corsOriginEnv.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Cho phép request không có origin (như postman, mobile app)
    if (!origin) {
      return callback(null, true);
    }

    // Cho phép nếu có dấu * hoặc origin nằm trong danh sách
    if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Log để debug (chỉ nên dùng khi dev)
    console.log(`CORS blocked: ${origin}`);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = cors(corsOptions);