import test from "node:test";
import assert from "node:assert/strict";
import { mockCampusCandidates } from "../src/data/mockCampusUsers.ts";
import {
  applyRevealTransition,
  buildAnonymousConversationViews,
  buildStandardConversationViews,
  createInitialChatState,
  sendUserMessage,
  unmatchAndWipeAnonymous,
} from "../src/services/chatService.ts";
import type { DiscoveryCurrentUser } from "../src/services/discoveryService.ts";
import {
  canRevealIdentity,
  resolveRevealedIdentityIfConsented,
} from "../src/services/identityRevealPolicy.ts";
import { createEmptyPrivacyConfig } from "../src/services/privacyEngine.ts";
import {
  acceptRevealByMe,
  acceptRevealByPeer,
  cancelMyRevealRequest,
  createInitialRevealRequest,
  declineRevealByMe,
  declineRevealByPeer,
  finalizeMutualReveal,
  receiveRevealRequestFromPeer,
  requestRevealByMe,
} from "../src/services/revealRequestService.ts";
import type { ChatPersistenceState } from "../src/types/chat.ts";

function makeCurrentUser(): DiscoveryCurrentUser {
  return {
    id: "current-student",
    name: "Elena Vance",
    department: "Architecture",
    graduationYear: "Class of 2028",
    interests: ["Music", "Art", "Photography"],
    privacy: createEmptyPrivacyConfig(),
  };
}

test("1-4: outgoing request -> peer receives -> peer accepts -> both identities unlock only after mutual consent", () => {
  const now = 1_700_000_000_000;
  let state = createInitialChatState(now);
  const user = makeCurrentUser();

  // 1. User requests reveal
  const reqRes = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    requestRevealByMe(r, now + 100)
  );
  assert.equal(reqRes.ok, true);
  state = reqRes.nextState;
  assert.equal(state.anonymous["anon-anon-9q4p"].revealRequest.status, "requested_by_me");
  assert.equal(canRevealIdentity(state.anonymous["anon-anon-9q4p"].revealRequest), false);

  // 2. Peer accepts (simultaneous/mutual consent reached -> mutual_pending)
  const peerAcceptRes = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    acceptRevealByPeer(r, now + 200)
  );
  assert.equal(peerAcceptRes.ok, true);
  state = peerAcceptRes.nextState;
  assert.equal(state.anonymous["anon-anon-9q4p"].revealRequest.status, "mutual_pending");
  assert.equal(canRevealIdentity(state.anonymous["anon-anon-9q4p"].revealRequest), false);

  // 3. Finalize mutual reveal -> revealed
  const commitRes = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    finalizeMutualReveal(r, now + 300)
  );
  assert.equal(commitRes.ok, true);
  state = commitRes.nextState;
  assert.equal(canRevealIdentity(state.anonymous["anon-anon-9q4p"].revealRequest), true);

  // 4. Revealed view includes approved identity fields without email/phone/ID
  const views = buildAnonymousConversationViews(user, state, mockCampusCandidates, now + 400);
  const afterglow = views.find((v) => v.anonymousId === "anon-9q4p")!;
  assert.equal(afterglow.isRevealed, true);
  assert.equal(afterglow.revealedIdentity?.fullName, "Julian Mercer");
  assert.equal(afterglow.revealedIdentity?.department, "Computer Science");
  assert.equal(afterglow.revealedIdentity?.photoUrl, "portrait-2");
});

test("5 & 11: one-sided consent never unlocks identity and preserves anonymous sanitization", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  // Outgoing one-sided request (self consented, peer has not)
  state = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    requestRevealByMe(r, now + 100)
  ).nextState;

  // Incoming one-sided request (Solstice consented, self has not)
  const solsticeRecord = state.anonymous["anon-anon-3r8w"];
  assert.equal(solsticeRecord.revealRequest.status, "requested_by_them");
  assert.equal(canRevealIdentity(solsticeRecord.revealRequest), false);

  // Direct policy check must return null for both one-sided records
  const julian = mockCampusCandidates.find((c) => c.anonymousId === "anon-9q4p")!;
  const sora = mockCampusCandidates.find((c) => c.anonymousId === "anon-3r8w")!;
  assert.equal(
    resolveRevealedIdentityIfConsented(
      julian,
      state.anonymous["anon-anon-9q4p"].revealRequest,
      (i, m) => `${m}-${i}`
    ),
    null
  );
  assert.equal(
    resolveRevealedIdentityIfConsented(sora, solsticeRecord.revealRequest, (i, m) => `${m}-${i}`),
    null
  );

  // Sanitized view models must contain zero real identity strings
  const views = buildAnonymousConversationViews(user, state, mockCampusCandidates, now + 200);
  const serializedAfterglow = JSON.stringify(views.find((v) => v.anonymousId === "anon-9q4p"));
  const serializedSolstice = JSON.stringify(views.find((v) => v.anonymousId === "anon-3r8w"));

  assert.equal(serializedAfterglow.includes("Julian"), false);
  assert.equal(serializedAfterglow.includes("Computer Science"), false);
  assert.equal(serializedAfterglow.includes("portrait-2"), false);
  assert.equal(serializedSolstice.includes("Sora"), false);
  assert.equal(serializedSolstice.includes("Cognitive Science"), false);
  assert.equal(serializedSolstice.includes("portrait-3"), false);
});

