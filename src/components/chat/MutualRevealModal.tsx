import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, MapPin, MessageCircleHeart, Sparkles, X } from "lucide-react";
import type { MutualRevealCelebrationData } from "../../types/chat";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface MutualRevealModalProps {
  celebration: MutualRevealCelebrationData | null;
  onContinueChat: () => void;
}

export function MutualRevealModal({
  celebration,
  onContinueChat,
}: MutualRevealModalProps) {
  useEffect(() => {
    if (!celebration) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onContinueChat();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [celebration, onContinueChat]);

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/65 p-4 backdrop-blur-md"
          onClick={onContinueChat}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Mutual identity reveal with ${celebration.identity.firstName}`}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[var(--radius-panel)] border border-lavender-200 bg-gradient-to-br from-lavender-50 via-surface to-blush-50 shadow-[var(--shadow-lift)]"
          >
            <button
              type="button"
              onClick={onContinueChat}
              aria-label="Close reveal celebration"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/85 text-ink-800 backdrop-blur-md hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Portrait Transition from Veiled to Clear */}
            <div className="relative h-64 w-full overflow-hidden bg-lavender-100">
              <motion.img
                src={celebration.identity.photoUrl}
                alt={`${celebration.identity.fullName}, ${celebration.identity.department}`}
                initial={{ filter: "blur(24px)", scale: 1.15 }}
                animate={{ filter: "blur(0px)", scale: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/15 to-transparent" />

              <div className="absolute top-4 left-4">
                <Badge tone="lavender" className="bg-surface/90 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-blush-500" />
                  <span>Mutual Reveal Complete</span>
                </Badge>
              </div>

              <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blush-200">
                  Previously {celebration.alias}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-none">
                  {celebration.identity.fullName}, {celebration.identity.age}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-ink-700">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <GraduationCap className="h-4 w-4 text-lavender-600" />
                  {celebration.identity.department} ·{" "}
                  {celebration.identity.graduationYear}
                </span>
                <span className="inline-flex items-center gap-1 text-ink-500">
                  <MapPin className="h-3.5 w-3.5 text-blush-500" />
                  {celebration.identity.preferredSpot}
                </span>
              </div>

              {celebration.identity.bio && (
                <p className="rounded-2xl border border-lavender-100 bg-surface/90 p-3.5 text-xs sm:text-sm leading-relaxed text-ink-700">
                  “{celebration.identity.bio}”
                </p>
              )}

              {celebration.sharedInterests.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-ink-500">
                    {celebration.compatibilityScore}% match · Shared:
                  </span>
                  {celebration.sharedInterests.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-blush-200 bg-blush-50 px-2.5 py-0.5 text-xs font-medium text-blush-500"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}

              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={onContinueChat}
                className="w-full"
              >
                <MessageCircleHeart className="h-4 w-4" />
                <span>Continue Chat</span>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
