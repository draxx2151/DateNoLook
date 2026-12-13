import crypto from "node:crypto";

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
export const OTP_MAX_ATTEMPTS = 5;

export function generateNumericOtp(): string {
  const num = crypto.randomInt(0, 1_000_000);
  return num.toString().padStart(OTP_LENGTH, "0");
}

export function hashOtp(otp: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(otp).digest("hex");
}

export function verifyOtpHash(
  candidateOtp: string,
  storedHash: string,
  secret: string
): boolean {
  const candidateHash = hashOtp(candidateOtp, secret);
  const bufA = Buffer.from(candidateHash, "hex");
  const bufB = Buffer.from(storedHash, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
