const analyticsService = require("../services/analytics.service");
const { successResponse } = require("../utils/response");

const getDashboardSummary = async (req, res, next) => {
  try {
    const options = {
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };
    const data = await analyticsService.getSummary(options);
    return successResponse(res, 200, "Dashboard summary retrieved successfully", data);
  } catch (err) {
    next(err);
  }
};

const getDailyAnalytics = async (req, res, next) => {
  try {
    const options = {
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };
    const data = await analyticsService.getDailySales(options);
    return successResponse(res, 200, "Daily analytics retrieved successfully", data);
  } catch (err) {
    next(err);
  }
};

const getMonthlyAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getMonthlySales();
    return successResponse(res, 200, "Monthly analytics retrieved successfully", data);
  } catch (err) {
    next(err);
  }
};

const getTopSellingProducts = async (req, res, next) => {
  try {
    const options = {
      limit: req.query.limit || 10,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };
    const data = await analyticsService.getTopProducts(options);
    return successResponse(res, 200, "Top selling products retrieved successfully", data);
  } catch (err) {
    next(err);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const data = await analyticsService.getLowStockProducts();
    return successResponse(res, 200, "Low stock products retrieved successfully", data);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardSummary,
  getDailyAnalytics,
  getMonthlyAnalytics,
  getTopSellingProducts,
  getLowStock
};
