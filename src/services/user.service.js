const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");

/**
 * Get all users with pagination, search, and filters (Admin only)
 * @param {object} options - Query options
 */
const getAllUsers = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    role,
    includeDeleted = false
  } = options;

  // Build filter query
  const filter = {};

  // Filter by active status
  if (!includeDeleted) {
    filter.isActive = true;
    filter.deletedAt = null;
  }

  // Filter by role
  if (role) {
    filter.role = role;
  }

  // Search by name or email
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const users = await User.find(filter)
    .select("-password -resetPasswordToken -resetPasswordExpiry")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const totalItems = await User.countDocuments(filter);
  const totalPages = Math.ceil(totalItems / parseInt(limit));

  return {
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalItems,
      totalPages
    }
  };
};

/**
 * Get user by ID (Admin only)
 * @param {string} userId - User ID
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId)
    .select("-password -resetPasswordToken -resetPasswordExpiry");
  
  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

/**
 * Update user (Admin only)
 * @param {string} userId - User ID
 * @param {object} updateData - Data to update
 * @param {string} adminId - ID of admin making the change
 */
const updateUser = async (userId, updateData, adminId) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error("User not found");
  }

  // Prevent admin from changing their own role
  if (userId === adminId && updateData.role) {
    throw new Error("You cannot change your own role");
  }

  // Prevent changing role of the last admin
  if (updateData.role === "staff" && user.role === "admin") {
    const adminCount = await User.countDocuments({ 
      role: "admin", 
      isActive: true 
    });
    
    if (adminCount <= 1) {
      throw new Error("Cannot change role of the last admin");
    }
  }

  // Only allow specific fields to be updated
  const allowedUpdates = ["name", "email", "role", "isActive"];
  const updates = {};
  
  allowedUpdates.forEach(field => {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  });

  // Update user
  Object.assign(user, updates);
  await user.save();

  return user;
};

/**
 * Delete user (Admin only) - Soft delete
 * @param {string} userId - User ID to delete
 * @param {string} adminId - ID of admin making the deletion
 */
const deleteUser = async (userId, adminId) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error("User not found");
  }

  // Prevent admin from deleting themselves
  if (userId === adminId) {
    throw new Error("You cannot delete your own account");
  }

  // Prevent deleting the last admin
  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ 
      role: "admin", 
      isActive: true 
    });
    
    if (adminCount <= 1) {
      throw new Error("Cannot delete the last admin account");
    }
  }

  // Soft delete
  user.isActive = false;
  user.deletedAt = new Date();
  await user.save();

  // Blacklist all active tokens for this user
  // Note: This requires tokens to be stored in DB or using a different approach
  // For now, we'll rely on the isActive check in auth middleware
  await TokenBlacklist.deleteMany({ userId: userId });

  return { success: true, message: "User deleted successfully" };
};

/**
 * Restore deleted user (Admin only)
 * @param {string} userId - User ID to restore
 */
const restoreUser = async (userId) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error("User not found");
  }

  if (user.isActive) {
    throw new Error("User is not deleted");
  }

  user.isActive = true;
  user.deletedAt = null;
  await user.save();

  return user;
};

/**
 * Get user statistics (Admin only)
 */
const getUserStats = async () => {
  const totalUsers = await User.countDocuments({ isActive: true });
  const adminCount = await User.countDocuments({ role: "admin", isActive: true });
  const staffCount = await User.countDocuments({ role: "staff", isActive: true });
  const deletedCount = await User.countDocuments({ isActive: false });

  return {
    totalUsers,
    adminCount,
    staffCount,
    deletedCount
  };
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  restoreUser,
  getUserStats
};
