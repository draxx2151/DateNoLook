import type {
  AnonymousConversationView,
  AnonymousMatchRecord,
  ChatMessage,
  ChatPersistenceState,
  ModeUnreadSummary,
  RevealRequestRecord,
  StandardConversationView,
  StandardMatchRecord,
} from "../types/chat";
import type { DualModeDiscoveryPersistence } from "../types/discovery";
import type { DatingMode, MockCampusCandidate } from "../types/privacy";
import {
  CASUAL_EXPIRY_MS,
  computeRemainingCasualMs,
  isCasualExpiryWarning,
  isCasualMatchExpired,
  pruneExpiredCasualMatches,
  resetCasualActivityTimer,
} from "./casualExpiryService.ts";
import { calculateCompatibility } from "./compatibilityEngine.ts";
import {
  calculateEngagementBonus,
  combineCompatibilityScore,
} from "./compatibilityEngagementService.ts";
import type {
  DiscoveryCurrentUser,
  PortraitAssetResolver,
} from "./discoveryService.ts";
import {
  canRevealIdentity,
  resolveRevealedIdentityIfConsented,
} from "./identityRevealPolicy.ts";
import { canUsersSeeEachOther } from "./privacyEngine.ts";
import {
  createInitialRevealRequest,
  type RevealTransitionResult,
} from "./revealRequestService.ts";

export const CHAT_STORAGE_KEY = "datenolook_chat_state_v1";

const defaultAssetResolver: PortraitAssetResolver = (portraitIndex, mode) =>
  mode === "standard" ? `portrait-${portraitIndex}` : `veiled-${portraitIndex}`;

function toAgeRangeLabel(age: number): string {
  if (age <= 20) return "Early 20s / Underclass";
  if (age <= 22) return "Early 20s";
  return "22+ Campus Peer";
}

export function createInitialChatState(now = Date.now()): ChatPersistenceState {
  const claraMsgs: ChatMessage[] = [
    {
      id: "msg-std-1",
      conversationId: "std-cand-1",
      sender: "self",
      text: "Your Conservatory sketch prompt caught my eye—favorite corner in there?",
      timestamp: now - 48 * 60 * 1000,
      status: "seen",
    },
    {
      id: "msg-std-2",
      conversationId: "std-cand-1",
      sender: "peer",
      text: "The cedar bench under the north glass! Did you catch the light there this afternoon?",
      timestamp: now - 16 * 60 * 1000,
      status: "delivered",
    },
  ];

  const afterglowLast = now - 3 * 60 * 60 * 1000;
  const afterglowMsgs: ChatMessage[] = [
    {
      id: "msg-anon-1",
      conversationId: "anon-anon-9q4p",
      sender: "peer",
      text: "Curious—what music usually soundtracks your late walks across campus?",
      timestamp: afterglowLast,
      status: "delivered",
    },
  ];

  // Solstice is 40h into the 48h window -> 8h remaining (triggers expiry warning)
  const solsticeLast = now - 40 * 60 * 60 * 1000;
  const solsticeMsgs: ChatMessage[] = [
    {
      id: "msg-anon-2",
      conversationId: "anon-anon-3r8w",
      sender: "self",
      text: "A sunny mezzanine table before golden hour sounds undefeated.",
      timestamp: now - 41 * 60 * 60 * 1000,
      status: "seen",
    },
    {
      id: "msg-anon-3",
      conversationId: "anon-anon-3r8w",
      sender: "peer",
      text: "Right? Especially when the rain clears right before sunset.",
      timestamp: solsticeLast,
      status: "seen",
    },
  ];

  const halcyonMatched = now - 2 * 60 * 60 * 1000;

  return {
    standard: {
      "std-cand-1": {
        conversationId: "std-cand-1",
        candidateId: "cand-1",
        matchedAt: now - 3 * 60 * 60 * 1000,
        lastInteractionAt: now - 16 * 60 * 1000,
        unreadCount: 1,
        isOnline: true,
        engagementBonus: calculateEngagementBonus(claraMsgs, ["Music", "Art"]),
        messages: claraMsgs,
      },
      "std-cand-3": {
        conversationId: "std-cand-3",
        candidateId: "cand-3",
        matchedAt: now - 55 * 60 * 1000,
        lastInteractionAt: now - 55 * 60 * 1000,
        unreadCount: 0,
        isOnline: true,
        engagementBonus: 0,
        messages: [],
      },
    },
    anonymous: {
      "anon-anon-9q4p": {
        conversationId: "anon-anon-9q4p",
        anonymousId: "anon-9q4p",
        matchedAt: now - 5 * 60 * 60 * 1000,
        lastActivityAt: afterglowLast,
        expiresAt: afterglowLast + CASUAL_EXPIRY_MS,
        unreadCount: 1,
        isActiveRecently: true,
        engagementBonus: calculateEngagementBonus(afterglowMsgs, ["Music"]),
        revealRequest: createInitialRevealRequest(),
        messages: afterglowMsgs,
      },
      "anon-anon-3r8w": {
        conversationId: "anon-anon-3r8w",
        anonymousId: "anon-3r8w",
        matchedAt: now - 42 * 60 * 60 * 1000,
        lastActivityAt: solsticeLast,
        expiresAt: solsticeLast + CASUAL_EXPIRY_MS,
        unreadCount: 0,
        isActiveRecently: false,
        engagementBonus: calculateEngagementBonus(solsticeMsgs, ["Movies", "Music"]),
        revealRequest: createInitialRevealRequest("requested_by_them", solsticeLast),
        messages: solsticeMsgs,
      },
      "anon-anon-2b9z": {
        conversationId: "anon-anon-2b9z",
        anonymousId: "anon-2b9z",
        matchedAt: halcyonMatched,
        lastActivityAt: halcyonMatched,
        expiresAt: halcyonMatched + CASUAL_EXPIRY_MS,
        unreadCount: 0,
        isActiveRecently: true,
        engagementBonus: 0,
        revealRequest: createInitialRevealRequest(),
        messages: [],
      },
    },
    wipedAnonymousIds: [],
    expiredAnonymousIds: [],
  };
}

