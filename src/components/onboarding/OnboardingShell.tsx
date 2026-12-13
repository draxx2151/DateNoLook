import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, GraduationCap, Lock } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Container } from "../ui/Container";

export interface OnboardingStepMeta {
  step: number;
  shortLabel: string;
}

export const onboardingStepList: OnboardingStepMeta[] = [
  { step: 1, shortLabel: "About You" },
  { step: 2, shortLabel: "Academics" },
  { step: 3, shortLabel: "Photo & Prompts" },
  { step: 4, shortLabel: "Interests" },
  { step: 5, shortLabel: "Standard Privacy" },
  { step: 6, shortLabel: "Anon Privacy" },
  { step: 7, shortLabel: "Campus Vibe" },
  { step: 8, shortLabel: "Summary" },
];

interface OnboardingShellProps {
  currentStep: number;
  highestCompletedStep: number;
  onSelectStep: (step: number) => void;
  children: ReactNode;
}

export function OnboardingShell({
  currentStep,
  highestCompletedStep,
  onSelectStep,
  children,
}: OnboardingShellProps) {
  const totalSteps = onboardingStepList.length;
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <section className="relative overflow-x-clip py-8 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-lavender-200/45 via-blush-100/40 to-transparent blur-3xl"
      />

      <Container>
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Header & Progress Bar */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lavender-600">
                  Step {currentStep} of {totalSteps}
                </p>
                <p className="font-serif text-xl sm:text-2xl font-semibold text-ink-900">
                  {onboardingStepList[currentStep - 1]?.shortLabel}
                </p>
              </div>

              <Badge tone="lavender">
                <GraduationCap className="h-3.5 w-3.5 text-lavender-600" />
                <span>{campusConfig.collegeName}</span>
              </Badge>
            </div>

            {/* Smooth Progress Track */}
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-lavender-100/90"
              role="progressbar"
              aria-valuenow={currentStep}
              aria-valuemin={1}
              aria-valuemax={totalSteps}
              aria-label="Onboarding progress"
            >
              <motion.div
                className="h-full rounded-full gradient-lavender-blush"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* Step Jump Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {onboardingStepList.map((item) => {
                const isActive = item.step === currentStep;
                const isCompleted = item.step <= highestCompletedStep && !isActive;
                const isReachable = item.step <= highestCompletedStep + 1;

                return (
                  <button
                    key={item.step}
                    type="button"
                    disabled={!isReachable}
                    onClick={() => onSelectStep(item.step)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] sm:px-3 sm:py-1.5 sm:text-xs font-medium transition-all ${
                      isActive
                        ? "border-lavender-500 bg-lavender-600 text-white shadow-xs"
                        : isCompleted
                        ? "cursor-pointer border-lavender-200 bg-lavender-50 text-lavender-700 hover:bg-lavender-100"
                        : isReachable
                        ? "cursor-pointer border-ink-200 bg-surface text-ink-700 hover:border-lavender-300"
                        : "cursor-not-allowed border-ink-100 bg-warm-white/70 text-ink-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <span className="tabular-nums opacity-80">{item.step}.</span>
                    )}
                    <span>{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Card */}
          <Card className="p-6 sm:p-10 shadow-[var(--shadow-lift)] border-lavender-200/80 bg-surface/95">
            {children}
          </Card>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-400">
            <Lock className="h-3.5 w-3.5 text-lavender-500 shrink-0" />
            <span>
              Your profile and privacy blockers automatically save in this browser
            </span>
          </p>
        </div>
      </Container>
    </section>
  );
}
