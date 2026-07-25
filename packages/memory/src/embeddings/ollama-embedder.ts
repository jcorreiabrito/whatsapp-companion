export class OllamaEmbedder {
  constructor(
    private baseUrl = 'http://localhost:11434',
    private modelName = 'nomic-embed-text'
  ) {}

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.modelName,
          prompt: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama embeddings returned status ${response.status}`);
      }

      const data: any = await response.json();
      return data.embedding || [];
    } catch (err) {
      console.warn(`[OllamaEmbedder] Failed to generate embedding via Ollama (${err}). Falling back to hash vector.`);
      return this.generateFallbackVector(text);
    }
  }

  private generateFallbackVector(text: string, dimensions = 64): number[] {
    const vector = new Array(dimensions).fill(0);
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      vector[i % dimensions] += charCode / 255;
    }
    const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0)) || 1;
    return vector.map((val) => val / norm);
  }
}
