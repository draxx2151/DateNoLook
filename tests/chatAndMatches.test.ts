import test from "node:test";
import assert from "node:assert/strict";
import { mockCampusCandidates } from "../src/data/mockCampusUsers.ts";
import {
  CASUAL_EXPIRY_MS,
  formatRemainingCasualTime,
  pruneExpiredCasualMatches,
} from "../src/services/casualExpiryService.ts";
import {
  applyRevealTransition,
  appendSimulatedPeerReply,
  buildAnonymousConversationViews,
  buildStandardConversationViews,
  createInitialChatState,
  markConversationAsRead,
  sendUserMessage,
  unmatchAndWipeAnonymous,
} from "../src/services/chatService.ts";
import {
  calculateEngagementBonus,
  combineCompatibilityScore,
} from "../src/services/compatibilityEngagementService.ts";
import { createEmptyPrivacyConfig } from "../src/services/privacyEngine.ts";
import {
  acceptRevealByPeer,
  finalizeMutualReveal,
  requestRevealByMe,
} from "../src/services/revealRequestService.ts";
import type { DiscoveryCurrentUser } from "../src/services/discoveryService.ts";

function makeCurrentUser(
  overrides: Partial<DiscoveryCurrentUser> = {}
): DiscoveryCurrentUser {
  return {
    id: "current-student",
    name: "Elena Vance",
    department: "Architecture",
    graduationYear: "Class of 2028",
    interests: ["Music", "Art", "Photography"],
    privacy: createEmptyPrivacyConfig(),
    ...overrides,
  };
}

test("Standard conversation visibility respects privacy engine and shows full details", () => {
  const now = 1_700_000_000_000;
  const state = createInitialChatState(now);
  const openUser = makeCurrentUser();

  const stdViews = buildStandardConversationViews(
    openUser,
    state,
    mockCampusCandidates
  );
  assert.equal(stdViews.length, 2);
  assert.equal(stdViews[0].firstName, "Clara");
  assert.equal(stdViews[0].department, "Architecture");
  assert.equal(stdViews[0].photoUrl, "portrait-1");

  // Blocking Cognitive Science in Standard hides Sora (cand-3) from Standard conversations
  const blockingUser = makeCurrentUser({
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
  });
  const filteredViews = buildStandardConversationViews(
    blockingUser,
    state,
    mockCampusCandidates
  );
  assert.deepEqual(
    filteredViews.map((v) => v.candidateId),
    ["cand-1"]
  );
});

test("Anonymous conversation views strictly sanitize real identity", () => {
  const now = 1_700_000_000_000;
  const state = createInitialChatState(now);
  const user = makeCurrentUser();

  const anonViews = buildAnonymousConversationViews(
    user,
    state,
    mockCampusCandidates,
    now
  );
  assert.equal(anonViews.length, 3);

  for (const view of anonViews) {
    const keys = Object.keys(view);
    for (const forbiddenKey of [
      "candidateId",
      "name",
      "firstName",
      "fullName",
      "department",
      "graduationYear",
      "bio",
      "photoUrl",
    ]) {
      assert.equal(keys.includes(forbiddenKey), false, `Forbidden key: ${forbiddenKey}`);
    }

    const candidate = mockCampusCandidates.find(
      (c) => c.anonymousId === view.anonymousId
    )!;
    const serialized = JSON.stringify(view);
    assert.equal(serialized.includes(candidate.name), false);
    assert.equal(serialized.includes(candidate.department), false);
    assert.equal(serialized.includes(candidate.graduationYear), false);
    assert.equal(serialized.includes(candidate.bio ?? ""), false);
    assert.equal(serialized.includes("portrait-"), false);
  }
});

test("Message sending, simulated replies, read receipts, and mode separation work cleanly", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  // Send a message in Standard mode mentioning shared interest "Music"
  const sendRes = sendUserMessage(
    state,
    "standard",
    "std-cand-3",
    "I love Music scores in rainy libraries too!",
    user,
    mockCampusCandidates,
    now + 1000
  );
  state = sendRes.nextState;
  assert.ok(sendRes.sentMessage);
  assert.equal(state.standard["std-cand-3"].messages.length, 1);

  // Simulated reply updates engagement, marks self messages seen, and keeps Anonymous untouched
  const beforeAnonCount = state.anonymous["anon-anon-2b9z"].messages.length;
  state = appendSimulatedPeerReply(
    state,
    "standard",
    "std-cand-3",
    "I love Music scores in rainy libraries too!",
    user,
    mockCampusCandidates,
    false,
    now + 3000
  );

  assert.equal(state.standard["std-cand-3"].messages.length, 2);
  assert.equal(state.standard["std-cand-3"].messages[0].status, "seen");
  assert.equal(state.standard["std-cand-3"].unreadCount, 1);
  assert.equal(state.anonymous["anon-anon-2b9z"].messages.length, beforeAnonCount);

  state = markConversationAsRead(state, "standard", "std-cand-3");
  assert.equal(state.standard["std-cand-3"].unreadCount, 0);
});