/**
 * Syncs mutual matches earned on /discover into the Standard and Anonymous match stores
 * without duplicating existing threads or resurrecting wiped/expired casual matches.
 */
export function syncDiscoveryMatchesIntoChat(
  chatState: ChatPersistenceState,
  discovery: DualModeDiscoveryPersistence,
  now = Date.now()
): ChatPersistenceState {
  let changed = false;
  const nextStandard = { ...chatState.standard };
  const nextAnonymous = { ...chatState.anonymous };
  const wipedSet = new Set(chatState.wipedAnonymousIds);
  const expiredSet = new Set(chatState.expiredAnonymousIds);

  for (const candidateId of discovery.standard.matchedKeys) {
    const convId = `std-${candidateId}`;
    if (!nextStandard[convId]) {
      changed = true;
      nextStandard[convId] = {
        conversationId: convId,
        candidateId,
        matchedAt: now,
        lastInteractionAt: now,
        unreadCount: 0,
        isOnline: true,
        engagementBonus: 0,
        messages: [],
      };
    }
  }

  for (const anonymousId of discovery.anonymous.matchedKeys) {
    if (wipedSet.has(anonymousId) || expiredSet.has(anonymousId)) continue;
    const convId = `anon-${anonymousId}`;
    if (!nextAnonymous[convId]) {
      changed = true;
      nextAnonymous[convId] = {
        conversationId: convId,
        anonymousId,
        matchedAt: now,
        lastActivityAt: now,
        expiresAt: now + CASUAL_EXPIRY_MS,
        unreadCount: 0,
        isActiveRecently: true,
        engagementBonus: 0,
        revealRequest: createInitialRevealRequest(),
        messages: [],
      };
    }
  }

  if (!changed) return chatState;
  return {
    ...chatState,
    standard: nextStandard,
    anonymous: nextAnonymous,
  };
}

