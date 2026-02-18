const express = require("express");
const { 
  login, 
  register, 
  getMe, 
  logout, 
  forgotPassword, 
  resetPassword
} = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation
} = require("../validators");

const router = express.Router();

// Public routes
router.post("/login", loginValidation, validateRequest, login);
router.post("/forgot-password", forgotPasswordValidation, validateRequest, forgotPassword);
router.post("/reset-password", resetPasswordValidation, validateRequest, resetPassword);

// Protected routes - only admin can register new users
router.post("/register", protect, authorize("admin"), registerValidation, validateRequest, register);

// Protected routes - authenticated users
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);

// Test route
router.get("/test", (req, res) => {
  res.json({ ok: true, message: "Auth API working ✅" });
});

module.exports = router;
