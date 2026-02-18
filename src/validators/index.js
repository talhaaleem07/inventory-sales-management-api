const { body, query, param } = require("express-validator");

// Auth validation rules
const registerValidation = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
  
  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  
  body("role")
    .optional()
    .isIn(["admin", "staff"]).withMessage("Role must be either admin or staff")
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
  
  body("password")
    .notEmpty().withMessage("Password is required")
];

const forgotPasswordValidation = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail()
];

const resetPasswordValidation = [
  body("resetToken")
    .notEmpty().withMessage("Reset token is required"),
  
  body("newPassword")
    .notEmpty().withMessage("New password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
];

const deleteAccountValidation = [
  body("password")
    .notEmpty().withMessage("Password is required for account deletion")
];

// Product validation rules
const createProductValidation = [
  body("name")
    .trim()
    .notEmpty().withMessage("Product name is required")
    .isLength({ min: 2, max: 100 }).withMessage("Product name must be between 2 and 100 characters"),
  
  body("sku")
    .trim()
    .notEmpty().withMessage("SKU is required")
    .isLength({ min: 2, max: 50 }).withMessage("SKU must be between 2 and 50 characters"),
  
  body("category")
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage("Category must be less than 50 characters"),
  
  body("price")
    .notEmpty().withMessage("Price is required")
    .isNumeric().withMessage("Price must be a number")
    .custom(value => value >= 0).withMessage("Price cannot be negative"),
  
  body("cost")
    .notEmpty().withMessage("Cost is required")
    .isNumeric().withMessage("Cost must be a number")
    .custom(value => value >= 0).withMessage("Cost cannot be negative"),
  
  body("quantity")
    .notEmpty().withMessage("Quantity is required")
    .isInt({ min: 0 }).withMessage("Quantity must be a non-negative integer"),
  
  body("lowStockThreshold")
    .optional()
    .isInt({ min: 0 }).withMessage("Low stock threshold must be a non-negative integer")
];

const updateProductValidation = [
  param("id")
    .isMongoId().withMessage("Invalid product ID"),
  
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage("Product name must be between 2 and 100 characters"),
  
  body("sku")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage("SKU must be between 2 and 50 characters"),
  
  body("category")
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage("Category must be less than 50 characters"),
  
  body("price")
    .optional()
    .isNumeric().withMessage("Price must be a number")
    .custom(value => value >= 0).withMessage("Price cannot be negative"),
  
  body("cost")
    .optional()
    .isNumeric().withMessage("Cost must be a number")
    .custom(value => value >= 0).withMessage("Cost cannot be negative"),
  
  body("quantity")
    .optional()
    .isInt({ min: 0 }).withMessage("Quantity must be a non-negative integer"),
  
  body("lowStockThreshold")
    .optional()
    .isInt({ min: 0 }).withMessage("Low stock threshold must be a non-negative integer")
];

const productIdValidation = [
  param("id")
    .isMongoId().withMessage("Invalid product ID")
];

const getProductsValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage("Search term too long"),
  
  query("category")
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage("Category name too long"),
  
  query("minPrice")
    .optional()
    .isNumeric().withMessage("Min price must be a number")
    .custom(value => value >= 0).withMessage("Min price cannot be negative"),
  
  query("maxPrice")
    .optional()
    .isNumeric().withMessage("Max price must be a number")
    .custom(value => value >= 0).withMessage("Max price cannot be negative"),
  
  query("sort")
    .optional()
    .isIn(["price", "-price", "name", "-name", "quantity", "-quantity", "createdAt", "-createdAt"])
    .withMessage("Invalid sort parameter")
];

// Sale validation rules
const createSaleValidation = [
  body("products")
    .isArray({ min: 1 }).withMessage("At least one product is required"),
  
  body("products.*.product")
    .isMongoId().withMessage("Invalid product ID"),
  
  body("products.*.quantity")
    .isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  
  body("products.*.sellingPrice")
    .isNumeric().withMessage("Selling price must be a number")
    .custom(value => value >= 0).withMessage("Selling price cannot be negative")
];

const getSalesValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  
  query("startDate")
    .optional()
    .isISO8601().withMessage("Invalid start date format (use ISO 8601)"),
  
  query("endDate")
    .optional()
    .isISO8601().withMessage("Invalid end date format (use ISO 8601)"),
  
  query("sort")
    .optional()
    .isIn(["createdAt", "-createdAt", "totalAmount", "-totalAmount", "profit", "-profit"])
    .withMessage("Invalid sort parameter")
];

const saleIdValidation = [
  param("id")
    .isMongoId().withMessage("Invalid sale ID")
];

// User validation rules
const getUsersValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage("Search term too long"),
  
  query("role")
    .optional()
    .isIn(["admin", "staff"]).withMessage("Role must be either admin or staff"),
  
  query("includeDeleted")
    .optional()
    .isBoolean().withMessage("includeDeleted must be a boolean")
];

const updateUserValidation = [
  param("id")
    .isMongoId().withMessage("Invalid user ID"),
  
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  
  body("email")
    .optional()
    .trim()
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
  
  body("role")
    .optional()
    .isIn(["admin", "staff"]).withMessage("Role must be either admin or staff"),
  
  body("isActive")
    .optional()
    .isBoolean().withMessage("isActive must be a boolean")
];

const userIdValidation = [
  param("id")
    .isMongoId().withMessage("Invalid user ID")
];

// Analytics validation rules
const analyticsDateRangeValidation = [
  query("startDate")
    .optional()
    .isISO8601().withMessage("Invalid start date format (use ISO 8601)"),
  
  query("endDate")
    .optional()
    .isISO8601().withMessage("Invalid end date format (use ISO 8601)"),
  
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50")
];

module.exports = {
  // Auth
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  deleteAccountValidation,
  
  // Products
  createProductValidation,
  updateProductValidation,
  productIdValidation,
  getProductsValidation,
  
  // Sales
  createSaleValidation,
  getSalesValidation,
  saleIdValidation,
  
  // Users
  getUsersValidation,
  updateUserValidation,
  userIdValidation,
  
  // Analytics
  analyticsDateRangeValidation
};
