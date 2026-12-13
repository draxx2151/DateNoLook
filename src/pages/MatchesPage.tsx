import { useMemo, useState } from "react";
import {
  Clock,
  HeartHandshake,
  MessageCircleHeart,
  RotateCcw,
  Search,
  Sparkles,
  VenetianMask,
  X,
} from "lucide-react";
import { campusConfig } from "../config/campus";
import { appRoutes } from "../config/navigation";
import { useMatchesAndChat } from "../hooks/useMatchesAndChat";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";
import { MatchCard } from "../components/matches/MatchCard";
import { ConversationListItem } from "../components/matches/ConversationListItem";

type ModeTab = "all" | "standard" | "anonymous";

export function MatchesPage() {
  const {
    standardConversations,
    anonymousConversations,
    allConversations,
    unreadSummary,
    expiredNotice,
    dismissExpiredNotice,
    resetDemoChats,
  } = useMatchesAndChat();

  const [modeTab, setModeTab] = useState<ModeTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStandard = useMemo(() => {
    if (!normalizedQuery) return standardConversations;
    return standardConversations.filter(
      (c) =>
        c.firstName.toLowerCase().includes(normalizedQuery) ||
        c.fullName.toLowerCase().includes(normalizedQuery) ||
        c.department.toLowerCase().includes(normalizedQuery) ||
        c.messages.some((m) => m.text.toLowerCase().includes(normalizedQuery))
    );
  }, [standardConversations, normalizedQuery]);

  const filteredAnonymous = useMemo(() => {
    if (!normalizedQuery) return anonymousConversations;
    return anonymousConversations.filter((c) => {
      const revealedMatch =
        c.isRevealed && c.revealedIdentity
          ? c.revealedIdentity.firstName.toLowerCase().includes(normalizedQuery) ||
            c.revealedIdentity.fullName.toLowerCase().includes(normalizedQuery) ||
            c.revealedIdentity.department.toLowerCase().includes(normalizedQuery)
          : false;

      return (
        revealedMatch ||
        c.alias.toLowerCase().includes(normalizedQuery) ||
        c.vibeTags.some((t) => t.toLowerCase().includes(normalizedQuery)) ||
        c.messages.some((m) => m.text.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [anonymousConversations, normalizedQuery]);

  const activeThreads = useMemo(() => {
    const base =
      modeTab === "standard"
        ? filteredStandard
        : modeTab === "anonymous"
        ? filteredAnonymous
        : [...filteredStandard, ...filteredAnonymous].sort((a, b) => {
            const tA = a.mode === "standard" ? a.lastInteractionAt : a.lastActivityAt;
            const tB = b.mode === "standard" ? b.lastInteractionAt : b.lastActivityAt;
            return tB - tA;
          });
    return base.filter((c) => c.messages.length > 0);
  }, [modeTab, filteredStandard, filteredAnonymous]);

  const newMatchesStandard = filteredStandard.filter((c) => c.messages.length === 0);
  const newMatchesAnonymous = filteredAnonymous.filter((c) => c.messages.length === 0);

  return (
    <section className="relative min-h-[calc(100vh-4.5rem)] overflow-x-clip py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[660px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-lavender-200/45 via-blush-100/40 to-transparent blur-3xl"
      />

      <Container>
        <div className="mx-auto max-w-4xl space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lavender">
                  <MessageCircleHeart className="h-3.5 w-3.5 text-lavender-600" />
                  <span>{campusConfig.shortName} Connections</span>
                </Badge>

                {unreadSummary.totalUnread > 0 && (
                  <Badge tone="blush">
                    <span>{unreadSummary.totalUnread} unread</span>
                  </Badge>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-ink-900">
                Matches &amp; Conversations
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetDemoChats}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink-200 bg-surface/90 px-3.5 py-2 text-xs font-medium text-ink-600 transition-colors hover:border-lavender-300 hover:text-lavender-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo</span>
              </button>
              <Button to={appRoutes.discover} variant="secondary" size="sm">
                <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                <span>Back to Discovery</span>
              </Button>
            </div>
          </div>

          {expiredNotice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-2xl border border-blush-200 bg-blush-50/90 px-4 py-3 text-xs font-medium text-blush-500"
            >
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0" />
                {expiredNotice}
              </span>
              <button
                type="button"
                onClick={dismissExpiredNotice}
                aria-label="Dismiss expiry notice"
                className="cursor-pointer rounded-full p-1 hover:bg-blush-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Search & Mode Filter Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, alias, or message..."
                aria-label="Search matches"
                className="w-full rounded-full border border-ink-200 bg-surface/95 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 focus:border-lavender-500 focus:outline-none focus:ring-2 focus:ring-lavender-200/70"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter matches by mode"
              className="inline-flex rounded-full border border-ink-200 bg-surface/95 p-1"
            >
              {(
                [
                  { id: "all", label: `All (${allConversations.length})` },
                  {
                    id: "standard",
                    label: `Standard (${standardConversations.length})`,
                  },
                  {
                    id: "anonymous",
                    label: `Casual (${anonymousConversations.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={modeTab === tab.id}
                  onClick={() => setModeTab(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === tab.id
                      ? "bg-lavender-600 text-white"
                      : "text-ink-600 hover:text-lavender-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Standard Matches Section */}
          {(modeTab === "all" || modeTab === "standard") && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-4.5 w-4.5 text-lavender-600" />
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
                    Standard Matches
                  </h2>
                </div>
                {newMatchesStandard.length > 0 && (
                  <span className="rounded-full bg-lavender-100 px-3 py-0.5 text-xs font-semibold text-lavender-700">
                    {newMatchesStandard.length} new
                  </span>
                )}
              </div>

              {filteredStandard.length === 0 ? (
                <Card className="p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-ink-700">
                    {normalizedQuery
                      ? "No Standard matches match your search."
                      : "No Standard matches yet."}
                  </p>
                  <p className="text-xs text-ink-500">
                    Explore Standard Dating on Discover to connect with campus peers.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredStandard.map((conv) => (
                    <MatchCard key={conv.conversationId} conversation={conv} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Anonymous Casual Matches Section */}
          {(modeTab === "all" || modeTab === "anonymous") && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <VenetianMask className="h-4.5 w-4.5 text-blush-500" />
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
                    Anonymous Casual Matches
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
                  <Clock className="h-3.5 w-3.5 text-blush-500" />
                  <span>
                    48h inactivity window ·{" "}
                    {newMatchesAnonymous.length} waiting to spark
                  </span>
                </span>
              </div>

              {filteredAnonymous.length === 0 ? (
                <Card className="p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-ink-700">
                    {normalizedQuery
                      ? "No Anonymous Casual matches match your search."
                      : "No active Anonymous Casual matches."}
                  </p>
                  <p className="text-xs text-ink-500">
                    Switch to Anonymous Casual Mode on Discover to spark a veiled connection.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredAnonymous.map((conv) => (
                    <MatchCard key={conv.conversationId} conversation={conv} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Active Conversations List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
                Active Conversations
              </h2>
              <span className="text-xs text-ink-500">
                {activeThreads.length}{" "}
                {activeThreads.length === 1 ? "thread" : "threads"}
              </span>
            </div>

            {activeThreads.length === 0 ? (
              <Card className="p-8 text-center space-y-4">
                <p className="font-serif text-2xl font-semibold text-ink-900">
                  {normalizedQuery
                    ? "No conversations match that search."
                    : "Start your first conversation."}
                </p>
                <p className="mx-auto max-w-md text-xs sm:text-sm text-ink-500">
                  Tap any match card above to open a thread, or discover new
                  campus peers.
                </p>
                {normalizedQuery ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear Search
                  </Button>
                ) : (
                  <Button to={appRoutes.discover} variant="primary" size="sm">
                    Open Discovery
                  </Button>
                )}
              </Card>
            ) : (
              <div className="space-y-3">
                {activeThreads.map((conv) => (
                  <ConversationListItem
                    key={conv.conversationId}
                    conversation={conv}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </Container>
    </section>
  );
}
