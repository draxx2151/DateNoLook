import { useCallback, useState } from "react";
import type {
  AcademicInfoData,
  MediaAndPromptsData,
  OnboardingProfileState,
  PersonalInfoData,
} from "../types/onboarding";
import type { DatingMode } from "../types/privacy";
import {
  clearOnboardingState,
  initialOnboardingState,
  loadOnboardingState,
  saveOnboardingState,
  TOTAL_ONBOARDING_STEPS,
} from "../services/onboardingService";
import { createEmptyModePrivacy } from "../services/privacyEngine";

function toggleInArray(list: readonly string[], item: string): string[] {
  return list.includes(item)
    ? list.filter((entry) => entry !== item)
    : [...list, item];
}

export function useOnboardingProfile() {
  const [profile, setProfile] = useState<OnboardingProfileState>(() =>
    loadOnboardingState()
  );

  const updateProfile = useCallback(
    (updater: (prev: OnboardingProfileState) => OnboardingProfileState) => {
      setProfile((prev) => {
        const next = updater(prev);
        saveOnboardingState(next);
        return next;
      });
    },
    []
  );

  const goToStep = useCallback(
    (step: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_ONBOARDING_STEPS, step));
      updateProfile((prev) => ({
        ...prev,
        currentStep: clamped,
      }));
    },
    [updateProfile]
  );

  const advanceFromStep = useCallback(
    (completedStep: number) => {
      updateProfile((prev) => ({
        ...prev,
        highestCompletedStep: Math.max(prev.highestCompletedStep, completedStep),
        currentStep: Math.min(TOTAL_ONBOARDING_STEPS, completedStep + 1),
      }));
    },
    [updateProfile]
  );

  const updatePersonal = useCallback(
    (patch: Partial<PersonalInfoData>) => {
      updateProfile((prev) => ({
        ...prev,
        personal: { ...prev.personal, ...patch },
      }));
    },
    [updateProfile]
  );

  const updateAcademic = useCallback(
    (patch: Partial<AcademicInfoData>) => {
      updateProfile((prev) => ({
        ...prev,
        academic: { ...prev.academic, ...patch },
      }));
    },
    [updateProfile]
  );

  const updateMedia = useCallback(
    (patch: Partial<MediaAndPromptsData>) => {
      updateProfile((prev) => ({
        ...prev,
        media: { ...prev.media, ...patch },
      }));
    },
    [updateProfile]
  );

  const toggleInterest = useCallback(
    (interestLabel: string) => {
      updateProfile((prev) => ({
        ...prev,
        interests: toggleInArray(prev.interests, interestLabel),
      }));
    },
    [updateProfile]
  );

  const togglePrivacyDepartment = useCallback(
    (mode: DatingMode, departmentName: string) => {
      updateProfile((prev) => ({
        ...prev,
        privacy: {
          ...prev.privacy,
          [mode]: {
            ...prev.privacy[mode],
            blockedDepartments: toggleInArray(
              prev.privacy[mode].blockedDepartments,
              departmentName
            ),
          },
        },
      }));
    },
    [updateProfile]
  );

  const togglePrivacyBatch = useCallback(
    (mode: DatingMode, batchLabel: string) => {
      updateProfile((prev) => ({
        ...prev,
        privacy: {
          ...prev.privacy,
          [mode]: {
            ...prev.privacy[mode],
            blockedGraduationYears: toggleInArray(
              prev.privacy[mode].blockedGraduationYears,
              batchLabel
            ),
          },
        },
      }));
    },
    [updateProfile]
  );

  const clearPrivacyMode = useCallback(
    (mode: DatingMode) => {
      updateProfile((prev) => ({
        ...prev,
        privacy: {
          ...prev.privacy,
          [mode]: createEmptyModePrivacy(),
        },
      }));
    },
    [updateProfile]
  );

  const setVibeAnswer = useCallback(
    (questionId: string, optionId: string) => {
      updateProfile((prev) => ({
        ...prev,
        vibeAnswers: {
          ...prev.vibeAnswers,
          [questionId]: optionId,
        },
      }));
    },
    [updateProfile]
  );

  const markCompleted = useCallback(() => {
    updateProfile((prev) => ({
      ...prev,
      completed: true,
      completedAt: prev.completedAt ?? new Date().toISOString(),
      highestCompletedStep: TOTAL_ONBOARDING_STEPS,
    }));
  }, [updateProfile]);

  const resetOnboarding = useCallback(() => {
    clearOnboardingState();
    setProfile(initialOnboardingState);
  }, []);

  return {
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
    resetOnboarding,
  };
}
