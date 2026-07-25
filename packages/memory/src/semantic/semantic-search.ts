import { MemoryRepository } from '@companion/database';
import { LongTermMemory } from '@companion/shared';
import { OllamaEmbedder } from '../embeddings/ollama-embedder.js';
import { cosineSimilarity } from './cosine-similarity.js';

export interface ScoredMemory {
  memory: LongTermMemory;
  score: number;
}

export class SemanticMemorySearch {
  constructor(
    private memoryRepo: MemoryRepository,
    private embedder: OllamaEmbedder
  ) {}

  async findRelevantMemories(
    contactId: string,
    queryText: string,
    topK = 5,
    minSimilarityScore = 0.25
  ): Promise<LongTermMemory[]> {
    const allMemories = await this.memoryRepo.findByContact(contactId);
    if (allMemories.length === 0) return [];

    const queryEmbedding = await this.embedder.generateEmbedding(queryText);

    const scoredList: ScoredMemory[] = [];

    for (const mem of allMemories) {
      let embedding = mem.embedding;
      if (!embedding || embedding.length === 0) {
        // Lazily compute embedding if missing
        embedding = await this.embedder.generateEmbedding(`${mem.key}: ${mem.value}`);
        await this.memoryRepo.updateEmbedding(mem.id, embedding);
      }

      const score = cosineSimilarity(queryEmbedding, embedding);
      if (score >= minSimilarityScore) {
        scoredList.push({ memory: mem, score });
      }
    }

    scoredList.sort((a, b) => b.score - a.score);
    return scoredList.slice(0, topK).map((item) => item.memory);
  }
}
