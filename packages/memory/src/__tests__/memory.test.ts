import { describe, it, expect, vi } from 'vitest';
import { cosineSimilarity, OllamaEmbedder } from '../index.js';

describe('Memory Package Unit Tests', () => {
  it('calculates cosine similarity correctly', () => {
    const vecA = [1, 0, 0];
    const vecB = [1, 0, 0];
    const vecC = [0, 1, 0];

    expect(cosineSimilarity(vecA, vecB)).toBeCloseTo(1.0);
    expect(cosineSimilarity(vecA, vecC)).toBeCloseTo(0.0);
  });

  it('generates fallback vector when Ollama fails', async () => {
    const embedder = new OllamaEmbedder('http://invalid-localhost:9999');
    const vec = await embedder.generateEmbedding('Hello memory test');
    expect(vec).toBeDefined();
    expect(vec.length).toBeGreaterThan(0);
  });
});
