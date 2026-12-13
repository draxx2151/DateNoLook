import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Send,
  Sparkles,
  Trash2,
  VenetianMask,
} from "lucide-react";
import { appRoutes } from "../config/navigation";
import { useMatchesAndChat } from "../hooks/useMatchesAndChat";
import { formatRemainingCasualTime } from "../services/casualExpiryService";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";
import { ConversationListItem } from "../components/matches/ConversationListItem";
import { ChatMessageList } from "../components/chat/ChatMessageList";
import { RevealRequestBanner } from "../components/chat/RevealRequestBanner";
import { RevealConfirmationModal } from "../components/chat/RevealConfirmationModal";
import { MutualRevealModal } from "../components/chat/MutualRevealModal";
import { UnmatchWipeModal } from "../components/chat/UnmatchWipeModal";

export function ChatPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  const {
    allConversations,
    getConversationById,
    typingConversationId,
    markRead,
    sendMessage,
    unmatchAndWipe,
    requestReveal,
    acceptIncomingReveal,
    declineIncomingReveal,
    cancelPendingReveal,
    revealCelebration,
    dismissRevealCelebration,
    openRevealCelebrationFor,
  } = useMatchesAndChat(conversationId);

  const [draft, setDraft] = useState("");
  const [unmatchModalOpen, setUnmatchModalOpen] = useState(false);
  const [revealConfirmOpen, setRevealConfirmOpen] = useState(false);

  const conversation = getConversationById(conversationId);

  useEffect(() => {
    if (conversation && conversation.unreadCount > 0) {
      markRead(conversation.mode, conversation.conversationId);
    }
  }, [conversation, markRead]);

  // Clear draft and modals when switching conversations
  useEffect(() => {
    setDraft("");
    setUnmatchModalOpen(false);
    setRevealConfirmOpen(false);
  }, [conversationId]);

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!conversation) return;
    const ok = sendMessage(conversation.mode, conversation.conversationId, draft);
    if (ok) setDraft("");
  };

  const handleConfirmUnmatch = () => {
    if (!conversation || conversation.mode !== "anonymous") return;
    unmatchAndWipe(conversation.conversationId);
    setUnmatchModalOpen(false);
    navigate(appRoutes.matches);
  };

  const handleConfirmSendReveal = () => {
    if (!conversation || conversation.mode !== "anonymous") return;
    requestReveal(conversation.conversationId);
    setRevealConfirmOpen(false);
  };

  if (!conversation) {
    return (
      <section className="py-16 sm:py-24">
        <Container>
          <div className="mx-auto max-w-lg">
            <Card className="p-8 text-center space-y-5">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-100 text-blush-500">
                <Clock className="h-6 w-6" />
              </span>
              <div className="space-y-2">
                <h1 className="font-serif text-3xl font-semibold text-ink-900">
                  Conversation unavailable
                </h1>
                <p className="text-sm text-ink-500">
                  This match may have expired after 48 hours of inactivity, been
                  wiped, or is hidden by your privacy settings.
                </p>
              </div>
              <Button to={appRoutes.matches} variant="primary" size="md">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Matches</span>
              </Button>
            </Card>
          </div>
        </Container>
      </section>
    );
  }

  const isStandard = conversation.mode === "standard";
  const isAnonRevealed =
    !isStandard &&
    conversation.isRevealed &&
    conversation.revealedIdentity !== null;
  const revealedIdentity = !isStandard ? conversation.revealedIdentity : null;
  const showLightHeader = isStandard || isAnonRevealed;

  const peerName = isStandard
    ? conversation.firstName
    : isAnonRevealed && revealedIdentity
    ? revealedIdentity.firstName
    : conversation.alias;

  const isTyping = typingConversationId === conversation.conversationId;

  return (
    <section className="py-5 sm:py-8">
      <Container>
        <div className="grid gap-5 lg:grid-cols-12 lg:h-[calc(100vh-8.5rem)]">
          {/* Desktop Conversation Switcher Sidebar */}
          <aside className="hidden lg:flex lg:col-span-4 flex-col rounded-[var(--radius-panel)] border border-ink-200/80 bg-surface/95 p-4 shadow-[var(--shadow-soft)] overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-ink-100">
              <Link
                to={appRoutes.matches}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-lavender-700 hover:text-lavender-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Matches</span>
              </Link>
              <span className="text-xs text-ink-400">
                {allConversations.length} active
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {allConversations.map((conv) => (
                <ConversationListItem
                  key={conv.conversationId}
                  conversation={conv}
                  active={conv.conversationId === conversation.conversationId}
                />
              ))}
            </div>
          </aside>

          {/* Active Chat Panel */}
          <div className="lg:col-span-8 flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col overflow-hidden rounded-[var(--radius-panel)] border border-lavender-200/80 bg-surface/95 shadow-[var(--shadow-lift)]">
            {/* Chat Header */}
            <header
              className={`border-b px-4 py-3.5 sm:px-6 transition-colors duration-500 ${
                showLightHeader
                  ? isAnonRevealed
                    ? "border-lavender-200 bg-gradient-to-r from-lavender-50/85 via-surface to-blush-50/80 text-ink-900"
                    : "border-ink-100 bg-surface text-ink-900"
                  : "border-lavender-400/30 bg-gradient-to-r from-[#2b1f44] via-[#372659] to-[#4a2b4d] text-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Link
                    to={appRoutes.matches}
                    aria-label="Back to matches"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors lg:hidden ${
                      showLightHeader
                        ? "bg-ink-100 text-ink-700 hover:bg-lavender-50"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Link>

                  {/* Avatar */}
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-lavender-200/70 bg-lavender-100">
                    {isStandard ? (
                      <img
                        src={conversation.photoUrl}
                        alt={`${conversation.firstName}, ${conversation.department}`}
                        className="h-full w-full object-cover"
                      />
                    ) : isAnonRevealed && revealedIdentity ? (
                      <img
                        src={revealedIdentity.photoUrl}
                        alt={`${revealedIdentity.firstName}, ${revealedIdentity.department}`}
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

                  {/* Identity / Alias + Subtitle */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h1 className="truncate font-serif text-2xl font-semibold leading-none">
                        {peerName}
                      </h1>
                      {!isStandard && !isAnonRevealed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-blush-100">
                          <VenetianMask className="h-3 w-3" />
                          <span>Casual</span>
                        </span>
                      )}
                      {isAnonRevealed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-lavender-100 px-2 py-0.5 text-[10px] font-semibold text-lavender-700">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Revealed</span>
                        </span>
                      )}
                    </div>

                    {isStandard ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-500 min-w-0">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0 text-lavender-600" />
                        <span className="truncate">
                          {conversation.department} ·{" "}
                          {conversation.graduationYear}
                        </span>
                        <span className="hidden sm:inline shrink-0">·</span>
                        <span className="hidden sm:inline-flex shrink-0 items-center gap-1">
                          <MapPin className="h-3 w-3 text-blush-500" />
                          {conversation.preferredSpot}
                        </span>
                      </p>
                    ) : isAnonRevealed && revealedIdentity ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-500 min-w-0">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0 text-lavender-600" />
                        <span className="truncate">
                          {revealedIdentity.department} ·{" "}
                          {revealedIdentity.graduationYear}
                        </span>
                        <span className="hidden sm:inline shrink-0">·</span>
                        <span className="hidden sm:inline-flex shrink-0 items-center gap-1">
                          <MapPin className="h-3 w-3 text-blush-500" />
                          {revealedIdentity.preferredSpot}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 truncate text-xs text-lavender-200">
                        {conversation.vibeTags.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Header Controls: Compatibility + Expiry/Unmatch */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Dynamic Compatibility Badge */}
                  <div
                    title={conversation.compatibilityReason}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                      showLightHeader
                        ? "border border-lavender-200 bg-lavender-50 text-lavender-700"
                        : "border border-white/20 bg-white/15 text-white"
                    }`}
                  >
                    <Sparkles
                      className={`h-3.5 w-3.5 ${
                        showLightHeader ? "text-blush-500" : "text-blush-200"
                      }`}
                    />
                    <span>{conversation.compatibilityScore}% Match</span>
                    {conversation.engagementBonus > 0 && (
                      <span
                        className={`text-[10px] ${
                          showLightHeader ? "text-lavender-500" : "text-blush-200"
                        }`}
                      >
                        (+{conversation.engagementBonus})
                      </span>
                    )}
                  </div>

                  {!isStandard && (
                    <>
                      {!isAnonRevealed && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                            conversation.isExpiryWarning
                              ? "bg-blush-400 text-ink-900"
                              : "border border-white/20 bg-white/10 text-lavender-100"
                          }`}
                        >
                          {conversation.isExpiryWarning ? (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {formatRemainingCasualTime(conversation.remainingMs)}
                          </span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setUnmatchModalOpen(true)}
                        aria-label="Unmatch and wipe casual conversation"
                        className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                          showLightHeader
                            ? "border-blush-200 bg-blush-50 text-blush-500 hover:bg-blush-100"
                            : "border-blush-300/45 bg-blush-500/20 text-blush-100 hover:bg-blush-500/35"
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Unmatch &amp; Wipe</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </header>

            {/* Expiry Warning Strip for Veiled Anonymous Mode */}
            {!isStandard && !isAnonRevealed && conversation.isExpiryWarning && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 border-b border-blush-200 bg-blush-100/90 px-4 py-2 sm:px-6 text-xs font-medium text-ink-900"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-blush-500" />
                  <span>
                    Expiring soon (
                    {formatRemainingCasualTime(conversation.remainingMs)}). Send
                    a message to reset the 48-hour timer.
                  </span>
                </span>
              </div>
            )}

            {/* Mutual Identity Reveal Banner (Anonymous Mode Only) */}
            {!isStandard && (
              <RevealRequestBanner
                alias={conversation.alias}
                revealRequest={conversation.revealRequest}
                revealedIdentity={conversation.revealedIdentity}
                onOpenRequestConfirm={() => setRevealConfirmOpen(true)}
                onAcceptIncoming={() =>
                  acceptIncomingReveal(conversation.conversationId)
                }
                onDeclineIncoming={() =>
                  declineIncomingReveal(conversation.conversationId)
                }
                onCancelMyRequest={() =>
                  cancelPendingReveal(conversation.conversationId)
                }
                onViewRevealCard={() => openRevealCelebrationFor(conversation)}
              />
            )}

            {/* Shared Interests Context Bar */}
            {conversation.sharedInterests.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-ink-100 bg-warm-white/80 px-4 py-2 sm:px-6 text-[11px] text-ink-500">
                <span className="font-medium">Shared interests:</span>
                {conversation.sharedInterests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-blush-50 border border-blush-200/80 px-2.5 py-0.5 font-medium text-blush-500"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}

            {/* Messages */}
            <ChatMessageList
              messages={conversation.messages}
              isAnonymous={!isStandard && !isAnonRevealed}
              isTyping={isTyping}
              peerDisplayName={peerName}
              sharedInterests={conversation.sharedInterests}
            />

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-ink-100 bg-surface px-4 py-3 sm:px-6"
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    showLightHeader
                      ? `Message ${peerName}...`
                      : `Reply to ${peerName}...`
                  }
                  aria-label="Message input"
                  className="flex-1 rounded-full border border-ink-200 bg-warm-white/80 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-lavender-500 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-lavender-200/70"
                />

                <button
                  type="submit"
                  disabled={draft.trim().length === 0}
                  aria-label="Send message"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-lavender-600 text-white shadow-[var(--shadow-pill)] transition-all hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </Container>

      {!isStandard && (
        <>
          <RevealConfirmationModal
            open={revealConfirmOpen}
            alias={conversation.alias}
            onCancel={() => setRevealConfirmOpen(false)}
            onConfirm={handleConfirmSendReveal}
          />

          <MutualRevealModal
            celebration={revealCelebration}
            onContinueChat={dismissRevealCelebration}
          />

          <UnmatchWipeModal
            open={unmatchModalOpen}
            alias={peerName}
            onCancel={() => setUnmatchModalOpen(false)}
            onConfirm={handleConfirmUnmatch}
          />
        </>
      )}
    </section>
  );
}
