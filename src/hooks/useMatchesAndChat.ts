import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mockCampusCandidates } from "../data/mockCampusUsers";
import { resolvePortraitAsset } from "../data/portraitAssets";
import { pruneExpiredCasualMatches } from "../services/casualExpiryService";
import {
  appendSimulatedPeerReply,
  applyRevealTransition,
  buildAnonymousConversationViews,
  buildStandardConversationViews,
  createInitialChatState,
  getUnreadSummary,
  loadChatPersistence,
  markConversationAsRead,
  saveChatPersistence,
  sendUserMessage,
  syncDiscoveryMatchesIntoChat,
  unmatchAndWipeAnonymous,
  updateSentMessagesStatus,
} from "../services/chatService";
import {
  buildDiscoveryCurrentUser,
  loadDiscoveryPersistence,
  saveDiscoveryPersistence,
} from "../services/discoveryService";
import { loadOnboardingState } from "../services/onboardingService";
import {
  acceptRevealByMe,
  acceptRevealByPeer,
  cancelMyRevealRequest,
  declineRevealByMe,
  declineRevealByPeer,
  finalizeMutualReveal,
  requestRevealByMe,
} from "../services/revealRequestService";
import type {
  AnonymousConversationView,
  AnyConversationView,
  ChatPersistenceState,
  MutualRevealCelebrationData,
  StandardConversationView,
} from "../types/chat";
import type { DatingMode } from "../types/privacy";

const PEER_DECLINE_ANONYMOUS_IDS = new Set(["anon-2b9z"]);

