import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Shield,
  Sparkles,
  VenetianMask,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { mockCampusCandidates } from "../../data/mockCampusUsers";
import {
  calculateAgeFromDob,
  toPrivacyProfile,
} from "../../services/onboardingService";
import { filterDiscoverableUsers } from "../../services/privacyEngine";
import type { OnboardingProfileState } from "../../types/onboarding";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface OnboardingCompletionStepProps {
  profile: OnboardingProfileState;
  onEditStep: (step: number) => void;
  onPrev: () => void;
  onComplete: () => void;
}

export function OnboardingCompletionStep({
  profile,
  onEditStep,
  onPrev,
  onComplete,
}: OnboardingCompletionStepProps) {
  const navigate = useNavigate();

  const age = calculateAgeFromDob(profile.personal.dateOfBirth);
  const privacyProfile = toPrivacyProfile(profile);

  const standardVisibleCount = filterDiscoverableUsers(
    privacyProfile,
    mockCampusCandidates,
    "standard"
  ).length;
  const anonymousVisibleCount = filterDiscoverableUsers(
    privacyProfile,
    mockCampusCandidates,
    "anonymous"
  ).length;

  const answeredPrompts = profile.media.prompts.filter(
    (p) => p.answer.trim().length > 0
  );

  const vibeTraits = campusConfig.vibeQuestions
    .map((q) => {
      const selectedId = profile.vibeAnswers[q.id];
      return q.options.find((o) => o.id === selectedId);
    })
    .filter((opt): opt is NonNullable<typeof opt> => Boolean(opt));

  const handleEnterApp = () => {
    onComplete();
    navigate(appRoutes.discover);
  };

  return (
    <div className="space-y-8">
      {/* Celebration Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-lavender-500 via-lavender-400 to-blush-400 text-white shadow-[var(--shadow-pill)]"
        >
          <CheckCircle2 className="h-8 w-8" />
        </motion.div>

        <div className="flex justify-center">
          <Badge tone="lavender" className="text-[11px] sm:text-xs whitespace-nowrap">
            <Sparkles className="h-3.5 w-3.5 text-lavender-600 shrink-0" />
            <span>Profile Complete · {campusConfig.shortName}</span>
          </Badge>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-ink-900">
          Everything is set,{" "}
          <span className="italic font-normal text-lavender-600">
            {profile.personal.fullName.split(" ")[0] || "friend"}.
          </span>
        </h1>
        <p className="mx-auto max-w-lg text-sm sm:text-base text-ink-500">
          Review your blind-first profile and two-way privacy boundaries before
          entering {campusConfig.collegeName} discovery.
        </p>
      </div>

      {/* Profile Preview Card */}
      <div className="rounded-[var(--radius-panel)] border border-lavender-200/80 bg-gradient-to-br from-lavender-50/75 via-surface to-blush-50/65 p-6 sm:p-7 space-y-5 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-18 w-18 shrink-0 overflow-hidden rounded-2xl border border-lavender-200 bg-gradient-to-br from-lavender-200 to-blush-200 flex items-center justify-center">
              {profile.media.photoDataUrl ? (
                <img
                  src={profile.media.photoDataUrl}
                  alt={profile.personal.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-serif text-2xl font-semibold text-lavender-800">
                  {(profile.personal.fullName || "D").charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-900">
                  {profile.personal.fullName}
                  {age !== null ? `, ${age}` : ""}
                </h2>
                <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-xs font-semibold text-lavender-700">
                  {profile.personal.gender}
                </span>
              </div>

              <p className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-ink-600 text-ink-500">
                <GraduationCap className="h-4 w-4 text-lavender-600" />
                <span>{profile.academic.department}</span>
                <span>·</span>
                <span>{profile.academic.graduationYear}</span>
                <span>·</span>
                <span>{profile.academic.academicStatus}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink-200 bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-700 hover:border-lavender-300 hover:text-lavender-700"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Details</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-ink-700">
          {profile.media.bio || profile.personal.shortIntro}
        </p>

        {/* Answered Prompts */}
        {answeredPrompts.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {answeredPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className="rounded-2xl border border-lavender-100 bg-surface/90 p-3.5 space-y-1"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-lavender-700">
                  {prompt.question}
                </p>
                <p className="text-xs leading-relaxed text-ink-800">
                  “{prompt.answer}”
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Selected Interests & Vibe Tags */}
        <div className="space-y-2.5 pt-2 border-t border-ink-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-lavender-200 bg-lavender-50 px-3 py-1 text-xs font-medium text-lavender-800"
              >
                {interest}
              </span>
            ))}
          </div>

          {vibeTraits.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {vibeTraits.map((trait) => (
                <span
                  key={trait.id}
                  className="rounded-full border border-blush-200 bg-blush-50 px-2.5 py-0.5 text-[11px] font-medium text-blush-500"
                >
                  #{trait.traitTag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Independent Privacy Summaries */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Standard Mode Summary */}
        <div className="min-w-0 rounded-[var(--radius-card)] border border-lavender-200/80 bg-surface p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-lavender-600" />
              <h3 className="font-serif text-xl font-semibold text-ink-900">
                Standard Mode Privacy
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onEditStep(5)}
              className="cursor-pointer text-xs font-semibold text-lavender-700 hover:underline"
            >
              Edit
            </button>
          </div>

          <p className="text-xs text-ink-500">
            {standardVisibleCount} of {mockCampusCandidates.length} sample peers
            mutually visible
          </p>

          {profile.privacy.standard.blockedDepartments.length === 0 &&
          profile.privacy.standard.blockedGraduationYears.length === 0 ? (
            <p className="text-xs font-medium text-ink-700">
              Open to all departments and graduation cohorts.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {profile.privacy.standard.blockedDepartments.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1 rounded-full bg-blush-50 border border-blush-200 px-2.5 py-1 text-xs font-medium text-blush-500"
                >
                  <Ban className="h-3 w-3" />
                  {d}
                </span>
              ))}
              {profile.privacy.standard.blockedGraduationYears.map((y) => (
                <span
                  key={y}
                  className="inline-flex items-center gap-1 rounded-full bg-blush-50 border border-blush-200 px-2.5 py-1 text-xs font-medium text-blush-500"
                >
                  <Ban className="h-3 w-3" />
                  {y}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Anonymous Mode Summary */}
        <div className="min-w-0 rounded-[var(--radius-card)] border border-blush-200/80 bg-surface p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VenetianMask className="h-4 w-4 text-blush-500" />
              <h3 className="font-serif text-xl font-semibold text-ink-900">
                Anonymous Mode Privacy
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onEditStep(6)}
              className="cursor-pointer text-xs font-semibold text-lavender-700 hover:underline"
            >
              Edit
            </button>
          </div>

          <p className="text-xs text-ink-500">
            {anonymousVisibleCount} of {mockCampusCandidates.length} sample
            peers mutually visible
          </p>

          {profile.privacy.anonymous.blockedDepartments.length === 0 &&
          profile.privacy.anonymous.blockedGraduationYears.length === 0 ? (
            <p className="text-xs font-medium text-ink-700">
              Open to all departments and graduation cohorts.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {profile.privacy.anonymous.blockedDepartments.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1 rounded-full bg-blush-50 border border-blush-200 px-2.5 py-1 text-xs font-medium text-blush-500"
                >
                  <Ban className="h-3 w-3" />
                  {d}
                </span>
              ))}
              {profile.privacy.anonymous.blockedGraduationYears.map((y) => (
                <span
                  key={y}
                  className="inline-flex items-center gap-1 rounded-full bg-blush-50 border border-blush-200 px-2.5 py-1 text-xs font-medium text-blush-500"
                >
                  <Ban className="h-3 w-3" />
                  {y}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Enter CTA */}
      <div className="flex flex-col-reverse gap-3 pt-4 border-t border-ink-100 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="secondary" size="md" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>

        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={handleEnterApp}
          className="sm:px-9"
        >
          <span>Enter dateNoLook</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
