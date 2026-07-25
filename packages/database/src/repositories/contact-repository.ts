import { PrismaClient } from '@prisma/client';
import { Contact, CreateContactDTO, RelationshipAnalytics } from '@companion/shared';

export class ContactRepository {
  constructor(private prisma: PrismaClient) {}

  private mapToDomain(raw: any): Contact {
    return {
      id: raw.id,
      phoneNumber: raw.phoneNumber,
      name: raw.name,
      nickname: raw.nickname || undefined,
      relationship: raw.relationship,
      tags: JSON.parse(raw.tagsJson || '["Friend"]'),
      aiEnabled: raw.aiEnabled,
      conversationTone: raw.conversationTone as any,
      interests: JSON.parse(raw.interestsJson || '[]'),
      importantDates: JSON.parse(raw.importantDatesJson || '{}'),
      preferredLanguage: raw.preferredLanguage,
      priority: raw.priority,
      notes: raw.notes,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }

  async create(data: CreateContactDTO): Promise<Contact> {
    const created = await this.prisma.contact.upsert({
      where: { phoneNumber: data.phoneNumber },
      update: {
        name: data.name,
        nickname: data.nickname,
        relationship: data.relationship || 'Friend',
        tagsJson: JSON.stringify(data.tags || ['Friend']),
        aiEnabled: data.aiEnabled ?? true,
        conversationTone: data.conversationTone || 'Casual',
        interestsJson: JSON.stringify(data.interests || []),
        importantDatesJson: JSON.stringify(data.importantDates || {}),
        preferredLanguage: data.preferredLanguage || 'pt-BR',
        priority: data.priority ?? 3,
        notes: data.notes || '',
      },
      create: {
        phoneNumber: data.phoneNumber,
        name: data.name,
        nickname: data.nickname,
        relationship: data.relationship || 'Friend',
        tagsJson: JSON.stringify(data.tags || ['Friend']),
        aiEnabled: data.aiEnabled ?? true,
        conversationTone: data.conversationTone || 'Casual',
        interestsJson: JSON.stringify(data.interests || []),
        importantDatesJson: JSON.stringify(data.importantDates || {}),
        preferredLanguage: data.preferredLanguage || 'pt-BR',
        priority: data.priority ?? 3,
        notes: data.notes || '',
      },
    });
    return this.mapToDomain(created);
  }

  async findById(id: string): Promise<Contact | null> {
    const raw = await this.prisma.contact.findUnique({ where: { id } });
    return raw ? this.mapToDomain(raw) : null;
  }

  async findByPhone(phoneNumber: string): Promise<Contact | null> {
    const raw = await this.prisma.contact.findUnique({ where: { phoneNumber } });
    return raw ? this.mapToDomain(raw) : null;
  }

  async findAll(): Promise<Contact[]> {
    const rawList = await this.prisma.contact.findMany({ orderBy: { updatedAt: 'desc' } });
    return rawList.map((r) => this.mapToDomain(r));
  }

  async update(id: string, data: Partial<CreateContactDTO>): Promise<Contact> {
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.nickname !== undefined) updateData.nickname = data.nickname;
    if (data.relationship !== undefined) updateData.relationship = data.relationship;
    if (data.tags !== undefined) updateData.tagsJson = JSON.stringify(data.tags);
    if (data.aiEnabled !== undefined) updateData.aiEnabled = data.aiEnabled;
    if (data.conversationTone !== undefined) updateData.conversationTone = data.conversationTone;
    if (data.interests !== undefined) updateData.interestsJson = JSON.stringify(data.interests);
    if (data.importantDates !== undefined) updateData.importantDatesJson = JSON.stringify(data.importantDates);
    if (data.preferredLanguage !== undefined) updateData.preferredLanguage = data.preferredLanguage;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.notes !== undefined) updateData.notes = data.notes;

    const updated = await this.prisma.contact.update({
      where: { id },
      data: updateData,
    });
    return this.mapToDomain(updated);
  }

  async updateStatus(id: string, status: 'ActiveAI' | 'HumanTakeover' | 'Escalated' | 'WaitingApproval'): Promise<void> {
    await this.prisma.contact.update({
      where: { id },
      data: { status },
    });
  }

  async getStatus(id: string): Promise<string> {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      select: { status: true },
    });
    return contact?.status || 'ActiveAI';
  }

  async delete(id: string): Promise<void> {
    await this.prisma.contact.delete({ where: { id } });
  }

  async getAnalytics(contactId: string): Promise<RelationshipAnalytics> {
    const messages = await this.prisma.message.findMany({
      where: { contactId },
      orderBy: { timestamp: 'desc' },
      take: 100,
    });

    const now = new Date();
    const lastMsg = messages[0];
    const daysSinceLast = lastMsg
      ? Math.floor((now.getTime() - new Date(lastMsg.timestamp).getTime()) / (1000 * 60 * 60 * 24))
      : 999;

    const totalMsgs = messages.length;
    const msgsPerWeek = totalMsgs > 0 ? Number((totalMsgs / 4).toFixed(1)) : 0;
    const engagementScore = Math.min(100, Math.max(10, totalMsgs * 3 - daysSinceLast * 2));

    let health: 'Excellent' | 'Good' | 'Fair' | 'NeedsAttention' = 'Good';
    if (daysSinceLast > 14) health = 'NeedsAttention';
    else if (engagementScore > 75) health = 'Excellent';
    else if (engagementScore < 30) health = 'Fair';

    return {
      contactId,
      daysSinceLastConversation: daysSinceLast,
      avgResponseTimeMs: 45000,
      totalMessagesExchanged: totalMsgs,
      topicDistribution: { General: 60, Work: 20, Personal: 20 },
      sentimentTrend: 'Stable',
      interactionFrequency: msgsPerWeek,
      engagementScore,
      relationshipHealth: health,
      lastCalculatedAt: now,
    };
  }
}
