import type {
  AnonymousMatchRecord,
  ChatPersistenceState,
} from "../types/chat";

export const CASUAL_EXPIRY_HOURS = 48;
export const CASUAL_EXPIRY_MS = CASUAL_EXPIRY_HOURS * 60 * 60 * 1000;
export const CASUAL_EXPIRY_WARNING_MS = 12 * 60 * 60 * 1000;

export function computeRemainingCasualMs(
  expiresAt: number,
  now = Date.now()
): number {
  return Math.max(0, expiresAt - now);
}

export function isCasualMatchExpired(
  record: Pick<AnonymousMatchRecord, "expiresAt" | "revealRequest">,
  now = Date.now()
): boolean {
  if (record.revealRequest?.status === "revealed") {
    return false;
  }
  return now >= record.expiresAt;
}

export function isCasualExpiryWarning(
  record: Pick<AnonymousMatchRecord, "expiresAt" | "revealRequest">,
  now = Date.now()
): boolean {
  if (record.revealRequest?.status === "revealed") {
    return false;
  }
  const remaining = computeRemainingCasualMs(record.expiresAt, now);
  return remaining > 0 && remaining <= CASUAL_EXPIRY_WARNING_MS;
}

/**
 * Resets the 48-hour inactivity timer when either participant sends a message
 * or actively engages in the casual conversation.
 */
export function resetCasualActivityTimer(
  record: AnonymousMatchRecord,
  now = Date.now()
): AnonymousMatchRecord {
  return {
    ...record,
    lastActivityAt: now,
    expiresAt: now + CASUAL_EXPIRY_MS,
  };
}

/**
 * Removes expired Anonymous Casual matches and wipes their conversations
 * from local state. Standard Dating conversations are never affected.
 */
export function pruneExpiredCasualMatches(
  state: ChatPersistenceState,
  now = Date.now()
): {
  nextState: ChatPersistenceState;
  expiredConversationIds: string[];
} {
  const expiredConversationIds: string[] = [];
  const nextAnonymous: Record<string, AnonymousMatchRecord> = {};
  const nextExpiredIds = new Set(state.expiredAnonymousIds);

  for (const [conversationId, record] of Object.entries(state.anonymous)) {
    if (isCasualMatchExpired(record, now)) {
      expiredConversationIds.push(conversationId);
      nextExpiredIds.add(record.anonymousId);
    } else {
      nextAnonymous[conversationId] = record;
    }
  }

  if (expiredConversationIds.length === 0) {
    return { nextState: state, expiredConversationIds: [] };
  }

  return {
    nextState: {
      ...state,
      anonymous: nextAnonymous,
      expiredAnonymousIds: Array.from(nextExpiredIds),
    },
    expiredConversationIds,
  };
}

export function formatRemainingCasualTime(remainingMs: number): string {
  if (remainingMs <= 0) return "Expired";
  const totalMinutes = Math.ceil(remainingMs / (60 * 1000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours >= 1) {
    return `${hours}h ${minutes}m left`;
  }
  return `${minutes}m left`;
}
