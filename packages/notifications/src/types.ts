import { NotificationPayload } from '@companion/shared';

export interface NotificationAdapter {
  name: string;
  isEnabled(): boolean;
  send(payload: NotificationPayload): Promise<boolean>;
}
