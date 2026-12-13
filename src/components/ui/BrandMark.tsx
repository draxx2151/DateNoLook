import { Link } from "react-router-dom";

interface BrandMarkProps {
  size?: "sm" | "md";
  showTagline?: boolean;
  campusShortName?: string;
}

export function BrandMark({
  size = "md",
  showTagline = false,
  campusShortName,
}: BrandMarkProps) {
  const iconDim = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "sm" ? "text-xl" : "text-2xl";

  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 focus-visible:rounded-full"
      aria-label="dateNoLook home"
    >
      <span
        className={`relative flex ${iconDim} items-center justify-center rounded-full bg-gradient-to-br from-lavender-500 via-lavender-400 to-blush-400 shadow-[var(--shadow-pill)] transition-transform duration-300 group-hover:scale-105`}
      >
        {/* Minimalist veiled-eye / two-souls eclipse emblem */}
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className="h-4.5 w-4.5 text-white"
          aria-hidden="true"
        >
          <circle cx="11.5" cy="14" r="5.5" stroke="currentColor" strokeWidth="1.6" />
          <circle
            cx="16.5"
            cy="14"
            r="5.5"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M7 20.5C9.5 18.2 18.5 18.2 21 20.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-serif ${textSize} font-semibold tracking-tight text-ink-900`}>
          date<span className="italic font-normal text-lavender-600">No</span>Look
        </span>
        {showTagline && campusShortName && (
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.16em] uppercase text-ink-400">
            {campusShortName} Edition
          </span>
        )}
      </span>
    </Link>
  );
}