test("6: declining a request (by self or peer) preserves anonymity", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  // Self declines incoming request from Solstice
  const declineIncoming = applyRevealTransition(state, "anon-anon-3r8w", (r) =>
    declineRevealByMe(r, now + 100)
  );
  assert.equal(declineIncoming.ok, true);
  state = declineIncoming.nextState;
  assert.equal(state.anonymous["anon-anon-3r8w"].revealRequest.status, "declined");
  assert.equal(state.anonymous["anon-anon-3r8w"].revealRequest.myConsent, false);
  assert.equal(state.anonymous["anon-anon-3r8w"].revealRequest.theirConsent, false);

  // Peer declines outgoing request to Halcyon
  state = applyRevealTransition(state, "anon-anon-2b9z", (r) =>
    requestRevealByMe(r, now + 200)
  ).nextState;
  const declineOutgoing = applyRevealTransition(state, "anon-anon-2b9z", (r) =>
    declineRevealByPeer(r, now + 300)
  );
  assert.equal(declineOutgoing.ok, true);
  state = declineOutgoing.nextState;
  assert.equal(state.anonymous["anon-anon-2b9z"].revealRequest.status, "declined");

  const views = buildAnonymousConversationViews(user, state, mockCampusCandidates, now + 400);
  const solsticeView = views.find((v) => v.anonymousId === "anon-3r8w")!;
  const halcyonView = views.find((v) => v.anonymousId === "anon-2b9z")!;
  assert.equal(solsticeView.isRevealed, false);
  assert.equal(solsticeView.revealedIdentity, null);
  assert.equal(halcyonView.isRevealed, false);
  assert.equal(halcyonView.revealedIdentity, null);
});

test("7: cancelling own pending request preserves anonymity and allows re-requesting", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  state = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    requestRevealByMe(r, now + 100)
  ).nextState;

  const cancelRes = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    cancelMyRevealRequest(r, now + 200)
  );
  assert.equal(cancelRes.ok, true);
  state = cancelRes.nextState;
  assert.equal(state.anonymous["anon-anon-9q4p"].revealRequest.status, "cancelled");
  assert.equal(state.anonymous["anon-anon-9q4p"].revealRequest.myConsent, false);

  const views = buildAnonymousConversationViews(user, state, mockCampusCandidates, now + 250);
  const afterglow = views.find((v) => v.anonymousId === "anon-9q4p")!;
  assert.equal(afterglow.isRevealed, false);
  assert.equal(afterglow.revealedIdentity, null);

  // Re-requesting from cancelled state works cleanly
  const retryRes = applyRevealTransition(state, "anon-anon-9q4p", (r) =>
    requestRevealByMe(r, now + 300)
  );
  assert.equal(retryRes.ok, true);
  assert.equal(retryRes.nextState.anonymous["anon-anon-9q4p"].revealRequest.status, "requested_by_me");
});

test("8: duplicate requests are rejected and repeated acceptance is idempotent", () => {
  const now = 1_700_000_000_000;
  let record = createInitialRevealRequest("none", now);

  const r1 = requestRevealByMe(record, now + 10);
  assert.equal(r1.ok, true);
  record = r1.record;

  // Duplicate self request rejected
  const duplicateSelf = requestRevealByMe(record, now + 20);
  assert.equal(duplicateSelf.ok, false);
  assert.equal(duplicateSelf.record.status, "requested_by_me");

  // Duplicate peer incoming request rejected when already requested_by_them
  const incoming = createInitialRevealRequest("requested_by_them", now);
  const duplicatePeer = receiveRevealRequestFromPeer(incoming, now + 10);
  assert.equal(duplicatePeer.ok, false);

  // Repeated acceptance is idempotent
  const accept1 = acceptRevealByPeer(record, now + 30);
  assert.equal(accept1.ok, true);
  assert.equal(accept1.record.status, "mutual_pending");
  const accept2 = acceptRevealByPeer(accept1.record, now + 40);
  assert.equal(accept2.ok, true);
  assert.equal(accept2.record.status, "mutual_pending");

  const final1 = finalizeMutualReveal(accept2.record, now + 50);
  assert.equal(final1.ok, true);
  assert.equal(final1.record.status, "revealed");
  const final2 = finalizeMutualReveal(final1.record, now + 999);
  assert.equal(final2.ok, true);
  assert.equal(final2.record.revealedAt, now + 50);
});

