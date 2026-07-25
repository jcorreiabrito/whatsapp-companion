import { Contact, SystemSettings } from '@companion/shared';

export interface GuardrailCheckResult {
  allowed: boolean;
  reason?: string;
  actionRequired?: 'Pass' | 'PauseAI' | 'HumanApprovalRequired' | 'Ignore';
}

export class GuardrailService {
  public checkAllowedToReply(
    contact: Contact,
    consecutiveAIReplyCount: number,
    settings: SystemSettings,
    recentMessagesText: string[] = []
  ): GuardrailCheckResult {
    // 1. Contact AI disabled or status check
    if (!contact.aiEnabled) {
      return { allowed: false, reason: 'AI is disabled for this contact', actionRequired: 'PauseAI' };
    }

    // 2. Blocked phones
    if (settings.blockedPhones.includes(contact.phoneNumber)) {
      return { allowed: false, reason: 'Contact phone number is blocked', actionRequired: 'Ignore' };
    }

    // 3. Allowed phones only filter
    if (settings.allowedPhonesOnly && !settings.allowedPhones.includes(contact.phoneNumber)) {
      return { allowed: false, reason: 'Contact not in allowed list', actionRequired: 'Ignore' };
    }

    // 4. Consecutive replies limit
    if (consecutiveAIReplyCount >= settings.maxConsecutiveAIReplies) {
      return {
        allowed: false,
        reason: `Reached max consecutive AI reply limit (${settings.maxConsecutiveAIReplies}). Pausing AI for manual human check.`,
        actionRequired: 'PauseAI',
      };
    }

    // 5. Quiet hours check
    if (settings.quietHours.enabled) {
      const currentHour = new Date().getHours();
      const start = settings.quietHours.startHour;
      const end = settings.quietHours.endHour;

      const isQuietTime = start > end
        ? currentHour >= start || currentHour < end
        : currentHour >= start && currentHour < end;

      if (isQuietTime) {
        return {
          allowed: false,
          reason: `Currently in quiet hours (${start}:00 - ${end}:00). AI auto-reply suppressed.`,
          actionRequired: 'Ignore',
        };
      }
    }

    // 6. Loop detection (last 3 messages identical)
    if (recentMessagesText.length >= 3) {
      const last3 = recentMessagesText.slice(-3);
      if (last3[0] === last3[1] && last3[1] === last3[2]) {
        return {
          allowed: false,
          reason: 'Loop detected: identical messages repeated sequentially.',
          actionRequired: 'PauseAI',
        };
      }
    }

    return { allowed: true, actionRequired: 'Pass' };
  }

  public computeReplyDelayMs(settings: SystemSettings): number {
    const minMs = settings.minReplyDelaySeconds * 1000;
    const maxMs = settings.maxReplyDelaySeconds * 1000;
    return Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  }
}
