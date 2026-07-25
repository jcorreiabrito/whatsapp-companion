import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class ConsoleAdapter implements NotificationAdapter {
  name = 'ConsoleMock';

  constructor(private enabled = true) {}

  isEnabled(): boolean {
    return this.enabled;
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled()) return false;

    console.log(
      `\n🔔 [ALERT - ${payload.severity.toUpperCase()}] ${payload.title}\n` +
      `   Contact: ${payload.contactName} (${payload.contactPhone})\n` +
      `   Category: ${payload.category || 'General'}\n` +
      `   Message: "${payload.message}"\n`
    );
    return true;
  }
}