export function buildStandardConversationViews(
  currentUser: DiscoveryCurrentUser,
  chatState: ChatPersistenceState,
  candidates: readonly MockCampusCandidate[],
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): StandardConversationView[] {
  const views: StandardConversationView[] = [];

  for (const record of Object.values(chatState.standard)) {
    const candidate = candidates.find((c) => c.id === record.candidateId);
    if (!candidate) continue;
    if (!canUsersSeeEachOther(currentUser, candidate, "standard")) continue;

    const base = calculateCompatibility(currentUser, candidate);
    const totalScore = combineCompatibilityScore(
      base.score,
      record.engagementBonus
    );
    const firstName = candidate.name.trim().split(/\s+/)[0] || candidate.name;

    views.push({
      mode: "standard",
      conversationId: record.conversationId,
      candidateId: candidate.id,
      firstName,
      fullName: candidate.name,
      age: candidate.age,
      department: candidate.department,
      graduationYear: candidate.graduationYear,
      academicStatus: candidate.academicStatus,
      bio: candidate.bio ?? "",
      preferredSpot: candidate.preferredSpot,
      photoUrl: resolveAsset(candidate.portraitIndex, "standard"),
      interests: [...candidate.interests],
      sharedInterests: base.sharedInterests,
      baseCompatibility: base.score,
      engagementBonus: record.engagementBonus,
      compatibilityScore: totalScore,
      compatibilityReason: base.explanation,
      matchedAt: record.matchedAt,
      lastInteractionAt: record.lastInteractionAt,
      unreadCount: record.unreadCount,
      isOnline: record.isOnline,
      messages: [...record.messages],
    });
  }

  return views.sort((a, b) => b.lastInteractionAt - a.lastInteractionAt);
}

/**
 * Builds strictly sanitized Anonymous Casual conversation views.
 * Never exposes real names, departments, graduation years, bios, prompts,
 * real candidate IDs, or unblurred portraits.
 */
export function buildAnonymousConversationViews(
  currentUser: DiscoveryCurrentUser,
  chatState: ChatPersistenceState,
  candidates: readonly MockCampusCandidate[],
  now = Date.now(),
  resolveAsset: PortraitAssetResolver = defaultAssetResolver
): AnonymousConversationView[] {
  const views: AnonymousConversationView[] = [];

  for (const record of Object.values(chatState.anonymous)) {
    if (isCasualMatchExpired(record, now)) continue;
    const candidate = candidates.find(
      (c) => c.anonymousId === record.anonymousId
    );
    if (!candidate) continue;
    if (!canUsersSeeEachOther(currentUser, candidate, "anonymous")) continue;

    const base = calculateCompatibility(currentUser, candidate);
    const totalScore = combineCompatibilityScore(
      base.score,
      record.engagementBonus
    );
    const remainingMs = computeRemainingCasualMs(record.expiresAt, now);
    const revealedIdentity = resolveRevealedIdentityIfConsented(
      candidate,
      record.revealRequest,
      resolveAsset
    );
    const isRevealed = canRevealIdentity(record.revealRequest) && revealedIdentity !== null;

    views.push({
      mode: "anonymous",
      conversationId: record.conversationId,
      anonymousId: candidate.anonymousId,
      alias: candidate.anonymousAlias ?? "Starlight",
      ageRangeLabel: toAgeRangeLabel(candidate.age),
      blurredPreviewUrl: resolveAsset(candidate.portraitIndex, "anonymous"),
      vibeTags: [...candidate.anonymousVibeTags],
      interests: [...candidate.interests],
      sharedInterests: base.sharedInterests,
      baseCompatibility: base.score,
      engagementBonus: record.engagementBonus,
      compatibilityScore: totalScore,
      compatibilityReason: base.explanation,
      matchedAt: record.matchedAt,
      lastActivityAt: record.lastActivityAt,
      expiresAt: record.expiresAt,
      remainingMs,
      isExpiryWarning: isCasualExpiryWarning(record, now),
      unreadCount: record.unreadCount,
      isActiveRecently: record.isActiveRecently,
      revealRequest: { ...record.revealRequest },
      isRevealed,
      revealedIdentity,
      messages: [...record.messages],
    });
  }

  return views.sort((a, b) => b.lastActivityAt - a.lastActivityAt);
}

export function getUnreadSummary(
  standardViews: readonly StandardConversationView[],
  anonymousViews: readonly AnonymousConversationView[]
): ModeUnreadSummary {
  const standardUnread = standardViews.reduce((sum, v) => sum + v.unreadCount, 0);
  const anonymousUnread = anonymousViews.reduce(
    (sum, v) => sum + v.unreadCount,
    0
  );
  return {
    standardUnread,
    anonymousUnread,
    totalUnread: standardUnread + anonymousUnread,
  };
}

function getSharedInterestsForRecord(
  currentUser: DiscoveryCurrentUser,
  candidate: MockCampusCandidate | undefined
): string[] {
  if (!candidate) return [];
  return calculateCompatibility(currentUser, candidate).sharedInterests;
}

