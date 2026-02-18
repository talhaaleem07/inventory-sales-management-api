const express = require("express");
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  restoreUser,
  getStats
} = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validateRequest } = require("../middleware/validation.middleware");
const {
  getUsersValidation,
  updateUserValidation,
  userIdValidation
} = require("../validators");

const router = express.Router();

// All routes are admin-only
router.use(protect);
router.use(authorize("admin"));

// User management routes
router.get("/", getUsersValidation, validateRequest, getUsers);
router.get("/stats", getStats);
router.get("/:id", userIdValidation, validateRequest, getUser);
router.put("/:id", updateUserValidation, validateRequest, updateUser);
router.delete("/:id", userIdValidation, validateRequest, deleteUser);
router.post("/:id/restore", userIdValidation, validateRequest, restoreUser);

module.exports = router;
