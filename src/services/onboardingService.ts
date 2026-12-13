import { campusConfig } from "../config/campus";
import type {
  AcademicInfoData,
  MediaAndPromptsData,
  OnboardingProfileState,
  PersonalInfoData,
  VibeAnswers,
} from "../types/onboarding";
import type { CampusUserPrivacyProfile } from "../types/privacy";
import { createEmptyPrivacyConfig } from "./privacyEngine";

export const ONBOARDING_STORAGE_KEY = "datenolook_onboarding_profile_v1";
export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
export const MIN_LEGAL_AGE = 18;
export const TOTAL_ONBOARDING_STEPS = 8;

const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/jpg", "image/png"]);
const ALLOWED_PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png"];

export const initialOnboardingState: OnboardingProfileState = {
  currentStep: 1,
  highestCompletedStep: 0,
  completed: false,
  completedAt: null,
  personal: {
    fullName: "",
    dateOfBirth: "",
    gender: "",
    interestedIn: "",
    shortIntro: "",
  },
  academic: {
    department: "",
    graduationYear: "",
    academicStatus: "",
  },
  media: {
    photoDataUrl: undefined,
    photoFileName: undefined,
    bio: "",
    prompts: [
      {
        id: "prompt-1",
        question: campusConfig.promptTemplates[0],
        answer: "",
      },
      {
        id: "prompt-2",
        question: campusConfig.promptTemplates[1],
        answer: "",
      },
    ],
  },
  interests: [],
  privacy: createEmptyPrivacyConfig(),
  vibeAnswers: {},
};

export function calculateAgeFromDob(dobString: string, today = new Date()): number | null {
  if (!dobString) return null;
  const parts = dobString.split("-");
  if (parts.length !== 3) return null;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }

  const dob = new Date(year, month - 1, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  ) {
    return null;
  }

  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age;
}

export interface PersonalValidationErrors {
  fullName?: string;
  dateOfBirth?: string;
  gender?: string;
  interestedIn?: string;
  shortIntro?: string;
}

export function validatePersonalInfo(
  personal: PersonalInfoData
): PersonalValidationErrors {
  const errors: PersonalValidationErrors = {};

  if (personal.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  const age = calculateAgeFromDob(personal.dateOfBirth);
  if (!personal.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  } else if (age === null || age > 100 || age < 0) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (age < MIN_LEGAL_AGE) {
    errors.dateOfBirth = `You must be at least ${MIN_LEGAL_AGE} years old to join dateNoLook.`;
  }

  if (!personal.gender) {
    errors.gender = "Please select how you identify.";
  }

  if (!personal.interestedIn) {
    errors.interestedIn = "Please select who you're interested in meeting.";
  }

  if (personal.shortIntro.trim().length < 15) {
    errors.shortIntro =
      "Share a brief introduction (at least 15 characters) so matches get a sense of your voice.";
  }

  return errors;
}

export interface AcademicValidationErrors {
  department?: string;
  graduationYear?: string;
  academicStatus?: string;
}

export function validateAcademicInfo(
  academic: AcademicInfoData
): AcademicValidationErrors {
  const errors: AcademicValidationErrors = {};

  if (!academic.department) {
    errors.department = "Please choose your college department.";
  }
  if (!academic.graduationYear) {
    errors.graduationYear = "Please choose your graduation year or cohort.";
  }
  if (!academic.academicStatus) {
    errors.academicStatus = "Please choose your academic status.";
  }

  return errors;
}

export interface MediaPromptsErrors {
  bio?: string;
  prompts?: string;
}

export function validateMediaAndPrompts(
  media: MediaAndPromptsData
): MediaPromptsErrors {
  const errors: MediaPromptsErrors = {};

  if (media.bio.trim().length < 20) {
    errors.bio = "Write a thoughtful bio of at least 20 characters.";
  }

  const answeredPrompts = media.prompts.filter(
    (item) => item.question.trim().length > 0 && item.answer.trim().length >= 8
  );
  if (answeredPrompts.length < 1) {
    errors.prompts =
      "Answer at least one personal prompt (8+ characters) for your blind profile.";
  }

  return errors;
}

export function validateInterests(
  interests: readonly string[],
  minRequired = campusConfig.minInterestsRequired
): string | null {
  if (interests.length < minRequired) {
    return `Select at least ${minRequired} interests to personalize your campus matches.`;
  }
  return null;
}

export function validateVibeAnswers(
  answers: VibeAnswers,
  totalQuestions = campusConfig.vibeQuestions.length
): string | null {
  const answeredCount = campusConfig.vibeQuestions.filter((q) =>
    Boolean(answers[q.id])
  ).length;

  if (answeredCount < totalQuestions) {
    return `Please answer all ${totalQuestions} vibe questions (${answeredCount}/${totalQuestions} answered).`;
  }
  return null;
}

export function validateProfilePhotoFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const extOk = ALLOWED_PHOTO_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const mimeOk = file.type ? ALLOWED_PHOTO_TYPES.has(file.type.toLowerCase()) : false;

  if (!extOk && !mimeOk) {
    return "Please upload a JPG, JPEG, or PNG image for your profile photo.";
  }

  if (file.size === 0) {
    return "The selected photo appears empty.";
  }

  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    return "Profile photo must be 5 MB or smaller.";
  }

  return null;
}

export function readImageDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image"));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

export function toPrivacyProfile(
  state: OnboardingProfileState
): CampusUserPrivacyProfile {
  return {
    id: "current-student",
    name: state.personal.fullName.trim() || "You",
    department: state.academic.department,
    graduationYear: state.academic.graduationYear,
    interests: state.interests,
    bio: state.media.bio,
    anonymousAlias: "Campus Member",
    privacy: state.privacy,
  };
}

export function loadOnboardingState(): OnboardingProfileState {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return initialOnboardingState;
    const parsed = JSON.parse(raw) as Partial<OnboardingProfileState>;
    return {
      ...initialOnboardingState,
      ...parsed,
      personal: {
        ...initialOnboardingState.personal,
        ...parsed.personal,
      },
      academic: {
        ...initialOnboardingState.academic,
        ...parsed.academic,
      },
      media: {
        ...initialOnboardingState.media,
        ...parsed.media,
        prompts:
          parsed.media?.prompts && parsed.media.prompts.length > 0
            ? parsed.media.prompts
            : initialOnboardingState.media.prompts,
      },
      interests: Array.isArray(parsed.interests) ? parsed.interests : [],
      privacy: {
        standard: {
          blockedDepartments:
            parsed.privacy?.standard?.blockedDepartments ?? [],
          blockedGraduationYears:
            parsed.privacy?.standard?.blockedGraduationYears ?? [],
        },
        anonymous: {
          blockedDepartments:
            parsed.privacy?.anonymous?.blockedDepartments ?? [],
          blockedGraduationYears:
            parsed.privacy?.anonymous?.blockedGraduationYears ?? [],
        },
      },
      vibeAnswers: parsed.vibeAnswers ?? {},
    };
  } catch {
    return initialOnboardingState;
  }
}

export function saveOnboardingState(state: OnboardingProfileState): void {
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fallback if large base64 photo exceeds localStorage quota
    try {
      const compact: OnboardingProfileState = {
        ...state,
        media: {
          ...state.media,
          photoDataUrl: undefined,
        },
      };
      window.localStorage.setItem(
        ONBOARDING_STORAGE_KEY,
        JSON.stringify(compact)
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}

export function clearOnboardingState(): void {
  try {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
