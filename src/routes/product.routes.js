const express = require("express");
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getLowStock,
  getCategories
} = require("../controllers/product.controller");

const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const {
  createProductValidation,
  updateProductValidation,
  productIdValidation,
  getProductsValidation
} = require("../validators");

const router = express.Router();

// Admin & Staff - view products
router.get("/", protect, getProductsValidation, validateRequest, getProducts);
router.get("/categories", protect, getCategories);
router.get("/low-stock", protect, getLowStock);
router.get("/:id", protect, productIdValidation, validateRequest, getProduct);

// Admin only - manage products
router.post("/", protect, authorize("admin"), createProductValidation, validateRequest, createProduct);
router.put("/:id", protect, authorize("admin"), updateProductValidation, validateRequest, updateProduct);
router.delete("/:id", protect, authorize("admin"), productIdValidation, validateRequest, deleteProduct);


module.exports = router;
