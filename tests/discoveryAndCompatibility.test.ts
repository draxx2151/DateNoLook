import test from "node:test";
import assert from "node:assert/strict";
import { mockCampusCandidates } from "../src/data/mockCampusUsers.ts";
import { calculateCompatibility } from "../src/services/compatibilityEngine.ts";
import {
  buildAnonymousDiscoveryDeck,
  buildStandardDiscoveryDeck,
  createEmptyModeDiscoveryState,
  defaultDiscoveryFilters,
  isMutualMatchOnLike,
  toAnonymousDiscoveryProfile,
  toStandardDiscoveryProfile,
  type DiscoveryCurrentUser,
} from "../src/services/discoveryService.ts";
import { createEmptyPrivacyConfig } from "../src/services/privacyEngine.ts";

function makeCurrentUser(
  overrides: Partial<DiscoveryCurrentUser> = {}
): DiscoveryCurrentUser {
  return {
    id: "current-student",
    name: "Elena Vance",
    department: "Architecture",
    graduationYear: "Class of 2028",
    interests: ["Music", "Art", "Photography"],
    bio: "Studio nights and rainy espresso.",
    privacy: createEmptyPrivacyConfig(),
    vibeAnswers: {
      "ideal-weekend": "slow-cafe",
      "social-personality": "one-on-one",
      "preferred-first-date": "atrium-sketch",
      "music-preferences": "indie-dream",
      "campus-lifestyle": "balanced-flow",
      "communication-style": "thoughtful-paragraphs",
    },
    ...overrides,
  };
}

test("compatibility calculation returns 0-100 deterministic scores with shared interests", () => {
  const user = makeCurrentUser();
  const clara = mockCampusCandidates[0]; // Architecture, Art/Photography/Music/Nature

  const firstRun = calculateCompatibility(user, clara);
  const secondRun = calculateCompatibility(user, clara);

  assert.equal(firstRun.score, secondRun.score);
  assert.ok(firstRun.score >= 0 && firstRun.score <= 100);
  assert.deepEqual(firstRun.sharedInterests, ["Music", "Art", "Photography"]);
  assert.ok(firstRun.explanation.length > 0);
});

test("standard profile view model includes full non-anonymous fields", () => {
  const user = makeCurrentUser();
  const clara = mockCampusCandidates[0];

  const std = toStandardDiscoveryProfile(user, clara);

  assert.equal(std.id, clara.id);
  assert.equal(std.firstName, "Clara");
  assert.equal(std.department, "Architecture");
  assert.equal(std.graduationYear, "Class of 2028");
  assert.equal(std.bio, clara.bio);
  assert.equal(std.promptQuestion, clara.promptQuestion);
  assert.equal(std.promptAnswer, clara.promptAnswer);
  assert.equal(std.photoUrl, "portrait-1");
});

test("anonymous profile view model strictly strips all real identity fields", () => {
  const user = makeCurrentUser();
  const clara = mockCampusCandidates[0];

  const anon = toAnonymousDiscoveryProfile(user, clara);
  const keys = Object.keys(anon);

  // Must never include real identity properties
  for (const forbiddenKey of [
    "id",
    "name",
    "firstName",
    "fullName",
    "department",
    "graduationYear",
    "academicStatus",
    "bio",
    "promptQuestion",
    "promptAnswer",
    "photoUrl",
  ]) {
    assert.equal(keys.includes(forbiddenKey), false, `Unexpected key: ${forbiddenKey}`);
  }

  // Serialized object must never leak real name, department, bio, or prompt text
  const serialized = JSON.stringify(anon);
  assert.equal(serialized.includes(clara.name), false);
  assert.equal(serialized.includes("Clara"), false);
  assert.equal(serialized.includes(clara.department), false);
  assert.equal(serialized.includes(clara.graduationYear), false);
  assert.equal(serialized.includes(clara.bio ?? ""), false);
  assert.equal(serialized.includes(clara.promptAnswer), false);
  assert.equal(anon.alias, clara.anonymousAlias);
  assert.equal(anon.blurredPreviewUrl, "veiled-1");
});

