const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authmiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
  getPlatformStats,
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  getPlatformAnalytics,
  getAllLogs,
} = require("../controllers/adminController");

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Platform statistics
router.get("/stats", getPlatformStats);

// User management
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserDetails);
router.put("/users/:userId/status", updateUserStatus);

// Analytics
router.get("/analytics", getPlatformAnalytics);

// Logs
router.get("/logs", getAllLogs);

module.exports = router;
