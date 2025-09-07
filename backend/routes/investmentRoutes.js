const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authmiddleware");
const { invest, getPortfolio } = require("../controllers/investmentController");

router.post("/", authMiddleware, invest);
router.get("/portfolio/:userId", authMiddleware, getPortfolio);

module.exports = router;
