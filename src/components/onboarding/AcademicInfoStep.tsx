import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import type { AcademicInfoData } from "../../types/onboarding";
import {
  validateAcademicInfo,
  type AcademicValidationErrors,
} from "../../services/onboardingService";
import { Button } from "../ui/Button";

interface AcademicInfoStepProps {
  data: AcademicInfoData;
  onChange: (patch: Partial<AcademicInfoData>) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function AcademicInfoStep({
  data,
  onChange,
  onPrev,
  onNext,
}: AcademicInfoStepProps) {
  const [errors, setErrors] = useState<AcademicValidationErrors>({});

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateAcademicInfo(data);
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
          Your corner of {campusConfig.shortName}.
        </h1>
        <p className="text-sm sm:text-base text-ink-500">
          Select your department and cohort from the {campusConfig.collegeName}{" "}
          directory. This powers both discovery and your two-way privacy blocker.
        </p>
      </div>

      {/* Department Selection */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
          College Department
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {campusConfig.departments.map((dept) => {
            const active = data.department === dept.name;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => {
                  onChange({ department: dept.name });
                  if (errors.department)
                    setErrors((p) => ({ ...p, department: undefined }));
                }}
                aria-pressed={active}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-lavender-500 bg-lavender-100/75 shadow-xs"
                    : "border-ink-200 bg-warm-white/75 hover:border-lavender-300 hover:bg-lavender-50/50"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {dept.name}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-ink-500">
                    <Building2 className="h-3 w-3 text-lavender-500" />
                    <span>{dept.building}</span>
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    active
                      ? "bg-lavender-600 text-white"
                      : "bg-ink-100 text-ink-600"
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                  {dept.shortCode}
                </span>
              </button>
            );
          })}
        </div>

        {errors.department && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errors.department}</span>
          </p>
        )}
      </div>

      {/* Graduation Year / Batch */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
          Graduation Year / Cohort
        </p>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {campusConfig.graduationBatches.map((batch) => {
            const active = data.graduationYear === batch.label;
            return (
              <button
                key={batch.id}
                type="button"
                onClick={() => {
                  onChange({ graduationYear: batch.label });
                  if (errors.graduationYear)
                    setErrors((p) => ({ ...p, graduationYear: undefined }));
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-2xl border p-3 text-center transition-all ${
                  active
                    ? "border-blush-400 bg-blush-100/80 text-ink-900 shadow-xs"
                    : "border-ink-200 bg-warm-white/75 text-ink-700 hover:border-blush-300 hover:bg-blush-50/50"
                }`}
              >
                <p className="text-sm font-semibold">{batch.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {batch.cohortName}
                </p>
              </button>
            );
          })}
        </div>

        {errors.graduationYear && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errors.graduationYear}</span>
          </p>
        )}
      </div>

      {/* Academic Status */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
          Academic Status
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {campusConfig.academicStatuses.map((status) => {
            const active = data.academicStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  onChange({ academicStatus: status });
                  if (errors.academicStatus)
                    setErrors((p) => ({ ...p, academicStatus: undefined }));
                }}
                aria-pressed={active}
                className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                  active
                    ? "border-lavender-500 bg-lavender-100/75 text-lavender-800 shadow-xs"
                    : "border-ink-200 bg-warm-white/75 text-ink-700 hover:border-lavender-300"
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0 text-lavender-600" />
                <span>{status}</span>
              </button>
            );
          })}
        </div>

        {errors.academicStatus && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errors.academicStatus}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-ink-100">
        <Button type="button" variant="secondary" size="md" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>

        <Button type="submit" variant="primary" size="lg">
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
