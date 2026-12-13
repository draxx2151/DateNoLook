import type {
  AnonymousDiscoveryProfile,
  DiscoveryFilters,
  DualModeDiscoveryPersistence,
  ModeDiscoveryState,
  StandardDiscoveryProfile,
} from "../types/discovery";
import type { OnboardingProfileState } from "../types/onboarding";
import type {
  CampusUserPrivacyProfile,
  DatingMode,
  MockCampusCandidate,
} from "../types/privacy";
import { calculateCompatibility } from "./compatibilityEngine.ts";
import { filterDiscoverableUsers } from "./privacyEngine.ts";

export const DISCOVERY_STORAGE_KEY = "datenolook_discovery_state_v1";

export type PortraitAssetResolver = (
  portraitIndex: number,
  mode: DatingMode
) => string;

const defaultAssetResolver: PortraitAssetResolver = (portraitIndex, mode) =>
  mode === "standard" ? `portrait-${portraitIndex}` : `veiled-${portraitIndex}`;

export const defaultDiscoveryFilters: DiscoveryFilters = {
  ageRange: [18, 28],
  minCompatibility: 0,
  selectedInterests: [],
};

export function createEmptyModeDiscoveryState(): ModeDiscoveryState {
  return {
    likedKeys: [],
    passedKeys: [],
    matchedKeys: [],
  };
}

export const initialDiscoveryPersistence: DualModeDiscoveryPersistence = {
  activeMode: "standard",
  standard: createEmptyModeDiscoveryState(),
  anonymous: createEmptyModeDiscoveryState(),
};

export interface DiscoveryCurrentUser extends CampusUserPrivacyProfile {
  vibeAnswers?: OnboardingProfileState["vibeAnswers"];
}

export function buildDiscoveryCurrentUser(
  onboarding: OnboardingProfileState
): DiscoveryCurrentUser {
  return {
    id: "current-student",
    name: onboarding.personal.fullName.trim() || "Campus Member",
    department: onboarding.academic.department,
    graduationYear: onboarding.academic.graduationYear,
    interests: onboarding.interests,
    bio: onboarding.media.bio,
    anonymousAlias: "You",
    privacy: onboarding.privacy,
    vibeAnswers: onboarding.vibeAnswers,
  };
}

function toAgeRangeLabel(age: number): string {
  if (age <= 20) return "Early 20s / Underclass";
  if (age <= 22) return "Early 20s";
  return "22+ Campus Peer";
}

