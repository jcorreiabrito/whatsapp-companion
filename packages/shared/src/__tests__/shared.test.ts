import { describe, it, expect } from 'vitest';
import {
  ContactSchema,
  Result,
  AppError,
  NotFoundError,
  SystemSettingsSchema,
} from '../index.js';

describe('Shared Package Unit Tests', () => {
  it('validates Contact schema correctly with defaults', () => {
    const rawContact = {
      id: 'contact-1',
      phoneNumber: '+5511999999999',
      name: 'Maria Silva',
    };

    const parsed = ContactSchema.parse(rawContact);
    expect(parsed.id).toBe('contact-1');
    expect(parsed.name).toBe('Maria Silva');
    expect(parsed.relationship).toBe('Friend');
    expect(parsed.aiEnabled).toBe(true);
    expect(parsed.conversationTone).toBe('Casual');
    expect(parsed.priority).toBe(3);
  });

  it('validates SystemSettings schema with default Ollama settings', () => {
    const parsed = SystemSettingsSchema.parse({});
    expect(parsed.ollamaBaseUrl).toBe('http://localhost:11434');
    expect(parsed.defaultModel).toBe('llama3.1');
    expect(parsed.temperature).toBe(0.7);
    expect(parsed.quietHours.enabled).toBe(true);
  });

  it('handles Result monad wrap success and failure', () => {
    const successResult = Result.wrap(() => 42);
    expect(successResult.ok).toBe(true);
    if (successResult.ok) {
      expect(successResult.value).toBe(42);
    }

    const failResult = Result.wrap(() => {
      throw new Error('Boom');
    });
    expect(failResult.ok).toBe(false);
    if (!failResult.ok) {
      expect(failResult.error.message).toBe('Boom');
    }
  });

  it('creates typed AppError hierarchy', () => {
    const err = new NotFoundError('Contact', '123');
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toContain('not found');
  });
});