test("9: simultaneous reveal requests transition cleanly to mutual_pending -> revealed", () => {
  const now = 1_700_000_000_000;

  // Case A: self requested first, peer simultaneously requests -> mutual_pending
  let recA = requestRevealByMe(createInitialRevealRequest(), now).record;
  const simA = receiveRevealRequestFromPeer(recA, now + 50);
  assert.equal(simA.ok, true);
  assert.equal(simA.record.status, "mutual_pending");
  assert.equal(simA.record.myConsent, true);
  assert.equal(simA.record.theirConsent, true);
  assert.equal(finalizeMutualReveal(simA.record, now + 60).record.status, "revealed");

  // Case B: peer requested first, self simultaneously requests -> mutual_pending
  const recB = createInitialRevealRequest("requested_by_them", now);
  const simB = requestRevealByMe(recB, now + 50);
  assert.equal(simB.ok, true);
  assert.equal(simB.record.status, "mutual_pending");
  assert.equal(finalizeMutualReveal(simB.record, now + 60).record.status, "revealed");
});

test("10, 12, 13 & 14: reload persistence, message history retention, Standard isolation, and Unmatch & Wipe", () => {
  const now = 1_700_000_000_000;
  const user = makeCurrentUser();
  let state = createInitialChatState(now);

  // Send a new message in Solstice's thread before reveal
  state = sendUserMessage(
    state,
    "anonymous",
    "anon-anon-3r8w",
    "Looking forward to coffee!",
    user,
    mockCampusCandidates,
    now + 1000
  ).nextState;

  // Accept Solstice's incoming request and finalize mutual reveal
  state = applyRevealTransition(state, "anon-anon-3r8w", (r) =>
    acceptRevealByMe(r, now + 2000)
  ).nextState;
  state = applyRevealTransition(state, "anon-anon-3r8w", (r) =>
    finalizeMutualReveal(r, now + 3000)
  ).nextState;

  // Simulate JSON reload persistence round-trip
  const reloaded: ChatPersistenceState = JSON.parse(JSON.stringify(state));
  const anonViews = buildAnonymousConversationViews(
    user,
    reloaded,
    mockCampusCandidates,
    now + 50_000_000 // even past 48h, revealed conversation persists
  );

  const solsticeRevealed = anonViews.find((v) => v.anonymousId === "anon-3r8w")!;
  assert.equal(solsticeRevealed.isRevealed, true);
  assert.equal(solsticeRevealed.revealedIdentity?.firstName, "Sora");
  // Message history retained across reveal + reload
  assert.equal(solsticeRevealed.messages.length, 3);
  assert.equal(
    solsticeRevealed.messages[2].text,
    "Looking forward to coffee!"
  );

  // Standard conversations remain unaffected
  const stdViews = buildStandardConversationViews(user, reloaded, mockCampusCandidates);
  assert.equal(stdViews.length, 2);
  assert.equal(stdViews[0].firstName, "Clara");

  // Unmatch & Wipe still removes revealed anonymous conversation while sparing Standard
  const wiped = unmatchAndWipeAnonymous(reloaded, "anon-anon-3r8w");
  assert.equal(wiped.nextState.anonymous["anon-anon-3r8w"], undefined);
  assert.equal(Object.keys(wiped.nextState.standard).length, 2);
});

test("15: invalid state transitions are rejected without mutating state", () => {
  const now = 1_700_000_000_000;
  const none = createInitialRevealRequest("none", now);

  assert.equal(finalizeMutualReveal(none, now).ok, false);
  assert.equal(acceptRevealByMe(none, now).ok, false);
  assert.equal(acceptRevealByPeer(none, now).ok, false);
  assert.equal(declineRevealByMe(none, now).ok, false);
  assert.equal(declineRevealByPeer(none, now).ok, false);
  assert.equal(cancelMyRevealRequest(none, now).ok, false);

  // One-sided consent cannot finalize
  const reqByMe = requestRevealByMe(none, now).record;
  assert.equal(finalizeMutualReveal(reqByMe, now).ok, false);
  assert.equal(acceptRevealByMe(reqByMe, now).ok, false);

  // Cannot cancel someone else's incoming request
  const reqByThem = createInitialRevealRequest("requested_by_them", now);
  assert.equal(cancelMyRevealRequest(reqByThem, now).ok, false);
  assert.equal(finalizeMutualReveal(reqByThem, now).ok, false);

  // Once revealed, cannot decline, cancel, or re-request
  const revealed = finalizeMutualReveal(
    acceptRevealByMe(reqByThem, now + 10).record,
    now + 20
  ).record;
  assert.equal(declineRevealByMe(revealed, now + 30).ok, false);
  assert.equal(declineRevealByPeer(revealed, now + 30).ok, false);
  assert.equal(cancelMyRevealRequest(revealed, now + 30).ok, false);
  assert.equal(requestRevealByMe(revealed, now + 30).ok, false);
});
