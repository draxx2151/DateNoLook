import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be 120 characters or fewer"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(255, "Email address is too long")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be 128 characters or fewer")
    .refine(
      (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
      "Password must contain at least one letter and one number"
    ),
  campusCode: z
    .string()
    .trim()
    .min(2, "Campus code is required")
    .max(32, "Campus code is invalid")
    .transform((v) => v.toUpperCase()),
});

export const verifyEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .transform((v) => v.toLowerCase()),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Verification code must be a 6-digit number"),
});

export const resendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .transform((v) => v.toLowerCase()),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Password is required").max(128),
});
