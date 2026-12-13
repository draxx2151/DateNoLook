import rateLimit from "express-rate-limit";

function buildRateLimitResponse(message: string) {
  return {
    error: {
      code: "RATE_LIMITED",
      message,
    },
  };
}

export function createAuthRateLimiters(isTest: boolean) {
  const windowMs = 15 * 60 * 1000;

  return {
    registerLimiter: rateLimit({
      windowMs,
      limit: isTest ? 100 : 10,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: buildRateLimitResponse(
        "Too many registration attempts. Please try again later."
      ),
    }),
    loginLimiter: rateLimit({
      windowMs,
      limit: isTest ? 100 : 10,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: buildRateLimitResponse(
        "Too many login attempts. Please try again in 15 minutes."
      ),
    }),
    otpVerifyLimiter: rateLimit({
      windowMs,
      limit: isTest ? 100 : 15,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: buildRateLimitResponse(
        "Too many verification attempts. Please try again later."
      ),
    }),
    otpResendLimiter: rateLimit({
      windowMs,
      limit: isTest ? 100 : 5,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: buildRateLimitResponse(
        "Too many OTP resend requests. Please wait before trying again."
      ),
    }),
  };
}
