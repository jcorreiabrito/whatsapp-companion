import { describe, it, expect, vi } from 'vitest';
import { NotificationService, ConsoleAdapter } from '../index.js';
import { NotificationPayload } from '@companion/shared';

describe('Notifications Package Unit Tests', () => {
  it('dispatches alerts to active adapters', async () => {
    const service = new NotificationService({});
    
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const payload: NotificationPayload = {
      id: 'alert-1',
      title: 'Urgent: Pedro invited you',
      message: 'Can you go to dinner tonight?',
      contactName: 'Pedro Santos',
      contactPhone: '+5511988888888',
      category: 'PersonalInvitation',
      severity: 'urgent',
      timestamp: new Date().toISOString(),
    };

    const result = await service.notify(payload);
    expect(result.sentTo).toContain('ConsoleMock');
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
