import type { NextFunction, Request, Response } from "express";
import type { PrismaClient } from "@prisma/client";
import { AppError } from "../errors/appError.js";
import type { SanitizedAuthUser } from "../services/authService.js";
import {
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "../services/sessionService.js";

export interface AuthenticatedRequest extends Request {
  authUser?: SanitizedAuthUser;
  authSessionId?: string;
}

export function createRequireAuth(prisma: PrismaClient) {
  return async function requireAuth(
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
      if (!rawToken) {
        return next(
          new AppError(401, "UNAUTHORIZED", "Authentication required.")
        );
      }

      const tokenHash = hashSessionToken(rawToken);
      const session = await prisma.session.findUnique({
        where: { tokenHash },
        include: {
          user: {
            include: { campus: true },
          },
        },
      });

      if (!session || session.revokedAt) {
        return next(
          new AppError(401, "UNAUTHORIZED", "Session is invalid or revoked.")
        );
      }

      if (session.expiresAt <= new Date()) {
        return next(
          new AppError(401, "SESSION_EXPIRED", "Your session has expired.")
        );
      }

      const user = session.user;
      if (!user || user.deletedAt) {
        return next(new AppError(401, "UNAUTHORIZED", "Account unavailable."));
      }

      if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BANNED") {
        return next(
          new AppError(403, "ACCOUNT_SUSPENDED", "This account is suspended.")
        );
      }

      if (user.accountStatus !== "ACTIVE") {
        return next(
          new AppError(
            403,
            "EMAIL_NOT_VERIFIED",
            "Campus email verification is required."
          )
        );
      }

      req.authSessionId = session.id;
      req.authUser = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        accountStatus: user.accountStatus,
        emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
        campusVerifiedAt: user.campusVerifiedAt?.toISOString() ?? null,
        campus: {
          id: user.campus.id,
          code: user.campus.code,
          name: user.campus.name,
          shortName: user.campus.shortName,
        },
      };

      return next();
    } catch (err) {
      return next(err);
    }
  };
}
