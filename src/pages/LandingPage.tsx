import { HeroSection } from "../components/landing/HeroSection";
import { HowItWorksSection } from "../components/landing/HowItWorksSection";
import { CampusSpotsSection } from "../components/landing/CampusSpotsSection";
import { PhilosophySection } from "../components/landing/PhilosophySection";
import { FinalCtaSection } from "../components/landing/FinalCtaSection";

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <CampusSpotsSection />
      <PhilosophySection />
      <FinalCtaSection />
    </>
  );
}