export function useMatchesAndChat(activeConversationId?: string) {
  const [onboarding] = useState(() => loadOnboardingState());
  const currentUser = useMemo(
    () => buildDiscoveryCurrentUser(onboarding),
    [onboarding]
  );

  const [now, setNow] = useState(() => Date.now());
  const [chatState, setChatState] = useState<ChatPersistenceState>(() => {
    const base = loadChatPersistence();
    const discovery = loadDiscoveryPersistence();
    const synced = syncDiscoveryMatchesIntoChat(base, discovery);
    saveChatPersistence(synced);
    return synced;
  });

  const [typingConversationId, setTypingConversationId] = useState<string | null>(
    null
  );
  const [expiredNotice, setExpiredNotice] = useState<string | null>(null);
  const [revealCelebration, setRevealCelebration] =
    useState<MutualRevealCelebrationData | null>(null);

  const activeConvRef = useRef(activeConversationId);
  activeConvRef.current = activeConversationId;

  const chatStateRef = useRef(chatState);
  chatStateRef.current = chatState;

  const timersRef = useRef<number[]>([]);
  const revealTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
      for (const id of Object.values(revealTimersRef.current)) {
        window.clearTimeout(id);
      }
      revealTimersRef.current = {};
    };
  }, []);

  // Periodic expiry check every 30s so casual countdowns stay live and unrevealed expired matches wipe cleanly
  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);
      setChatState((prev) => {
        const { nextState, expiredConversationIds } = pruneExpiredCasualMatches(
          prev,
          currentNow
        );
        if (expiredConversationIds.length > 0) {
          saveChatPersistence(nextState);
          setExpiredNotice(
            `${expiredConversationIds.length} inactive casual match expired after 48h and was wiped.`
          );
        }
        return nextState;
      });
    }, 30_000);

    return () => window.clearInterval(interval);
  }, []);

  const updateChatState = useCallback(
    (updater: (prev: ChatPersistenceState) => ChatPersistenceState) => {
      setChatState((prev) => {
        const next = updater(prev);
        saveChatPersistence(next);
        return next;
      });
    },
    []
  );

  const standardConversations: StandardConversationView[] = useMemo(
    () =>
      buildStandardConversationViews(
        currentUser,
        chatState,
        mockCampusCandidates,
        resolvePortraitAsset
      ),
    [currentUser, chatState]
  );

  const anonymousConversations: AnonymousConversationView[] = useMemo(
    () =>
      buildAnonymousConversationViews(
        currentUser,
        chatState,
        mockCampusCandidates,
        now,
        resolvePortraitAsset
      ),
    [currentUser, chatState, now]
  );

  const allConversations: AnyConversationView[] = useMemo(() => {
    const combined: AnyConversationView[] = [
      ...standardConversations,
      ...anonymousConversations,
    ];
    return combined.sort((a, b) => {
      const timeA =
        a.mode === "standard" ? a.lastInteractionAt : a.lastActivityAt;
      const timeB =
        b.mode === "standard" ? b.lastInteractionAt : b.lastActivityAt;
      return timeB - timeA;
    });
  }, [standardConversations, anonymousConversations]);

  const unreadSummary = useMemo(
    () => getUnreadSummary(standardConversations, anonymousConversations),
    [standardConversations, anonymousConversations]
  );

  const getConversationById = useCallback(
    (conversationId: string | undefined): AnyConversationView | null => {
      if (!conversationId) return null;
      return (
        standardConversations.find((c) => c.conversationId === conversationId) ??
        anonymousConversations.find(
          (c) => c.conversationId === conversationId
        ) ??
        null
      );
    },
    [standardConversations, anonymousConversations]
  );

  const markRead = useCallback(
    (mode: DatingMode, conversationId: string) => {
      updateChatState((prev) =>
        markConversationAsRead(prev, mode, conversationId)
      );
    },
    [updateChatState]
  );

  const sendMessage = useCallback(
    (mode: DatingMode, conversationId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return false;

      const currentSnapshot = chatStateRef.current;
      const targetExists =
        mode === "standard"
          ? Boolean(currentSnapshot.standard[conversationId])
          : Boolean(currentSnapshot.anonymous[conversationId]);
      if (!targetExists) return false;

      const sendNow = Date.now();
      setNow(sendNow);

      updateChatState((prev) =>
        sendUserMessage(
          prev,
          mode,
          conversationId,
          trimmed,
          currentUser,
          mockCampusCandidates,
          sendNow
        ).nextState
      );

      // Simulated delivery -> typing -> reply lifecycle
      const t1 = window.setTimeout(() => {
        updateChatState((prev) =>
          updateSentMessagesStatus(prev, mode, conversationId, "delivered")
        );
      }, 320);

      const t2 = window.setTimeout(() => {
        setTypingConversationId(conversationId);
      }, 650);

      const t3 = window.setTimeout(() => {
        const replyNow = Date.now();
        setNow(replyNow);
        setTypingConversationId((currentTyping) =>
          currentTyping === conversationId ? null : currentTyping
        );
        const isViewing = activeConvRef.current === conversationId;
        updateChatState((prev) =>
          appendSimulatedPeerReply(
            prev,
            mode,
            conversationId,
            trimmed,
            currentUser,
            mockCampusCandidates,
            isViewing,
            replyNow
          )
        );
      }, 1550);

      timersRef.current.push(t1, t2, t3);
      return true;
    },
    [currentUser, updateChatState]
  );

  const clearPendingRevealTimer = useCallback((conversationId: string) => {
    const existing = revealTimersRef.current[conversationId];
    if (existing) {
      window.clearTimeout(existing);
      delete revealTimersRef.current[conversationId];
    }
  }, []);

  const commitRevealAndCelebrate = useCallback(
    (conversationId: string) => {
      const commitNow = Date.now();
      const snapshot = chatStateRef.current;
      const committed = applyRevealTransition(snapshot, conversationId, (r) =>
        finalizeMutualReveal(r, commitNow)
      );
      if (!committed.ok) return;

      updateChatState((prev) =>
        applyRevealTransition(prev, conversationId, (r) =>
          finalizeMutualReveal(r, commitNow)
        ).nextState
      );

      const updatedViews = buildAnonymousConversationViews(
        currentUser,
        committed.nextState,
        mockCampusCandidates,
        commitNow,
        resolvePortraitAsset
      );
      const revealedView = updatedViews.find(
        (v) => v.conversationId === conversationId
      );

      if (
        revealedView &&
        revealedView.isRevealed &&
        revealedView.revealedIdentity &&
        activeConvRef.current === conversationId
      ) {
        setRevealCelebration({
          conversationId,
          alias: revealedView.alias,
          compatibilityScore: revealedView.compatibilityScore,
          sharedInterests: revealedView.sharedInterests,
          identity: revealedView.revealedIdentity,
        });
      }
    },
    [currentUser, updateChatState]
  );

  const scheduleMutualCommit = useCallback(
    (conversationId: string) => {
      clearPendingRevealTimer(conversationId);
      const commitTimer = window.setTimeout(() => {
        delete revealTimersRef.current[conversationId];
        commitRevealAndCelebrate(conversationId);
      }, 550);
      revealTimersRef.current[conversationId] = commitTimer;
    },
    [clearPendingRevealTimer, commitRevealAndCelebrate]
  );

  const requestReveal = useCallback(
    (conversationId: string) => {
      const snapshot = chatStateRef.current;
      const record = snapshot.anonymous[conversationId];
      if (!record) return false;

      const reqNow = Date.now();
      const previewTransition = requestRevealByMe(record.revealRequest, reqNow);
      if (!previewTransition.ok) return false;

      updateChatState(
        (prev) =>
          applyRevealTransition(prev, conversationId, (r) =>
            requestRevealByMe(r, reqNow)
          ).nextState
      );

      if (previewTransition.record.status === "mutual_pending") {
        scheduleMutualCommit(conversationId);
        return true;
      }

      // Simulated peer response after 3.2s unless user cancels or unmatches first
      clearPendingRevealTimer(conversationId);
      const timerId = window.setTimeout(() => {
        delete revealTimersRef.current[conversationId];
        const latest = chatStateRef.current.anonymous[conversationId];
        if (!latest || latest.revealRequest.status !== "requested_by_me") {
          return;
        }

        const respNow = Date.now();
        const shouldDecline = PEER_DECLINE_ANONYMOUS_IDS.has(latest.anonymousId);

        if (shouldDecline) {
          updateChatState(
            (prev) =>
              applyRevealTransition(prev, conversationId, (r) =>
                declineRevealByPeer(r, respNow)
              ).nextState
          );
          return;
        }

        updateChatState(
          (prev) =>
            applyRevealTransition(prev, conversationId, (r) =>
              acceptRevealByPeer(r, respNow)
            ).nextState
        );
        scheduleMutualCommit(conversationId);
      }, 3200);

      revealTimersRef.current[conversationId] = timerId;
      return true;
    },
    [clearPendingRevealTimer, scheduleMutualCommit, updateChatState]
  );

  const acceptIncomingReveal = useCallback(
    (conversationId: string) => {
      const snapshot = chatStateRef.current;
      const record = snapshot.anonymous[conversationId];
      if (!record) return false;

      const respNow = Date.now();
      const preview = acceptRevealByMe(record.revealRequest, respNow);
      if (!preview.ok) return false;

      updateChatState(
        (prev) =>
          applyRevealTransition(prev, conversationId, (r) =>
            acceptRevealByMe(r, respNow)
          ).nextState
      );

      if (preview.record.status === "mutual_pending") {
        scheduleMutualCommit(conversationId);
      }
      return true;
    },
    [scheduleMutualCommit, updateChatState]
  );

  const declineIncomingReveal = useCallback(
    (conversationId: string) => {
      clearPendingRevealTimer(conversationId);
      const respNow = Date.now();
      updateChatState(
        (prev) =>
          applyRevealTransition(prev, conversationId, (r) =>
            declineRevealByMe(r, respNow)
          ).nextState
      );
    },
    [clearPendingRevealTimer, updateChatState]
  );

  const cancelPendingReveal = useCallback(
    (conversationId: string) => {
      clearPendingRevealTimer(conversationId);
      const cancelNow = Date.now();
      updateChatState(
        (prev) =>
          applyRevealTransition(prev, conversationId, (r) =>
            cancelMyRevealRequest(r, cancelNow)
          ).nextState
      );
    },
    [clearPendingRevealTimer, updateChatState]
  );

  const openRevealCelebrationFor = useCallback(
    (view: AnonymousConversationView) => {
      if (!view.isRevealed || !view.revealedIdentity) return;
      setRevealCelebration({
        conversationId: view.conversationId,
        alias: view.alias,
        compatibilityScore: view.compatibilityScore,
        sharedInterests: view.sharedInterests,
        identity: view.revealedIdentity,
      });
    },
    []
  );

  const unmatchAndWipe = useCallback(
    (conversationId: string) => {
      clearPendingRevealTimer(conversationId);
      const targetAnonId =
        chatStateRef.current.anonymous[conversationId]?.anonymousId ?? null;

      updateChatState((prev) =>
        unmatchAndWipeAnonymous(prev, conversationId).nextState
      );

      if (targetAnonId) {
        const discovery = loadDiscoveryPersistence();
        const nextDiscovery = {
          ...discovery,
          anonymous: {
            likedKeys: discovery.anonymous.likedKeys.filter(
              (k) => k !== targetAnonId
            ),
            passedKeys: discovery.anonymous.passedKeys.filter(
              (k) => k !== targetAnonId
            ),
            matchedKeys: discovery.anonymous.matchedKeys.filter(
              (k) => k !== targetAnonId
            ),
          },
        };
        saveDiscoveryPersistence(nextDiscovery);
      }
    },
    [clearPendingRevealTimer, updateChatState]
  );

  const resetDemoChats = useCallback(() => {
    for (const id of Object.values(revealTimersRef.current)) {
      window.clearTimeout(id);
    }
    revealTimersRef.current = {};
    const freshNow = Date.now();
    setNow(freshNow);
    setRevealCelebration(null);
    setExpiredNotice(null);
    const base = createInitialChatState(freshNow);
    const discovery = loadDiscoveryPersistence();
    const synced = syncDiscoveryMatchesIntoChat(base, discovery, freshNow);
    saveChatPersistence(synced);
    setChatState(synced);
  }, []);

  return {
    standardConversations,
    anonymousConversations,
    allConversations,
    unreadSummary,
    getConversationById,
    typingConversationId,
    expiredNotice,
    dismissExpiredNotice: () => setExpiredNotice(null),
    markRead,
    sendMessage,
    unmatchAndWipe,
    requestReveal,
    acceptIncomingReveal,
    declineIncomingReveal,
    cancelPendingReveal,
    revealCelebration,
    dismissRevealCelebration: () => setRevealCelebration(null),
    openRevealCelebrationFor,
    resetDemoChats,
  };
}
