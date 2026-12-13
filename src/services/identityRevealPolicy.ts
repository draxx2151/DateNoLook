import type {
  RevealedIdentityPayload,
  RevealRequestRecord,
} from "../types/chat";
import type { MockCampusCandidate } from "../types/privacy";
import type { PortraitAssetResolver } from "./discoveryService.ts";

/**
 * Backend integration contract for trusted mutual reveal operations.
 * NOTE: In this frontend-only prototype, reveal consent is simulated in localStorage.
 * In production, a trusted backend must verify both authenticated participants'
 * consent before issuing any real identity payload or unblurred portrait URL.
 */
export interface IdentityRevealGateway {
  requestReveal(conversationId: string): Promise<RevealRequestRecord>;
  acceptReveal(conversationId: string): Promise<RevealRequestRecord>;
  declineReveal(conversationId: string): Promise<RevealRequestRecord>;
  cancelReveal(conversationId: string): Promise<RevealRequestRecord>;
  getApprovedIdentity(
    conversationId: string
  ): Promise<RevealedIdentityPayload | null>;
}

/**
 * Explicit identity access policy check.
 * Identity is accessible ONLY when status is "revealed" AND both participants
 * have recorded explicit consent.
 */
export function canRevealIdentity(record: RevealRequestRecord): boolean {
  return (
    record.status === "revealed" &&
    record.myConsent === true &&
    record.theirConsent === true &&
    record.revealedAt !== null
  );
}

/**
 * Returns approved identity fields only after verified mutual consent.
 * Never returns email, phone number, or ID documents.
 */
export function resolveRevealedIdentityIfConsented(
  candidate: MockCampusCandidate,
  record: RevealRequestRecord,
  resolveAsset: PortraitAssetResolver
): RevealedIdentityPayload | null {
  if (!canRevealIdentity(record) || record.revealedAt === null) {
    return null;
  }

  const firstName = candidate.name.trim().split(/\s+/)[0] || candidate.name;

  return {
    firstName,
    fullName: candidate.name,
    age: candidate.age,
    department: candidate.department,
    graduationYear: candidate.graduationYear,
    academicStatus: candidate.academicStatus,
    bio: candidate.bio ?? "",
    preferredSpot: candidate.preferredSpot,
    photoUrl: resolveAsset(candidate.portraitIndex, "standard"),
    revealedAt: record.revealedAt,
  };
}
