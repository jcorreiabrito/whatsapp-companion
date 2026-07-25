import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class DiscordAdapter implements NotificationAdapter {
  name = 'Discord';

  constructor(private webhookUrl?: string) {}

  isEnabled(): boolean {
    return Boolean(this.webhookUrl && this.webhookUrl.startsWith('http'));
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled()) return false;

    try {
      const response = await fetch(this.webhookUrl!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [
            {
              title: `🚨 ${payload.title}`,
              description: payload.message,
              color: payload.severity === 'critical' ? 0xff0000 : 0xffa500,
              fields: [
                { name: 'Contact', value: `${payload.contactName} (${payload.contactPhone})`, inline: true },
                { name: 'Category', value: payload.category || 'General Escalation', inline: true },
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });
      return response.ok;
    } catch (err) {
      console.error('Failed to send Discord alert:', err);
      return false;
    }
  }
}
