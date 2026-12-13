export type VerificationMethod = "email" | "college_id";

export type VerificationStatus =
  | "idle"
  | "otp_sent"
  | "pending_review"
  | "verified";

export interface UploadedIdMetadata {
  fileName: string;
  fileSize: number;
  fileType: string;
  previewDataUrl?: string;
  submittedAt: string;
}

export interface VerificationState {
  method: VerificationMethod | null;
  status: VerificationStatus;
  email: string;
  otpSentAt: number | null;
  resendAvailableAt: number | null;
  uploadedId: UploadedIdMetadata | null;
  verifiedAt: string | null;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface EmailValidationResult extends ValidationResult {
  normalizedEmail: string;
}
