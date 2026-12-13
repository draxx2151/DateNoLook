import { motion, type PanInfo } from "framer-motion";
import {
  GraduationCap,
  Heart,
  Info,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import type { StandardDiscoveryProfile } from "../../types/discovery";
import { CompatibilityMeter } from "./CompatibilityMeter";

interface StandardProfileCardProps {
  profile: StandardDiscoveryProfile;
  onLike: () => void;
  onPass: () => void;
  onInspect: () => void;
}

export function StandardProfileCard({
  profile,
  onLike,
  onPass,
  onInspect,
}: StandardProfileCardProps) {
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) {
      onLike();
    } else if (info.offset.x < -110) {
      onPass();
    }
  };

  return (
    <motion.article
      key={profile.id}
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -16 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.35}
      onDragEnd={handleDragEnd}
      className="overflow-hidden rounded-[var(--radius-panel)] border border-lavender-200/80 bg-surface shadow-[var(--shadow-lift)]"
    >
      {/* Portrait Header */}
      <div className="relative h-80 sm:h-96 w-full overflow-hidden bg-warm-cream">
        <img
          src={profile.photoUrl}
          alt={`${profile.firstName}, ${profile.department}`}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/15 to-transparent"
        />

        {/* Top Compatibility Pill */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-ink-900/45 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-blush-300" />
            <span>{profile.compatibilityScore}% Match</span>
          </span>

          <button
            type="button"
            onClick={onInspect}
            aria-label={`View full profile for ${profile.firstName}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-ink-900 backdrop-blur-md transition-colors hover:bg-white"
          >
            <Info className="h-3.5 w-3.5 text-lavender-600" />
            <span>Full Profile</span>
          </button>
        </div>

        {/* Name & Academics Overlay */}
        <div className="absolute bottom-4 left-5 right-5 text-white space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight">
              {profile.firstName}, {profile.age}
            </h2>
          </div>

          <p className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-lavender-200" />
              <span>{profile.department}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.graduationYear}</span>
          </p>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 sm:p-7 space-y-5">
        <p className="text-sm sm:text-base leading-relaxed text-ink-700">
          {profile.bio}
        </p>

        {/* Personal Prompt */}
        <div className="rounded-2xl border border-lavender-100 bg-lavender-50/55 p-4 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lavender-700">
            {profile.promptQuestion}
          </p>
          <p className="text-sm leading-relaxed text-ink-900">
            “{profile.promptAnswer}”
          </p>
        </div>

        {/* Compatibility Meter */}
        <CompatibilityMeter
          score={profile.compatibilityScore}
          reason={profile.compatibilityReason}
          sharedInterests={profile.sharedInterests}
          variant="light"
        />

        {/* Interests */}
        <div className="flex flex-wrap items-center gap-1.5">
          {profile.interests.map((interest) => {
            const isShared = profile.sharedInterests.includes(interest);
            return (
              <span
                key={interest}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  isShared
                    ? "border-blush-300 bg-blush-50 text-blush-500 font-semibold"
                    : "border-ink-200 bg-warm-white text-ink-700"
                }`}
              >
                {interest}
              </span>
            );
          })}
        </div>

        {/* Preferred Campus Spot */}
        <div className="flex items-center justify-between gap-2 text-xs text-ink-500 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-blush-500" />
            <span>Favorite spot: {profile.preferredSpot}</span>
          </span>
          <button
            type="button"
            onClick={onInspect}
            className="cursor-pointer font-semibold text-lavender-700 hover:underline"
          >
            Open details
          </button>
        </div>

        {/* Action Row */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-ink-100">
          <button
            type="button"
            onClick={onPass}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-ink-200 bg-warm-white py-3.5 text-sm font-semibold text-ink-700 transition-all hover:border-ink-300 hover:bg-ink-100"
          >
            <X className="h-4.5 w-4.5 text-ink-500" />
            <span>Pass</span>
          </button>

          <button
            type="button"
            onClick={onLike}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-lavender-600 py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-pill)] transition-all hover:bg-lavender-700"
          >
            <Heart className="h-4.5 w-4.5 fill-current" />
            <span>Like</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
