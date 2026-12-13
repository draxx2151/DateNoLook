import type {
  RevealRequestRecord,
  RevealRequestStatus,
} from "../types/chat";

export interface RevealTransitionResult {
  ok: boolean;
  record: RevealRequestRecord;
  error?: string;
}

export function createInitialRevealRequest(
  initialStatus: "none" | "requested_by_them" = "none",
  now = Date.now()
): RevealRequestRecord {
  if (initialStatus === "requested_by_them") {
    return {
      status: "requested_by_them",
      myConsent: false,
      theirConsent: true,
      initiatedBy: "peer",
      requestedAt: now,
      respondedAt: null,
      revealedAt: null,
    };
  }

  return {
    status: "none",
    myConsent: false,
    theirConsent: false,
    initiatedBy: null,
    requestedAt: null,
    respondedAt: null,
    revealedAt: null,
  };
}

export function isPendingRevealStatus(status: RevealRequestStatus): boolean {
  return (
    status === "requested_by_me" ||
    status === "requested_by_them" ||
    status === "mutual_pending"
  );
}

/**
 * Initiates a reveal request from the current user ("self").
 * - Allowed from "none" or "cancelled".
 * - Simultaneous request: if status is already "requested_by_them", transitions to "mutual_pending".
 * - Rejects duplicate requests ("requested_by_me", "mutual_pending", "revealed") and declined threads.
 */
export function requestRevealByMe(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (
    record.status === "requested_by_me" ||
    record.status === "mutual_pending" ||
    record.status === "revealed"
  ) {
    return {
      ok: false,
      record,
      error: "Duplicate reveal request is not allowed.",
    };
  }

  if (record.status === "declined") {
    return {
      ok: false,
      record,
      error: "Cannot re-request immediately after a reveal request was declined.",
    };
  }

  // Simultaneous request handling: peer already requested, so both consents are now true
  if (record.status === "requested_by_them") {
    return {
      ok: true,
      record: {
        ...record,
        status: "mutual_pending",
        myConsent: true,
        theirConsent: true,
        respondedAt: now,
      },
    };
  }

  return {
    ok: true,
    record: {
      status: "requested_by_me",
      myConsent: true,
      theirConsent: false,
      initiatedBy: "self",
      requestedAt: now,
      respondedAt: null,
      revealedAt: null,
    },
  };
}

/**
 * Records an incoming reveal request initiated by the anonymous peer ("peer").
 * - Allowed from "none" or "cancelled".
 * - Simultaneous request: if status is "requested_by_me", transitions to "mutual_pending".
 * - Rejects duplicate or invalid transitions.
 */
export function receiveRevealRequestFromPeer(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (
    record.status === "requested_by_them" ||
    record.status === "mutual_pending" ||
    record.status === "revealed"
  ) {
    return {
      ok: false,
      record,
      error: "Duplicate incoming reveal request is not allowed.",
    };
  }

  if (record.status === "declined") {
    return {
      ok: false,
      record,
      error: "Cannot receive reveal request on a declined thread.",
    };
  }

  // Simultaneous request handling
  if (record.status === "requested_by_me") {
    return {
      ok: true,
      record: {
        ...record,
        status: "mutual_pending",
        myConsent: true,
        theirConsent: true,
        respondedAt: now,
      },
    };
  }

  return {
    ok: true,
    record: {
      status: "requested_by_them",
      myConsent: false,
      theirConsent: true,
      initiatedBy: "peer",
      requestedAt: now,
      respondedAt: null,
      revealedAt: null,
    },
  };
}

/**
 * Current user explicitly accepts an incoming reveal request.
 * Repeated acceptance from "mutual_pending" or "revealed" is idempotent.
 */
export function acceptRevealByMe(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (record.status === "mutual_pending" || record.status === "revealed") {
    return { ok: true, record };
  }

  if (record.status !== "requested_by_them" || !record.theirConsent) {
    return {
      ok: false,
      record,
      error: "No incoming reveal request to accept.",
    };
  }

  return {
    ok: true,
    record: {
      ...record,
      status: "mutual_pending",
      myConsent: true,
      theirConsent: true,
      respondedAt: now,
    },
  };
}

/**
 * Peer explicitly accepts an outgoing reveal request from "self".
 * Repeated acceptance from "mutual_pending" or "revealed" is idempotent.
 */
export function acceptRevealByPeer(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (record.status === "mutual_pending" || record.status === "revealed") {
    return { ok: true, record };
  }

  if (record.status !== "requested_by_me" || !record.myConsent) {
    return {
      ok: false,
      record,
      error: "No outgoing reveal request for peer to accept.",
    };
  }

  return {
    ok: true,
    record: {
      ...record,
      status: "mutual_pending",
      myConsent: true,
      theirConsent: true,
      respondedAt: now,
    },
  };
}

/**
 * Commits a "mutual_pending" state to "revealed" strictly when BOTH consents are true.
 * Idempotent if already "revealed" with both consents.
 */
export function finalizeMutualReveal(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (
    record.status === "revealed" &&
    record.myConsent &&
    record.theirConsent
  ) {
    return { ok: true, record };
  }

  if (
    record.status !== "mutual_pending" ||
    !record.myConsent ||
    !record.theirConsent
  ) {
    return {
      ok: false,
      record,
      error: "Mutual consent from both participants is required before revealing.",
    };
  }

  return {
    ok: true,
    record: {
      ...record,
      status: "revealed",
      revealedAt: record.revealedAt ?? now,
    },
  };
}

/**
 * Current user declines an incoming reveal request. Preserves anonymity.
 */
export function declineRevealByMe(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (record.status !== "requested_by_them") {
    return {
      ok: false,
      record,
      error: "Can only decline an active incoming reveal request.",
    };
  }

  return {
    ok: true,
    record: {
      status: "declined",
      myConsent: false,
      theirConsent: false,
      initiatedBy: record.initiatedBy,
      requestedAt: record.requestedAt,
      respondedAt: now,
      revealedAt: null,
    },
  };
}

/**
 * Peer declines an outgoing reveal request. Preserves anonymity.
 */
export function declineRevealByPeer(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (record.status !== "requested_by_me") {
    return {
      ok: false,
      record,
      error: "Can only decline an active outgoing reveal request.",
    };
  }

  return {
    ok: true,
    record: {
      status: "declined",
      myConsent: false,
      theirConsent: false,
      initiatedBy: record.initiatedBy,
      requestedAt: record.requestedAt,
      respondedAt: now,
      revealedAt: null,
    },
  };
}

/**
 * Current user cancels their own pending reveal request. Preserves anonymity.
 */
export function cancelMyRevealRequest(
  record: RevealRequestRecord,
  now = Date.now()
): RevealTransitionResult {
  if (record.status !== "requested_by_me") {
    return {
      ok: false,
      record,
      error: "Only your own pending reveal request can be cancelled.",
    };
  }

  return {
    ok: true,
    record: {
      status: "cancelled",
      myConsent: false,
      theirConsent: false,
      initiatedBy: record.initiatedBy,
      requestedAt: record.requestedAt,
      respondedAt: now,
      revealedAt: null,
    },
  };
}
