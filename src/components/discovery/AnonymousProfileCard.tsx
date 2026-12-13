import { motion, type PanInfo } from "framer-motion";
import { EyeOff, Info, Sparkles, VenetianMask, X } from "lucide-react";
import type { AnonymousDiscoveryProfile } from "../../types/discovery";
import { CompatibilityMeter } from "./CompatibilityMeter";

interface AnonymousProfileCardProps {
  profile: AnonymousDiscoveryProfile;
  onLike: () => void;
  onPass: () => void;
  onInspect: () => void;
}

/**
 * Anonymous Casual Mode card.
 * Strictly renders ONLY AnonymousDiscoveryProfile fields (never real name,
 * department, graduation year, bio, identifiable prompts, or unblurred photo).
 */
export function AnonymousProfileCard({
  profile,
  onLike,
  onPass,
  onInspect,
}: AnonymousProfileCardProps) {
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) {
      onLike();
    } else if (info.offset.x < -110) {
      onPass();
    }
  };

  return (
    <motion.article
      key={profile.anonymousId}
      data-anonymous-card={profile.anonymousId}
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -16 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.35}
      onDragEnd={handleDragEnd}
      className="overflow-hidden rounded-[var(--radius-panel)] border border-lavender-400/40 bg-gradient-to-br from-[#2b1f44] via-[#372659] to-[#4a2b4d] text-white shadow-[var(--shadow-lift)]"
    >
      {/* Heavily Blurred Veiled Portrait Header */}
      <div className="relative h-72 sm:h-84 w-full overflow-hidden bg-lavender-900">
        <img
          src={profile.blurredPreviewUrl}
          alt="Blurred anonymous campus portrait"
          className="h-full w-full scale-125 object-cover blur-2xl brightness-95 saturate-110 select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#2b1f44] via-[#2b1f44]/40 to-lavender-900/35 backdrop-blur-md"
        />

        {/* Top Anonymous Veil Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-blush-100 backdrop-blur-md">
            <EyeOff className="h-3.5 w-3.5" />
            <span>Identity Veiled</span>
          </span>

          <button
            type="button"
            onClick={onInspect}
            aria-label={`Inspect anonymous vibe for ${profile.alias}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <Info className="h-3.5 w-3.5 text-blush-200" />
            <span>Vibe Details</span>
          </button>
        </div>

        {/* Center Subtle Mask Icon */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-md">
            <VenetianMask className="h-7 w-7 text-blush-200" />
          </span>
        </div>

        {/* Alias Overlay */}
        <div className="absolute bottom-4 left-5 right-5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blush-200">
            Anonymous Alias
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              {profile.alias}
            </h2>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-xs text-lavender-100">
              {profile.ageRangeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 sm:p-7 space-y-5">
        {/* Vibe Tags */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-200">
            Campus Vibe
          </p>
          <div className="flex flex-wrap gap-2">
            {profile.vibeTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Compatibility Meter */}
        <CompatibilityMeter
          score={profile.compatibilityScore}
          reason={profile.compatibilityReason}
          sharedInterests={profile.sharedInterests}
          variant="veiled"
        />

        {/* Interests */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-200">
            Interests
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {profile.interests.map((interest) => {
              const isShared = profile.sharedInterests.includes(interest);
              return (
                <span
                  key={interest}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    isShared
                      ? "border-blush-300/60 bg-blush-400/25 text-blush-100 font-semibold"
                      : "border-white/15 bg-white/8 text-lavender-100"
                  }`}
                >
                  {interest}
                </span>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-lavender-200/80">
          Real name, department, graduation batch, and portrait stay hidden unless
          both people mutually connect.
        </p>

        {/* Action Row */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
          <button
            type="button"
            onClick={onPass}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/20"
          >
            <X className="h-4.5 w-4.5" />
            <span>Pass</span>
          </button>

          <button
            type="button"
            onClick={onLike}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-lavender-400 to-blush-400 py-3.5 text-sm font-semibold text-ink-900 shadow-[var(--shadow-pill)] transition-all hover:brightness-105"
          >
            <Sparkles className="h-4.5 w-4.5" />
            <span>Spark</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