export function sendUserMessage(
  state: ChatPersistenceState,
  mode: DatingMode,
  conversationId: string,
  rawText: string,
  currentUser: DiscoveryCurrentUser,
  candidates: readonly MockCampusCandidate[],
  now = Date.now()
): { nextState: ChatPersistenceState; sentMessage: ChatMessage | null } {
  const text = rawText.trim();
  if (!text) return { nextState: state, sentMessage: null };

  if (mode === "standard") {
    const record = state.standard[conversationId];
    if (!record) return { nextState: state, sentMessage: null };

    const candidate = candidates.find((c) => c.id === record.candidateId);
    const sharedInterests = getSharedInterestsForRecord(currentUser, candidate);
    const sentMessage: ChatMessage = {
      id: `msg-${now}-${record.messages.length + 1}`,
      conversationId,
      sender: "self",
      text,
      timestamp: now,
      status: "sent",
    };
    const nextMessages = [...record.messages, sentMessage];
    const nextRecord: StandardMatchRecord = {
      ...record,
      lastInteractionAt: now,
      unreadCount: 0,
      messages: nextMessages,
      engagementBonus: calculateEngagementBonus(nextMessages, sharedInterests),
    };

    return {
      sentMessage,
      nextState: {
        ...state,
        standard: {
          ...state.standard,
          [conversationId]: nextRecord,
        },
      },
    };
  }

  const record = state.anonymous[conversationId];
  if (!record || isCasualMatchExpired(record, now)) {
    return { nextState: state, sentMessage: null };
  }

  const candidate = candidates.find((c) => c.anonymousId === record.anonymousId);
  const sharedInterests = getSharedInterestsForRecord(currentUser, candidate);
  const sentMessage: ChatMessage = {
    id: `msg-${now}-${record.messages.length + 1}`,
    conversationId,
    sender: "self",
    text,
    timestamp: now,
    status: "sent",
  };
  const nextMessages = [...record.messages, sentMessage];
  const resetTimerRecord = resetCasualActivityTimer(record, now);
  const nextRecord: AnonymousMatchRecord = {
    ...resetTimerRecord,
    unreadCount: 0,
    messages: nextMessages,
    engagementBonus: calculateEngagementBonus(nextMessages, sharedInterests),
  };

  return {
    sentMessage,
    nextState: {
      ...state,
      anonymous: {
        ...state.anonymous,
        [conversationId]: nextRecord,
      },
    },
  };
}

export function updateSentMessagesStatus(
  state: ChatPersistenceState,
  mode: DatingMode,
  conversationId: string,
  status: ChatMessage["status"]
): ChatPersistenceState {
  if (mode === "standard") {
    const record = state.standard[conversationId];
    if (!record) return state;
    const updatedMessages = record.messages.map((m) =>
      m.sender === "self" && m.status !== "seen" ? { ...m, status } : m
    );
    return {
      ...state,
      standard: {
        ...state.standard,
        [conversationId]: { ...record, messages: updatedMessages },
      },
    };
  }

  const record = state.anonymous[conversationId];
  if (!record) return state;
  const updatedMessages = record.messages.map((m) =>
    m.sender === "self" && m.status !== "seen" ? { ...m, status } : m
  );
  return {
    ...state,
    anonymous: {
      ...state.anonymous,
      [conversationId]: { ...record, messages: updatedMessages },
    },
  };
}

function buildSimulatedReplyText(
  mode: DatingMode,
  userText: string,
  candidate: MockCampusCandidate | undefined,
  sharedInterests: readonly string[],
  turnCount: number
): string {
  const lower = userText.toLowerCase();
  const matchedTopic = sharedInterests.find((interest) =>
    lower.includes(interest.toLowerCase())
  );

  if (mode === "anonymous") {
    // Strictly avoid leaking candidate.name, department, graduationYear, or preferredSpot
    if (matchedTopic) {
      return `I love that you brought up ${matchedTopic}! That honestly fits the exact mood I've been on lately.`;
    }
    if (lower.includes("coffee") || lower.includes("tea") || lower.includes("walk")) {
      return "A quiet campus walk or warm drink sounds ideal once we get to know each other a bit better.";
    }
    const vibe = candidate?.anonymousVibeTags[0] ?? "curious";
    const replies = [
      `Haha I appreciate that—very ${vibe.toLowerCase()} energy. What's been the highlight of your week?`,
      "That's a great take. What kind of playlist or weekend ritual usually matches that mood for you?",
      "Honestly refreshing to talk about something real on here instead of rushing past profiles.",
    ];
    return replies[turnCount % replies.length];
  }

  // Standard mode can reference candidate's campus spot / shared interests
  if (matchedTopic) {
    return `Yes! ${matchedTopic} is easily one of my favorite topics—we'd definitely have plenty to trade notes on.`;
  }
  const spot = candidate?.preferredSpot ?? "the quad";
  const stdReplies = [
    `Love that. Have you spent much time near ${spot} this semester?`,
    "Totally agree—between classes that's honestly the exact kind of recharge I look forward to.",
    `I'm glad we matched! Maybe we can grab a coffee around ${spot} sometime soon.`,
  ];
  return stdReplies[turnCount % stdReplies.length];
}

