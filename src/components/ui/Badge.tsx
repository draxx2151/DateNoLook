import type { ReactNode } from "react";

type BadgeTone = "lavender" | "blush" | "neutral";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  lavender: "bg-lavender-100/90 text-lavender-700 border-lavender-200/80",
  blush: "bg-blush-100/90 text-blush-500 border-blush-200/80",
  neutral: "bg-surface/90 text-ink-700 border-ink-200/80",
};

export function Badge({ children, tone = "lavender", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
