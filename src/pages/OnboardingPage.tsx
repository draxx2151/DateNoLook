import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OnboardingShell } from "../components/onboarding/OnboardingShell";
import { PersonalInfoStep } from "../components/onboarding/PersonalInfoStep";
import { AcademicInfoStep } from "../components/onboarding/AcademicInfoStep";
import { PhotoPromptsStep } from "../components/onboarding/PhotoPromptsStep";
import { InterestsStep } from "../components/onboarding/InterestsStep";
import { PrivacyBlockerStep } from "../components/onboarding/PrivacyBlockerStep";
import { VibeQuestionnaireStep } from "../components/onboarding/VibeQuestionnaireStep";
import { OnboardingCompletionStep } from "../components/onboarding/OnboardingCompletionStep";
import { useOnboardingProfile } from "../hooks/useOnboardingProfile";

export function OnboardingPage() {
  const {
    profile,
    goToStep,
    advanceFromStep,
    updatePersonal,
    updateAcademic,
    updateMedia,
    toggleInterest,
    togglePrivacyDepartment,
    togglePrivacyBatch,
    clearPrivacyMode,
    setVibeAnswer,
    markCompleted,
  } = useOnboardingProfile();

  const step = profile.currentStep;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  return (
    <OnboardingShell
      currentStep={step}
      highestCompletedStep={profile.highestCompletedStep}
      onSelectStep={goToStep}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === 1 && (
            <PersonalInfoStep
              data={profile.personal}
              onChange={updatePersonal}
              onNext={() => advanceFromStep(1)}
            />
          )}

          {step === 2 && (
            <AcademicInfoStep
              data={profile.academic}
              onChange={updateAcademic}
              onPrev={() => goToStep(1)}
              onNext={() => advanceFromStep(2)}
            />
          )}

          {step === 3 && (
            <PhotoPromptsStep
              personal={profile.personal}
              academic={profile.academic}
              data={profile.media}
              onChange={updateMedia}
              onPrev={() => goToStep(2)}
              onNext={() => advanceFromStep(3)}
            />
          )}

          {step === 4 && (
            <InterestsStep
              selectedInterests={profile.interests}
              onToggleInterest={toggleInterest}
              onPrev={() => goToStep(3)}
              onNext={() => advanceFromStep(4)}
            />
          )}

          {step === 5 && (
            <PrivacyBlockerStep
              mode="standard"
              profile={profile}
              onToggleDepartment={togglePrivacyDepartment}
              onToggleBatch={togglePrivacyBatch}
              onClearMode={clearPrivacyMode}
              onPrev={() => goToStep(4)}
              onNext={() => advanceFromStep(5)}
            />
          )}

          {step === 6 && (
            <PrivacyBlockerStep
              mode="anonymous"
              profile={profile}
              onToggleDepartment={togglePrivacyDepartment}
              onToggleBatch={togglePrivacyBatch}
              onClearMode={clearPrivacyMode}
              onPrev={() => goToStep(5)}
              onNext={() => advanceFromStep(6)}
            />
          )}

          {step === 7 && (
            <VibeQuestionnaireStep
              answers={profile.vibeAnswers}
              onSelectAnswer={setVibeAnswer}
              onPrev={() => goToStep(6)}
              onNext={() => advanceFromStep(7)}
            />
          )}

          {step === 8 && (
            <OnboardingCompletionStep
              profile={profile}
              onEditStep={goToStep}
              onPrev={() => goToStep(7)}
              onComplete={markCompleted}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </OnboardingShell>
  );
}
