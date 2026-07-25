import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from './types.js';
import { DiscordAdapter } from './adapters/discord-adapter.js';
import { TelegramAdapter } from './adapters/telegram-adapter.js';
import { NtfyAdapter } from './adapters/ntfy-adapter.js';
import { DesktopAdapter } from './adapters/desktop-adapter.js';
import { EmailAdapter } from './adapters/email-adapter.js';
import { ConsoleAdapter } from './adapters/console-adapter.js';

export interface NotificationServiceOptions {
  discordWebhookUrl?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  ntfyTopicUrl?: string;
  enableDesktop?: boolean;
  emailTo?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
}

export class NotificationService {
  private adapters: NotificationAdapter[] = [];

  constructor(options: NotificationServiceOptions = {}) {
    this.registerAdapter(new DiscordAdapter(options.discordWebhookUrl));
    this.registerAdapter(new TelegramAdapter(options.telegramBotToken, options.telegramChatId));
    this.registerAdapter(new NtfyAdapter(options.ntfyTopicUrl));
    this.registerAdapter(new DesktopAdapter(options.enableDesktop ?? true));
    this.registerAdapter(
      new EmailAdapter(options.emailTo, options.smtpHost, options.smtpPort, options.smtpUser, options.smtpPass)
    );

    // Fallback console adapter
    this.registerAdapter(new ConsoleAdapter(true));
  }

  public registerAdapter(adapter: NotificationAdapter): void {
    this.adapters.push(adapter);
  }

  public async notify(payload: NotificationPayload): Promise<{ sentTo: string[] }> {
    const sentTo: string[] = [];

    const activeAdapters = this.adapters.filter((a) => a.isEnabled());

    for (const adapter of activeAdapters) {
      try {
        const success = await adapter.send(payload);
        if (success) {
          sentTo.push(adapter.name);
        }
      } catch (err) {
        console.error(`Error in notification adapter '${adapter.name}':`, err);
      }
    }

    return { sentTo };
  }
}
