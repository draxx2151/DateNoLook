import { useCallback, useEffect, useMemo, useState } from "react";
import { mockCampusCandidates } from "../data/mockCampusUsers";
import { resolvePortraitAsset } from "../data/portraitAssets";
import { loadOnboardingState } from "../services/onboardingService";
import {
  buildAnonymousDiscoveryDeck,
  buildDiscoveryCurrentUser,
  buildStandardDiscoveryDeck,
  createEmptyModeDiscoveryState,
  defaultDiscoveryFilters,
  isMutualMatchOnLike,
  loadDiscoveryPersistence,
  saveDiscoveryPersistence,
} from "../services/discoveryService";
import type {
  AnonymousDiscoveryProfile,
  DiscoveryFilters,
  DualModeDiscoveryPersistence,
  MatchCelebrationData,
  StandardDiscoveryProfile,
} from "../types/discovery";
import type { DatingMode } from "../types/privacy";

export function useDiscoveryDeck() {
  const [onboarding] = useState(() => loadOnboardingState());
  const currentUser = useMemo(
    () => buildDiscoveryCurrentUser(onboarding),
    [onboarding]
  );

  const [persistence, setPersistence] = useState<DualModeDiscoveryPersistence>(
    () => loadDiscoveryPersistence()
  );
  const [standardFilters, setStandardFilters] = useState<DiscoveryFilters>(
    defaultDiscoveryFilters
  );
  const [anonymousFilters, setAnonymousFilters] = useState<DiscoveryFilters>(
    defaultDiscoveryFilters
  );
  const [isLoadingDeck, setIsLoadingDeck] = useState(true);
  const [matchCelebration, setMatchCelebration] =
    useState<MatchCelebrationData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoadingDeck(false), 260);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const updatePersistence = useCallback(
    (
      updater: (
        prev: DualModeDiscoveryPersistence
      ) => DualModeDiscoveryPersistence
    ) => {
      setPersistence((prev) => {
        const next = updater(prev);
        saveDiscoveryPersistence(next);
        return next;
      });
    },
    []
  );

  const activeMode = persistence.activeMode;

  const setActiveMode = useCallback(
    (mode: DatingMode) => {
      setToastMessage(null);
      updatePersistence((prev) => ({
        ...prev,
        activeMode: mode,
      }));
    },
    [updatePersistence]
  );

  const standardDeck = useMemo(
    () =>
      buildStandardDiscoveryDeck(
        currentUser,
        mockCampusCandidates,
        standardFilters,
        persistence.standard,
        resolvePortraitAsset
      ),
    [currentUser, standardFilters, persistence.standard]
  );

  const anonymousDeck = useMemo(
    () =>
      buildAnonymousDiscoveryDeck(
        currentUser,
        mockCampusCandidates,
        anonymousFilters,
        persistence.anonymous,
        resolvePortraitAsset
      ),
    [currentUser, anonymousFilters, persistence.anonymous]
  );

  const activeFilters =
    activeMode === "standard" ? standardFilters : anonymousFilters;

  const updateActiveFilters = useCallback(
    (patch: Partial<DiscoveryFilters>) => {
      if (activeMode === "standard") {
        setStandardFilters((prev) => ({ ...prev, ...patch }));
      } else {
        setAnonymousFilters((prev) => ({ ...prev, ...patch }));
      }
    },
    [activeMode]
  );

  const resetActiveFilters = useCallback(() => {
    if (activeMode === "standard") {
      setStandardFilters(defaultDiscoveryFilters);
    } else {
      setAnonymousFilters(defaultDiscoveryFilters);
    }
  }, [activeMode]);

  const handleLikeStandard = useCallback(
    (profile: StandardDiscoveryProfile) => {
      const matched = isMutualMatchOnLike(
        "standard",
        profile.id,
        mockCampusCandidates
      );

      updatePersistence((prev) => {
        const current = prev.standard;
        const likedKeys = current.likedKeys.includes(profile.id)
          ? current.likedKeys
          : [...current.likedKeys, profile.id];
        const matchedKeys =
          matched && !current.matchedKeys.includes(profile.id)
            ? [...current.matchedKeys, profile.id]
            : current.matchedKeys;
        return {
          ...prev,
          standard: {
            ...current,
            likedKeys,
            matchedKeys,
          },
        };
      });

      if (matched) {
        setMatchCelebration({
          mode: "standard",
          targetKey: profile.id,
          displayName: profile.firstName,
          subtitle: `${profile.department} · ${profile.graduationYear}`,
          compatibilityScore: profile.compatibilityScore,
          sharedInterests: profile.sharedInterests,
          isAnonymous: false,
          avatarUrl: profile.photoUrl,
        });
        setToastMessage(`Mutual match with ${profile.firstName}!`);
      } else {
        setToastMessage(`Sent a Standard like to ${profile.firstName}.`);
      }
    },
    [updatePersistence]
  );

  const handleLikeAnonymous = useCallback(
    (profile: AnonymousDiscoveryProfile) => {
      const matched = isMutualMatchOnLike(
        "anonymous",
        profile.anonymousId,
        mockCampusCandidates
      );

      updatePersistence((prev) => {
        const current = prev.anonymous;
        const likedKeys = current.likedKeys.includes(profile.anonymousId)
          ? current.likedKeys
          : [...current.likedKeys, profile.anonymousId];
        const matchedKeys =
          matched && !current.matchedKeys.includes(profile.anonymousId)
            ? [...current.matchedKeys, profile.anonymousId]
            : current.matchedKeys;
        return {
          ...prev,
          anonymous: {
            ...current,
            likedKeys,
            matchedKeys,
          },
        };
      });

      if (matched) {
        setMatchCelebration({
          mode: "anonymous",
          targetKey: profile.anonymousId,
          displayName: profile.alias,
          subtitle: profile.vibeTags.slice(0, 2).join(" · "),
          compatibilityScore: profile.compatibilityScore,
          sharedInterests: profile.sharedInterests,
          isAnonymous: true,
          avatarUrl: profile.blurredPreviewUrl,
        });
        setToastMessage(`Mutual spark with ${profile.alias}!`);
      } else {
        setToastMessage(`Sent an anonymous spark to ${profile.alias}.`);
      }
    },
    [updatePersistence]
  );

  const handlePass = useCallback(
    (mode: DatingMode, targetKey: string) => {
      updatePersistence((prev) => {
        const current = prev[mode];
        if (current.passedKeys.includes(targetKey)) return prev;
        return {
          ...prev,
          [mode]: {
            ...current,
            passedKeys: [...current.passedKeys, targetKey],
          },
        };
      });
    },
    [updatePersistence]
  );

  const resetModeDeck = useCallback(
    (mode: DatingMode) => {
      updatePersistence((prev) => ({
        ...prev,
        [mode]: createEmptyModeDiscoveryState(),
      }));
      setToastMessage(
        mode === "standard"
          ? "Standard Dating deck refreshed."
          : "Anonymous Casual deck refreshed."
      );
    },
    [updatePersistence]
  );

  return {
    onboarding,
    currentUser,
    activeMode,
    setActiveMode,
    isLoadingDeck,
    standardDeck,
    anonymousDeck,
    standardState: persistence.standard,
    anonymousState: persistence.anonymous,
    activeFilters,
    updateActiveFilters,
    resetActiveFilters,
    handleLikeStandard,
    handleLikeAnonymous,
    handlePass,
    resetModeDeck,
    matchCelebration,
    dismissMatchCelebration: () => setMatchCelebration(null),
    toastMessage,
    dismissToast: () => setToastMessage(null),
  };
}
