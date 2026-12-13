import { useCallback, useState } from "react";
import type { UploadedIdMetadata, VerificationState } from "../types/verification";
import {
  clearVerificationState,
  initialVerificationState,
  loadVerificationState,
  requestEmailOtp,
  saveVerificationState,
  submitCollegeIdForReview,
  verifyEmailOtp,
} from "../services/verificationService";

export function useCampusVerification() {
  const [state, setState] = useState<VerificationState>(() =>
    loadVerificationState()
  );

  const updateState = useCallback(
    (updater: (prev: VerificationState) => VerificationState) => {
      setState((prev) => {
        const next = updater(prev);
        saveVerificationState(next);
        return next;
      });
    },
    []
  );

  const sendOtpToEmail = useCallback(
    async (normalizedEmail: string) => {
      const { otpSentAt, resendAvailableAt } = await requestEmailOtp(
        normalizedEmail
      );
      updateState((prev) => ({
        ...prev,
        method: "email",
        status: "otp_sent",
        email: normalizedEmail,
        otpSentAt,
        resendAvailableAt,
      }));
    },
    [updateState]
  );

  const resendOtp = useCallback(async () => {
    if (!state.email) return;
    const { otpSentAt, resendAvailableAt } = await requestEmailOtp(state.email);
    updateState((prev) => ({
      ...prev,
      otpSentAt,
      resendAvailableAt,
    }));
  }, [state.email, updateState]);

  const submitOtpCode = useCallback(
    async (code: string) => {
      const result = await verifyEmailOtp(state.email, code);
      if (result.verified) {
        updateState((prev) => ({
          ...prev,
          method: "email",
          status: "verified",
          verifiedAt: new Date().toISOString(),
        }));
      }
      return result;
    },
    [state.email, updateState]
  );

  const submitCollegeId = useCallback(
    async (metadata: Omit<UploadedIdMetadata, "submittedAt">) => {
      const submitted = await submitCollegeIdForReview(metadata);
      updateState((prev) => ({
        ...prev,
        method: "college_id",
        status: "pending_review",
        uploadedId: submitted,
        verifiedAt: null,
      }));
      return submitted;
    },
    [updateState]
  );

  const resetVerification = useCallback(() => {
    clearVerificationState();
    setState(initialVerificationState);
  }, []);

  return {
    state,
    sendOtpToEmail,
    resendOtp,
    submitOtpCode,
    submitCollegeId,
    resetVerification,
  };
}
