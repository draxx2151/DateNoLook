import type { PrivacyBlockerConfig } from "./privacy";

export interface PersonalInfoData {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  interestedIn: string;
  shortIntro: string;
}

export interface AcademicInfoData {
  department: string;
  graduationYear: string;
  academicStatus: string;
}

export interface ProfilePromptAnswer {
  id: string;
  question: string;
  answer: string;
}

export interface MediaAndPromptsData {
  photoDataUrl?: string;
  photoFileName?: string;
  bio: string;
  prompts: ProfilePromptAnswer[];
}

export type VibeAnswers = Record<string, string>;

export interface OnboardingProfileState {
  currentStep: number;
  highestCompletedStep: number;
  completed: boolean;
  completedAt: string | null;
  personal: PersonalInfoData;
  academic: AcademicInfoData;
  media: MediaAndPromptsData;
  interests: string[];
  privacy: PrivacyBlockerConfig;
  vibeAnswers: VibeAnswers;
}
