import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  IdCard,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { useCampusVerification } from "../../hooks/useCampusVerification";
import { validateCampusEmail } from "../../services/verificationService";
import { BrandMark } from "../../components/ui/BrandMark";
import { Button } from "../../components/ui/Button";
import { VerificationShell } from "../../components/verification/VerificationShell";

export function VerifyEntryPage() {
  const navigate = useNavigate();
  const { state, sendOtpToEmail } = useCampusVerification();

  const [email, setEmail] = useState(state.email);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validation = validateCampusEmail(
      email,
      campusConfig.emailDomain,
      campusConfig.collegeName
    );

    if (!validation.valid) {
      setError(validation.error ?? "Please check your college email.");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendOtpToEmail(validation.normalizedEmail);
      navigate(appRoutes.verifyOtp);
    } catch {
      setError("Could not start verification right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <VerificationShell
      backTo={appRoutes.home}
      backLabel="Back to home"
      stepLabel="Campus Entry"
    >
      <div className="space-y-7">
        {/* Brand & Header */}
        <div className="space-y-4">
          <BrandMark size="sm" campusShortName={campusConfig.shortName} />

          <div className="space-y-2 pt-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900 leading-tight">
              Your campus. Your people.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-ink-500">
              dateNoLook is reserved exclusively for students at{" "}
              <span className="font-medium text-ink-900">
                {campusConfig.collegeName}
              </span>
              . Confirm your campus identity to step inside the circle.
            </p>
          </div>
        </div>

        {/* College Email Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="campus-email"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700"
            >
              Official College Email
            </label>

            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-lavender-500"
              />
              <input
                id="campus-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={`you@${campusConfig.emailDomain}`}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "campus-email-error" : "campus-email-hint"
                }
                className={`w-full rounded-2xl border bg-warm-white/75 py-3.5 pl-11 pr-4 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:bg-surface focus:outline-none ${
                  error
                    ? "border-blush-500 ring-2 ring-blush-200/70"
                    : "border-ink-200 hover:border-lavender-300 focus:border-lavender-500 focus:ring-2 focus:ring-lavender-200/70"
                }`}
              />
            </div>

            {error ? (
              <p
                id="campus-email-error"
                role="alert"
                className="flex items-start gap-1.5 text-xs font-medium text-blush-500"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            ) : (
              <p id="campus-email-hint" className="text-xs text-ink-400">
                Requires an active{" "}
                <span className="font-medium text-ink-700">
                  @{campusConfig.emailDomain}
                </span>{" "}
                address.
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Preparing verification...</span>
              </>
            ) : (
              <>
                <span>Continue with Campus Email</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-ink-200/80" />
          <span className="mx-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Or verify another way
          </span>
          <div className="flex-grow border-t border-ink-200/80" />
        </div>

        {/* Alternative College ID Option */}
        <Link
          to={appRoutes.verifyId}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-lavender-200/80 bg-lavender-50/55 p-4 transition-all hover:border-lavender-300 hover:bg-lavender-50"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush-100 text-blush-500">
              <IdCard className="h-5 w-5" />
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-ink-900">
                Verify with Student ID Card
              </p>
              <p className="text-xs leading-relaxed text-ink-500">
                Don’t have inbox access right now? Submit your{" "}
                {campusConfig.shortName} ID for review.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-lavender-600 transition-transform group-hover:translate-x-0.5" />
        </Link>

        {/* Privacy Reassurance */}
        <div className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-warm-white/80 p-4 text-xs leading-relaxed text-ink-500">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lavender-600" />
          <p>
            <strong className="font-semibold text-ink-800">
              Private by design:
            </strong>{" "}
            Your student email or ID is used solely to confirm enrollment at{" "}
            {campusConfig.collegeName} and is never displayed on your dating
            profile.
          </p>
        </div>
      </div>
    </VerificationShell>
  );
}
