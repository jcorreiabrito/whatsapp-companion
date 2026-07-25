import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer } from '../server.js';

describe('Fastify Server Integration Tests', () => {
  let serverInstance: any;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    const { app } = await createServer();
    serverInstance = app;
    await serverInstance.ready();
  });

  afterAll(async () => {
    if (serverInstance) {
      await serverInstance.close();
    }
  });

  it('responds on /api/whatsapp/status', async () => {
    const res = await serverInstance.inject({
      method: 'GET',
      url: '/api/whatsapp/status',
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toHaveProperty('isConnected');
  });

  it('creates and lists contacts via REST API', async () => {
    const createRes = await serverInstance.inject({
      method: 'POST',
      url: '/api/contacts',
      payload: {
        phoneNumber: '+5511977777777',
        name: 'Ana Oliveira',
        relationship: 'Coworker',
        conversationTone: 'Professional',
      },
    });

    expect(createRes.statusCode).toBe(200);
    const created = createRes.json().contact;
    expect(created.name).toBe('Ana Oliveira');

    const listRes = await serverInstance.inject({
      method: 'GET',
      url: '/api/contacts',
    });

    expect(listRes.statusCode).toBe(200);
    const contacts = listRes.json().contacts;
    expect(contacts.length).toBeGreaterThan(0);
  });

  it('toggles 1-click human takeover on contact', async () => {
    const createRes = await serverInstance.inject({
      method: 'POST',
      url: '/api/contacts',
      payload: {
        phoneNumber: '+5511966666666',
        name: 'Bruno Lima',
      },
    });

    const contactId = createRes.json().contact.id;

    const takeoverRes = await serverInstance.inject({
      method: 'POST',
      url: `/api/contacts/${contactId}/takeover`,
      payload: { action: 'takeover' },
    });

    expect(takeoverRes.statusCode).toBe(200);
    expect(takeoverRes.json().status).toBe('HumanTakeover');
  });
});
