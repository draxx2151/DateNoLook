import { Clock, MapPin } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { Container } from "../ui/Container";
import { MotionReveal } from "../ui/MotionReveal";

export function CampusSpotsSection() {
  return (
    <section id="campus-spots" className="py-20 sm:py-24">
      <Container>
        <div className="rounded-[var(--radius-panel)] border border-lavender-200/70 bg-gradient-to-br from-lavender-50/75 via-surface to-blush-50/70 p-7 sm:p-12 shadow-[var(--shadow-soft)]">
          <MotionReveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl space-y-3">
              <Badge tone="blush">Configured for {campusConfig.collegeName}</Badge>
              <h2 className="font-serif text-3xl font-semibold text-ink-900 sm:text-5xl">
                Curated places for a first hello.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink-500">
                Every campus edition adapts to real paths, cafés, and sunlit corners
                of <span className="font-medium text-ink-800">{campusConfig.shortName}</span>.
              </p>
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-400">
              {campusConfig.city}
            </p>
          </MotionReveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {campusConfig.spots.map((spot, idx) => (
              <MotionReveal key={spot.id} delay={idx * 0.06}>
                <Card hoverable className="h-full bg-surface/95">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-lavender-600">
                      <MapPin className="h-3.5 w-3.5" />
                      {spot.area}
                    </span>
                    <span className="rounded-full bg-blush-50 border border-blush-200/70 px-3 py-0.5 text-xs font-medium text-blush-500">
                      {spot.vibe}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-semibold text-ink-900">
                    {spot.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {spot.description}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-400">
                    <Clock className="h-3.5 w-3.5 text-lavender-500" />
                    <span>{spot.walkTime}</span>
                  </div>
                </Card>
              </MotionReveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
