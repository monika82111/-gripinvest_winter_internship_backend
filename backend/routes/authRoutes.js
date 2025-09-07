const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authmiddleware");
const {
  signup,
  login,
  requestPasswordReset,
  resetPassword,
  passwordStrengthAdvice,
  me,
} = require("../controllers/authController");

router.post("/signup", signup);
router.post("/login", login);
router.post("/password/request-otp", requestPasswordReset);
router.post("/password/reset", resetPassword);
router.post("/password/strength", passwordStrengthAdvice);
router.get("/me", authMiddleware, me);

module.exports = router;
