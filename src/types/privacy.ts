import type { VibeAnswers } from "./onboarding";

export type DatingMode = "standard" | "anonymous";

export interface ModePrivacySettings {
  blockedDepartments: string[];
  blockedGraduationYears: string[];
}

export interface PrivacyBlockerConfig {
  standard: ModePrivacySettings;
  anonymous: ModePrivacySettings;
}

export interface CampusUserPrivacyProfile {
  id: string;
  name: string;
  department: string;
  graduationYear: string;
  interests: string[];
  bio?: string;
  anonymousAlias?: string;
  privacy: PrivacyBlockerConfig;
}

export interface MockCampusCandidate extends CampusUserPrivacyProfile {
  age: number;
  gender: string;
  interestedIn: string;
  academicStatus: string;
  promptQuestion: string;
  promptAnswer: string;
  preferredSpot: string;
  vibeTag: string;
  portraitIndex: number;
  anonymousId: string;
  anonymousVibeTags: string[];
  vibeAnswers: VibeAnswers;
  likesCurrentUserInStandard: boolean;
  likesCurrentUserInAnonymous: boolean;
}
