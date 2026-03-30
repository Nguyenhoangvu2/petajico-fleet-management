const MESSAGES = require("../constants/messages");

const validateMiddleware = (schema) => {
  return (req, res, next) => {
    const payload = {
      body: req.body,
      params: req.params,
      query: req.query,
    };

    console.log("\n🔍 [VALIDATION] Request:", req.method, req.originalUrl);
    console.log("📦 Body:", JSON.stringify(req.body, null, 2));

    const { error, value } = schema.validate(payload, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      console.log("❌ [VALIDATION] FAILED:");
      error.details.forEach((detail, i) => {
        console.log(`   ${i + 1}. ${detail.message}`);
      });
      
      return res.status(400).json({
        success: false,
        message: "Dữ liệu không hợp lệ",
        errors: error.details.map((item) => ({
          field: item.path.join("."),
          message: item.message,
        })),
      });
    }

    console.log("✅ [VALIDATION] PASSED");
    req.body = value.body || {};
    req.params = value.params || {};
    req.query = value.query || {};

    next();
  };
};

module.exports = validateMiddleware;