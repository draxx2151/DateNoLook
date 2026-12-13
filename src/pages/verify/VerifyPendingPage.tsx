import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  FileText,
  IdCard,
  Mail,
  RefreshCw,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { useCampusVerification } from "../../hooks/useCampusVerification";
import { formatFileSize } from "../../services/verificationService";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { VerificationShell } from "../../components/verification/VerificationShell";

export function VerifyPendingPage() {
  const { state } = useCampusVerification();
  const uploaded = state.uploadedId;

  const submittedLabel = uploaded?.submittedAt
    ? new Date(uploaded.submittedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  const isPdf =
    uploaded?.fileType === "application/pdf" ||
    uploaded?.fileName.toLowerCase().endsWith(".pdf");

  return (
    <VerificationShell
      backTo={appRoutes.home}
      backLabel="Back to landing page"
      stepLabel="Review Status"
    >
      <div className="space-y-7 text-center">
        {/* Animated Visual Status Indicator */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.16, 1], opacity: [0.45, 0.18, 0.45] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-lavender-200 to-blush-200"
          />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-16 w-16 items-center justify-center rounded-full border border-lavender-200 bg-surface shadow-[var(--shadow-soft)]"
          >
            <Clock className="h-7 w-7 text-lavender-600" />
          </motion.span>
        </div>

        <div className="space-y-3">
          <div className="flex justify-center">
            <Badge tone="blush">
              <span className="h-2 w-2 rounded-full bg-blush-500 animate-pulse" />
              <span>Simulated Status · Pending Approval</span>
            </Badge>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
            Your campus verification is under review.
          </h1>

          <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-ink-500">
            Thank you for submitting your {campusConfig.shortName} student ID. In
            the live platform, our campus moderators review cards within a few
            hours—here this state is simulated locally.
          </p>
        </div>

        {/* Uploaded File Summary */}
        {uploaded ? (
          <div className="rounded-[var(--radius-card)] border border-lavender-200/80 bg-lavender-50/50 p-5 text-left space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lavender-700">
                Submitted Document
              </span>
              {submittedLabel && (
                <span className="text-xs text-ink-400">
                  Submitted {submittedLabel}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4">
              {uploaded.previewDataUrl && !isPdf ? (
                <img
                  src={uploaded.previewDataUrl}
                  alt={`Submitted student ID ${uploaded.fileName}`}
                  className="h-14 w-14 shrink-0 rounded-xl border border-ink-200/80 object-cover bg-surface"
                />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-ink-200/80 bg-surface text-blush-500">
                  <FileText className="h-6 w-6" />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">
                  {uploaded.fileName}
                </p>
                <p className="mt-0.5 text-xs text-ink-500">
                  {formatFileSize(uploaded.fileSize)} · {campusConfig.collegeName} ID
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[var(--radius-card)] border border-ink-200/75 bg-warm-white/80 p-5 text-sm text-ink-500 space-y-2">
            <div className="flex items-center justify-center gap-2 font-medium text-ink-800">
              <IdCard className="h-4 w-4 text-lavender-600" />
              <span>No ID file found in this browser session</span>
            </div>
            <p className="text-xs text-ink-500">
              Upload a student ID on the previous step to view your submission summary here.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3 pt-1">
          <Button to={appRoutes.home} variant="primary" size="lg" className="w-full">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Landing Page</span>
          </Button>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs">
            <Link
              to={appRoutes.verifyId}
              className="inline-flex items-center gap-1.5 font-medium text-ink-500 hover:text-lavender-700 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Replace submitted ID</span>
            </Link>
            <span className="text-ink-300" aria-hidden="true">
              ·
            </span>
            <Link
              to={appRoutes.verify}
              className="inline-flex items-center gap-1.5 font-medium text-ink-500 hover:text-lavender-700 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Try @{campusConfig.emailDomain} email instead</span>
            </Link>
          </div>
        </div>
      </div>
    </VerificationShell>
  );
}
