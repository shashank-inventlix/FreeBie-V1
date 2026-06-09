import rateLimit from 'express-rate-limit';
import { ApiError } from '../utils/ApiError';
import { MESSAGES } from '../constants/messages';

/**
 * Standard error response builder when rate limits are hit
 */
const rateLimitHandler = () => {
  throw new ApiError(429, MESSAGES.SYSTEM.RATE_LIMIT_EXCEEDED);
};

// 1. General Rate Limiter for standard API endpoints
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// 2. Auth Endpoint Limiter (Signup, Refresh Token, Profile Updates)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit each IP to 15 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// 3. Sensitive Auth Limiter (Login, Forgot Password, Reset Password)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 failed logins/resets per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// 4. OTP Request Limiter (Resend OTP, Verify OTP)
export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export default { apiLimiter, authLimiter, loginLimiter, otpLimiter };
