import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EyeOff, Lock, Sparkles, X } from "lucide-react";
import { Button } from "../ui/Button";

interface RevealConfirmationModalProps {
  open: boolean;
  alias: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RevealConfirmationModal({
  open,
  alias,
  onCancel,
  onConfirm,
}: RevealConfirmationModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Request identity reveal with ${alias}`}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[var(--radius-panel)] border border-lavender-200 bg-surface p-6 sm:p-7 shadow-[var(--shadow-lift)] space-y-5"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel reveal request"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink-100 text-ink-500 hover:bg-lavender-50 hover:text-lavender-700"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-100 to-blush-100 text-lavender-700">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="space-y-1.5 pr-5">
                <h2 className="font-serif text-2xl font-semibold text-ink-900">
                  Request Identity Reveal?
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-ink-500">
                  Let <strong className="font-semibold text-ink-900">{alias}</strong>{" "}
                  know you&apos;re ready to lift the veil together.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-lavender-200/80 bg-lavender-50/60 p-4 space-y-2 text-xs leading-relaxed text-ink-700">
              <p className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lavender-600" />
                <span>
                  <strong className="font-semibold text-ink-900">
                    Mutual consent required:
                  </strong>{" "}
                  Your name, department, graduation year, and portrait remain
                  hidden unless {alias} explicitly accepts.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blush-500" />
                <span>
                  You can cancel your pending request anytime before {alias}{" "}
                  responds.
                </span>
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end pt-1">
              <Button type="button" variant="secondary" size="md" onClick={onCancel}>
                Keep Veiled
              </Button>
              <Button type="button" variant="primary" size="md" onClick={onConfirm}>
                <Sparkles className="h-4 w-4" />
                <span>Send Reveal Request</span>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
