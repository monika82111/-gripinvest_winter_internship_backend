const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authmiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
  fetchLogsByUser,
  fetchLogsByEmail,
  summarizeErrors,
  adminAllInvestments,
} = require("../controllers/logController");

router.get("/user/:userId", authMiddleware, fetchLogsByUser);
router.get("/email/:email", authMiddleware, fetchLogsByEmail);
router.get("/summary/:userId", authMiddleware, summarizeErrors);
router.get(
  "/admin/investments",
  authMiddleware,
  adminMiddleware,
  adminAllInvestments
);

module.exports = router;
