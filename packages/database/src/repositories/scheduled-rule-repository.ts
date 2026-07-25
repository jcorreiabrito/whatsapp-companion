import { PrismaClient } from '@prisma/client';

export interface CreateScheduledRuleDTO {
  contactId?: string;
  title: string;
  ruleType: 'Birthday' | 'Holiday' | 'LongTimeNoTalk' | 'WeeklyCheckIn' | 'CustomReminder';
  cronExpression: string;
  promptTemplate: string;
  enabled?: boolean;
}

export class ScheduledRuleRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateScheduledRuleDTO) {
    return this.prisma.scheduledRule.create({
      data: {
        contactId: data.contactId,
        title: data.title,
        ruleType: data.ruleType,
        cronExpression: data.cronExpression,
        promptTemplate: data.promptTemplate,
        enabled: data.enabled ?? true,
      },
    });
  }

  async findActive() {
    return this.prisma.scheduledRule.findMany({
      where: { enabled: true },
      include: { contact: true },
    });
  }

  async updateLastRun(id: string) {
    return this.prisma.scheduledRule.update({
      where: { id },
      data: { lastRunAt: new Date() },
    });
  }

  async delete(id: string) {
    return this.prisma.scheduledRule.delete({ where: { id } });
  }
}