test("Compatibility engagement scoring increases deterministically and stays bounded 0-100", () => {
  const bonusEmpty = calculateEngagementBonus([], ["Music", "Art"]);
  assert.equal(bonusEmpty, 0);

  const msgs = [
    {
      id: "1",
      conversationId: "c1",
      sender: "self" as const,
      text: "What kind of Music and Art exhibitions do you enjoy around campus?",
      timestamp: 1000,
      status: "seen" as const,
    },
    {
      id: "2",
      conversationId: "c1",
      sender: "peer" as const,
      text: "Definitely indie Music sets and sketching in the East Terrace gallery!",
      timestamp: 2000,
      status: "seen" as const,
    },
  ];

  const bonus1 = calculateEngagementBonus(msgs, ["Music", "Art"]);
  const bonus2 = calculateEngagementBonus(msgs, ["Music", "Art"]);
  assert.equal(bonus1, bonus2);
  assert.ok(bonus1 > 0 && bonus1 <= 20);
  assert.equal(combineCompatibilityScore(95, 15), 100);
  assert.equal(combineCompatibilityScore(0, 0), 0);
});

test("48-hour casual expiry removes expired Anonymous matches, resets on activity, and spares Standard", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  // Solstice (anon-anon-3r8w) starts at 8h remaining (warning state)
  const initialViews = buildAnonymousConversationViews(
    user,
    state,
    mockCampusCandidates,
    now
  );
  const solstice = initialViews.find((v) => v.anonymousId === "anon-3r8w")!;
  assert.equal(solstice.isExpiryWarning, true);
  assert.equal(formatRemainingCasualTime(solstice.remainingMs), "8h 0m left");

  // Sending a message resets Solstice's 48h inactivity timer
  state = sendUserMessage(
    state,
    "anonymous",
    "anon-anon-3r8w",
    "Checking in before sunset!",
    user,
    mockCampusCandidates,
    now + 60_000
  ).nextState;

  assert.equal(
    state.anonymous["anon-anon-3r8w"].expiresAt,
    now + 60_000 + CASUAL_EXPIRY_MS
  );

  // Advance clock by 49 hours -> Halcyon & Afterglow (inactive for >48h) expire and are wiped,
  // while Standard conversations remain completely intact.
  const future = now + 49 * 60 * 60 * 1000;
  const pruned = pruneExpiredCasualMatches(state, future);
  assert.equal(pruned.expiredConversationIds.includes("anon-anon-9q4p"), true);
  assert.equal(pruned.expiredConversationIds.includes("anon-anon-2b9z"), true);
  assert.equal(pruned.nextState.anonymous["anon-anon-9q4p"], undefined);
  assert.equal(Object.keys(pruned.nextState.standard).length, 2);
});

test("Unmatch & Wipe removes only the target Anonymous conversation and preserves Standard", () => {
  const now = 1_700_000_000_000;
  const state = createInitialChatState(now);

  const { nextState, wipedAnonymousId } = unmatchAndWipeAnonymous(
    state,
    "anon-anon-9q4p"
  );

  assert.equal(wipedAnonymousId, "anon-9q4p");
  assert.equal(nextState.anonymous["anon-anon-9q4p"], undefined);
  assert.equal(nextState.wipedAnonymousIds.includes("anon-9q4p"), true);
  // Standard conversations remain untouched
  assert.equal(Object.keys(nextState.standard).length, 2);
  assert.ok(nextState.standard["std-cand-1"]);
});

test("Reveal request transitions keep identities veiled until mutual consent", () => {
  const now = 1_700_000_000_000;
  let state = createInitialChatState(now);

  // One-sided request keeps identity strictly hidden
  state = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    requestRevealByMe(r, now + 1000)
  ).nextState;
  assert.equal(
    state.anonymous["anon-anon-9q4p"].revealRequest.status,
    "requested_by_me"
  );

  let views = buildAnonymousConversationViews(
    makeCurrentUser(),
    state,
    mockCampusCandidates,
    now + 1500
  );
  let afterglow = views.find((v) => v.anonymousId === "anon-9q4p")!;
  assert.equal(afterglow.isRevealed, false);
  assert.equal(afterglow.revealedIdentity, null);
  assert.equal(JSON.stringify(afterglow).includes("Julian"), false);

  // Peer accepts -> mutual_pending -> finalizeMutualReveal -> revealed
  state = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    acceptRevealByPeer(r, now + 2000)
  ).nextState;
  assert.equal(
    state.anonymous["anon-anon-9q4p"].revealRequest.status,
    "mutual_pending"
  );

  state = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    finalizeMutualReveal(r, now + 3000)
  ).nextState;
  views = buildAnonymousConversationViews(
    makeCurrentUser(),
    state,
    mockCampusCandidates,
    now + 3500
  );
  afterglow = views.find((v) => v.anonymousId === "anon-9q4p")!;
  assert.equal(afterglow.isRevealed, true);
  assert.equal(afterglow.revealedIdentity?.firstName, "Julian");
});
