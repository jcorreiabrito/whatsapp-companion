import { PrismaClient } from '@prisma/client';

export interface DecisionLogEntry {
  contactId: string;
  messageContent: string;
  decision: 'Replied' | 'Ignored' | 'Escalated' | 'TakeoverPaused' | 'LowConfidenceFlagged';
  reason: string;
  confidence: number;
  modelUsed: string;
  memoriesUsed?: string[];
  toolsCalled?: string[];
  latencyMs: number;
}

export class DecisionLogRepository {
  constructor(private prisma: PrismaClient) {}

  async log(entry: DecisionLogEntry): Promise<void> {
    await this.prisma.decisionLog.create({
      data: {
        contactId: entry.contactId,
        messageContent: entry.messageContent,
        decision: entry.decision,
        reason: entry.reason,
        confidence: entry.confidence,
        modelUsed: entry.modelUsed,
        memoriesUsedJson: JSON.stringify(entry.memoriesUsed || []),
        toolsCalledJson: JSON.stringify(entry.toolsCalled || []),
        latencyMs: entry.latencyMs,
      },
    });
  }

  async getRecentLogs(limit = 50) {
    return this.prisma.decisionLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: limit,
      include: { contact: true },
    });
  }
}
