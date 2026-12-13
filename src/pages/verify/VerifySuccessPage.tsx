import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { useCampusVerification } from "../../hooks/useCampusVerification";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { VerificationShell } from "../../components/verification/VerificationShell";

export function VerifySuccessPage() {
  const { state, resetVerification } = useCampusVerification();

  return (
    <VerificationShell
      backTo={appRoutes.home}
      backLabel="Back to home"
      stepLabel="Campus Verified"
    >
      <div className="space-y-7 text-center">
        {/* Animated Success Bloom */}
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1.08, opacity: 0.55 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-lavender-200 via-blush-100 to-lavender-100 blur-xs"
          />

          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-lavender-500 via-lavender-400 to-blush-400 shadow-[var(--shadow-pill)]"
          >
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="h-9 w-9 text-white"
              aria-hidden="true"
            >
              <motion.path
                d="M9.5 18.5L15.5 24.5L27 12.5"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
              />
            </svg>
          </motion.div>

          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.5, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.35 }}
            className="absolute -right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full border border-blush-200 bg-surface text-blush-500 shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </motion.span>
        </div>

        {/* Heading & Campus Badge */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <Badge tone="lavender" className="px-4 py-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-lavender-600" />
              <span>
                {campusConfig.collegeName} · Verified Member
              </span>
            </Badge>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-ink-900 leading-tight">
            You&apos;re in. Welcome to your campus.
          </h1>

          <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-ink-500">
            {state.email ? (
              <>
                Confirmed with{" "}
                <span className="font-medium text-ink-800">{state.email}</span>.{" "}
              </>
            ) : null}
            Next up, craft your voice-and-prompt profile before meeting anyone at{" "}
            {campusConfig.shortName}.
          </p>
        </div>

        {/* Continue CTA */}
        <div className="space-y-4 pt-2">
          <Button
            to={appRoutes.onboarding}
            variant="primary"
            size="lg"
            className="w-full"
          >
            <span>Continue to Profile Creation</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-ink-500">
            <Link
              to={appRoutes.home}
              className="font-medium hover:text-lavender-700 transition-colors"
            >
              Return to landing page
            </Link>
            <span className="text-ink-300" aria-hidden="true">
              ·
            </span>
            <Link
              to={appRoutes.verify}
              onClick={resetVerification}
              className="inline-flex items-center gap-1 font-medium hover:text-lavender-700 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset demo verification</span>
            </Link>
          </div>
        </div>
      </div>
    </VerificationShell>
  );
}
