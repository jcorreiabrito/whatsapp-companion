import nodemailer from 'nodemailer';
import { NotificationPayload } from '@companion/shared';
import { NotificationAdapter } from '../types.js';

export class EmailAdapter implements NotificationAdapter {
  name = 'Email';
  private transporter?: nodemailer.Transporter;

  constructor(
    private toEmail?: string,
    host?: string,
    port?: number,
    user?: string,
    pass?: string,
  ) {
    if (host && port && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  isEnabled(): boolean {
    return Boolean(this.toEmail && this.transporter);
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.isEnabled() || !this.transporter) return false;

    try {
      await this.transporter.sendMail({
        from: '"WhatsApp AI Companion" <alerts@local.companion>',
        to: this.toEmail,
        subject: `[${payload.severity.toUpperCase()}] ${payload.title}`,
        text: `Contact: ${payload.contactName} (${payload.contactPhone})\nCategory: ${payload.category}\n\n${payload.message}`,
      });
      return true;
    } catch (err) {
      console.error('Email alert failed:', err);
      return false;
    }
  }
}
