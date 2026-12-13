import { EyeOff, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { appRoutes } from "../../config/navigation";
import type { DatingMode } from "../../types/privacy";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

type EmptyVariant =
  | "loading"
  | "no_mutually_visible"
  | "no_filter_matches"
  | "deck_exhausted";

interface DiscoveryEmptyStateProps {
  variant: EmptyVariant;
  mode: DatingMode;
  onResetFilters?: () => void;
  onResetDeck?: () => void;
  onSwitchMode?: (mode: DatingMode) => void;
}

export function DiscoveryEmptyState({
  variant,
  mode,
  onResetFilters,
  onResetDeck,
  onSwitchMode,
}: DiscoveryEmptyStateProps) {
  const otherMode: DatingMode = mode === "standard" ? "anonymous" : "standard";

  if (variant === "loading") {
    return (
      <Card className="overflow-hidden p-0 animate-pulse">
        <div className="h-80 w-full bg-lavender-100/80" />
        <div className="p-7 space-y-4">
          <div className="h-6 w-2/3 rounded-full bg-lavender-100" />
          <div className="h-4 w-full rounded-full bg-ink-100" />
          <div className="h-20 w-full rounded-2xl bg-lavender-50" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-12 rounded-full bg-ink-100" />
            <div className="h-12 rounded-full bg-lavender-200" />
          </div>
        </div>
      </Card>
    );
  }

  if (variant === "no_mutually_visible") {
    return (
      <Card className="p-8 sm:p-11 text-center space-y-5">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-blush-500">
          <EyeOff className="h-6 w-6" />
        </span>
        <div className="space-y-2">
          <h2 className="font-serif text-3xl font-semibold text-ink-900">
            No mutually visible peers in{" "}
            {mode === "standard" ? "Standard" : "Anonymous"} Mode.
          </h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-500">
            Your active two-way department or graduation-batch privacy rules (or
            peers&apos; rules) currently hide all sample candidates in this mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button to={appRoutes.onboarding} variant="primary" size="md">
            Adjust Privacy Blockers
          </Button>
          {onSwitchMode && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => onSwitchMode(otherMode)}
            >
              Try {otherMode === "standard" ? "Standard" : "Anonymous"} Mode
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (variant === "no_filter_matches") {
    return (
      <Card className="p-8 sm:p-11 text-center space-y-5">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
          <SlidersHorizontal className="h-6 w-6" />
        </span>
        <div className="space-y-2">
          <h2 className="font-serif text-3xl font-semibold text-ink-900">
            No profiles match these filters.
          </h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-500">
            Broaden your age range, compatibility threshold, or shared interests
            to bring mutually visible peers back into view.
          </p>
        </div>
        {onResetFilters && (
          <Button type="button" variant="primary" size="md" onClick={onResetFilters}>
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </Button>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-8 sm:p-11 text-center space-y-5">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
        <Sparkles className="h-6 w-6" />
      </span>
      <div className="space-y-2">
        <h2 className="font-serif text-3xl font-semibold text-ink-900">
          You&apos;ve seen everyone in{" "}
          {mode === "standard" ? "Standard" : "Anonymous"} Mode.
        </h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-500">
          Your likes and passes stay saved locally for this mode. Switch modes or
          refresh this deck to explore again.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {onResetDeck && (
          <Button type="button" variant="primary" size="md" onClick={onResetDeck}>
            <RotateCcw className="h-4 w-4" />
            <span>Refresh {mode === "standard" ? "Standard" : "Anonymous"} Deck</span>
          </Button>
        )}
        {onSwitchMode && (
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => onSwitchMode(otherMode)}
          >
            Switch to {otherMode === "standard" ? "Standard" : "Anonymous"} Mode
          </Button>
        )}
      </div>
    </Card>
  );
}
