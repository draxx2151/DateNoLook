import { AnimatePresence, motion } from "framer-motion";
import { Heart, MessageCircleHeart, Sparkles, VenetianMask, X } from "lucide-react";
import { appRoutes } from "../../config/navigation";
import type { MatchCelebrationData } from "../../types/discovery";
import { Button } from "../ui/Button";

interface MatchCelebrationModalProps {
  match: MatchCelebrationData | null;
  onDismiss: () => void;
}

export function MatchCelebrationModal({
  match,
  onDismiss,
}: MatchCelebrationModalProps) {
  return (
    <AnimatePresence>
      {match && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          onClick={onDismiss}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mutual match confirmation"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md overflow-hidden rounded-[var(--radius-panel)] border p-7 sm:p-8 text-center shadow-[var(--shadow-lift)] ${
              match.isAnonymous
                ? "border-lavender-400/50 bg-gradient-to-br from-[#2b1f44] via-[#3a265c] to-[#4e2a4d] text-white"
                : "border-lavender-200 bg-gradient-to-br from-lavender-50 via-surface to-blush-50 text-ink-900"
            }`}
          >
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close match modal"
              className={`absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full ${
                match.isAnonymous
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-lavender-100 text-ink-700 hover:bg-lavender-200"
              }`}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-5">
              {/* Avatar */}
              <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-blush-300 shadow-[var(--shadow-pill)]">
                  <img
                    src={match.avatarUrl}
                    alt={
                      match.isAnonymous
                        ? "Blurred anonymous match portrait"
                        : `${match.displayName} portrait`
                    }
                    className={`h-full w-full object-cover ${
                      match.isAnonymous ? "scale-125 blur-xl" : ""
                    }`}
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-lavender-500 to-blush-400 text-white shadow-sm">
                  {match.isAnonymous ? (
                    <VenetianMask className="h-4 w-4" />
                  ) : (
                    <Heart className="h-4 w-4 fill-current" />
                  )}
                </span>
              </div>

              <div className="space-y-2">
                <p
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${
                    match.isAnonymous ? "text-blush-200" : "text-lavender-600"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {match.isAnonymous
                      ? "Anonymous Mutual Spark"
                      : "It's a Campus Match"}
                  </span>
                </p>

                <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
                  You & {match.displayName}
                </h2>

                <p
                  className={`text-xs sm:text-sm ${
                    match.isAnonymous ? "text-lavender-100" : "text-ink-500"
                  }`}
                >
                  {match.subtitle} · {match.compatibilityScore}% compatibility
                </p>
              </div>

              {match.sharedInterests.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5">
                  {match.sharedInterests.map((interest) => (
                    <span
                      key={interest}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        match.isAnonymous
                          ? "border border-blush-300/40 bg-blush-400/20 text-blush-100"
                          : "border border-blush-200 bg-blush-50 text-blush-500"
                      }`}
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}

              <p
                className={`text-xs leading-relaxed ${
                  match.isAnonymous ? "text-lavender-200" : "text-ink-500"
                }`}
              >
                {match.isAnonymous
                  ? "Mutual casual spark saved to your Anonymous Matches with a 48-hour inactivity window."
                  : "Mutual campus match saved to your Standard Matches—ready for conversation."}
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onDismiss}
                  className="w-full"
                >
                  Keep Discovering
                </Button>
                <Button
                  to={`${appRoutes.chatBase}/${
                    match.isAnonymous ? "anon" : "std"
                  }-${match.targetKey}`}
                  variant="primary"
                  size="md"
                  onClick={onDismiss}
                  className="w-full"
                >
                  <MessageCircleHeart className="h-4 w-4" />
                  <span>Open Chat</span>
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
