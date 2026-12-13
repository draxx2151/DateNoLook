import { GraduationCap, MessageCircleHeart, Sparkles } from "lucide-react";
import { campusConfig } from "../../config/campus";
import { Card } from "../ui/Card";
import { Container } from "../ui/Container";
import { MotionReveal } from "../ui/MotionReveal";

const steps = [
  {
    number: "01",
    title: "Single-Campus Entry",
    description: `Join exclusively through your @${campusConfig.emailDomain} student identity. Every conversation stays inside ${campusConfig.shortName}.`,
    icon: GraduationCap,
    accent: "bg-lavender-100 text-lavender-700",
  },
  {
    number: "02",
    title: "Voice & Prompt Chemistry",
    description:
      "Lead with an alias, your department, a short voice cadence, and candid answers—no split-second photo swiping.",
    icon: MessageCircleHeart,
    accent: "bg-blush-100 text-blush-500",
  },
  {
    number: "03",
    title: "Mutual Reveal on Campus",
    description: `Once curiosity becomes mutual, both people lift the veil together and pick a familiar ${campusConfig.shortName} spot to meet.`,
    icon: Sparkles,
    accent: "bg-lavender-100 text-lavender-700",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-24">
      <Container>
        <MotionReveal className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lavender-600">
            The Ritual
          </p>
          <h2 className="font-serif text-3xl font-semibold text-ink-900 sm:text-5xl">
            Slow enough to feel real.
          </h2>
          <p className="text-base leading-relaxed text-ink-500">
            Designed to replace swipe fatigue with the quiet anticipation of getting
            to know someone across the quad.
          </p>
        </MotionReveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <MotionReveal key={step.number} delay={index * 0.08}>
                <Card hoverable className="h-full flex flex-col justify-between">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${step.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-2xl italic text-ink-300">
                        {step.number}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="font-serif text-2xl font-semibold text-ink-900">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-500">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-lavender-300 to-blush-300" />
                </Card>
              </MotionReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
