import { describe, it, expect } from 'vitest';
import {
  PersonaEngine,
  EscalationEngine,
  AIToolsRegistry,
  GuardrailService,
} from '../index.js';
import { Contact, SystemSettingsSchema } from '@companion/shared';

describe('AI Package Unit Tests', () => {
  const dummyContact: Contact = {
    id: 'c-1',
    phoneNumber: '+5511999999999',
    name: 'Carlos Santos',
    relationship: 'Friend',
    tags: ['Friend'],
    aiEnabled: true,
    conversationTone: 'Casual',
    interests: [],
    importantDates: {},
    preferredLanguage: 'pt-BR',
    priority: 3,
    notes: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('builds persona prompt with safety rules and memories', () => {
    const engine = new PersonaEngine();
    const prompt = engine.buildSystemPrompt(dummyContact, [
      {
        id: 'm-1',
        contactId: 'c-1',
        category: 'Hobby',
        key: 'Esporte Favorito',
        value: 'Futebol e Surf',
        confidence: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    expect(prompt).toContain('Você é João');
    expect(prompt).toContain('Esporte Favorito: Futebol e Surf');
    expect(prompt).toContain('NUNCA faça promessas ou compromissos firmes');
  });

  it('evaluates escalation triggers for sensitive topics', () => {
    const escalation = new EscalationEngine();

    const griefCheck = escalation.evaluate('Infelizmente meu pai faleceu ontem...');
    expect(griefCheck.shouldEscalate).toBe(true);
    expect(griefCheck.category).toBe('SadnessOrGrief');

    const financeCheck = escalation.evaluate('Você consegue me fazer um pix de 100 reais?');
    expect(financeCheck.shouldEscalate).toBe(true);
    expect(financeCheck.category).toBe('FinancialRequest');

    const normalCheck = escalation.evaluate('E aí cara, blz? Como tá sendo a semana?');
    expect(normalCheck.shouldEscalate).toBe(false);
  });

  it('executes tools safely through tools registry', async () => {
    const registry = new AIToolsRegistry();
    const result = await registry.executeTool({
      id: 'tool-call-1',
      name: 'getWeather',
      arguments: { city: 'Rio de Janeiro' },
    });

    expect(result.success).toBe(true);
    expect(result.data.city).toBe('Rio de Janeiro');
  });

  it('enforces consecutive reply limits in guardrail service', () => {
    const guardrail = new GuardrailService();
    const settings = SystemSettingsSchema.parse({ maxConsecutiveAIReplies: 3, quietHours: { enabled: false } });

    const check1 = guardrail.checkAllowedToReply(dummyContact, 2, settings);
    expect(check1.allowed).toBe(true);

    const check2 = guardrail.checkAllowedToReply(dummyContact, 3, settings);
    expect(check2.allowed).toBe(false);
    expect(check2.actionRequired).toBe('PauseAI');
  });
});
