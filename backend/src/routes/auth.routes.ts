
import { Router } from "express";
import rateLimit from "express-rate-limit";

import { authenticate } from "../middleware/auth.middleware";

import {
  register,
  login,
  logout,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller";

import validate from "../middleware/validate";

import {
  registerSchema,
  loginSchema,
  emailOnlySchema,
  verifyEmailSchema,
  resetPasswordSchema,
} from "../utils/validation";

const router = Router();

// Registration rate limiter
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again after an hour.",
  },
});

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Sending codes by email (verification and password reset). Each address
// is also limited to one code per minute, and each code to 5 wrong guesses.
const codeSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again in a few minutes.",
  },
});

// Submitting codes
const codeCheckLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again in a few minutes.",
  },
});

// Customer registration
router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  register
);

// User login
router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  login
);

// Confirm an email address with the emailed code
router.post(
  "/verify-email",
  codeCheckLimiter,
  validate(verifyEmailSchema),
  verifyEmail
);

// Send a new verification code
router.post(
  "/resend-verification",
  codeSendLimiter,
  validate(emailOnlySchema),
  resendVerification
);

// Start a password reset
router.post(
  "/forgot-password",
  codeSendLimiter,
  validate(emailOnlySchema),
  forgotPassword
);

// Finish a password reset
router.post(
  "/reset-password",
  codeCheckLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

// User logout
router.post("/logout", logout);

// Get current authenticated user
router.get("/me", authenticate, getMe);

export default router;
