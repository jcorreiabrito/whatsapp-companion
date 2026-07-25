import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class TelegramAdapter implements NotificationAdapter {
  name = 'Telegram';

  constructor(private botToken?: string, private chatId?: string) {}

  isEnabled(): boolean {
    return Boolean(this.botToken && this.chatId);
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled()) return false;

    const text = `🚨 *${payload.title}*\n\n` +
      `👤 *Contact*: ${payload.contactName} (${payload.contactPhone})\n` +
      `📌 *Category*: ${payload.category || 'N/A'}\n` +
      `💬 *Message*: ${payload.message}`;

    try {
      const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.chatId,
          text,
          parse_mode: 'Markdown',
        }),
      });
      return response.ok;
    } catch (err) {
      console.error('Failed to send Telegram alert:', err);
      return false;
    }
  }
}
