import { type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  EyeOff,
  Info,
  RotateCcw,
  Shield,
  VenetianMask,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { mockCampusCandidates } from "../../data/mockCampusUsers";
import { toPrivacyProfile } from "../../services/onboardingService";
import { filterDiscoverableUsers } from "../../services/privacyEngine";
import type { OnboardingProfileState } from "../../types/onboarding";
import type { DatingMode } from "../../types/privacy";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface PrivacyBlockerStepProps {
  mode: DatingMode;
  profile: OnboardingProfileState;
  onToggleDepartment: (mode: DatingMode, departmentName: string) => void;
  onToggleBatch: (mode: DatingMode, batchLabel: string) => void;
  onClearMode: (mode: DatingMode) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PrivacyBlockerStep({
  mode,
  profile,
  onToggleDepartment,
  onToggleBatch,
  onClearMode,
  onPrev,
  onNext,
}: PrivacyBlockerStepProps) {
  const isAnonymous = mode === "anonymous";
  const currentSettings = profile.privacy[mode];
  const otherMode: DatingMode = isAnonymous ? "standard" : "anonymous";
  const otherSettings = profile.privacy[otherMode];

  const totalBlockedInMode =
    currentSettings.blockedDepartments.length +
    currentSettings.blockedGraduationYears.length;

  const privacyUser = toPrivacyProfile(profile);
  const visibleCount = filterDiscoverableUsers(
    privacyUser,
    mockCampusCandidates,
    mode
  ).length;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone={isAnonymous ? "blush" : "lavender"}>
            {isAnonymous ? (
              <VenetianMask className="h-3.5 w-3.5 text-blush-500" />
            ) : (
              <Shield className="h-3.5 w-3.5 text-lavender-600" />
            )}
            <span>
              {isAnonymous
                ? "Anonymous Casual Mode"
                : "Standard Dating Mode"}
            </span>
          </Badge>

          {totalBlockedInMode > 0 && (
            <button
              type="button"
              onClick={() => onClearMode(mode)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-blush-500 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear {isAnonymous ? "Anonymous" : "Standard"} blocks</span>
            </button>
          )}
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
          {isAnonymous
            ? "Anonymous Casual privacy boundaries."
            : "Standard Dating privacy boundaries."}
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-ink-500">
          {isAnonymous
            ? "Set who stays mutually invisible while you browse in Anonymous Casual Mode. These rules are completely separate from Standard Dating Mode."
            : "Choose any departments or graduation cohorts you want to keep strictly off-limits in Standard Dating Mode."}
        </p>
      </div>

      {/* Explicit Two-Way Invisibility Rule Box */}
      <div
        className={`rounded-2xl border p-4 space-y-2 ${
          isAnonymous
            ? "border-blush-200 bg-blush-50/75"
            : "border-lavender-200 bg-lavender-50/75"
        }`}
      >
        <div className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-ink-800">
          <EyeOff
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isAnonymous ? "text-blush-500" : "text-lavender-600"
            }`}
          />
          <div className="space-y-1">
            <p className="font-semibold text-ink-900">
              If you block a department, students from that department will not
              see you, and you will not see them.
            </p>
            <p className="text-xs text-ink-600 text-ink-500">
              The same strict two-way invisibility applies to graduation
              years/batches.{" "}
              {isAnonymous
                ? "Your anonymous alias never bypasses a department or batch block."
                : "Changes here apply only to Standard Dating Mode."}
            </p>
          </div>
        </div>
      </div>

      {/* Independence Indicator for Anonymous Mode */}
      {isAnonymous && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-ink-200/80 bg-warm-white/80 px-4 py-3 text-xs text-ink-600 text-ink-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-lavender-600" />
          <p>
            <strong className="font-semibold text-ink-800">
              Independent rules:
            </strong>{" "}
            Your Standard Mode currently blocks{" "}
            <strong className="font-semibold text-ink-900">
              {otherSettings.blockedDepartments.length} department(s)
            </strong>{" "}
            and{" "}
            <strong className="font-semibold text-ink-900">
              {otherSettings.blockedGraduationYears.length} batch(es)
            </strong>
            . Nothing from Standard Mode carries over unless you select it here.
          </p>
        </div>
      )}

      {/* Blocked Departments Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
            Departments to Block (Optional)
          </p>
          <span className="text-xs text-ink-400">
            {currentSettings.blockedDepartments.length} blocked
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {campusConfig.departments.map((dept) => {
            const blocked = currentSettings.blockedDepartments.includes(
              dept.name
            );
            const isOwnDept = profile.academic.department === dept.name;

            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onToggleDepartment(mode, dept.name)}
                aria-pressed={blocked}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  blocked
                    ? "border-blush-400 bg-blush-100/80 text-ink-900 shadow-xs"
                    : "border-ink-200 bg-warm-white/75 text-ink-800 hover:border-lavender-300 hover:bg-lavender-50/45"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      {dept.name}
                    </span>
                    {isOwnDept && (
                      <span className="shrink-0 rounded-full bg-lavender-100 px-2 py-0.5 text-[10px] font-semibold text-lavender-700">
                        Yours
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-500">
                    {dept.shortCode} · {dept.building}
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    blocked
                      ? "bg-blush-500 text-white"
                      : "bg-surface text-ink-500 border border-ink-200"
                  }`}
                >
                  {blocked ? (
                    <>
                      <Ban className="h-3 w-3" />
                      <span>Blocked</span>
                    </>
                  ) : (
                    <span>Visible</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blocked Graduation Years Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
            Graduation Years / Batches to Block (Optional)
          </p>
          <span className="text-xs text-ink-400">
            {currentSettings.blockedGraduationYears.length} blocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {campusConfig.graduationBatches.map((batch) => {
            const blocked = currentSettings.blockedGraduationYears.includes(
              batch.label
            );
            const isOwnBatch = profile.academic.graduationYear === batch.label;

            return (
              <button
                key={batch.id}
                type="button"
                onClick={() => onToggleBatch(mode, batch.label)}
                aria-pressed={blocked}
                className={`min-w-0 cursor-pointer rounded-2xl border p-3 text-center transition-all ${
                  blocked
                    ? "border-blush-400 bg-blush-100/85 text-ink-900 shadow-xs"
                    : "border-ink-200 bg-warm-white/75 text-ink-700 hover:border-lavender-300"
                }`}
              >
                <p className="text-xs sm:text-sm font-semibold break-words">{batch.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {blocked ? "Blocked" : isOwnBatch ? "Your batch" : batch.cohortName}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Summary & Live Mutual Visibility Counter */}
      <div className="rounded-2xl border border-ink-200/80 bg-warm-cream/60 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
            {isAnonymous ? "Anonymous" : "Standard"} Mode Summary
          </span>
          <span className="text-xs font-medium text-lavender-700">
            {visibleCount} of {mockCampusCandidates.length} sample peers mutually
            visible
          </span>
        </div>

        {totalBlockedInMode === 0 ? (
          <p className="text-xs text-ink-500">
            No departments or graduation batches blocked in{" "}
            {isAnonymous ? "Anonymous Casual" : "Standard Dating"} Mode.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {currentSettings.blockedDepartments.map((dept) => (
              <span
                key={`dept-${dept}`}
                className="inline-flex items-center gap-1 rounded-full border border-blush-200 bg-surface px-2.5 py-1 text-xs font-medium text-blush-500"
              >
                <Ban className="h-3 w-3" />
                {dept}
              </span>
            ))}
            {currentSettings.blockedGraduationYears.map((batch) => (
              <span
                key={`batch-${batch}`}
                className="inline-flex items-center gap-1 rounded-full border border-blush-200 bg-surface px-2.5 py-1 text-xs font-medium text-blush-500"
              >
                <Ban className="h-3 w-3" />
                {batch}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-ink-100">
        <Button type="button" variant="secondary" size="md" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>

        <Button type="submit" variant="primary" size="lg">
          <span>
            {isAnonymous ? "Save & Continue" : "Save Standard Privacy"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
