import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Sparkles,
  VenetianMask,
} from "lucide-react";
import { appRoutes } from "../../config/navigation";
import { formatRemainingCasualTime } from "../../services/casualExpiryService";
import { formatMessageTimestamp } from "../../services/chatService";
import type { AnyConversationView } from "../../types/chat";

interface ConversationListItemProps {
  conversation: AnyConversationView;
  active?: boolean;
}

export function ConversationListItem({
  conversation,
  active = false,
}: ConversationListItemProps) {
  const isStandard = conversation.mode === "standard";
  const isAnonRevealed =
    !isStandard &&
    conversation.isRevealed &&
    conversation.revealedIdentity !== null;
  const revealedIdentity = !isStandard ? conversation.revealedIdentity : null;

  const lastMessage =
    conversation.messages[conversation.messages.length - 1] ?? null;
  const displayTime = lastMessage
    ? formatMessageTimestamp(lastMessage.timestamp)
    : "New match";

  const targetUrl = `${appRoutes.chatBase}/${conversation.conversationId}`;
  const displayName = isStandard
    ? conversation.firstName
    : isAnonRevealed && revealedIdentity
    ? revealedIdentity.firstName
    : conversation.alias;

  const hasIncomingReveal =
    !isStandard &&
    !isAnonRevealed &&
    conversation.revealRequest.status === "requested_by_them";

  return (
    <Link
      to={targetUrl}
      className={`flex items-center gap-3.5 rounded-2xl border p-3.5 sm:p-4 transition-all ${
        active
          ? "border-lavender-400 bg-lavender-50/90 shadow-xs"
          : "border-ink-200/75 bg-surface/95 hover:border-lavender-300 hover:bg-lavender-50/45"
      }`}
    >
      {/* Avatar */}
      <div className="relative h-14 w-14 shrink-0">
        <div className="h-14 w-14 overflow-hidden rounded-2xl border border-lavender-200 bg-lavender-100">
          {isStandard ? (
            <img
              src={conversation.photoUrl}
              alt={`${conversation.firstName} avatar`}
              className="h-full w-full object-cover"
            />
          ) : isAnonRevealed && revealedIdentity ? (
            <img
              src={revealedIdentity.photoUrl}
              alt={`${revealedIdentity.firstName} avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={conversation.blurredPreviewUrl}
              alt="Blurred anonymous avatar"
              className="h-full w-full scale-125 object-cover blur-xl brightness-95 select-none pointer-events-none"
            />
          )}
        </div>

        {/* Simulated activity dot */}
        {(isStandard ? conversation.isOnline : conversation.isActiveRecently) && (
          <span
            aria-label={isStandard ? "Online" : "Active recently"}
            className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${
              isStandard || isAnonRevealed ? "bg-emerald-400" : "bg-blush-400"
            }`}
          />
        )}
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate font-serif text-xl font-semibold text-ink-900">
              {displayName}
            </h3>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isStandard
                  ? "bg-lavender-100 text-lavender-700"
                  : isAnonRevealed
                  ? "bg-lavender-600 text-white"
                  : "bg-blush-100 text-blush-500"
              }`}
            >
              {isStandard ? (
                <>
                  <HeartHandshake className="h-2.5 w-2.5" />
                  <span>Standard</span>
                </>
              ) : isAnonRevealed ? (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  <span>Revealed</span>
                </>
              ) : (
                <>
                  <VenetianMask className="h-2.5 w-2.5" />
                  <span>Casual</span>
                </>
              )}
            </span>
          </div>

          <span className="shrink-0 text-[11px] font-medium text-ink-400 tabular-nums">
            {displayTime}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <p
            className={`truncate text-xs sm:text-sm ${
              conversation.unreadCount > 0 || hasIncomingReveal
                ? "font-semibold text-ink-900"
                : "text-ink-500"
            }`}
          >
            {lastMessage
              ? `${lastMessage.sender === "self" ? "You: " : ""}${lastMessage.text}`
              : isStandard || isAnonRevealed
              ? "Say hello and spark a conversation"
              : "48h casual window open — break the ice"}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            {hasIncomingReveal && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-semibold text-blush-500">
                <Sparkles className="h-2.5 w-2.5" />
                Reveal request
              </span>
            )}

            {!isStandard && !isAnonRevealed && !hasIncomingReveal && (
              <span
                className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  conversation.isExpiryWarning
                    ? "bg-blush-100 text-blush-500"
                    : "bg-lavender-50 text-lavender-700"
                }`}
              >
                {conversation.isExpiryWarning ? (
                  <AlertTriangle className="h-2.5 w-2.5" />
                ) : (
                  <Clock className="h-2.5 w-2.5" />
                )}
                {formatRemainingCasualTime(conversation.remainingMs)}
              </span>
            )}

            {conversation.unreadCount > 0 && (
              <span
                aria-label={`${conversation.unreadCount} unread messages`}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lavender-600 px-1.5 text-[11px] font-bold text-white"
              >
                {conversation.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
