const router = require("express").Router();

// Import routes từ các modules
const authRoutes = require("../modules/auth/auth.routes");
const userRoutes = require("../modules/user/user.routes");
const vehicleRoutes = require("../modules/vehicle/vehicle.routes");
const assignmentRoutes = require("../modules/assignment/assignment.routes");
const dashboardRoutes = require("../modules/dashboard/dashboard.routes");
const logRoutes = require("../modules/log/log.routes");
const maintenanceRoutes = require("../modules/maintenance/maintenance.routes");
const partRoutes = require("../modules/part/part.routes");

// Đăng ký routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/vehicles", vehicleRoutes);
router.use("/assignments", assignmentRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/logs", logRoutes);
router.use("/maintenance", maintenanceRoutes);
router.use("/parts", partRoutes);

module.exports = router;