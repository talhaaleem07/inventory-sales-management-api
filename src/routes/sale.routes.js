const express = require("express");
const {
  createSale,
  getSales,
  getSale,
  exportSalesCSV
} = require("../controllers/sale.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const {
  createSaleValidation,
  getSalesValidation,
  saleIdValidation
} = require("../validators");

const router = express.Router();

// CSV export route MUST come before /:id route
// Admin only
router.get("/export/csv", protect, authorize("admin"), exportSalesCSV);

// Admin & Staff routes
router.post("/", protect, createSaleValidation, validateRequest, createSale);
router.get("/", protect, getSalesValidation, validateRequest, getSales);
router.get("/:id", protect, saleIdValidation, validateRequest, getSale);

module.exports = router;
