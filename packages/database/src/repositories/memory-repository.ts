import { PrismaClient } from '@prisma/client';
import { LongTermMemory, CreateMemoryDTO } from '@companion/shared';

export class MemoryRepository {
  constructor(private prisma: PrismaClient) {}

  private mapToDomain(raw: any): LongTermMemory {
    return {
      id: raw.id,
      contactId: raw.contactId,
      category: raw.category as any,
      key: raw.key,
      value: raw.value,
      confidence: raw.confidence,
      embedding: raw.embeddingJson ? JSON.parse(raw.embeddingJson) : undefined,
      sourceMessageId: raw.sourceMessageId || undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }

  async create(data: CreateMemoryDTO): Promise<LongTermMemory> {
    const created = await this.prisma.longTermMemory.create({
      data: {
        contactId: data.contactId,
        category: data.category,
        key: data.key,
        value: data.value,
        confidence: data.confidence ?? 1.0,
        embeddingJson: data.embedding ? JSON.stringify(data.embedding) : null,
        sourceMessageId: data.sourceMessageId,
      },
    });
    return this.mapToDomain(created);
  }

  async findByContact(contactId: string): Promise<LongTermMemory[]> {
    const rawList = await this.prisma.longTermMemory.findMany({
      where: { contactId },
      orderBy: { updatedAt: 'desc' },
    });
    return rawList.map((r) => this.mapToDomain(r));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.longTermMemory.delete({ where: { id } });
  }

  async updateEmbedding(id: string, embedding: number[]): Promise<void> {
    await this.prisma.longTermMemory.update({
      where: { id },
      data: { embeddingJson: JSON.stringify(embedding) },
    });
  }
}
