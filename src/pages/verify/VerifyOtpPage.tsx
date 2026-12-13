import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  MailCheck,
  RotateCw,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { useCampusVerification } from "../../hooks/useCampusVerification";
import { useCountdown } from "../../hooks/useCountdown";
import { DEMO_OTP_CODE } from "../../services/verificationService";
import { Button } from "../../components/ui/Button";
import { VerificationShell } from "../../components/verification/VerificationShell";

const OTP_LENGTH = 6;

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const { state, resendOtp, submitOtpCode } = useCampusVerification();
  const resendSecondsLeft = useCountdown(state.resendAvailableAt);

  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => "")
  );
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isVerifiedBanner, setIsVerifiedBanner] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Graceful fallback if user lands directly on /verify/otp without entering an email
  if (!state.email) {
    return (
      <VerificationShell
        backTo={appRoutes.verify}
        backLabel="Back to campus entry"
        stepLabel="Step 2 of 2"
      >
        <div className="space-y-5 text-center py-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
            <MailCheck className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-ink-900">
              Start with your campus email
            </h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-500">
              Enter your @{campusConfig.emailDomain} address first so we know where
              to route your verification step.
            </p>
          </div>
          <Button to={appRoutes.verify} variant="primary" size="md">
            <span>Go to Campus Verification</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </VerificationShell>
    );
  }

  const codeValue = digits.join("");
  const isCodeComplete = digits.every((d) => d.length === 1);

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      setError(null);
      return;
    }

    // Handle multi-character input (e.g. mobile autofill)
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, OTP_LENGTH).split("");
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((char, offset) => {
          if (index + offset < OTP_LENGTH) {
            next[index + offset] = char;
          }
        });
        return next;
      });
      const focusTarget = Math.min(index + chars.length, OTP_LENGTH - 1);
      inputRefs.current[focusTarget]?.focus();
      setError(null);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    setError(null);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
        setError(null);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        setError(null);
      }
      event.preventDefault();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const sliced = pasted.slice(0, OTP_LENGTH).split("");
    setDigits(() =>
      Array.from({ length: OTP_LENGTH }, (_, i) => sliced[i] ?? "")
    );
    setError(null);

    const nextFocusIndex = Math.min(sliced.length, OTP_LENGTH) - 1;
    if (nextFocusIndex >= 0) {
      inputRefs.current[nextFocusIndex]?.focus();
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusNotice(null);

    if (!isCodeComplete) {
      setError("Please enter all 6 digits before continuing.");
      return;
    }

    setIsVerifying(true);
    try {
      const result = await submitOtpCode(codeValue);
      if (!result.verified) {
        setError(result.message);
        return;
      }

      setIsVerifiedBanner(true);
      window.setTimeout(() => {
        navigate(appRoutes.verifySuccess);
      }, 500);
    } catch {
      setError("Verification could not be completed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendSecondsLeft > 0 || isResending) return;
    setError(null);
    setStatusNotice(null);
    setIsResending(true);

    try {
      await resendOtp();
      setDigits(Array.from({ length: OTP_LENGTH }, () => ""));
      setStatusNotice(`A fresh simulated code was prepared for ${state.email}.`);
      inputRefs.current[0]?.focus();
    } finally {
      setIsResending(false);
    }
  };

  return (
    <VerificationShell
      backTo={appRoutes.verify}
      backLabel="Back to email"
      stepLabel="Step 2 of 2 · Code"
    >
      <div className="space-y-7">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
            <MailCheck className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
            Check your campus inbox.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-ink-500">
            Enter the 6-digit confirmation code for{" "}
            <span className="font-semibold text-ink-900 break-words">
              {state.email}
            </span>
            .
          </p>
        </div>

        {/* Honest Demo Mode Notice */}
        <div className="flex items-start gap-3 rounded-2xl border border-lavender-200/80 bg-lavender-50/65 px-4 py-3 text-xs leading-relaxed text-lavender-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-lavender-600" />
          <p>
            <strong className="font-semibold">Simulated Demo Mode:</strong> No
            real email is delivered in this frontend prototype. Enter sample code{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-semibold text-lavender-700 border border-lavender-200">
              {DEMO_OTP_CODE}
            </code>{" "}
            to preview verification.
          </p>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleVerify} noValidate className="space-y-5">
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
              6-Digit Code
            </legend>

            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={digit}
                  aria-label={`Verification digit ${index + 1} of ${OTP_LENGTH}`}
                  aria-invalid={Boolean(error)}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  disabled={isVerifying || isVerifiedBanner}
                  className={`h-13 sm:h-15 w-full rounded-2xl border text-center font-serif text-2xl sm:text-3xl font-semibold text-ink-900 transition-all focus:outline-none ${
                    error
                      ? "border-blush-500 bg-blush-50/50 ring-2 ring-blush-200/70"
                      : isVerifiedBanner
                      ? "border-lavender-500 bg-lavender-50"
                      : "border-ink-200 bg-warm-white/75 hover:border-lavender-300 focus:border-lavender-500 focus:bg-surface focus:ring-2 focus:ring-lavender-200/75"
                  }`}
                />
              ))}
            </div>
          </fieldset>

          {/* Error Feedback */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-blush-200 bg-blush-50/90 px-4 py-3 text-xs font-medium text-blush-500"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Feedback */}
          {isVerifiedBanner && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-lavender-200 bg-lavender-50 px-4 py-3 text-xs font-medium text-lavender-700"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lavender-600" />
              <span>Campus email confirmed. Opening your welcome pass...</span>
            </motion.div>
          )}

          {/* Resend Feedback */}
          {statusNotice && !error && !isVerifiedBanner && (
            <p role="status" className="text-xs font-medium text-lavender-700">
              {statusNotice}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isVerifying || isVerifiedBanner}
            className="w-full"
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying code...</span>
              </>
            ) : isVerifiedBanner ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Verified</span>
              </>
            ) : (
              <>
                <span>Verify & Continue</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Resend & Back Controls */}
        <div className="flex flex-col gap-3 border-t border-ink-100 pt-5 sm:flex-row sm:items-center sm:justify-between text-xs">
          <div className="flex items-center gap-2">
            {resendSecondsLeft > 0 ? (
              <span className="text-ink-400 tabular-nums">
                Resend code in <strong className="font-semibold text-ink-700">{resendSecondsLeft}s</strong>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-lavender-700 hover:text-lavender-800 disabled:opacity-50"
              >
                <RotateCw
                  className={`h-3.5 w-3.5 ${isResending ? "animate-spin" : ""}`}
                />
                <span>{isResending ? "Sending..." : "Resend verification code"}</span>
              </button>
            )}
          </div>

          <Link
            to={appRoutes.verify}
            className="font-medium text-ink-500 hover:text-lavender-700 transition-colors"
          >
            Use a different email or ID
          </Link>
        </div>
      </div>
    </VerificationShell>
  );
}
