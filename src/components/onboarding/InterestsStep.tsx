import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { validateInterests } from "../../services/onboardingService";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface InterestsStepProps {
  selectedInterests: string[];
  onToggleInterest: (label: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function InterestsStep({
  selectedInterests,
  onToggleInterest,
  onPrev,
  onNext,
}: InterestsStepProps) {
  const [error, setError] = useState<string | null>(null);
  const minRequired = campusConfig.minInterestsRequired;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateInterests(selectedInterests, minRequired);
    setError(validationError);
    if (!validationError) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2 max-w-xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
            What fills your free hours?
          </h1>
          <p className="text-sm sm:text-base text-ink-500">
            Choose at least {minRequired} interests so your matches share natural
            conversation starters.
          </p>
        </div>

        <Badge
          tone={selectedInterests.length >= minRequired ? "lavender" : "blush"}
        >
          <span>
            {selectedInterests.length} selected · Min {minRequired}
          </span>
        </Badge>
      </div>

      {/* Selected Chips Tray */}
      {selectedInterests.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-lavender-200/75 bg-lavender-50/55 p-3.5">
          {selectedInterests.map((interest) => (
            <button
              key={interest}
              type="button"
              onClick={() => onToggleInterest(interest)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lavender-300 bg-surface px-3 py-1 text-xs font-semibold text-lavender-800 shadow-2xs transition-colors hover:border-blush-300 hover:bg-blush-50"
            >
              <span>{interest}</span>
              <X className="h-3 w-3 text-ink-400" />
            </button>
          ))}
        </div>
      )}

      {/* Interactive Interest Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {campusConfig.interestOptions.map((option) => {
          const active = selectedInterests.includes(option.label);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                onToggleInterest(option.label);
                if (error) setError(null);
              }}
              aria-pressed={active}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                active
                  ? "border-lavender-500 bg-lavender-100/80 shadow-xs"
                  : "border-ink-200 bg-warm-white/75 hover:border-lavender-300 hover:bg-lavender-50/45"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink-900">
                  {option.label}
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    active
                      ? "border-lavender-600 bg-lavender-600 text-white"
                      : "border-ink-200 bg-surface"
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ink-500">
                {option.categoryHint}
              </p>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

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
