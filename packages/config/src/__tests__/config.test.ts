import { describe, it, expect, beforeEach } from 'vitest';
import { loadConfig, resetConfigForTesting, EnvSchema } from '../index.js';

describe('Config Package Unit Tests', () => {
  beforeEach(() => {
    resetConfigForTesting();
  });

  it('parses default environment variables safely', () => {
    const config = EnvSchema.parse({});
    expect(config.PORT).toBe(3001);
    expect(config.OLLAMA_BASE_URL).toBe('http://localhost:11434');
    expect(config.OLLAMA_DEFAULT_MODEL).toBe('llama3.1');
    expect(config.LOG_LEVEL).toBe('info');
  });

  it('overrides defaults with process.env values', () => {
    process.env.PORT = '8080';
    process.env.OLLAMA_DEFAULT_MODEL = 'qwen2.5';
    
    const config = loadConfig();
    expect(config.PORT).toBe(8080);
    expect(config.OLLAMA_DEFAULT_MODEL).toBe('qwen2.5');
  });
});
