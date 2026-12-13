import type { PrismaClient } from "@prisma/client";
import type { EnvConfig } from "../config/env.js";
import { AppError } from "../errors/appError.js";
import type { EmailAdapter } from "./emailService.js";
import {
  generateNumericOtp,
  hashOtp,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  verifyOtpHash,
} from "./otpService.js";
import { hashPassword, verifyPassword } from "./passwordService.js";
import {
  generateSessionToken,
  hashClientIp,
  hashSessionToken,
  SESSION_TTL_MS,
} from "./sessionService.js";

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  campusCode: string;
}

export interface VerifyEmailInput {
  email: string;
  otp: string;
}

export interface LoginInput {
  email: string;
  password: string;
  userAgent?: string;
  ip?: string;
  existingSessionToken?: string;
}

export interface SanitizedAuthUser {
  id: string;
  fullName: string;
  email: string;
  accountStatus: string;
  emailVerifiedAt: string | null;
  campusVerifiedAt: string | null;
  campus: {
    id: string;
    code: string;
    name: string;
    shortName: string;
  };
}

export function createAuthService(
  prisma: PrismaClient,
  env: EnvConfig,
  emailAdapter: EmailAdapter
) {
  async function registerStudent(input: RegisterInput): Promise<{
    user: SanitizedAuthUser;
    verificationStatus: string;
  }> {
    const email = input.email.trim().toLowerCase();
    const emailDomain = email.split("@")[1] ?? "";
    const campusCode = input.campusCode.trim().toUpperCase();

    const campus = await prisma.campus.findFirst({
      where: { code: campusCode, isActive: true },
      include: {
        emailDomains: {
          where: { isActive: true },
        },
      },
    });

    if (!campus) {
      throw new AppError(
        400,
        "INVALID_CAMPUS_CODE",
        `Campus code '${campusCode}' is invalid or inactive.`
      );
    }

    const matchedDomain = campus.emailDomains.find(
      (d) => d.domain.toLowerCase() === emailDomain && d.allowsAutoOtp
    );

    if (!matchedDomain) {
      throw new AppError(
        400,
        "INVALID_CAMPUS_DOMAIN",
        `Email domain '@${emailDomain}' is not approved for ${campus.name}.`
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this campus email already exists."
      );
    }

    const passwordHash = await hashPassword(input.password);
    const otp = generateNumericOtp();
    const otpHash = hashOtp(otp, env.SESSION_SECRET);
    const now = new Date();
    const otpExpiresAt = new Date(now.getTime() + OTP_TTL_MS);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          campusId: campus.id,
          fullName: input.fullName.trim(),
          email,
          passwordHash,
          accountStatus: "PENDING_VERIFICATION",
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          accountStatus: true,
          emailVerifiedAt: true,
          campusVerifiedAt: true,
        },
      });

      await tx.studentVerification.create({
        data: {
          userId: user.id,
          campusId: campus.id,
          method: "EMAIL_OTP",
          status: "OTP_SENT",
          otpHash,
          otpExpiresAt,
          otpAttempts: 0,
          lastSentAt: now,
        },
      });

      return user;
    });

    await emailAdapter.sendVerificationOtp({
      to: created.email,
      fullName: created.fullName,
      campusName: campus.name,
      otp,
      expiresMinutes: Math.round(OTP_TTL_MS / 60_000),
    });

    return {
      user: {
        id: created.id,
        fullName: created.fullName,
        email: created.email,
        accountStatus: created.accountStatus,
        emailVerifiedAt: null,
        campusVerifiedAt: null,
        campus: {
          id: campus.id,
          code: campus.code,
          name: campus.name,
          shortName: campus.shortName,
        },
      },
      verificationStatus: "OTP_SENT",
    };
  }

  async function resendVerificationOtp(rawEmail: string): Promise<{
    sent: boolean;
    cooldownSeconds: number;
  }> {
    const email = rawEmail.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { campus: true },
    });

    if (!user || user.deletedAt) {
      throw new AppError(404, "NOT_FOUND", "Student account not found.");
    }

    if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BANNED") {
      throw new AppError(
        403,
        "ACCOUNT_SUSPENDED",
        "This account has been suspended."
      );
    }

    if (user.accountStatus === "ACTIVE") {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "This campus email is already verified."
      );
    }

    const latestVerification = await prisma.studentVerification.findFirst({
      where: {
        userId: user.id,
        method: "EMAIL_OTP",
        consumedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    if (latestVerification?.lastSentAt) {
      const elapsed = now.getTime() - latestVerification.lastSentAt.getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil(
          (OTP_RESEND_COOLDOWN_MS - elapsed) / 1000
        );
        throw new AppError(
          429,
          "OTP_COOLDOWN_ACTIVE",
          `Please wait ${waitSeconds}s before requesting another code.`
        );
      }
    }

    const otp = generateNumericOtp();
    const otpHash = hashOtp(otp, env.SESSION_SECRET);
    const otpExpiresAt = new Date(now.getTime() + OTP_TTL_MS);

    await prisma.$transaction(async (tx) => {
      if (latestVerification && latestVerification.status === "OTP_SENT") {
        await tx.studentVerification.update({
          where: { id: latestVerification.id },
          data: { status: "EXPIRED" },
        });
      }

      await tx.studentVerification.create({
        data: {
          userId: user.id,
          campusId: user.campusId,
          method: "EMAIL_OTP",
          status: "OTP_SENT",
          otpHash,
          otpExpiresAt,
          otpAttempts: 0,
          lastSentAt: now,
        },
      });
    });

    await emailAdapter.sendVerificationOtp({
      to: user.email,
      fullName: user.fullName,
      campusName: user.campus.name,
      otp,
      expiresMinutes: Math.round(OTP_TTL_MS / 60_000),
    });

    return {
      sent: true,
      cooldownSeconds: Math.round(OTP_RESEND_COOLDOWN_MS / 1000),
    };
  }

  async function verifyEmailOtp(
    input: VerifyEmailInput
  ): Promise<{ verified: true; user: SanitizedAuthUser }> {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { campus: true },
    });

    if (!user || user.deletedAt) {
      throw new AppError(
        400,
        "INVALID_OTP",
        "Invalid or expired verification code."
      );
    }

    if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BANNED") {
      throw new AppError(
        403,
        "ACCOUNT_SUSPENDED",
        "This account has been suspended."
      );
    }

    const verification = await prisma.studentVerification.findFirst({
      where: {
        userId: user.id,
        method: "EMAIL_OTP",
        status: "OTP_SENT",
        consumedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification || !verification.otpHash || !verification.otpExpiresAt) {
      throw new AppError(
        400,
        "INVALID_OTP",
        "No active verification code found. Please request a new code."
      );
    }

    const now = new Date();
    if (now > verification.otpExpiresAt) {
      await prisma.studentVerification.update({
        where: { id: verification.id },
        data: { status: "EXPIRED" },
      });
      throw new AppError(
        400,
        "OTP_EXPIRED",
        "Verification code has expired. Please request a new code."
      );
    }

    if (verification.otpAttempts >= OTP_MAX_ATTEMPTS) {
      await prisma.studentVerification.update({
        where: { id: verification.id },
        data: { status: "EXPIRED" },
      });
      throw new AppError(
        429,
        "OTP_MAX_ATTEMPTS",
        "Maximum verification attempts exceeded. Please request a new code."
      );
    }

    const matches = verifyOtpHash(
      input.otp.trim(),
      verification.otpHash,
      env.SESSION_SECRET
    );

    if (!matches) {
      const nextAttempts = verification.otpAttempts + 1;
      await prisma.studentVerification.update({
        where: { id: verification.id },
        data: {
          otpAttempts: nextAttempts,
          status: nextAttempts >= OTP_MAX_ATTEMPTS ? "EXPIRED" : "OTP_SENT",
        },
      });
      throw new AppError(
        400,
        "INVALID_OTP",
        "Incorrect verification code. Please try again."
      );
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      // Atomic single-use consume check (prevents race condition reuse)
      const consumed = await tx.studentVerification.updateMany({
        where: {
          id: verification.id,
          consumedAt: null,
          status: "OTP_SENT",
        },
        data: {
          consumedAt: now,
          verifiedAt: now,
          status: "APPROVED",
        },
      });

      if (consumed.count === 0) {
        throw new AppError(
          400,
          "INVALID_OTP",
          "Verification code has already been used."
        );
      }

      return tx.user.update({
        where: { id: user.id },
        data: {
          accountStatus: "ACTIVE",
          emailVerifiedAt: user.emailVerifiedAt ?? now,
          campusVerifiedAt: user.campusVerifiedAt ?? now,
        },
        include: { campus: true },
      });
    });

    return {
      verified: true,
      user: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        accountStatus: updatedUser.accountStatus,
        emailVerifiedAt: updatedUser.emailVerifiedAt?.toISOString() ?? null,
        campusVerifiedAt: updatedUser.campusVerifiedAt?.toISOString() ?? null,
        campus: {
          id: updatedUser.campus.id,
          code: updatedUser.campus.code,
          name: updatedUser.campus.name,
          shortName: updatedUser.campus.shortName,
        },
      },
    };
  }

  async function loginStudent(input: LoginInput): Promise<{
    rawSessionToken: string;
    user: SanitizedAuthUser;
  }> {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { campus: true },
    });

    if (!user || user.deletedAt) {
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    const passwordMatches = await verifyPassword(
      user.passwordHash,
      input.password
    );
    if (!passwordMatches) {
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    if (user.accountStatus === "PENDING_VERIFICATION") {
      throw new AppError(
        403,
        "EMAIL_NOT_VERIFIED",
        "Please verify your campus email before signing in."
      );
    }

    if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BANNED") {
      throw new AppError(
        403,
        "ACCOUNT_SUSPENDED",
        "This account is suspended and cannot sign in."
      );
    }

    const now = new Date();
    const rawSessionToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawSessionToken);
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

    await prisma.$transaction(async (tx) => {
      // Session fixation prevention: revoke any prior session presented during login
      if (input.existingSessionToken) {
        const priorHash = hashSessionToken(input.existingSessionToken);
        await tx.session.updateMany({
          where: { tokenHash: priorHash, revokedAt: null },
          data: { revokedAt: now },
        });
      }

      await tx.session.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
          userAgent: input.userAgent?.slice(0, 255) ?? null,
          ipHash: hashClientIp(input.ip),
        },
      });
    });

    return {
      rawSessionToken,
      user: {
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
      },
    };
  }

  async function logoutSession(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const tokenHash = hashSessionToken(rawToken);
    await prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  return {
    registerStudent,
    resendVerificationOtp,
    verifyEmailOtp,
    loginStudent,
    logoutSession,
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
