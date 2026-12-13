import { useState } from "react";
import { ArrowLeft, Edit3, Shield, Sparkles, VenetianMask } from "lucide-react";
import { campusConfig } from "../config/campus";
import { appRoutes } from "../config/navigation";
import { mockCampusCandidates } from "../data/mockCampusUsers";
import { useOnboardingProfile } from "../hooks/useOnboardingProfile";
import { toPrivacyProfile } from "../services/onboardingService";
import { filterDiscoverableUsers } from "../services/privacyEngine";
import type { DatingMode } from "../types/privacy";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";

export function DiscoverPlaceholderPage() {
  const { profile } = useOnboardingProfile();
  const [previewMode, setPreviewMode] = useState<DatingMode>("standard");

  const privacyUser = toPrivacyProfile(profile);
  const visiblePeers = filterDiscoverableUsers(
    privacyUser,
    mockCampusCandidates,
    previewMode
  );

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Card className="p-7 sm:p-11 space-y-6 shadow-[var(--shadow-lift)] border-lavender-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="lavender">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Phase 4 Placeholder · {campusConfig.shortName}</span>
              </Badge>

              {profile.completed && (
                <Badge tone="blush">
                  <span>Onboarding Complete</span>
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-ink-900">
                Blind Discovery awaits.
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-ink-500">
                {profile.personal.fullName
                  ? `Welcome, ${profile.personal.fullName}. `
                  : ""}
                Your voice-and-prompt discovery feed for{" "}
                {campusConfig.collegeName} will launch here in Phase 4—already
                protected by your two-way privacy engine.
              </p>
            </div>

            {/* Live Mode Visibility Preview */}
            <div className="rounded-2xl border border-lavender-200/75 bg-lavender-50/55 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
                  Privacy Engine Status
                </p>
                <div className="inline-flex rounded-full border border-ink-200 bg-surface p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("standard")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      previewMode === "standard"
                        ? "bg-lavender-600 text-white"
                        : "text-ink-600 hover:text-lavender-700"
                    }`}
                  >
                    <Shield className="h-3 w-3" />
                    <span>Standard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("anonymous")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      previewMode === "anonymous"
                        ? "bg-blush-500 text-white"
                        : "text-ink-600 hover:text-blush-500"
                    }`}
                  >
                    <VenetianMask className="h-3 w-3" />
                    <span>Anonymous</span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-ink-700">
                In{" "}
                <strong className="font-semibold">
                  {previewMode === "standard"
                    ? "Standard Dating Mode"
                    : "Anonymous Casual Mode"}
                </strong>
                ,{" "}
                <strong className="font-semibold text-lavender-700">
                  {visiblePeers.length} of {mockCampusCandidates.length}
                </strong>{" "}
                sample peers are mutually visible after enforcing two-way
                department and batch blocks.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button to={appRoutes.onboarding} variant="secondary" size="md">
                <Edit3 className="h-4 w-4" />
                <span>Edit Profile & Privacy</span>
              </Button>

              <Button to={appRoutes.home} variant="ghost" size="md">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}
