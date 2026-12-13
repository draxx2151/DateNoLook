import type {
  EmailValidationResult,
  UploadedIdMetadata,
  ValidationResult,
  VerificationState,
} from "../types/verification";

export const VERIFICATION_STORAGE_KEY = "datenolook_campus_verification_v1";

/**
 * Simulated demo OTP used strictly for frontend prototype verification.
 * Replace with a backend OTP endpoint in production.
 */
export const DEMO_OTP_CODE = "123456";
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
export const MAX_ID_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
]);

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf"];

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const initialVerificationState: VerificationState = {
  method: null,
  status: "idle",
  email: "",
  otpSentAt: null,
  resendAvailableAt: null,
  uploadedId: null,
  verifiedAt: null,
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function validateCampusEmail(
  rawEmail: string,
  allowedDomain: string,
  collegeName: string
): EmailValidationResult {
  const normalizedEmail = rawEmail.trim().toLowerCase();

  if (!normalizedEmail) {
    return {
      valid: false,
      normalizedEmail,
      error: "Please enter your college email address.",
    };
  }

  if (!EMAIL_FORMAT_REGEX.test(normalizedEmail)) {
    return {
      valid: false,
      normalizedEmail,
      error: `Enter a valid email address (for example, name@${allowedDomain}).`,
    };
  }

  const parts = normalizedEmail.split("@");
  const domainPart = parts[1] ?? "";

  if (domainPart !== allowedDomain.toLowerCase()) {
    return {
      valid: false,
      normalizedEmail,
      error: `Only @${allowedDomain} addresses are eligible for ${collegeName}.`,
    };
  }

  return {
    valid: true,
    normalizedEmail,
  };
}

export async function requestEmailOtp(
  _email: string
): Promise<{ otpSentAt: number; resendAvailableAt: number }> {
  await wait(450);
  const otpSentAt = Date.now();
  return {
    otpSentAt,
    resendAvailableAt: otpSentAt + OTP_RESEND_COOLDOWN_SECONDS * 1000,
  };
}

export async function verifyEmailOtp(
  _email: string,
  code: string
): Promise<{ verified: boolean; message: string }> {
  await wait(550);
  const cleaned = code.replace(/\D/g, "");

  if (cleaned.length !== 6) {
    return {
      verified: false,
      message: "Please enter all 6 digits of the verification code.",
    };
  }

  if (cleaned !== DEMO_OTP_CODE) {
    return {
      verified: false,
      message:
        "That code doesn't match our demo verification code. Please check and try again.",
    };
  }

  return {
    verified: true,
    message: "Campus email verified.",
  };
}

export function validateCollegeIdFile(file: File): ValidationResult {
  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected file appears to be empty. Please choose another file.",
    };
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasAllowedMime = file.type ? ALLOWED_MIME_TYPES.has(file.type.toLowerCase()) : false;

  if (!hasAllowedExtension && !hasAllowedMime) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload a JPG, JPEG, PNG, or PDF file.",
    };
  }

  if (file.size > MAX_ID_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 5 MB limit. Please upload a smaller image or PDF.",
    };
  }

  return { valid: true };
}

export function readFileAsPreviewDataUrl(
  file: File
): Promise<string | undefined> {
  if (!file.type.startsWith("image/")) {
    return Promise.resolve(undefined);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : undefined);
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

export async function submitCollegeIdForReview(
  metadata: Omit<UploadedIdMetadata, "submittedAt">
): Promise<UploadedIdMetadata> {
  await wait(650);
  return {
    ...metadata,
    submittedAt: new Date().toISOString(),
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadVerificationState(): VerificationState {
  try {
    const raw = window.localStorage.getItem(VERIFICATION_STORAGE_KEY);
    if (!raw) return initialVerificationState;
    const parsed = JSON.parse(raw) as Partial<VerificationState>;
    return {
      ...initialVerificationState,
      ...parsed,
    };
  } catch {
    return initialVerificationState;
  }
}

export function saveVerificationState(state: VerificationState): void {
  try {
    window.localStorage.setItem(
      VERIFICATION_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // If previewDataUrl exceeds localStorage quota, persist metadata without data URL.
    try {
      const compactState: VerificationState = state.uploadedId
        ? {
            ...state,
            uploadedId: {
              ...state.uploadedId,
              previewDataUrl: undefined,
            },
          }
        : state;
      window.localStorage.setItem(
        VERIFICATION_STORAGE_KEY,
        JSON.stringify(compactState)
      );
    } catch {
      // Ignore storage write errors in restricted browsing modes.
    }
  }
}

export function clearVerificationState(): void {
  try {
    window.localStorage.removeItem(VERIFICATION_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
