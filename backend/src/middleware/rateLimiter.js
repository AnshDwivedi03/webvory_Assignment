const rateLimit = require('express-rate-limit');

/**
 * Rate limiter configurations.
 * Separate limiters for different endpoint groups.
 */

// General API rate limiter: 200 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

// Auth endpoints: 20 attempts per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.',
  },
});

// External API: 30 requests per 15 minutes (rate-limit awareness)
const externalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'External API rate limit reached. Please try again later.',
  },
});

module.exports = { apiLimiter, authLimiter, externalApiLimiter };
