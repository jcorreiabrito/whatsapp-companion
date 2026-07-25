import { PrismaClient } from '@prisma/client';
import { Message, CreateMessageDTO } from '@companion/shared';

export class MessageRepository {
  constructor(private prisma: PrismaClient) {}

  private mapToDomain(raw: any): Message {
    return {
      id: raw.id,
      whatsappMessageId: raw.whatsappMessageId,
      contactId: raw.contactId,
      sender: raw.sender as any,
      content: raw.content,
      mediaType: raw.mediaType as any,
      mediaUrl: raw.mediaUrl || undefined,
      transcription: raw.transcription || undefined,
      isRead: raw.isRead,
      aiGenerated: raw.aiGenerated,
      confidenceScore: raw.confidenceScore || undefined,
      decisionReason: raw.decisionReason || undefined,
      quotedMessageId: raw.quotedMessageId || undefined,
      timestamp: raw.timestamp,
    };
  }

  async create(data: CreateMessageDTO): Promise<Message> {
    const created = await this.prisma.message.create({
      data: {
        whatsappMessageId: data.whatsappMessageId,
        contactId: data.contactId,
        sender: data.sender,
        content: data.content,
        mediaType: data.mediaType || 'text',
        mediaUrl: data.mediaUrl,
        transcription: data.transcription,
        isRead: data.isRead ?? false,
        aiGenerated: data.aiGenerated ?? false,
        confidenceScore: data.confidenceScore,
        decisionReason: data.decisionReason,
        quotedMessageId: data.quotedMessageId,
      },
    });
    return this.mapToDomain(created);
  }

  async findById(id: string): Promise<Message | null> {
    const raw = await this.prisma.message.findUnique({ where: { id } });
    return raw ? this.mapToDomain(raw) : null;
  }

  async findByWhatsappId(whatsappMessageId: string): Promise<Message | null> {
    const raw = await this.prisma.message.findUnique({ where: { whatsappMessageId } });
    return raw ? this.mapToDomain(raw) : null;
  }

  async getRecentForContact(contactId: string, limit = 20): Promise<Message[]> {
    const rawList = await this.prisma.message.findMany({
      where: { contactId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return rawList.reverse().map((r) => this.mapToDomain(r));
  }

  async countConsecutiveAIReplies(contactId: string): Promise<number> {
    const recent = await this.prisma.message.findMany({
      where: { contactId },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    let count = 0;
    for (const msg of recent) {
      if (msg.sender === 'AI' || (msg.sender === 'User' && msg.aiGenerated)) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }
}
