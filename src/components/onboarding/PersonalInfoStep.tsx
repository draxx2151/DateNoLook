import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Calendar, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { PersonalInfoData } from "../../types/onboarding";
import {
  calculateAgeFromDob,
  validatePersonalInfo,
  type PersonalValidationErrors,
} from "../../services/onboardingService";
import { appRoutes } from "../../config/navigation";
import { Button } from "../ui/Button";

const GENDER_OPTIONS = ["Woman", "Man", "Non-binary", "Self-describe"];
const INTERESTED_IN_OPTIONS = ["Women", "Men", "Everyone"];

interface PersonalInfoStepProps {
  data: PersonalInfoData;
  onChange: (patch: Partial<PersonalInfoData>) => void;
  onNext: () => void;
}

export function PersonalInfoStep({
  data,
  onChange,
  onNext,
}: PersonalInfoStepProps) {
  const [errors, setErrors] = useState<PersonalValidationErrors>({});
  const computedAge = calculateAgeFromDob(data.dateOfBirth);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validatePersonalInfo(data);
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
          Tell us who you are.
        </h1>
        <p className="text-sm sm:text-base text-ink-500">
          Your name and intro lead every blind conversation before your photo ever
          unblurs.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div className="space-y-2">
          <label
            htmlFor="onb-full-name"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700"
          >
            Full Name
          </label>
          <input
            id="onb-full-name"
            type="text"
            value={data.fullName}
            onChange={(e) => {
              onChange({ fullName: e.target.value });
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
            }}
            placeholder="e.g. Elena Vance"
            aria-invalid={Boolean(errors.fullName)}
            className={`w-full rounded-2xl border bg-warm-white/80 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-surface focus:outline-none ${
              errors.fullName
                ? "border-blush-500 ring-2 ring-blush-200/70"
                : "border-ink-200 focus:border-lavender-500 focus:ring-2 focus:ring-lavender-200/70"
            }`}
          />
          {errors.fullName && (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* Date of Birth */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="onb-dob"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700"
            >
              Date of Birth (18+)
            </label>
            {computedAge !== null && computedAge >= 18 && computedAge <= 100 && (
              <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[11px] font-semibold text-lavender-700">
                Age {computedAge}
              </span>
            )}
          </div>
          <div className="relative">
            <Calendar
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lavender-500"
            />
            <input
              id="onb-dob"
              type="date"
              value={data.dateOfBirth}
              onChange={(e) => {
                onChange({ dateOfBirth: e.target.value });
                if (errors.dateOfBirth)
                  setErrors((p) => ({ ...p, dateOfBirth: undefined }));
              }}
              aria-invalid={Boolean(errors.dateOfBirth)}
              className={`w-full rounded-2xl border bg-warm-white/80 py-3 pl-11 pr-4 text-sm text-ink-900 focus:bg-surface focus:outline-none ${
                errors.dateOfBirth
                  ? "border-blush-500 ring-2 ring-blush-200/70"
                  : "border-ink-200 focus:border-lavender-500 focus:ring-2 focus:ring-lavender-200/70"
              }`}
            />
          </div>
          {errors.dateOfBirth && (
            <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-blush-500">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{errors.dateOfBirth}</span>
            </p>
          )}
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
          Gender
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {GENDER_OPTIONS.map((option) => {
            const active = data.gender === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange({ gender: option });
                  if (errors.gender) setErrors((p) => ({ ...p, gender: undefined }));
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-2xl border px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? "border-lavender-500 bg-lavender-100/80 text-lavender-800 shadow-xs"
                    : "border-ink-200 bg-warm-white/70 text-ink-700 hover:border-lavender-300 hover:bg-lavender-50/50"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {errors.gender && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errors.gender}</span>
          </p>
        )}
      </div>

      {/* Interested In */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
          Interested In
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {INTERESTED_IN_OPTIONS.map((option) => {
            const active = data.interestedIn === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange({ interestedIn: option });
                  if (errors.interestedIn)
                    setErrors((p) => ({ ...p, interestedIn: undefined }));
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-2xl border px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? "border-blush-400 bg-blush-100/80 text-ink-900 shadow-xs"
                    : "border-ink-200 bg-warm-white/70 text-ink-700 hover:border-blush-300 hover:bg-blush-50/50"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {errors.interestedIn && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errors.interestedIn}</span>
          </p>
        )}
      </div>

      {/* Short Introduction */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="onb-intro"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700"
          >
            Short Introduction
          </label>
          <span className="text-xs text-ink-400 tabular-nums">
            {data.shortIntro.trim().length}/180
          </span>
        </div>
        <textarea
          id="onb-intro"
          rows={3}
          maxLength={180}
          value={data.shortIntro}
          onChange={(e) => {
            onChange({ shortIntro: e.target.value });
            if (errors.shortIntro)
              setErrors((p) => ({ ...p, shortIntro: undefined }));
          }}
          placeholder="A quick one-liner about your energy on campus..."
          aria-invalid={Boolean(errors.shortIntro)}
          className={`w-full rounded-2xl border bg-warm-white/80 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-surface focus:outline-none ${
            errors.shortIntro
              ? "border-blush-500 ring-2 ring-blush-200/70"
              : "border-ink-200 focus:border-lavender-500 focus:ring-2 focus:ring-lavender-200/70"
          }`}
        />
        {errors.shortIntro && (
          <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{errors.shortIntro}</span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-ink-100">
        <Link
          to={appRoutes.verifySuccess}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-lavender-700 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to verification</span>
        </Link>

        <Button type="submit" variant="primary" size="lg">
          <Sparkles className="h-4 w-4" />
          <span>Save & Continue</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
