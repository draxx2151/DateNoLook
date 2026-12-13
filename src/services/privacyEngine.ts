import type {
  CampusUserPrivacyProfile,
  DatingMode,
  ModePrivacySettings,
  PrivacyBlockerConfig,
} from "../types/privacy";

export function createEmptyModePrivacy(): ModePrivacySettings {
  return {
    blockedDepartments: [],
    blockedGraduationYears: [],
  };
}

export function createEmptyPrivacyConfig(): PrivacyBlockerConfig {
  return {
    standard: createEmptyModePrivacy(),
    anonymous: createEmptyModePrivacy(),
  };
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function includesNormalized(list: readonly string[], target: string): boolean {
  const normalizedTarget = normalizeToken(target);
  if (!normalizedTarget) return false;
  return list.some((item) => normalizeToken(item) === normalizedTarget);
}

/**
 * Checks whether `observer` excludes `target` under the given dating mode.
 * Anonymous aliases never bypass department or graduation-year blocks.
 */
export function doesUserBlockOther(
  observer: CampusUserPrivacyProfile,
  target: CampusUserPrivacyProfile,
  mode: DatingMode
): boolean {
  const modeSettings = observer.privacy[mode];
  if (!modeSettings) return false;

  const departmentBlocked = includesNormalized(
    modeSettings.blockedDepartments,
    target.department
  );
  if (departmentBlocked) return true;

  const batchBlocked = includesNormalized(
    modeSettings.blockedGraduationYears,
    target.graduationYear
  );
  if (batchBlocked) return true;

  return false;
}

/**
 * Strict symmetric mutual visibility check for a pair of users in a specific mode.
 * Returns true only when neither user's mode-specific privacy blocker excludes the other.
 */
export function canUsersSeeEachOther(
  userA: CampusUserPrivacyProfile,
  userB: CampusUserPrivacyProfile,
  mode: DatingMode
): boolean {
  if (!userA.id || !userB.id || userA.id === userB.id) {
    return false;
  }

  if (doesUserBlockOther(userA, userB, mode)) {
    return false;
  }

  if (doesUserBlockOther(userB, userA, mode)) {
    return false;
  }

  return true;
}

/**
 * Filters candidate campus users using strict two-way mutual visibility for `mode`.
 */
export function filterDiscoverableUsers<T extends CampusUserPrivacyProfile>(
  currentUser: CampusUserPrivacyProfile,
  candidates: readonly T[],
  mode: DatingMode
): T[] {
  return candidates.filter((candidate) =>
    canUsersSeeEachOther(currentUser, candidate, mode)
  );
}
