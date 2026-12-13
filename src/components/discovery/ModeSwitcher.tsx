import { motion } from "framer-motion";
import { HeartHandshake, VenetianMask } from "lucide-react";
import type { DatingMode } from "../../types/privacy";

interface ModeSwitcherProps {
  activeMode: DatingMode;
  onChangeMode: (mode: DatingMode) => void;
  standardCount: number;
  anonymousCount: number;
}

export function ModeSwitcher({
  activeMode,
  onChangeMode,
  standardCount,
  anonymousCount,
}: ModeSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Discovery dating mode"
      className="relative grid w-full grid-cols-2 sm:inline-flex sm:w-auto items-center rounded-full border border-lavender-200/80 bg-surface/90 p-1 sm:p-1.5 shadow-[var(--shadow-soft)]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "standard"}
        onClick={() => onChangeMode("standard")}
        className={`relative z-10 flex min-w-0 cursor-pointer items-center justify-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
          activeMode === "standard"
            ? "text-white"
            : "text-ink-700 hover:text-lavender-700"
        }`}
      >
        {activeMode === "standard" && (
          <motion.span
            layoutId="discovery-mode-pill"
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="absolute inset-0 -z-10 rounded-full bg-lavender-600 shadow-[var(--shadow-pill)]"
          />
        )}
        <HeartHandshake className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
        <span className="truncate">
          Standard<span className="hidden sm:inline"> Dating</span>
        </span>
        <span
          className={`shrink-0 rounded-full px-1.5 sm:px-2 py-0.5 text-[11px] tabular-nums ${
            activeMode === "standard"
              ? "bg-white/20 text-white"
              : "bg-lavender-100 text-lavender-700"
          }`}
        >
          {standardCount}
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "anonymous"}
        onClick={() => onChangeMode("anonymous")}
        className={`relative z-10 flex min-w-0 cursor-pointer items-center justify-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
          activeMode === "anonymous"
            ? "text-white"
            : "text-ink-700 hover:text-blush-500"
        }`}
      >
        {activeMode === "anonymous" && (
          <motion.span
            layoutId="discovery-mode-pill"
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-lavender-700 to-blush-500 shadow-[var(--shadow-pill)]"
          />
        )}
        <VenetianMask className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
        <span className="truncate">
          Anonymous<span className="hidden sm:inline"> Casual</span>
        </span>
        <span
          className={`shrink-0 rounded-full px-1.5 sm:px-2 py-0.5 text-[11px] tabular-nums ${
            activeMode === "anonymous"
              ? "bg-white/20 text-white"
              : "bg-blush-100 text-blush-500"
          }`}
        >
          {anonymousCount}
        </span>
      </button>
    </div>
  );
}