export function appendSimulatedPeerReply(
  state: ChatPersistenceState,
  mode: DatingMode,
  conversationId: string,
  lastUserText: string,
  currentUser: DiscoveryCurrentUser,
  candidates: readonly MockCampusCandidate[],
  markRead: boolean,
  now = Date.now()
): ChatPersistenceState {
  if (mode === "standard") {
    const record = state.standard[conversationId];
    if (!record) return state;

    const candidate = candidates.find((c) => c.id === record.candidateId);
    const sharedInterests = getSharedInterestsForRecord(currentUser, candidate);
    const replyText = buildSimulatedReplyText(
      "standard",
      lastUserText,
      candidate,
      sharedInterests,
      record.messages.length
    );

    const seenMessages = record.messages.map((m) =>
      m.sender === "self" ? { ...m, status: "seen" as const } : m
    );
    const peerMsg: ChatMessage = {
      id: `msg-peer-${now}-${seenMessages.length + 1}`,
      conversationId,
      sender: "peer",
      text: replyText,
      timestamp: now,
      status: markRead ? "seen" : "delivered",
    };
    const nextMessages = [...seenMessages, peerMsg];

    return {
      ...state,
      standard: {
        ...state.standard,
        [conversationId]: {
          ...record,
          lastInteractionAt: now,
          unreadCount: markRead ? 0 : record.unreadCount + 1,
          messages: nextMessages,
          engagementBonus: calculateEngagementBonus(
            nextMessages,
            sharedInterests
          ),
        },
      },
    };
  }

  const record = state.anonymous[conversationId];
  if (!record || isCasualMatchExpired(record, now)) return state;

  const candidate = candidates.find(
    (c) => c.anonymousId === record.anonymousId
  );
  const sharedInterests = getSharedInterestsForRecord(currentUser, candidate);
  const replyText = buildSimulatedReplyText(
    "anonymous",
    lastUserText,
    candidate,
    sharedInterests,
    record.messages.length
  );

  const seenMessages = record.messages.map((m) =>
    m.sender === "self" ? { ...m, status: "seen" as const } : m
  );
  const peerMsg: ChatMessage = {
    id: `msg-peer-${now}-${seenMessages.length + 1}`,
    conversationId,
    sender: "peer",
    text: replyText,
    timestamp: now,
    status: markRead ? "seen" : "delivered",
  };
  const nextMessages = [...seenMessages, peerMsg];
  const resetTimerRecord = resetCasualActivityTimer(record, now);

  return {
    ...state,
    anonymous: {
      ...state.anonymous,
      [conversationId]: {
        ...resetTimerRecord,
        unreadCount: markRead ? 0 : record.unreadCount + 1,
        messages: nextMessages,
        engagementBonus: calculateEngagementBonus(
          nextMessages,
          sharedInterests
        ),
      },
    },
  };
}

export function markConversationAsRead(
  state: ChatPersistenceState,
  mode: DatingMode,
  conversationId: string
): ChatPersistenceState {
  if (mode === "standard") {
    const record = state.standard[conversationId];
    if (!record || record.unreadCount === 0) return state;
    return {
      ...state,
      standard: {
        ...state.standard,
        [conversationId]: {
          ...record,
          unreadCount: 0,
          messages: record.messages.map((m) =>
            m.sender === "peer" ? { ...m, status: "seen" } : m
          ),
        },
      },
    };
  }

  const record = state.anonymous[conversationId];
  if (!record || record.unreadCount === 0) return state;
  return {
    ...state,
    anonymous: {
      ...state.anonymous,
      [conversationId]: {
        ...record,
        unreadCount: 0,
        messages: record.messages.map((m) =>
          m.sender === "peer" ? { ...m, status: "seen" } : m
        ),
      },
    },
  };
}