function deduplicateByKey<T>(items: readonly T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    const key = getKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

/**
 * Maps a candidate into a full Standard Dating Mode view model.
 */
export function toStandardDiscoveryProfile(
  currentUser: DiscoveryCurrentUser,
  candidate: MockCampusCandidate,
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): StandardDiscoveryProfile {
  const compatibility = calculateCompatibility(currentUser, candidate);
  const firstName = candidate.name.trim().split(/\s+/)[0] || candidate.name;

  return {
    id: candidate.id,
    firstName,
    fullName: candidate.name,
    age: candidate.age,
    department: candidate.department,
    graduationYear: candidate.graduationYear,
    academicStatus: candidate.academicStatus,
    bio: candidate.bio ?? "",
    promptQuestion: candidate.promptQuestion,
    promptAnswer: candidate.promptAnswer,
    preferredSpot: candidate.preferredSpot,
    photoUrl: resolveAsset(candidate.portraitIndex, "standard"),
    interests: [...candidate.interests],
    sharedInterests: compatibility.sharedInterests,
    vibeTags: [...candidate.anonymousVibeTags],
    compatibilityScore: compatibility.score,
    compatibilityReason: compatibility.explanation,
  };
}

/**
 * Strictly sanitizes a candidate into an Anonymous Casual Mode view model.
 * Excludes all real identity fields (real name, department, graduation year,
 * bio, identifiable prompts, real ID, and unblurred photo URL).
 */
export function toAnonymousDiscoveryProfile(
  currentUser: DiscoveryCurrentUser,
  candidate: MockCampusCandidate,
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): AnonymousDiscoveryProfile {
  const compatibility = calculateCompatibility(currentUser, candidate);

  return {
    anonymousId: candidate.anonymousId,
    alias: candidate.anonymousAlias ?? "Starlight",
    ageRangeLabel: toAgeRangeLabel(candidate.age),
    vibeTags: [...candidate.anonymousVibeTags],
    interests: [...candidate.interests],
    sharedInterests: compatibility.sharedInterests,
    compatibilityScore: compatibility.score,
    compatibilityReason: compatibility.explanation,
    auraSeed: candidate.portraitIndex,
    blurredPreviewUrl: resolveAsset(candidate.portraitIndex, "anonymous"),
  };
}

function matchesCommonFilters(
  candidateAge: number,
  compatibilityScore: number,
  sharedInterests: readonly string[],
  filters: DiscoveryFilters
): boolean {
  if (candidateAge < filters.ageRange[0] || candidateAge > filters.ageRange[1]) {
    return false;
  }
  if (compatibilityScore < filters.minCompatibility) {
    return false;
  }
  if (filters.selectedInterests.length > 0) {
    const sharedSet = new Set(sharedInterests.map((i) => i.toLowerCase()));
    const hasRequested = filters.selectedInterests.some((interest) =>
      sharedSet.has(interest.toLowerCase())
    );
    if (!hasRequested) return false;
  }
  return true;
}

export interface DeckBuildResult<T> {
  totalMutuallyVisible: number;
  unseenMutuallyVisible: number;
  profiles: T[];
}

/**
 * Builds the privacy-filtered, deduplicated Standard Mode deck.
 */
export function buildStandardDiscoveryDeck(
  currentUser: DiscoveryCurrentUser,
  candidates: readonly MockCampusCandidate[],
  filters: DiscoveryFilters,
  modeState: ModeDiscoveryState,
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): DeckBuildResult<StandardDiscoveryProfile> {
  const uniqueCandidates = deduplicateByKey(candidates, (c) => c.id);
  const mutuallyVisible = filterDiscoverableUsers(
    currentUser,
    uniqueCandidates,
    "standard"
  );

  const interacted = new Set([
    ...modeState.likedKeys,
    ...modeState.passedKeys,
  ]);

  const unseen = mutuallyVisible.filter((c) => !interacted.has(c.id));
  const profiles = unseen
    .map((candidate) => ({
      candidate,
      profile: toStandardDiscoveryProfile(currentUser, candidate, resolveAsset),
    }))
    .filter(({ candidate, profile }) =>
      matchesCommonFilters(
        candidate.age,
        profile.compatibilityScore,
        profile.sharedInterests,
        filters
      )
    )
    .map(({ profile }) => profile);

  return {
    totalMutuallyVisible: mutuallyVisible.length,
    unseenMutuallyVisible: unseen.length,
    profiles,
  };
}

/**
 * Builds the privacy-filtered, deduplicated, identity-sanitized Anonymous Mode deck.
 */
export function buildAnonymousDiscoveryDeck(
  currentUser: DiscoveryCurrentUser,
  candidates: readonly MockCampusCandidate[],
  filters: DiscoveryFilters,
  modeState: ModeDiscoveryState,
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): DeckBuildResult<AnonymousDiscoveryProfile> {
  const uniqueCandidates = deduplicateByKey(candidates, (c) => c.anonymousId);
  const mutuallyVisible = filterDiscoverableUsers(
    currentUser,
    uniqueCandidates,
    "anonymous"
  );

  const interacted = new Set([
    ...modeState.likedKeys,
    ...modeState.passedKeys,
  ]);

  const unseen = mutuallyVisible.filter(
    (c) => !interacted.has(c.anonymousId)
  );
  const profiles = unseen
    .map((candidate) => ({
      candidate,
      profile: toAnonymousDiscoveryProfile(currentUser, candidate, resolveAsset),
    }))
    .filter(({ candidate, profile }) =>
      matchesCommonFilters(
        candidate.age,
        profile.compatibilityScore,
        profile.sharedInterests,
        filters
      )
    )
    .map(({ profile }) => profile);

  return {
    totalMutuallyVisible: mutuallyVisible.length,
    unseenMutuallyVisible: unseen.length,
    profiles,
  };
}

/**
 * Evaluates whether liking a profile creates a deterministic mock mutual match
 * in the active mode.
 */
export function isMutualMatchOnLike(
  mode: DatingMode,
  targetKey: string,
  candidates: readonly MockCampusCandidate[]
): boolean {
  if (mode === "standard") {
    const found = candidates.find((c) => c.id === targetKey);
    return Boolean(found?.likesCurrentUserInStandard);
  }
  const found = candidates.find((c) => c.anonymousId === targetKey);
  return Boolean(found?.likesCurrentUserInAnonymous);
}

export function loadDiscoveryPersistence(): DualModeDiscoveryPersistence {
  try {
    const raw = window.localStorage.getItem(DISCOVERY_STORAGE_KEY);
    if (!raw) return initialDiscoveryPersistence;
    const parsed = JSON.parse(raw) as Partial<DualModeDiscoveryPersistence>;
    return {
      activeMode: parsed.activeMode === "anonymous" ? "anonymous" : "standard",
      standard: {
        likedKeys: parsed.standard?.likedKeys ?? [],
        passedKeys: parsed.standard?.passedKeys ?? [],
        matchedKeys: parsed.standard?.matchedKeys ?? [],
      },
      anonymous: {
        likedKeys: parsed.anonymous?.likedKeys ?? [],
        passedKeys: parsed.anonymous?.passedKeys ?? [],
        matchedKeys: parsed.anonymous?.matchedKeys ?? [],
      },
    };
  } catch {
    return initialDiscoveryPersistence;
  }
}

export function saveDiscoveryPersistence(
  state: DualModeDiscoveryPersistence
): void {
  try {
    window.localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function clearDiscoveryPersistence(): void {
  try {
    window.localStorage.removeItem(DISCOVERY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
