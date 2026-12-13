import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface CompatibilityMeterProps {
  score: number;
  reason: string;
  sharedInterests: string[];
  variant?: "light" | "veiled";
}

export function CompatibilityMeter({
  score,
  reason,
  sharedInterests,
  variant = "light",
}: CompatibilityMeterProps) {
  const isVeiled = variant === "veiled";
  const clamped = Math.max(0, Math.min(100, score));
  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`rounded-2xl border p-4 space-y-2.5 ${
        isVeiled
          ? "border-white/15 bg-white/10 text-white backdrop-blur-md"
          : "border-lavender-200/80 bg-lavender-50/65 text-ink-900"
      }`}
    >
      <div className="flex items-center gap-3.5">
        {/* Animated SVG Ring */}
        <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
          <svg viewBox="0 0 48 48" className="h-13 w-13 -rotate-90" aria-hidden="true">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              strokeWidth="4"
              className={isVeiled ? "stroke-white/20" : "stroke-lavender-200"}
            />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={isVeiled ? "stroke-blush-300" : "stroke-lavender-600"}
            />
          </svg>
          <span className="absolute text-xs font-bold tabular-nums">
            {clamped}%
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Sparkles
              className={`h-3.5 w-3.5 shrink-0 ${
                isVeiled ? "text-blush-200" : "text-lavender-600"
              }`}
            />
            <span
              className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                isVeiled ? "text-lavender-100" : "text-lavender-700"
              }`}
            >
              Campus Compatibility
            </span>
          </div>
          <p
            className={`text-xs leading-relaxed ${
              isVeiled ? "text-white/90" : "text-ink-700"
            }`}
          >
            {reason}
          </p>
        </div>
      </div>

      {sharedInterests.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className={`text-[11px] font-medium ${
              isVeiled ? "text-white/75" : "text-ink-500"
            }`}
          >
            Shared:
          </span>
          {sharedInterests.map((item) => (
            <span
              key={item}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isVeiled
                  ? "bg-blush-400/25 text-blush-100 border border-blush-300/35"
                  : "bg-blush-100 text-blush-500 border border-blush-200/80"
              }`}
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
