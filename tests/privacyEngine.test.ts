import test from "node:test";
import assert from "node:assert/strict";
import {
  canUsersSeeEachOther,
  createEmptyPrivacyConfig,
  filterDiscoverableUsers,
} from "../src/services/privacyEngine.ts";
import type { CampusUserPrivacyProfile } from "../src/types/privacy.ts";

function makeUser(
  overrides: Partial<CampusUserPrivacyProfile> & { id: string; name: string }
): CampusUserPrivacyProfile {
  return {
    department: "Architecture",
    graduationYear: "Class of 2028",
    interests: ["Music", "Art", "Reading"],
    anonymousAlias: `Alias-${overrides.id}`,
    privacy: createEmptyPrivacyConfig(),
    ...overrides,
  };
}

test("mutual visibility succeeds when neither user blocks the other", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    department: "Architecture",
    graduationYear: "Class of 2028",
  });
  const userB = makeUser({
    id: "b",
    name: "Liam",
    department: "Computer Science",
    graduationYear: "Class of 2027",
  });

  assert.equal(canUsersSeeEachOther(userA, userB, "standard"), true);
  assert.equal(canUsersSeeEachOther(userB, userA, "standard"), true);
  assert.equal(canUsersSeeEachOther(userA, userB, "anonymous"), true);
});

test("department block from user A hides both A->B and B->A", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    department: "Architecture",
    privacy: {
      standard: {
        blockedDepartments: ["Computer Science"],
        blockedGraduationYears: [],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: [],
      },
    },
  });
  const csStudent = makeUser({
    id: "b",
    name: "Noah",
    department: "Computer Science",
  });

  assert.equal(canUsersSeeEachOther(userA, csStudent, "standard"), false);
  assert.equal(canUsersSeeEachOther(csStudent, userA, "standard"), false);
});

test("department block from user B hides both A->B and B->A even if user A blocks nobody", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    department: "Economics",
  });
  const userB = makeUser({
    id: "b",
    name: "Maya",
    department: "Psychology",
    privacy: {
      standard: {
        blockedDepartments: ["Economics"],
        blockedGraduationYears: [],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: [],
      },
    },
  });

  assert.equal(canUsersSeeEachOther(userA, userB, "standard"), false);
  assert.equal(canUsersSeeEachOther(userB, userA, "standard"), false);
});

test("batch block from user A hides both A->B and B->A", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    graduationYear: "Class of 2028",
    privacy: {
      standard: {
        blockedDepartments: [],
        blockedGraduationYears: ["Class of 2030"],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: [],
      },
    },
  });
  const freshman = makeUser({
    id: "b",
    name: "Ethan",
    graduationYear: "Class of 2030",
  });

  assert.equal(canUsersSeeEachOther(userA, freshman, "standard"), false);
  assert.equal(canUsersSeeEachOther(freshman, userA, "standard"), false);
});

test("batch block from user B hides both A->B and B->A", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    graduationYear: "Class of 2027",
  });
  const userB = makeUser({
    id: "b",
    name: "Zoe",
    graduationYear: "Class of 2029",
    privacy: {
      standard: {
        blockedDepartments: [],
        blockedGraduationYears: ["Class of 2027"],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: [],
      },
    },
  });

  assert.equal(canUsersSeeEachOther(userA, userB, "standard"), false);
  assert.equal(canUsersSeeEachOther(userB, userA, "standard"), false);
});

test("Standard and Anonymous privacy blockers remain completely independent", () => {
  const userA = makeUser({
    id: "a",
    name: "Aria",
    department: "Architecture",
    anonymousAlias: "VelvetLark",
    privacy: {
      standard: {
        blockedDepartments: ["Computer Science"],
        blockedGraduationYears: ["Class of 2030"],
      },
      anonymous: {
        blockedDepartments: ["Economics"],
        blockedGraduationYears: [],
      },
    },
  });

  const csStudent = makeUser({
    id: "cs",
    name: "Liam",
    department: "Computer Science",
    graduationYear: "Class of 2028",
  });

  const econStudent = makeUser({
    id: "econ",
    name: "Sora",
    department: "Economics",
    graduationYear: "Class of 2028",
  });

  // CS is blocked in Standard, but allowed in Anonymous
  assert.equal(canUsersSeeEachOther(userA, csStudent, "standard"), false);
  assert.equal(canUsersSeeEachOther(userA, csStudent, "anonymous"), true);

  // Economics is allowed in Standard, but blocked in Anonymous (alias does NOT bypass)
  assert.equal(canUsersSeeEachOther(userA, econStudent, "standard"), true);
  assert.equal(canUsersSeeEachOther(userA, econStudent, "anonymous"), false);
  assert.equal(canUsersSeeEachOther(econStudent, userA, "anonymous"), false);
});

test("filterDiscoverableUsers returns only mutually visible peers and excludes self", () => {
  const currentUser = makeUser({
    id: "me",
    name: "Elena",
    department: "Cognitive Science",
    graduationYear: "Class of 2028",
    privacy: {
      standard: {
        blockedDepartments: ["Computer Science"],
        blockedGraduationYears: [],
      },
      anonymous: {
        blockedDepartments: [],
        blockedGraduationYears: ["Class of 2027"],
      },
    },
  });

  const candidates: CampusUserPrivacyProfile[] = [
    currentUser, // self must never appear
    makeUser({
      id: "c1",
      name: "CS Peer",
      department: "Computer Science",
      graduationYear: "Class of 2028",
    }),
    makeUser({
      id: "c2",
      name: "Lit Peer Who Blocks CogSci in Standard",
      department: "Literature & Film",
      graduationYear: "Class of 2029",
      privacy: {
        standard: {
          blockedDepartments: ["Cognitive Science"],
          blockedGraduationYears: [],
        },
        anonymous: {
          blockedDepartments: [],
          blockedGraduationYears: [],
        },
      },
    }),
    makeUser({
      id: "c3",
      name: "Senior Art Peer",
      department: "Visual Arts",
      graduationYear: "Class of 2027",
    }),
    makeUser({
      id: "c4",
      name: "Open Psych Peer",
      department: "Psychology",
      graduationYear: "Class of 2029",
    }),
  ];

  const standardVisible = filterDiscoverableUsers(currentUser, candidates, "standard");
  assert.deepEqual(
    standardVisible.map((u) => u.id),
    ["c3", "c4"]
  );

  const anonymousVisible = filterDiscoverableUsers(currentUser, candidates, "anonymous");
  assert.deepEqual(
    anonymousVisible.map((u) => u.id),
    ["c1", "c2", "c4"]
  );
});
