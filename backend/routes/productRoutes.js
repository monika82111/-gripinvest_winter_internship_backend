const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authmiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  generateDescription,
  recommendations,
} = require("../controllers/productController");

router.get("/", authMiddleware, getProducts);
router.post("/", authMiddleware, adminMiddleware, createProduct);
router.put("/:id", authMiddleware, adminMiddleware, updateProduct);
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);
router.post(
  "/ai/generate-description",
  authMiddleware,
  adminMiddleware,
  generateDescription
);
router.get("/recommendations", authMiddleware, recommendations);

module.exports = router;
