const { rateLimit } = require("express-rate-limit");

const options = {
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again shortly." },
};

const rateLimiter = rateLimit({
  ...options,
  windowMs: 60 * 1000,
  limit: 300,
});

// Slows down password guessing: only failed attempts are counted
const authLimiter = rateLimit({
  ...options,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: "Too many failed attempts. Please try again in 15 minutes." },
});

module.exports = { rateLimiter, authLimiter };
