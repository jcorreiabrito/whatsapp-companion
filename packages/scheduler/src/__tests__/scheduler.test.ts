import { describe, it, expect, vi } from 'vitest';
import { SchedulerService } from '../index.js';

describe('Scheduler Package Unit Tests', () => {
  it('manages cron tasks lifecycle cleanly', async () => {
    const mockRepo: any = {
      findActive: vi.fn().mockResolvedValue([
        {
          id: 'rule-1',
          title: 'Daily Motivation Check',
          cronExpression: '0 9 * * *',
          promptTemplate: 'Mande uma mensagem motivacional',
          contactId: null,
        },
      ]),
      updateLastRun: vi.fn().mockResolvedValue({}),
    };

    const triggerCallback = vi.fn();

    const scheduler = new SchedulerService(mockRepo, triggerCallback);
    await scheduler.start();

    expect(mockRepo.findActive).toHaveBeenCalled();
    scheduler.stopAll();
  });
});
