import cron from 'node-cron';
import { ScheduledRuleRepository } from '@companion/database';

export interface ProactiveMessageTrigger {
  ruleId: string;
  contactId?: string;
  title: string;
  promptTemplate: string;
}

export class SchedulerService {
  private tasks: Map<string, cron.ScheduledTask> = new Map();

  constructor(
    private ruleRepo: ScheduledRuleRepository,
    private onTrigger: (trigger: ProactiveMessageTrigger) => Promise<void>
  ) {}

  async start(): Promise<void> {
    console.log('[SchedulerService] Starting proactive rule scheduler...');
    await this.reloadRules();
  }

  async reloadRules(): Promise<void> {
    this.stopAll();

    const activeRules = await this.ruleRepo.findActive();
    console.log(`[SchedulerService] Loaded ${activeRules.length} active scheduled rules.`);

    for (const rule of activeRules) {
      if (!cron.validate(rule.cronExpression)) {
        console.warn(`[SchedulerService] Invalid cron expression for rule '${rule.title}': ${rule.cronExpression}`);
        continue;
      }

      const task = cron.schedule(rule.cronExpression, async () => {
        console.log(`[SchedulerService] Rule triggered: "${rule.title}"`);
        await this.ruleRepo.updateLastRun(rule.id);
        await this.onTrigger({
          ruleId: rule.id,
          contactId: rule.contactId || undefined,
          title: rule.title,
          promptTemplate: rule.promptTemplate,
        });
      });

      this.tasks.set(rule.id, task);
    }
  }

  stopAll(): void {
    for (const task of this.tasks.values()) {
      task.stop();
    }
    this.tasks.clear();
  }
}
