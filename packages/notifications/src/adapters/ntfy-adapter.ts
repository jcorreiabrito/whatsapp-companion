import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class NtfyAdapter implements NotificationAdapter {
  name = 'ntfy';

  constructor(private topicUrl?: string) {}

  isEnabled(): boolean {
    return Boolean(this.topicUrl && this.topicUrl.startsWith('http'));
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled()) return false;

    try {
      const response = await fetch(this.topicUrl!, {
        method: 'POST',
        headers: {
          Title: payload.title,
          Priority: payload.severity === 'critical' ? '5' : '4',
          Tags: 'warning,robot',
        },
        body: `${payload.contactName}: ${payload.message}`,
      });
      return response.ok;
    } catch (err) {
      console.error('Failed to send ntfy alert:', err);
      return false;
    }
  }
}
