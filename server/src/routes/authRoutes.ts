import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import type { EnvConfig } from "../config/env.js";
import {
  createRequireAuth,
  type AuthenticatedRequest,
} from "../middleware/authMiddleware.js";
import { createAuthRateLimiters } from "../middleware/rateLimiters.js";
import type { AuthService } from "../services/authService.js";
import {
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "../services/sessionService.js";
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyEmailSchema,
} from "../validators/authValidators.js";

export function createAuthRouter(
  prisma: PrismaClient,
  authService: AuthService,
  env: EnvConfig
): Router {
  const router = Router();
  const requireAuth = createRequireAuth(prisma);
  const limiters = createAuthRateLimiters(env.NODE_ENV === "test");

  router.post("/register", limiters.registerLimiter, async (req, res, next) => {
    try {
      const payload = registerSchema.parse(req.body);
      const result = await authService.registerStudent(payload);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post(
    "/verify-email",
    limiters.otpVerifyLimiter,
    async (req, res, next) => {
      try {
        const payload = verifyEmailSchema.parse(req.body);
        const result = await authService.verifyEmailOtp(payload);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    "/resend-otp",
    limiters.otpResendLimiter,
    async (req, res, next) => {
      try {
        const { email } = resendOtpSchema.parse(req.body);
        const result = await authService.resendVerificationOtp(email);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post("/login", limiters.loginLimiter, async (req, res, next) => {
    try {
      const payload = loginSchema.parse(req.body);
      const existingToken = req.cookies?.[SESSION_COOKIE_NAME] as
        | string
        | undefined;

      const { rawSessionToken, user } = await authService.loginStudent({
        ...payload,
        userAgent: req.get("user-agent"),
        ip: req.ip,
        existingSessionToken: existingToken,
      });

      res.cookie(
        SESSION_COOKIE_NAME,
        rawSessionToken,
        getSessionCookieOptions(env.NODE_ENV)
      );

      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  });

  router.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
    res.status(200).json({ user: req.authUser });
  });

  router.post("/logout", async (req, res, next) => {
    try {
      const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
      await authService.logoutSession(rawToken);
      res.clearCookie(
        SESSION_COOKIE_NAME,
        getClearSessionCookieOptions(env.NODE_ENV)
      );
      res.status(200).json({ loggedOut: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
