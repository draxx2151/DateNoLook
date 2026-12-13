import { campusConfig } from "../config/campus.ts";
import type { CompatibilityResult } from "../types/discovery";
import type { VibeAnswers } from "../types/onboarding";

export interface CompatibilityParticipant {
  id: string;
  interests: readonly string[];
  vibeAnswers?: VibeAnswers;
  preferredSpot?: string;
  interestedIn?: string;
  gender?: string;
}

export interface CompatibilityWeights {
  interestWeight: number;
  vibeWeight: number;
  socialWeight: number;
}

export const defaultCompatibilityWeights: CompatibilityWeights = {
  interestWeight: 45,
  vibeWeight: 35,
  socialWeight: 20,
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function stablePairOffset(idA: string, idB: string): number {
  const ordered = [idA, idB].sort().join(":");
  let hash = 0;
  for (let i = 0; i < ordered.length; i += 1) {
    hash = (hash * 31 + ordered.charCodeAt(i)) % 997;
  }
  return hash % 9; // deterministic 0..8 nudge
}

function resolveTraitTag(questionId: string, optionId: string | undefined): string | null {
  if (!optionId) return null;
  const question = campusConfig.vibeQuestions.find((q) => q.id === questionId);
  const option = question?.options.find((o) => o.id === optionId);
  return option?.traitTag ?? null;
}

const COMPLEMENTARY_SOCIAL_PAIRS = new Set([
  "one-on-one:quiet-recharge",
  "quiet-recharge:one-on-one",
  "small-circle:one-on-one",
  "one-on-one:small-circle",
  "campus-mixer:small-circle",
  "small-circle:campus-mixer",
  "voice-notes:thoughtful-paragraphs",
  "thoughtful-paragraphs:voice-notes",
  "quick-banter:curious-questions",
  "curious-questions:quick-banter",
]);

/**
 * Deterministic compatibility calculator (0–100) shared by both Standard and Anonymous modes.
 * Structured with injectable weights so future chat/behavioral signals can extend scoring cleanly.
 */
export function calculateCompatibility(
  currentUser: CompatibilityParticipant,
  candidate: CompatibilityParticipant,
  weights: CompatibilityWeights = defaultCompatibilityWeights
): CompatibilityResult {
  const candidateInterestSet = new Set(candidate.interests.map(normalize));
  const sharedInterests = currentUser.interests.filter((interest) =>
    candidateInterestSet.has(normalize(interest))
  );

  // 1. Shared interests score (0..interestWeight)
  const denominator = Math.max(
    1,
    Math.min(Math.max(currentUser.interests.length, 3), Math.max(candidate.interests.length, 3))
  );
  const interestRatio = Math.min(1, sharedInterests.length / denominator);
  const interestScore = Math.round(interestRatio * weights.interestWeight);

  // 2. Shared campus vibe answers & trait tags (0..vibeWeight)
  const userVibes = currentUser.vibeAnswers ?? {};
  const candVibes = candidate.vibeAnswers ?? {};
  const sharedVibeTraits: string[] = [];
  let exactVibeMatches = 0;
  let comparableQuestions = 0;

  for (const q of campusConfig.vibeQuestions) {
    const a = userVibes[q.id];
    const b = candVibes[q.id];
    if (a && b) {
      comparableQuestions += 1;
      if (a === b) {
        exactVibeMatches += 1;
        const tag = resolveTraitTag(q.id, a);
        if (tag) sharedVibeTraits.push(tag);
      }
    }
  }

  const vibeRatio =
    comparableQuestions > 0
      ? exactVibeMatches / comparableQuestions
      : 0.45; // neutral baseline when user skipped onboarding quiz
  const vibeScore = Math.round(vibeRatio * weights.vibeWeight);

  // 3. Compatible social & communication styles + preference alignment (0..socialWeight)
  let socialRatio = 0.55;
  const userSocial = userVibes["social-personality"];
  const candSocial = candVibes["social-personality"];
  const userComm = userVibes["communication-style"];
  const candComm = candVibes["communication-style"];

  if (userSocial && candSocial) {
    if (userSocial === candSocial) {
      socialRatio += 0.25;
    } else if (COMPLEMENTARY_SOCIAL_PAIRS.has(`${userSocial}:${candSocial}`)) {
      socialRatio += 0.2;
    }
  }
  if (userComm && candComm) {
    if (userComm === candComm) {
      socialRatio += 0.2;
    } else if (COMPLEMENTARY_SOCIAL_PAIRS.has(`${userComm}:${candComm}`)) {
      socialRatio += 0.15;
    }
  }
  const socialScore = Math.round(Math.min(1, socialRatio) * weights.socialWeight);

  // Baseline floor + deterministic pair tie-breaker clamped to [0, 100]
  const rawTotal =
    26 +
    Math.round((interestScore + vibeScore + socialScore) * 0.68) +
    stablePairOffset(currentUser.id, candidate.id);
  const score = Math.max(0, Math.min(100, rawTotal));

  // Build concise human explanation
  let explanation = "Complementary campus rhythms and conversational pace.";
  if (sharedInterests.length >= 2 && sharedVibeTraits.length >= 1) {
    explanation = `Shared love for ${sharedInterests.slice(0, 2).join(" & ")} with matching ${sharedVibeTraits[0]} energy.`;
  } else if (sharedInterests.length >= 2) {
    explanation = `You both light up over ${sharedInterests.slice(0, 2).join(" and ")}.`;
  } else if (sharedInterests.length === 1) {
    explanation = `You both bond over ${sharedInterests[0]} and a relaxed campus cadence.`;
  } else if (sharedVibeTraits.length >= 1) {
    explanation = `Aligned ${sharedVibeTraits.slice(0, 2).join(" & ")} weekend and social styles.`;
  }

  return {
    score,
    sharedInterests,
    sharedVibeTraits,
    explanation,
  };
}