/**
 * Unmatches and wipes an Anonymous Casual conversation, its message history,
 * and engagement state without affecting Standard Dating conversations.
 */
export function unmatchAndWipeAnonymous(
  state: ChatPersistenceState,
  conversationId: string
): { nextState: ChatPersistenceState; wipedAnonymousId: string | null } {
  const record = state.anonymous[conversationId];
  if (!record) return { nextState: state, wipedAnonymousId: null };

  const nextAnonymous = { ...state.anonymous };
  delete nextAnonymous[conversationId];

  const wipedSet = new Set(state.wipedAnonymousIds);
  wipedSet.add(record.anonymousId);

  return {
    wipedAnonymousId: record.anonymousId,
    nextState: {
      ...state,
      anonymous: nextAnonymous,
      wipedAnonymousIds: Array.from(wipedSet),
    },
  };
}

export function applyRevealTransition(
  state: ChatPersistenceState,
  conversationId: string,
  transition: (current: RevealRequestRecord) => RevealTransitionResult
): { ok: boolean; nextState: ChatPersistenceState; error?: string } {
  const record = state.anonymous[conversationId];
  if (!record) {
    return {
      ok: false,
      nextState: state,
      error: "Anonymous conversation not found.",
    };
  }

  const result = transition(record.revealRequest);
  if (!result.ok) {
    return {
      ok: false,
      nextState: state,
      error: result.error,
    };
  }

  return {
    ok: true,
    nextState: {
      ...state,
      anonymous: {
        ...state.anonymous,
        [conversationId]: {
          ...record,
          revealRequest: result.record,
        },
      },
    },
  };
}

function normalizeRevealRecord(raw: unknown): RevealRequestRecord {
  if (!raw || typeof raw !== "object") {
    return createInitialRevealRequest();
  }
  const obj = raw as {
    status?: string;
    myConsent?: boolean;
    theirConsent?: boolean;
    initiatedBy?: "self" | "peer" | null;
    requestedAt?: number | null;
    respondedAt?: number | null;
    revealedAt?: number | null;
  };
  const validStatuses = new Set([
    "none",
    "requested_by_me",
    "requested_by_them",
    "mutual_pending",
    "revealed",
    "declined",
    "cancelled",
  ]);
  const mappedStatus =
    obj.status === "peer_acknowledged_pending"
      ? "requested_by_me"
      : obj.status && validStatuses.has(obj.status)
      ? (obj.status as RevealRequestRecord["status"])
      : "none";

  return {
    status: mappedStatus,
    myConsent: Boolean(
      obj.myConsent ??
        (mappedStatus === "requested_by_me" ||
          mappedStatus === "mutual_pending" ||
          mappedStatus === "revealed")
    ),
    theirConsent: Boolean(
      obj.theirConsent ??
        (mappedStatus === "requested_by_them" ||
          mappedStatus === "mutual_pending" ||
          mappedStatus === "revealed")
    ),
    initiatedBy: obj.initiatedBy ?? null,
    requestedAt: obj.requestedAt ?? null,
    respondedAt: obj.respondedAt ?? null,
    revealedAt: obj.revealedAt ?? null,
  };
}

export function loadChatPersistence(now = Date.now()): ChatPersistenceState {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialChatState(now);
      saveChatPersistence(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<ChatPersistenceState>;
    const normalizedAnonymous: Record<string, AnonymousMatchRecord> = {};
    for (const [id, rec] of Object.entries(parsed.anonymous ?? {})) {
      normalizedAnonymous[id] = {
        ...rec,
        revealRequest: normalizeRevealRecord(rec.revealRequest),
      };
    }

    const hydrated: ChatPersistenceState = {
      standard: parsed.standard ?? {},
      anonymous: normalizedAnonymous,
      wipedAnonymousIds: parsed.wipedAnonymousIds ?? [],
      expiredAnonymousIds: parsed.expiredAnonymousIds ?? [],
    };
    const { nextState } = pruneExpiredCasualMatches(hydrated, now);
    return nextState;
  } catch {
    return createInitialChatState(now);
  }
}

export function saveChatPersistence(state: ChatPersistenceState): void {
  try {
    window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function formatMessageTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}
