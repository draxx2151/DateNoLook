import type { ChatMessage } from "../types/chat";

export const MAX_ENGAGEMENT_BONUS = 20;

/**
 * Deterministically computes a bounded compatibility engagement bonus (0..20)
 * from mutual message balance, substantive conversation engagement,
 * shared interest mentions, and active back-and-forth turns.
 */
export function calculateEngagementBonus(
  messages: readonly ChatMessage[],
  sharedInterests: readonly string[]
): number {
  if (messages.length === 0) return 0;

  const selfMessages = messages.filter((m) => m.sender === "self");
  const peerMessages = messages.filter((m) => m.sender === "peer");

  // 1. Mutual exchange pairs (+2 per balanced round, up to 6)
  const mutualRounds = Math.min(selfMessages.length, peerMessages.length);
  const mutualScore = Math.min(6, mutualRounds * 2);

  // 2. Substantive engagement (+1 per message >= 18 chars, up to 6)
  const substantiveCount = messages.filter(
    (m) => m.text.trim().length >= 18
  ).length;
  const engagementScore = Math.min(6, substantiveCount);

  // 3. Shared interest discussion (+2 per distinct shared interest mentioned, up to 4)
  const combinedText = messages.map((m) => m.text.toLowerCase()).join(" ");
  let interestMentions = 0;
  for (const interest of sharedInterests) {
    const token = interest.trim().toLowerCase();
    if (token && combinedText.includes(token)) {
      interestMentions += 1;
    }
  }
  const sharedTopicScore = Math.min(4, interestMentions * 2);

  // 4. Active interaction streak (alternating speaker turns, up to 4)
  let alternatingTurns = 0;
  for (let i = 1; i < messages.length; i += 1) {
    if (messages[i].sender !== messages[i - 1].sender) {
      alternatingTurns += 1;
    }
  }
  const interactionScore = Math.min(4, alternatingTurns);

  const totalBonus =
    mutualScore + engagementScore + sharedTopicScore + interactionScore;
  return Math.max(0, Math.min(MAX_ENGAGEMENT_BONUS, totalBonus));
}

export function combineCompatibilityScore(
  baseScore: number,
  engagementBonus: number
): number {
  return Math.max(0, Math.min(100, Math.round(baseScore + engagementBonus)));
}
