import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({ children, className = "", hoverable = false }: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-card)] border border-ink-200/75 bg-surface/90 p-6 sm:p-7 shadow-[var(--shadow-soft)] transition-all duration-300 ${
        hoverable
          ? "hover:-translate-y-1 hover:border-lavender-300/80 hover:shadow-[var(--shadow-lift)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
