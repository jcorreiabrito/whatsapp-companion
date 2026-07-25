import notifier from 'node-notifier';
import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class DesktopAdapter implements NotificationAdapter {
  name = 'Desktop';

  constructor(private enabled = true) {}

  isEnabled(): boolean {
    return this.enabled;
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled()) return false;

    return new Promise((resolve) => {
      notifier.notify(
        {
          title: `WhatsApp Companion: ${payload.title}`,
          message: `${payload.contactName}: ${payload.message}`,
          sound: true,
          wait: false,
        },
        (err) => {
          if (err) {
            console.error('Desktop notification failed:', err);
            resolve(false);
          } else {
            resolve(true);
          }
        },
      );
    });
  }
}
