import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, Lock } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Container } from "../ui/Container";

interface VerificationShellProps {
  children: ReactNode;
  backTo?: string;
  backLabel?: string;
  stepLabel?: string;
  maxWidthClass?: string;
}

export function VerificationShell({
  children,
  backTo = "/",
  backLabel = "Back to home",
  stepLabel,
  maxWidthClass = "max-w-xl",
}: VerificationShellProps) {
  return (
    <section className="relative overflow-hidden py-10 sm:py-16">
      {/* Ambient editorial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-80 w-[560px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-lavender-200/45 via-blush-100/40 to-transparent blur-3xl"
      />

      <Container>
        <div className={`mx-auto ${maxWidthClass} space-y-5`}>
          {/* Top navigation & campus context row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={backTo}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-lavender-50 hover:text-lavender-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </Link>

            <div className="flex items-center gap-2">
              {stepLabel && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  {stepLabel}
                </span>
              )}
              <Badge tone="lavender">
                <GraduationCap className="h-3.5 w-3.5 text-lavender-600" />
                <span>{campusConfig.shortName}</span>
              </Badge>
            </div>
          </div>

          {/* Main Elevated Surface */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 sm:p-10 shadow-[var(--shadow-lift)] border-lavender-200/80 bg-surface/95">
              {children}
            </Card>
          </motion.div>

          {/* Subtle footer reassurance */}
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-400">
            <Lock className="h-3.5 w-3.5 text-lavender-500 shrink-0" />
            <span>
              Frontend prototype for {campusConfig.collegeName} · Progress saved locally
            </span>
          </p>
        </div>
      </Container>
    </section>
  );
}
