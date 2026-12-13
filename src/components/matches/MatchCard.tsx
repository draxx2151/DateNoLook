import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  VenetianMask,
} from "lucide-react";
import { appRoutes } from "../../config/navigation";
import { formatRemainingCasualTime } from "../../services/casualExpiryService";
import type { AnyConversationView } from "../../types/chat";

interface MatchCardProps {
  conversation: AnyConversationView;
}

function formatRelativeTime(timestamp: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - timestamp) / 60_000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function MatchCard({ conversation }: MatchCardProps) {
  const isStandard = conversation.mode === "standard";
  const targetUrl = `${appRoutes.chatBase}/${conversation.conversationId}`;

  if (isStandard) {
    return (
      <Link
        to={targetUrl}
        className="group block overflow-hidden rounded-[var(--radius-card)] border border-lavender-200/80 bg-surface shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-lavender-300 hover:shadow-[var(--shadow-lift)]"
      >
        <div className="relative h-44 w-full overflow-hidden bg-warm-cream">
          <img
            src={conversation.photoUrl}
            alt={`${conversation.firstName}, ${conversation.department}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/10 to-transparent" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-0.5 text-[11px] font-semibold text-lavender-700 backdrop-blur-xs">
              <Sparkles className="h-3 w-3 text-blush-500" />
              {conversation.compatibilityScore}%
            </span>
            {conversation.unreadCount > 0 && (
              <span className="rounded-full bg-blush-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {conversation.unreadCount} new
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
            <div className="flex items-center gap-1.5">
              <p className="font-serif text-2xl font-semibold leading-none">
                {conversation.firstName}
              </p>
              {conversation.isOnline && (
                <span
                  aria-label="Online"
                  className="h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white/50"
                />
              )}
            </div>
            <p className="mt-1 text-[11px] text-white/85 truncate">
              {formatRelativeTime(conversation.lastInteractionAt)}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  // Revealed Anonymous Match Card (only after explicit mutual consent)
  if (conversation.isRevealed && conversation.revealedIdentity) {
    const revealed = conversation.revealedIdentity;
    return (
      <Link
        to={targetUrl}
        data-revealed-match={conversation.conversationId}
        className="group block overflow-hidden rounded-[var(--radius-card)] border border-lavender-300 bg-surface shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-lavender-400 hover:shadow-[var(--shadow-lift)]"
      >
        <div className="relative h-44 w-full overflow-hidden bg-lavender-100">
          <img
            src={revealed.photoUrl}
            alt={`${revealed.firstName}, ${revealed.department}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/10 to-transparent" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-lavender-600/95 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
              <CheckCircle2 className="h-3 w-3" />
              <span>Revealed</span>
            </span>

            {conversation.unreadCount > 0 ? (
              <span className="rounded-full bg-blush-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {conversation.unreadCount} new
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface/90 px-2 py-0.5 text-[11px] font-semibold text-lavender-700">
                {conversation.compatibilityScore}%
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
            <p className="font-serif text-2xl font-semibold leading-none">
              {revealed.firstName}
            </p>
            <p className="mt-1 text-[11px] text-white/85 truncate">
              {revealed.department} · {revealed.graduationYear}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  // Veiled Anonymous Casual Match Card
  const hasIncomingRequest =
    conversation.revealRequest.status === "requested_by_them";

  return (
    <Link
      to={targetUrl}
      data-anonymous-match={conversation.anonymousId}
      className="group block overflow-hidden rounded-[var(--radius-card)] border border-lavender-400/40 bg-gradient-to-br from-[#2b1f44] via-[#372659] to-[#4a2b4d] text-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="relative h-44 w-full overflow-hidden bg-lavender-900">
        <img
          src={conversation.blurredPreviewUrl}
          alt="Blurred anonymous campus match"
          className="h-full w-full scale-125 object-cover blur-2xl brightness-95 select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2b1f44] via-[#2b1f44]/35 to-lavender-900/30 backdrop-blur-md" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-blush-200" />
            {conversation.compatibilityScore}%
          </span>

          {hasIncomingRequest ? (
            <span className="rounded-full bg-blush-400 px-2 py-0.5 text-[10px] font-bold text-ink-900">
              Reveal request
            </span>
          ) : (
            conversation.unreadCount > 0 && (
              <span className="rounded-full bg-blush-400 px-2 py-0.5 text-[10px] font-bold text-ink-900">
                {conversation.unreadCount} new
              </span>
            )
          )}
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <VenetianMask className="h-7 w-7 text-blush-200/80" />
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 space-y-1">
          <p className="font-serif text-2xl font-semibold leading-none text-white">
            {conversation.alias}
          </p>
          <p
            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
              conversation.isExpiryWarning ? "text-blush-200" : "text-lavender-200"
            }`}
          >
            {conversation.isExpiryWarning ? (
              <AlertTriangle className="h-3 w-3 shrink-0" />
            ) : (
              <Clock className="h-3 w-3 shrink-0" />
            )}
            <span>{formatRemainingCasualTime(conversation.remainingMs)}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
