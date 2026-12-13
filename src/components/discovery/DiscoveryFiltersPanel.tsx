import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { campusConfig } from "../../config/campus";
import type { DiscoveryFilters } from "../../types/discovery";
import type { DatingMode } from "../../types/privacy";

interface DiscoveryFiltersPanelProps {
  open: boolean;
  onToggleOpen: () => void;
  mode: DatingMode;
  filters: DiscoveryFilters;
  onUpdateFilters: (patch: Partial<DiscoveryFilters>) => void;
  onResetFilters: () => void;
}

const COMPATIBILITY_PRESETS = [
  { label: "Any", value: 0 },
  { label: "55%+", value: 55 },
  { label: "70%+", value: 70 },
  { label: "80%+", value: 80 },
];

const AGE_RANGE_PRESETS: { label: string; range: [number, number] }[] = [
  { label: "18–28 (All)", range: [18, 28] },
  { label: "18–21", range: [18, 21] },
  { label: "20–24", range: [20, 24] },
];

export function DiscoveryFiltersPanel({
  open,
  onToggleOpen,
  mode,
  filters,
  onUpdateFilters,
  onResetFilters,
}: DiscoveryFiltersPanelProps) {
  const activeFilterCount =
    (filters.minCompatibility > 0 ? 1 : 0) +
    (filters.ageRange[0] !== 18 || filters.ageRange[1] !== 28 ? 1 : 0) +
    filters.selectedInterests.length;

  const toggleInterest = (label: string) => {
    const exists = filters.selectedInterests.includes(label);
    onUpdateFilters({
      selectedInterests: exists
        ? filters.selectedInterests.filter((i) => i !== label)
        : [...filters.selectedInterests, label],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink-200 bg-surface/90 px-4 py-2 text-xs font-semibold text-ink-800 shadow-2xs transition-colors hover:border-lavender-300 hover:bg-lavender-50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-lavender-600" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-lavender-600 px-2 py-0.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-ink-500 hover:text-lavender-700"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="rounded-[var(--radius-card)] border border-lavender-200/80 bg-surface/95 p-5 shadow-[var(--shadow-soft)] space-y-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lavender-700">
                  {mode === "anonymous"
                    ? "Anonymous Discovery Filters"
                    : "Standard Discovery Filters"}
                </p>
                <button
                  type="button"
                  onClick={onToggleOpen}
                  aria-label="Close filters"
                  className="cursor-pointer rounded-full p-1 text-ink-400 hover:bg-lavender-50 hover:text-ink-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Age Range */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-700">
                    {mode === "anonymous" ? "Age Bracket" : "Age Range"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {AGE_RANGE_PRESETS.map((preset) => {
                      const active =
                        filters.ageRange[0] === preset.range[0] &&
                        filters.ageRange[1] === preset.range[1];
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => onUpdateFilters({ ageRange: preset.range })}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-lavender-500 bg-lavender-100 text-lavender-800"
                              : "border-ink-200 bg-warm-white text-ink-700 hover:border-lavender-300"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compatibility Range */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-700">
                    Minimum Compatibility
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COMPATIBILITY_PRESETS.map((preset) => {
                      const active = filters.minCompatibility === preset.value;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            onUpdateFilters({ minCompatibility: preset.value })
                          }
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-blush-400 bg-blush-100 text-ink-900"
                              : "border-ink-200 bg-warm-white text-ink-700 hover:border-blush-300"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Shared Interests */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink-700">
                  Must Share Interest
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {campusConfig.interestOptions.map((item) => {
                    const active = filters.selectedInterests.includes(item.label);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleInterest(item.label)}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-lavender-500 bg-lavender-600 text-white"
                            : "border-ink-200 bg-warm-white text-ink-700 hover:border-lavender-300"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-[11px] text-ink-400">
                {mode === "anonymous"
                  ? "Department and graduation-year filters stay hidden in Anonymous Mode. Two-way privacy blocks always apply."
                  : "Two-way department and batch privacy blocks remain strictly enforced regardless of filter settings."}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
