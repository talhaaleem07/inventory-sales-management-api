const userService = require("../services/user.service");
const { successResponse, paginatedResponse } = require("../utils/response");

const getUsers = async (req, res, next) => {
  try {
    const options = {
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
      role: req.query.role,
      includeDeleted: req.query.includeDeleted === 'true'
    };

    const result = await userService.getAllUsers(options);
    
    return paginatedResponse(
      res, 
      200, 
      "Users retrieved successfully", 
      result.users, 
      result.pagination
    );
  } catch (err) {
    next(err);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return successResponse(res, 200, "User retrieved successfully", user);
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const adminId = req.user._id.toString();
    
    const user = await userService.updateUser(userId, req.body, adminId);
    
    return successResponse(res, 200, "User updated successfully", {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const adminId = req.user._id.toString();
    
    await userService.deleteUser(userId, adminId);
    
    return successResponse(res, 200, "User deleted successfully");
  } catch (err) {
    next(err);
  }
};

const restoreUser = async (req, res, next) => {
  try {
    const user = await userService.restoreUser(req.params.id);
    
    return successResponse(res, 200, "User restored successfully", {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await userService.getUserStats();
    return successResponse(res, 200, "User statistics retrieved successfully", stats);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  restoreUser,
  getStats
};
