import {
  Check,
  CheckCircle2,
  Clock,
  EyeOff,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import type {
  RevealedIdentityPayload,
  RevealRequestRecord,
} from "../../types/chat";

interface RevealRequestBannerProps {
  alias: string;
  revealRequest: RevealRequestRecord;
  revealedIdentity: RevealedIdentityPayload | null;
  onOpenRequestConfirm: () => void;
  onAcceptIncoming: () => void;
  onDeclineIncoming: () => void;
  onCancelMyRequest: () => void;
  onViewRevealCard?: () => void;
}

export function RevealRequestBanner({
  alias,
  revealRequest,
  revealedIdentity,
  onOpenRequestConfirm,
  onAcceptIncoming,
  onDeclineIncoming,
  onCancelMyRequest,
  onViewRevealCard,
}: RevealRequestBannerProps) {
  const { status } = revealRequest;

  if (status === "revealed" && revealedIdentity) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-lavender-200 bg-gradient-to-r from-lavender-50 via-warm-white to-blush-50 px-4 py-2.5 sm:px-6 text-xs"
      >
        <span className="inline-flex items-center gap-2 font-medium text-ink-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-lavender-600" />
          <span>
            Identities revealed by mutual consent ·{" "}
            <strong className="font-semibold text-ink-900">
              {revealedIdentity.firstName}
            </strong>{" "}
            ({revealedIdentity.department})
          </span>
        </span>

        {onViewRevealCard && (
          <button
            type="button"
            onClick={onViewRevealCard}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-lavender-200 bg-surface px-3 py-1 text-[11px] font-semibold text-lavender-700 hover:bg-lavender-50"
          >
            <Sparkles className="h-3 w-3 text-blush-500" />
            <span>View Reveal Card</span>
          </button>
        )}
      </div>
    );
  }

  if (status === "mutual_pending") {
    return (
      <div
        role="status"
        className="flex items-center gap-2 border-b border-lavender-200 bg-lavender-50/90 px-4 py-2.5 sm:px-6 text-xs font-medium text-lavender-800"
      >
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-lavender-600" />
        <span>Both consented — unveiling identities together…</span>
      </div>
    );
  }

  if (status === "requested_by_them") {
    return (
      <div
        role="region"
        aria-label="Incoming identity reveal request"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-blush-200 bg-gradient-to-r from-blush-50 via-warm-white to-lavender-50 px-4 py-3 sm:px-6"
      >
        <div className="flex items-start gap-2.5 text-xs text-ink-800">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-500">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div className="space-y-0.5">
            <p className="font-semibold text-ink-900">
              {alias} requested an identity reveal
            </p>
            <p className="text-[11px] text-ink-500">
              Accept to reveal both profiles simultaneously, or decline to stay
              veiled.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDeclineIncoming}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink-200 bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-100"
          >
            <X className="h-3.5 w-3.5" />
            <span>Decline</span>
          </button>
          <button
            type="button"
            onClick={onAcceptIncoming}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-lavender-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-lavender-700"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Accept Reveal</span>
          </button>
        </div>
      </div>
    );
  }

  if (status === "requested_by_me") {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-lavender-200 bg-lavender-50/85 px-4 py-2.5 sm:px-6 text-xs text-lavender-800"
      >
        <span className="inline-flex items-center gap-2 font-medium">
          <Clock className="h-3.5 w-3.5 text-lavender-600 animate-pulse" />
          <span>
            Waiting for mutual consent from {alias} — identities remain veiled.
          </span>
        </span>

        <button
          type="button"
          onClick={onCancelMyRequest}
          className="cursor-pointer rounded-full border border-lavender-300 bg-surface px-3 py-1 text-[11px] font-semibold text-ink-700 hover:bg-blush-50 hover:text-blush-500"
        >
          Cancel Request
        </button>
      </div>
    );
  }

  if (status === "declined") {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-200/75 bg-warm-cream/80 px-4 py-2.5 sm:px-6 text-xs text-ink-600"
      >
        <span className="inline-flex items-center gap-2">
          <EyeOff className="h-3.5 w-3.5 text-ink-400 shrink-0" />
          <span>
            Reveal request declined — both identities remain completely hidden.
          </span>
        </span>
      </div>
    );
  }

  if (status === "cancelled") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-lavender-50/45 px-4 py-2.5 sm:px-6">
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
          <EyeOff className="h-3.5 w-3.5 text-lavender-600 shrink-0" />
          <span>Reveal request cancelled — identities remain veiled.</span>
        </span>

        <button
          type="button"
          onClick={onOpenRequestConfirm}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lavender-300 bg-surface px-3.5 py-1 text-xs font-semibold text-lavender-700 shadow-2xs transition-colors hover:bg-lavender-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-blush-500" />
          <span>Request Identity Reveal</span>
        </button>
      </div>
    );
  }

  // status === "none"
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-lavender-50/45 px-4 py-2.5 sm:px-6">
      <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
        <EyeOff className="h-3.5 w-3.5 text-lavender-600 shrink-0" />
        <span>Both identities stay hidden until mutual reveal consent.</span>
      </span>

      <button
        type="button"
        onClick={onOpenRequestConfirm}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lavender-300 bg-surface px-3.5 py-1 text-xs font-semibold text-lavender-700 shadow-2xs transition-colors hover:bg-lavender-50"
      >
        <Sparkles className="h-3.5 w-3.5 text-blush-500" />
        <span>Request Identity Reveal</span>
      </button>
    </div>
  );
}
