import type { DatingMode } from "./privacy";

export interface CompatibilityResult {
  score: number;
  sharedInterests: string[];
  sharedVibeTraits: string[];
  explanation: string;
}

export interface StandardDiscoveryProfile {
  id: string;
  firstName: string;
  fullName: string;
  age: number;
  department: string;
  graduationYear: string;
  academicStatus: string;
  bio: string;
  promptQuestion: string;
  promptAnswer: string;
  preferredSpot: string;
  photoUrl: string;
  interests: string[];
  sharedInterests: string[];
  vibeTags: string[];
  compatibilityScore: number;
  compatibilityReason: string;
}

/**
 * Strictly sanitized view model for Anonymous Casual Mode.
 * Must NEVER contain real names, departments, graduation years, bios,
 * identifiable prompts, or unblurred portrait URLs.
 */
export interface AnonymousDiscoveryProfile {
  anonymousId: string;
  alias: string;
  ageRangeLabel: string;
  vibeTags: string[];
  interests: string[];
  sharedInterests: string[];
  compatibilityScore: number;
  compatibilityReason: string;
  auraSeed: number;
  blurredPreviewUrl: string;
}

export interface DiscoveryFilters {
  ageRange: [number, number];
  minCompatibility: number;
  selectedInterests: string[];
}

export interface ModeDiscoveryState {
  likedKeys: string[];
  passedKeys: string[];
  matchedKeys: string[];
}

export interface DualModeDiscoveryPersistence {
  activeMode: DatingMode;
  standard: ModeDiscoveryState;
  anonymous: ModeDiscoveryState;
}

export interface MatchCelebrationData {
  mode: DatingMode;
  targetKey: string;
  displayName: string;
  subtitle: string;
  compatibilityScore: number;
  sharedInterests: string[];
  isAnonymous: boolean;
  avatarUrl: string;
}
