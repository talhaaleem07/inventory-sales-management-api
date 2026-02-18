const express = require("express");
const {
  getDashboardSummary,
  getDailyAnalytics,
  getMonthlyAnalytics,
  getTopSellingProducts,
  getLowStock
} = require("../controllers/analytics.controller");

const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const { analyticsDateRangeValidation } = require("../validators");

const router = express.Router();

// Protect and allow only admin
router.use(protect, authorize("admin"));

router.get("/summary", analyticsDateRangeValidation, validateRequest, getDashboardSummary);
router.get("/daily", analyticsDateRangeValidation, validateRequest, getDailyAnalytics);
router.get("/monthly", getMonthlyAnalytics);
router.get("/top-products", analyticsDateRangeValidation, validateRequest, getTopSellingProducts);
router.get("/low-stock", getLowStock);

module.exports = router;
