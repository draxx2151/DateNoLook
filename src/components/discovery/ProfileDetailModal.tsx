import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  EyeOff,
  GraduationCap,
  Heart,
  MapPin,
  Sparkles,
  VenetianMask,
  X,
} from "lucide-react";
import type {
  AnonymousDiscoveryProfile,
  StandardDiscoveryProfile,
} from "../../types/discovery";
import { CompatibilityMeter } from "./CompatibilityMeter";

type DetailTarget =
  | { mode: "standard"; profile: StandardDiscoveryProfile }
  | { mode: "anonymous"; profile: AnonymousDiscoveryProfile }
  | null;

interface ProfileDetailModalProps {
  target: DetailTarget;
  onClose: () => void;
  onLike: () => void;
  onPass: () => void;
}

export function ProfileDetailModal({
  target,
  onClose,
  onLike,
  onPass,
}: ProfileDetailModalProps) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, onClose]);

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/55 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={
              target.mode === "standard"
                ? `${target.profile.firstName} profile details`
                : `${target.profile.alias} anonymous vibe details`
            }
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[var(--radius-panel)] border shadow-[var(--shadow-lift)] ${
              target.mode === "anonymous"
                ? "border-lavender-400/40 bg-gradient-to-br from-[#2b1f44] via-[#372659] to-[#4a2b4d] text-white"
                : "border-lavender-200 bg-surface text-ink-900"
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile details"
              className={`absolute right-4 top-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                target.mode === "anonymous"
                  ? "border border-white/25 bg-white/15 text-white hover:bg-white/25"
                  : "border border-white/40 bg-white/85 text-ink-900 hover:bg-white"
              }`}
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {target.mode === "standard" ? (
              <div>
                <div className="relative h-72 w-full overflow-hidden bg-warm-cream">
                  <img
                    src={target.profile.photoUrl}
                    alt={`${target.profile.fullName}, ${target.profile.department}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <h2 className="font-serif text-3xl font-semibold">
                      {target.profile.fullName}, {target.profile.age}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/90">
                      <GraduationCap className="h-4 w-4 text-lavender-200" />
                      <span>{target.profile.department}</span>
                      <span>·</span>
                      <span>{target.profile.graduationYear}</span>
                      <span>·</span>
                      <span>{target.profile.academicStatus}</span>
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                      About
                    </p>
                    <p className="text-sm leading-relaxed text-ink-700">
                      {target.profile.bio}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-lavender-100 bg-lavender-50/55 p-4 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lavender-700">
                      {target.profile.promptQuestion}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-900">
                      “{target.profile.promptAnswer}”
                    </p>
                  </div>

                  <CompatibilityMeter
                    score={target.profile.compatibilityScore}
                    reason={target.profile.compatibilityReason}
                    sharedInterests={target.profile.sharedInterests}
                    variant="light"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {target.profile.interests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-ink-200 bg-warm-white px-3 py-1 text-xs font-medium text-ink-700"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-ink-500">
                    <MapPin className="h-3.5 w-3.5 text-blush-500" />
                    <span>Ideal campus meet: {target.profile.preferredSpot}</span>
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-ink-100">
                    <button
                      type="button"
                      onClick={() => {
                        onPass();
                        onClose();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-ink-200 bg-warm-white py-3 text-sm font-semibold text-ink-700 hover:bg-ink-100"
                    >
                      <X className="h-4 w-4" />
                      <span>Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLike();
                        onClose();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-lavender-600 py-3 text-sm font-semibold text-white shadow-[var(--shadow-pill)] hover:bg-lavender-700"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                      <span>Like</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="relative h-60 w-full overflow-hidden bg-lavender-900">
                  <img
                    src={target.profile.blurredPreviewUrl}
                    alt="Blurred anonymous campus portrait"
                    className="h-full w-full scale-125 object-cover blur-2xl brightness-95 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2b1f44] via-[#2b1f44]/40 to-lavender-900/40 backdrop-blur-md" />
                  <div className="absolute top-4 left-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blush-100">
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Anonymous Profile</span>
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blush-200">
                        Alias
                      </p>
                      <h2 className="font-serif text-3xl font-semibold text-white">
                        {target.profile.alias}
                      </h2>
                    </div>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-lavender-100">
                      {target.profile.ageRangeLabel}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-200">
                      Vibe Snapshot
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {target.profile.vibeTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white"
                        >
                          <VenetianMask className="h-3 w-3 text-blush-200" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <CompatibilityMeter
                    score={target.profile.compatibilityScore}
                    reason={target.profile.compatibilityReason}
                    sharedInterests={target.profile.sharedInterests}
                    variant="veiled"
                  />

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-200">
                      Interests
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {target.profile.interests.map((interest) => (
                        <span
                          key={interest}
                          className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-lavender-100"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="rounded-2xl border border-white/15 bg-white/8 p-3.5 text-xs leading-relaxed text-lavender-100">
                    Identity details—including name, department, graduation batch,
                    and clear photos—are strictly withheld in Anonymous Casual Mode.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
                    <button
                      type="button"
                      onClick={() => {
                        onPass();
                        onClose();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3 text-sm font-semibold text-white hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                      <span>Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLike();
                        onClose();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-lavender-400 to-blush-400 py-3 text-sm font-semibold text-ink-900 shadow-[var(--shadow-pill)] hover:brightness-105"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Spark</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
