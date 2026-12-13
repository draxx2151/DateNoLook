import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { Button } from "../ui/Button";

interface UnmatchWipeModalProps {
  open: boolean;
  alias: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function UnmatchWipeModal({
  open,
  alias,
  onCancel,
  onConfirm,
}: UnmatchWipeModalProps) {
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
            aria-label={`Unmatch and wipe conversation with ${alias}`}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[var(--radius-panel)] border border-blush-200 bg-surface p-6 sm:p-7 shadow-[var(--shadow-lift)] space-y-5"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel unmatch"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink-100 text-ink-500 hover:bg-blush-50 hover:text-blush-500"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush-100 text-blush-500">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="space-y-1.5 pr-5">
                <h2 className="font-serif text-2xl font-semibold text-ink-900">
                  Unmatch &amp; Wipe {alias}?
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-ink-500">
                  This permanently removes your Anonymous Casual match with{" "}
                  <strong className="font-semibold text-ink-800">{alias}</strong>,
                  wipes all casual messages, and clears local engagement state.
                  Standard Mode conversations will not be touched.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end pt-2">
              <Button type="button" variant="secondary" size="md" onClick={onCancel}>
                Keep Chat
              </Button>
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-blush-500 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blush-500/90"
              >
                <Trash2 className="h-4 w-4" />
                <span>Unmatch &amp; Wipe</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
