import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, MessageCircleHeart, ShieldCheck, Sparkles, VenetianMask } from "lucide-react";
import { Link } from "react-router-dom";
import { campusConfig } from "../config/campus";
import { appRoutes } from "../config/navigation";
import { useDiscoveryDeck } from "../hooks/useDiscoveryDeck";
import type {
  AnonymousDiscoveryProfile,
  StandardDiscoveryProfile,
} from "../types/discovery";
import { Badge } from "../components/ui/Badge";
import { Container } from "../components/ui/Container";
import { ModeSwitcher } from "../components/discovery/ModeSwitcher";
import { DiscoveryFiltersPanel } from "../components/discovery/DiscoveryFiltersPanel";
import { StandardProfileCard } from "../components/discovery/StandardProfileCard";
import { AnonymousProfileCard } from "../components/discovery/AnonymousProfileCard";
import { ProfileDetailModal } from "../components/discovery/ProfileDetailModal";
import { MatchCelebrationModal } from "../components/discovery/MatchCelebrationModal";
import { DiscoveryEmptyState } from "../components/discovery/DiscoveryEmptyState";

export function DiscoverPage() {
  const {
    activeMode,
    setActiveMode,
    isLoadingDeck,
    standardDeck,
    anonymousDeck,
    standardState,
    anonymousState,
    activeFilters,
    updateActiveFilters,
    resetActiveFilters,
    handleLikeStandard,
    handleLikeAnonymous,
    handlePass,
    resetModeDeck,
    matchCelebration,
    dismissMatchCelebration,
    toastMessage,
  } = useDiscoveryDeck();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [inspectStandard, setInspectStandard] =
    useState<StandardDiscoveryProfile | null>(null);
  const [inspectAnonymous, setInspectAnonymous] =
    useState<AnonymousDiscoveryProfile | null>(null);

  const isStandard = activeMode === "standard";
  const currentDeck = isStandard ? standardDeck : anonymousDeck;
  const activeModeState = isStandard ? standardState : anonymousState;

  const topStandard = standardDeck.profiles[0] ?? null;
  const topAnonymous = anonymousDeck.profiles[0] ?? null;

  const emptyVariant = isLoadingDeck
    ? "loading"
    : currentDeck.totalMutuallyVisible === 0
    ? "no_mutually_visible"
    : currentDeck.unseenMutuallyVisible === 0
    ? "deck_exhausted"
    : currentDeck.profiles.length === 0
    ? "no_filter_matches"
    : null;

  return (
    <section className="relative min-h-[calc(100vh-4.5rem)] overflow-x-clip py-8 sm:py-12">
      {/* Subtle mode-specific ambient atmosphere */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[660px] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500 ${
          isStandard
            ? "bg-gradient-to-tr from-lavender-200/45 via-blush-100/40 to-transparent"
            : "bg-gradient-to-tr from-lavender-400/35 via-blush-300/30 to-transparent"
        }`}
      />

      <Container>
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Discovery Header & Mode Switcher */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={isStandard ? "lavender" : "blush"}>
                  {isStandard ? (
                    <Sparkles className="h-3.5 w-3.5" />
                  ) : (
                    <VenetianMask className="h-3.5 w-3.5" />
                  )}
                  <span>{campusConfig.shortName} Discovery</span>
                </Badge>

                <Link
                  to={appRoutes.onboarding}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-lavender-700 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-lavender-600" />
                  <span>Privacy Rules</span>
                </Link>

                <Link
                  to={appRoutes.matches}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-lavender-700 transition-colors"
                >
                  <MessageCircleHeart className="h-3.5 w-3.5 text-blush-500" />
                  <span>Matches</span>
                </Link>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
                {isStandard ? "Standard Campus Dating" : "Anonymous Casual Mode"}
              </h1>
            </div>

            <ModeSwitcher
              activeMode={activeMode}
              onChangeMode={(mode) => {
                setInspectStandard(null);
                setInspectAnonymous(null);
                setActiveMode(mode);
              }}
              standardCount={standardDeck.profiles.length}
              anonymousCount={anonymousDeck.profiles.length}
            />
          </div>

          {/* Discovery Status & Filters */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
              <p className="font-medium">
                {currentDeck.profiles.length > 0 ? (
                  <>
                    <strong className="font-semibold text-ink-900 tabular-nums">
                      {currentDeck.profiles.length}
                    </strong>{" "}
                    {currentDeck.profiles.length === 1 ? "profile" : "profiles"}{" "}
                    ready ·{" "}
                    <span className="tabular-nums">
                      {currentDeck.totalMutuallyVisible}
                    </span>{" "}
                    mutually visible
                  </>
                ) : (
                  <span>
                    {currentDeck.totalMutuallyVisible} mutually visible in{" "}
                    {isStandard ? "Standard" : "Anonymous"} Mode
                  </span>
                )}
              </p>

              <p className="inline-flex items-center gap-3 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 text-blush-500" />
                  {activeModeState.likedKeys.length} liked
                </span>
                <span>·</span>
                <span>{activeModeState.matchedKeys.length} matches</span>
              </p>
            </div>

            <DiscoveryFiltersPanel
              open={filtersOpen}
              onToggleOpen={() => setFiltersOpen((prev) => !prev)}
              mode={activeMode}
              filters={activeFilters}
              onUpdateFilters={updateActiveFilters}
              onResetFilters={resetActiveFilters}
            />
          </div>

          {/* Centered Discovery Card Stage */}
          <div className="mx-auto w-full max-w-lg pt-1">
            <AnimatePresence mode="wait">
              {emptyVariant ? (
                <motion.div
                  key={`empty-${activeMode}-${emptyVariant}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <DiscoveryEmptyState
                    variant={emptyVariant}
                    mode={activeMode}
                    onResetFilters={resetActiveFilters}
                    onResetDeck={() => resetModeDeck(activeMode)}
                    onSwitchMode={setActiveMode}
                  />
                </motion.div>
              ) : isStandard && topStandard ? (
                <StandardProfileCard
                  key={`std-${topStandard.id}`}
                  profile={topStandard}
                  onLike={() => handleLikeStandard(topStandard)}
                  onPass={() => handlePass("standard", topStandard.id)}
                  onInspect={() => setInspectStandard(topStandard)}
                />
              ) : !isStandard && topAnonymous ? (
                <AnonymousProfileCard
                  key={`anon-${topAnonymous.anonymousId}`}
                  profile={topAnonymous}
                  onLike={() => handleLikeAnonymous(topAnonymous)}
                  onPass={() => handlePass("anonymous", topAnonymous.anonymousId)}
                  onInspect={() => setInspectAnonymous(topAnonymous)}
                />
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </Container>

      {/* Profile Detail Modal */}
      <ProfileDetailModal
        target={
          inspectStandard
            ? { mode: "standard", profile: inspectStandard }
            : inspectAnonymous
            ? { mode: "anonymous", profile: inspectAnonymous }
            : null
        }
        onClose={() => {
          setInspectStandard(null);
          setInspectAnonymous(null);
        }}
        onLike={() => {
          if (inspectStandard) handleLikeStandard(inspectStandard);
          if (inspectAnonymous) handleLikeAnonymous(inspectAnonymous);
        }}
        onPass={() => {
          if (inspectStandard) handlePass("standard", inspectStandard.id);
          if (inspectAnonymous)
            handlePass("anonymous", inspectAnonymous.anonymousId);
        }}
      />

      {/* Match Celebration Modal */}
      <MatchCelebrationModal
        match={matchCelebration}
        onDismiss={dismissMatchCelebration}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-lavender-200 bg-ink-900/95 px-5 py-2.5 text-xs font-medium text-white shadow-[var(--shadow-lift)] backdrop-blur-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
