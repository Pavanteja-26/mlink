import rateLimit from "express-rate-limit";

/**
 * Strict rate limiter for the shorten endpoint.
 * Allows 15 requests per minute per IP.
 */
export const shortenLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please wait a minute before shortening more URLs.",
  },
  skipSuccessfulRequests: false,
});

/**
 * Lenient rate limiter for public endpoints (stats, redirect).
 * Allows 100 requests per minute per IP.
 */
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please slow down.",
  },
});
