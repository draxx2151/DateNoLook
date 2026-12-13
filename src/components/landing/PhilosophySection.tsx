import { ShieldCheck } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { Container } from "../ui/Container";
import { MotionReveal } from "../ui/MotionReveal";

export function PhilosophySection() {
  return (
    <section id="etiquette" className="py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <MotionReveal className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lavender-600">
              Campus Etiquette
            </p>
            <h2 className="font-serif text-3xl font-semibold text-ink-900 sm:text-5xl leading-[1.08]">
              Intimacy needs a gentler room.
            </h2>
            <p className="text-base leading-relaxed text-ink-500">
              No public leaderboards, no superficial streaks, and no strangers outside{" "}
              {campusConfig.collegeName}. Just thoughtful presence within a circle
              you already share.
            </p>
          </MotionReveal>

          <div className="lg:col-span-7 grid gap-4">
            {campusConfig.communityValues.map((value, idx) => (
              <MotionReveal key={value.title} delay={idx * 0.08}>
                <div className="flex items-start gap-4 rounded-[var(--radius-card)] border border-ink-200/75 bg-surface/90 p-5 sm:p-6 shadow-[var(--shadow-soft)]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender-100 text-lavender-700">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-semibold text-ink-900">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-500">
                      {value.description}
                    </p>
                  </div>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
