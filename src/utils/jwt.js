const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRE, JWT_REFRESH_SECRET, JWT_REFRESH_EXPIRE } = require('../config/env');

/**
 * Generate access token (short-lived)
 * @param {object} payload - Token payload (user data)
 * @returns {string} JWT access token
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: JWT_EXPIRE || '15m' // Default 15 minutes
  });
};

/**
 * Generate refresh token (long-lived)
 * @param {object} payload - Token payload (user data)
 * @returns {string} JWT refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_REFRESH_SECRET || JWT_SECRET, { 
    expiresIn: JWT_REFRESH_EXPIRE || '7d' // Default 7 days
  });
};

/**
 * Generate both access and refresh tokens
 * @param {object} payload - Token payload (user data)
 * @returns {object} Object containing access and refresh tokens
 */
const generateTokens = (payload) => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
};

/**
 * Legacy function for backward compatibility
 * @param {object} payload - Token payload
 * @returns {string} JWT token
 */
const generateToken = (payload) => {
  return generateAccessToken(payload);
};

/**
 * Verify access token
 * @param {string} token - JWT token to verify
 * @returns {object} Decoded token payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

/**
 * Verify refresh token
 * @param {string} token - JWT refresh token to verify
 * @returns {object} Decoded token payload
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, JWT_REFRESH_SECRET || JWT_SECRET);
};

module.exports = {
  generateToken, // Legacy - for backward compatibility
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  verifyToken,
  verifyRefreshToken
};