import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  MapPin,
  Mic,
  Sparkles,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

const WAVE_BARS = [35, 62, 48, 84, 58, 92, 46, 70, 88, 52, 68, 40, 76, 54, 38];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const activeSample = campusConfig.samplePrompts[activeIndex];
  const featuredSpot = campusConfig.spots[activeIndex] ?? campusConfig.spots[0];

  return (
    <section className="relative overflow-hidden pt-10 pb-20 sm:pt-16 sm:pb-28">
      {/* Soft ambient lavender & blush halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-lavender-200/45 via-blush-100/45 to-transparent blur-3xl"
      />

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            <Badge tone="lavender" className="py-1.5 px-4">
              <GraduationCap className="h-3.5 w-3.5 text-lavender-600" />
              <span>
                {campusConfig.collegeName} · {campusConfig.currentTerm}
              </span>
            </Badge>

            <h1 className="font-serif text-[2.75rem] leading-[1.05] font-semibold text-ink-900 sm:text-6xl lg:text-[4.15rem]">
              Fall for the mind{" "}
              <span className="italic font-normal text-lavender-600">
                before you ever see
              </span>{" "}
              the face.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg">
              dateNoLook is a quiet, single-campus dating ritual for{" "}
              <span className="font-medium text-ink-900">
                {campusConfig.shortName}
              </span>{" "}
              students. Begin with voice notes, thoughtful prompts, and shared
              campus rhythms—photos remain softly veiled until both of you choose
              to reveal.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button to={appRoutes.verify} variant="primary" size="lg">
                <span>Enter {campusConfig.shortName} Circle</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                See How It Unfolds
              </Button>
            </div>

            {/* Quiet Proof / Parameter Row */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 border-t border-ink-200/70">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  Access
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">
                  @{campusConfig.emailDomain} only
                </p>
              </div>
              <div className="h-7 w-px bg-ink-200/80 hidden sm:block" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  The Veil
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">
                  Unblurs after mutual consent
                </p>
              </div>
              <div className="h-7 w-px bg-ink-200/80 hidden sm:block" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  First Meets
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">
                  {campusConfig.spots.length} curated campus spots
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive Blind-Match Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              {/* Decorative floating back card */}
              <div
                aria-hidden="true"
                className="absolute -right-3 -bottom-3 left-4 top-4 rounded-[var(--radius-panel)] border border-blush-200/70 bg-blush-50/80"
              />

              <div className="relative rounded-[var(--radius-panel)] border border-lavender-200/80 bg-surface/95 p-6 shadow-[var(--shadow-lift)] backdrop-blur-md">
                {/* Top Header & Veil Toggle */}
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-ink-100">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blush-400" />
                    <span className="text-xs font-semibold uppercase tracking-[0.13em] text-ink-500">
                      Blind Spark Preview
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => !prev)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      revealed
                        ? "border-blush-300 bg-blush-100 text-ink-900"
                        : "border-lavender-200 bg-lavender-50 text-lavender-700 hover:bg-lavender-100"
                    }`}
                  >
                    {revealed ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-blush-500" />
                        <span>Mutual Reveal</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-lavender-600" />
                        <span>Tap to Preview Reveal</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Animated Profile Area */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSample.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="mt-5 space-y-5"
                  >
                    {/* Veiled Portrait Pill */}
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-lavender-200 bg-gradient-to-br from-lavender-200 via-lavender-100 to-blush-200">
                        {/* Minimal abstract portrait silhouette */}
                        <div
                          className={`flex h-full w-full items-center justify-center transition-all duration-500 ${
                            revealed ? "blur-0 scale-100" : "blur-md scale-110"
                          }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="h-5 w-5 rounded-full bg-lavender-600/75" />
                            <span className="mt-1 h-5 w-9 rounded-t-full bg-blush-400/75" />
                          </div>
                        </div>
                        {!revealed && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/25 backdrop-blur-[2px]">
                            <Sparkles className="h-4 w-4 text-lavender-700" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-serif text-2xl font-semibold text-ink-900 truncate">
                            {revealed ? "Clara V." : activeSample.authorAlias}
                          </h2>
                          <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[11px] font-medium text-lavender-700">
                            {activeSample.year}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-ink-500">
                          {activeSample.department} · {campusConfig.shortName}
                        </p>
                      </div>
                    </div>

                    {/* Prompt Box */}
                    <div className="rounded-2xl border border-lavender-100 bg-lavender-50/55 p-4 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lavender-700">
                        {activeSample.question}
                      </p>
                      <p className="text-sm leading-relaxed text-ink-800">
                        “{activeSample.answer}”
                      </p>
                    </div>

                    {/* Voice Cadence Bar */}
                    <div className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-warm-white px-4 py-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush-100 text-blush-500">
                        <Mic className="h-4 w-4" />
                      </span>
                      <div className="flex flex-1 items-center gap-1" aria-hidden="true">
                        {WAVE_BARS.map((height, idx) => (
                          <span
                            key={idx}
                            style={{ height: `${Math.round(height * 0.24)}px` }}
                            className={`w-1 flex-1 rounded-full transition-colors ${
                              idx < 7 ? "bg-lavender-500" : "bg-lavender-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium tabular-nums text-ink-500">
                        {activeSample.audioDuration}
                      </span>
                    </div>

                    {/* Preferred Campus Spot */}
                    <div className="flex items-center justify-between text-xs text-ink-500 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-blush-500" />
                        <span>Ideal first meet: {featuredSpot.name}</span>
                      </span>
                      <span className="font-medium text-lavender-700">
                        0/{campusConfig.revealThresholdMessages} msgs
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Sample Switcher */}
                <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4">
                  <span className="text-xs text-ink-400">Sample campus profiles</span>
                  <div className="flex items-center gap-1.5">
                    {campusConfig.samplePrompts.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setRevealed(false);
                        }}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          activeIndex === idx
                            ? "bg-lavender-600 text-white"
                            : "bg-ink-100 text-ink-600 hover:bg-lavender-100"
                        }`}
                      >
                        {item.authorAlias}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