test("discovery decks enforce two-way department and batch privacy independently across modes", () => {
  const user = makeCurrentUser({
    department: "Economics", // Note: Naomi (cand-5) blocks Economics in BOTH modes; Clara (cand-1) blocks Economics ONLY in Anonymous!
    graduationYear: "Class of 2030", // Note: Julian (cand-2) & Kai (cand-6) block Class of 2030 in Standard; Sora (cand-3) & Kai (cand-6) block Class of 2030 in Anonymous!
    privacy: {
      standard: {
        blockedDepartments: ["Psychology"], // blocks Maya (cand-7) in Standard
        blockedGraduationYears: [],
      },
      anonymous: {
        blockedDepartments: ["Mechanical Engineering"], // Theo (cand-8) also blocks ME in Anon
        blockedGraduationYears: ["Class of 2029"], // blocks Devon (cand-4) in Anonymous
      },
    },
  });

  const stdDeck = buildStandardDiscoveryDeck(
    user,
    mockCampusCandidates,
    defaultDiscoveryFilters,
    createEmptyModeDiscoveryState()
  );
  const stdIds = stdDeck.profiles.map((p) => p.id);

  // In Standard:
  // - cand-1 (Clara): visible
  // - cand-2 (Julian): blocked because Julian blocks Class of 2030 in Standard
  // - cand-3 (Sora): visible in Standard (only blocks ME in Standard)
  // - cand-4 (Devon): visible in Standard
  // - cand-5 (Naomi): blocked because Naomi blocks Economics
  // - cand-6 (Kai): blocked because Kai blocks Class of 2030
  // - cand-7 (Maya): blocked because user blocks Psychology in Standard
  // - cand-8 (Theo): visible in Standard
  assert.deepEqual(stdIds, ["cand-1", "cand-3", "cand-4", "cand-8"]);

  const anonDeck = buildAnonymousDiscoveryDeck(
    user,
    mockCampusCandidates,
    defaultDiscoveryFilters,
    createEmptyModeDiscoveryState()
  );
  const anonIds = anonDeck.profiles.map((p) => p.anonymousId);

  // In Anonymous:
  // - cand-1 (Meadow / anon-7m2k): blocked because Clara blocks Economics in Anonymous
  // - cand-2 (Afterglow / anon-9q4p): visible in Anonymous! (only blocks CS in Anon, not Class of 2030)
  // - cand-3 (Solstice / anon-3r8w): blocked because Sora blocks Class of 2030 in Anonymous
  // - cand-4 (Stardust / anon-5v1x): blocked because user blocks Class of 2029 in Anonymous
  // - cand-5 (Moonlight / anon-6d4n): blocked because Naomi blocks Economics in Anonymous
  // - cand-6 (Halcyon / anon-2b9z): blocked because Kai blocks Class of 2030 in Anonymous
  // - cand-7 (Vesper / anon-4k7y): visible in Anonymous! (user only blocked Psychology in Standard)
  // - cand-8 (Aurora / anon-1t6c): blocked because ME is blocked in Anonymous
  assert.deepEqual(anonIds, ["anon-9q4p", "anon-4k7y"]);
});

test("like/pass state removes interacted users independently per mode without duplicates", () => {
  const user = makeCurrentUser();
  const duplicateInput = [mockCampusCandidates[0], mockCampusCandidates[0], mockCampusCandidates[1]];

  const stdDeck = buildStandardDiscoveryDeck(
    user,
    duplicateInput,
    defaultDiscoveryFilters,
    {
      likedKeys: ["cand-1"],
      passedKeys: [],
      matchedKeys: ["cand-1"],
    }
  );
  assert.deepEqual(stdDeck.profiles.map((p) => p.id), ["cand-2"]);

  // Anonymous deck still includes Meadow (anon-7m2k) even though cand-1 was liked in Standard
  const anonDeck = buildAnonymousDiscoveryDeck(
    user,
    duplicateInput,
    defaultDiscoveryFilters,
    createEmptyModeDiscoveryState()
  );
  assert.deepEqual(anonDeck.profiles.map((p) => p.anonymousId), ["anon-7m2k", "anon-9q4p"]);

  // Deterministic mutual match evaluation per mode
  assert.equal(isMutualMatchOnLike("standard", "cand-1", mockCampusCandidates), true);
  assert.equal(isMutualMatchOnLike("anonymous", "anon-7m2k", mockCampusCandidates), false);
});

test("filters cannot bypass two-way privacy blocks and filter accurately by compatibility/interests", () => {
  const user = makeCurrentUser({
    privacy: {
      standard: {
        blockedDepartments: ["Architecture"], // blocks Clara (cand-1) even though she shares Art/Music/Photography
        blockedGraduationYears: [],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: [],
      },
    },
  });

  const strictFilters = {
    ageRange: [18, 28] as [number, number],
    minCompatibility: 50,
    selectedInterests: ["Photography"],
  };

  const stdFiltered = buildStandardDiscoveryDeck(
    user,
    mockCampusCandidates,
    strictFilters,
    createEmptyModeDiscoveryState()
  );
  // Clara shares Photography & Architecture, but must NOT appear in Standard because Architecture is blocked
  assert.equal(
    stdFiltered.profiles.some((p) => p.id === "cand-1"),
    false
  );

  // In Anonymous, Architecture is NOT blocked, so Meadow (Clara's anon profile) CAN appear under Photography filter
  const anonFiltered = buildAnonymousDiscoveryDeck(
    user,
    mockCampusCandidates,
    strictFilters,
    createEmptyModeDiscoveryState()
  );
  assert.equal(
    anonFiltered.profiles.some((p) => p.alias === "Meadow"),
    true
  );
});
