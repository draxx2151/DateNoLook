import nodemailer from "nodemailer";
import type { EnvConfig } from "../config/env.js";

export interface VerificationEmailPayload {
  to: string;
  fullName: string;
  campusName: string;
  otp: string;
  expiresMinutes: number;
}

export interface EmailAdapter {
  sendVerificationOtp(payload: VerificationEmailPayload): Promise<void>;
}

/**
 * Isolated development-only in-memory email adapter used when Mailpit/SMTP
 * is disabled or unavailable. Never logs OTP codes in production.
 */
export class DevMemoryEmailAdapter implements EmailAdapter {
  public readonly sentMessages: VerificationEmailPayload[] = [];

  async sendVerificationOtp(payload: VerificationEmailPayload): Promise<void> {
    this.sentMessages.push(payload);
    if (process.env.NODE_ENV === "development") {
      console.info(
        `[dev-email-adapter] Verification email queued for ${payload.to} (${payload.campusName})`
      );
    }
  }
}

/**
 * Local SMTP / Mailpit email adapter (₹0/month local development testing).
 */
export class SmtpEmailAdapter implements EmailAdapter {
  private readonly transporter: nodemailer.Transporter;
  private readonly fromAddress: string;

  constructor(env: EnvConfig) {
    this.fromAddress = env.SMTP_FROM;
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
    });
  }

  async sendVerificationOtp(payload: VerificationEmailPayload): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to: payload.to,
      subject: `Verify your ${payload.campusName} email for dateNoLook`,
      text: [
        `Hi ${payload.fullName},`,
        "",
        `Your dateNoLook verification code for ${payload.campusName} is: ${payload.otp}`,
        `This code expires in ${payload.expiresMinutes} minutes.`,
        "",
        "If you did not request this, you can safely ignore this message.",
      ].join("\n"),
    });
  }
}

export function createEmailAdapter(env: EnvConfig): EmailAdapter {
  if (env.SMTP_ENABLED) {
    return new SmtpEmailAdapter(env);
  }
  if (env.NODE_ENV === "production") {
    throw new Error(
      "SMTP_ENABLED must be true in production; dev fallback adapter is disabled."
    );
  }
  return new DevMemoryEmailAdapter();
}
