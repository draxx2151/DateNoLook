import type { DatingMode } from "./privacy";

export type MessageSender = "self" | "peer";
export type MessageDeliveryStatus = "sent" | "delivered" | "seen";

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  text: string;
  timestamp: number;
  status: MessageDeliveryStatus;
}

export type RevealRequestStatus =
  | "none"
  | "requested_by_me"
  | "requested_by_them"
  | "mutual_pending"
  | "revealed"
  | "declined"
  | "cancelled";

export interface RevealRequestRecord {
  status: RevealRequestStatus;
  myConsent: boolean;
  theirConsent: boolean;
  initiatedBy: MessageSender | null;
  requestedAt: number | null;
  respondedAt: number | null;
  revealedAt: number | null;
}

/**
 * Approved identity fields returned strictly after mutual consent.
 * Excludes sensitive verification fields (email, phone, government/student IDs).
 */
export interface RevealedIdentityPayload {
  firstName: string;
  fullName: string;
  age: number;
  department: string;
  graduationYear: string;
  academicStatus: string;
  bio: string;
  preferredSpot: string;
  photoUrl: string;
  revealedAt: number;
}

export interface StandardMatchRecord {
  conversationId: string;
  candidateId: string;
  matchedAt: number;
  lastInteractionAt: number;
  unreadCount: number;
  isOnline: boolean;
  engagementBonus: number;
  messages: ChatMessage[];
}

export interface AnonymousMatchRecord {
  conversationId: string;
  anonymousId: string;
  matchedAt: number;
  lastActivityAt: number;
  expiresAt: number;
  unreadCount: number;
  isActiveRecently: boolean;
  engagementBonus: number;
  revealRequest: RevealRequestRecord;
  messages: ChatMessage[];
}

export interface ChatPersistenceState {
  standard: Record<string, StandardMatchRecord>;
  anonymous: Record<string, AnonymousMatchRecord>;
  wipedAnonymousIds: string[];
  expiredAnonymousIds: string[];
}

export interface StandardConversationView {
  mode: "standard";
  conversationId: string;
  candidateId: string;
  firstName: string;
  fullName: string;
  age: number;
  department: string;
  graduationYear: string;
  academicStatus: string;
  bio: string;
  preferredSpot: string;
  photoUrl: string;
  interests: string[];
  sharedInterests: string[];
  baseCompatibility: number;
  engagementBonus: number;
  compatibilityScore: number;
  compatibilityReason: string;
  matchedAt: number;
  lastInteractionAt: number;
  unreadCount: number;
  isOnline: boolean;
  messages: ChatMessage[];
}

/**
 * Strictly sanitized view model for Anonymous Casual Chat & Matches.
 * Before mutual consent (`isRevealed === false`), `revealedIdentity` is strictly `null`
 * and NO real name, department, graduation year, bio, email, phone, ID, or unblurred
 * photo URL may appear anywhere on this object.
 */
export interface AnonymousConversationView {
  mode: "anonymous";
  conversationId: string;
  anonymousId: string;
  alias: string;
  ageRangeLabel: string;
  blurredPreviewUrl: string;
  vibeTags: string[];
  interests: string[];
  sharedInterests: string[];
  baseCompatibility: number;
  engagementBonus: number;
  compatibilityScore: number;
  compatibilityReason: string;
  matchedAt: number;
  lastActivityAt: number;
  expiresAt: number;
  remainingMs: number;
  isExpiryWarning: boolean;
  unreadCount: number;
  isActiveRecently: boolean;
  revealRequest: RevealRequestRecord;
  isRevealed: boolean;
  revealedIdentity: RevealedIdentityPayload | null;
  messages: ChatMessage[];
}

export type AnyConversationView =
  | StandardConversationView
  | AnonymousConversationView;

export interface ModeUnreadSummary {
  standardUnread: number;
  anonymousUnread: number;
  totalUnread: number;
}

export interface MutualRevealCelebrationData {
  conversationId: string;
  alias: string;
  compatibilityScore: number;
  sharedInterests: string[];
  identity: RevealedIdentityPayload;
}

export function isStandardConversation(
  view: AnyConversationView
): view is StandardConversationView {
  return view.mode === "standard";
}

export function getModeLabel(mode: DatingMode): string {
  return mode === "standard" ? "Standard Dating" : "Anonymous Casual";
}
