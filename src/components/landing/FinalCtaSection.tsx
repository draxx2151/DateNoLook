import { ArrowRight, Sparkles } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { MotionReveal } from "../ui/MotionReveal";

export function FinalCtaSection() {
  return (
    <section className="pt-8 pb-24 sm:pb-28">
      <Container>
        <MotionReveal>
          <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-lavender-200 bg-gradient-to-br from-lavender-100/75 via-warm-white to-blush-100/80 px-6 py-12 text-center shadow-[var(--shadow-lift)] sm:px-14 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-10 h-56 w-56 rounded-full bg-blush-200/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-lavender-300/40 blur-3xl"
            />

            <div className="relative mx-auto max-w-2xl space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender-200 bg-surface/90 px-4 py-1.5 text-xs font-medium text-lavender-700">
                <Sparkles className="h-3.5 w-3.5 text-blush-500" />
                <span>{campusConfig.cohortLabel}</span>
              </span>

              <h2 className="font-serif text-3xl font-semibold text-ink-900 sm:text-5xl">
                Ready to meet {campusConfig.shortName} without the noise?
              </h2>

              <p className="mx-auto max-w-lg text-sm sm:text-base leading-relaxed text-ink-500">
                Step inside the frontend preview using a placeholder{" "}
                <code className="rounded-md bg-surface px-1.5 py-0.5 text-xs font-medium text-lavender-700 border border-lavender-200/80">
                  @{campusConfig.emailDomain}
                </code>{" "}
                identity—more campus views will build right onto this foundation.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <Button to={appRoutes.verify} variant="primary" size="lg">
                  <span>Open Campus Entry</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button to={appRoutes.discover} variant="secondary" size="lg">
                  Explore Blind Feed Stub
                </Button>
              </div>
            </div>
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
