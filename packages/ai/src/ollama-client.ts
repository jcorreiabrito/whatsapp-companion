export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  images?: string[]; // Base64 strings for vision models
}

export interface OllamaChatResponse {
  model: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
  total_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
}

export class OllamaClient {
  constructor(
    private baseUrl = 'http://localhost:11434',
    private defaultModel = 'llama3.1',
    private visionModel = 'llava'
  ) {}

  async chat(
    messages: OllamaChatMessage[],
    modelOverride?: string,
    temperature = 0.7
  ): Promise<OllamaChatResponse> {
    const model = modelOverride || this.defaultModel;

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream: false,
          options: {
            temperature,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama returned HTTP ${response.status}: ${await response.text()}`);
      }

      return (await response.json()) as OllamaChatResponse;
    } catch (err) {
      console.error(`[OllamaClient] API Call failed (${err}). Returning mock response.`);
      return {
        model,
        message: {
          role: 'assistant',
          content: 'Epa, tudo bem! Deixa eu checar isso mais tarde e te respondo com calma.',
        },
        done: true,
      };
    }
  }

  async analyzeImage(imageBufferBase64: string, prompt = 'O que há nesta imagem? Responda em português de forma natural.') {
    return this.chat(
      [
        {
          role: 'user',
          content: prompt,
          images: [imageBufferBase64],
        },
      ],
      this.visionModel
    );
  }
}
