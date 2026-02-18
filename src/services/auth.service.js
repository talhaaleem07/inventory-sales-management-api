const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");
const { hashPassword, comparePassword } = require("../utils/password");
const { generateToken } = require("../utils/jwt");
const { generateResetToken } = require("../utils/tokenGenerator");
const { sendPasswordResetEmail } = require("../config/mailer");
const jwt = require("jsonwebtoken");
const { JWT_SECRET, JWT_EXPIRE } = require("../config/env");

const registerUser = async (data) => {
  const exists = await User.findOne({ email: data.email });
  if (exists) throw new Error("User already exists");

  const hashed = await hashPassword(data.password);

  const newUser = await User.create({
    ...data,
    password: hashed
  });

  return newUser;
};

const loginUser = async (email, password) => {
  const foundUser = await User.findOne({ email });
  if (!foundUser) throw new Error("Invalid credentials");

  // Check if user is deleted (soft delete)
  if (foundUser.isDeleted()) {
    throw new Error("This account has been deactivated");
  }

  const isMatch = await comparePassword(password, foundUser.password);
  if (!isMatch) throw new Error("Invalid credentials");

  const token = generateToken({
    id: foundUser._id,
    role: foundUser.role
  });

  return { user: foundUser, token };
};

/**
 * Logout user by blacklisting token
 * @param {string} token - JWT token to blacklist
 * @param {string} userId - User ID
 */
const logoutUser = async (token, userId) => {
  try {
    // Decode token to get expiration
    const decoded = jwt.verify(token, JWT_SECRET);
    const expiresAt = new Date(decoded.exp * 1000);

    // Add token to blacklist
    await TokenBlacklist.create({
      token,
      userId,
      expiresAt
    });

    return { success: true };
  } catch (error) {
    throw new Error("Failed to logout");
  }
};

/**
 * Check if token is blacklisted
 * @param {string} token - JWT token to check
 * @returns {boolean}
 */
const isTokenBlacklisted = async (token) => {
  const blacklisted = await TokenBlacklist.findOne({ token });
  return !!blacklisted;
};

/**
 * Request password reset
 * @param {string} email - User's email
 */
const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if user exists or not for security
    return { success: true, message: "If the email exists, a reset link has been sent" };
  }

  // Check if user is deleted
  if (user.isDeleted()) {
    throw new Error("This account has been deactivated");
  }

  // Generate reset token
  const resetToken = generateResetToken();
  
  // Set expiry (15 minutes from now)
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + 15);

  // Save to database
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpiry = expiry;
  await user.save();

  // Send email
  try {
    await sendPasswordResetEmail(user.email, resetToken, user.name);
  } catch (error) {
    // Rollback token if email fails
    user.resetPasswordToken = null;
    user.resetPasswordExpiry = null;
    await user.save();
    throw new Error("Failed to send password reset email");
  }

  return { 
    success: true, 
    message: "Password reset email sent successfully" 
  };
};

/**
 * Reset password using token
 * @param {string} resetToken - Reset token from email
 * @param {string} newPassword - New password
 */
const resetPassword = async (resetToken, newPassword) => {
  // Find user with valid token
  const user = await User.findOne({
    resetPasswordToken: resetToken,
    resetPasswordExpiry: { $gt: Date.now() }
  });

  if (!user) {
    throw new Error("Invalid or expired reset token");
  }

  // Check if user is deleted
  if (user.isDeleted()) {
    throw new Error("This account has been deactivated");
  }

  // Hash new password
  const hashedPassword = await hashPassword(newPassword);

  // Update password and clear reset fields
  user.password = hashedPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpiry = null;
  await user.save();

  return { 
    success: true, 
    message: "Password reset successful" 
  };
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  isTokenBlacklisted,
  forgotPassword,
  resetPassword
};
