import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { campusConfig } from "../../config/campus";
import type { VibeAnswers } from "../../types/onboarding";
import { validateVibeAnswers } from "../../services/onboardingService";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface VibeQuestionnaireStepProps {
  answers: VibeAnswers;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function VibeQuestionnaireStep({
  answers,
  onSelectAnswer,
  onPrev,
  onNext,
}: VibeQuestionnaireStepProps) {
  const [error, setError] = useState<string | null>(null);
  const questions = campusConfig.vibeQuestions;
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateVibeAnswers(answers, questions.length);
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
            Your campus vibe.
          </h1>
          <p className="text-sm sm:text-base text-ink-500">
            Six quick snapshots of how you spend weekends, connect, and meet—used
            to surface people with your kind of rhythm.
          </p>
        </div>

        <Badge tone={answeredCount === questions.length ? "lavender" : "blush"}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {answeredCount}/{questions.length} answered
          </span>
        </Badge>
      </div>

      <div className="space-y-6">
        {questions.map((item, qIdx) => (
          <div
            key={item.id}
            className="rounded-[var(--radius-card)] border border-ink-200/75 bg-warm-white/60 p-5 space-y-3.5"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-600">
                0{qIdx + 1} · {item.category}
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-ink-900">
                {item.question}
              </h2>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {item.options.map((opt) => {
                const selected = answers[item.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onSelectAnswer(item.id, opt.id);
                      if (error) setError(null);
                    }}
                    aria-pressed={selected}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      selected
                        ? "border-lavender-500 bg-lavender-100/80 shadow-xs"
                        : "border-ink-200 bg-surface/90 hover:border-lavender-300 hover:bg-lavender-50/45"
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-ink-900">
                        {opt.label}
                      </p>
                      <p className="text-xs leading-relaxed text-ink-500">
                        {opt.description}
                      </p>
                    </div>

                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-lavender-600 bg-lavender-600 text-white"
                          : "border-ink-200 bg-warm-white"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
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
          <span>Review Profile</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
