import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  ContactRepository,
  MessageRepository,
  MemoryRepository,
  SettingsRepository,
  DecisionLogRepository,
  ScheduledRuleRepository,
} from '@companion/database';
import { WhatsAppClient } from '@companion/whatsapp';
import { WebSocketGateway } from '../realtime/ws-gateway.js';

export async function registerApiRoutes(
  server: FastifyInstance,
  options: {
    contactRepo: ContactRepository;
    messageRepo: MessageRepository;
    memoryRepo: MemoryRepository;
    settingsRepo: SettingsRepository;
    decisionLogRepo: DecisionLogRepository;
    ruleRepo: ScheduledRuleRepository;
    whatsappClient: WhatsAppClient;
    wsGateway: WebSocketGateway;
  }
) {
  const { contactRepo, messageRepo, memoryRepo, settingsRepo, decisionLogRepo, ruleRepo, whatsappClient, wsGateway } = options;

  // WhatsApp Auth & Status
  server.get('/api/whatsapp/status', async () => {
    return whatsappClient.getStatus();
  });

  // Contacts REST API
  server.get('/api/contacts', async () => {
    const contacts = await contactRepo.findAll();
    return { success: true, contacts };
  });

  server.get('/api/contacts/:id', async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string };
    const contact = await contactRepo.findById(id);
    if (!contact) return reply.status(404).send({ error: 'Contact not found' });
    return { success: true, contact };
  });

  server.post('/api/contacts', async (req: FastifyRequest) => {
    const body: any = req.body;
    const contact = await contactRepo.create(body);
    return { success: true, contact };
  });

  // One-Click Takeover Toggle Route
  server.post('/api/contacts/:id/takeover', async (req: FastifyRequest) => {
    const { id } = req.params as { id: string };
    const { action } = req.body as { action: 'takeover' | 'resume' };

    const newStatus = action === 'takeover' ? 'HumanTakeover' : 'ActiveAI';
    await contactRepo.updateStatus(id, newStatus as any);

    wsGateway.broadcast('status_changed', { contactId: id, status: newStatus });
    return { success: true, contactId: id, status: newStatus };
  });

  // Analytics Route
  server.get('/api/contacts/:id/analytics', async (req: FastifyRequest) => {
    const { id } = req.params as { id: string };
    const analytics = await contactRepo.getAnalytics(id);
    return { success: true, analytics };
  });

  // Messages REST API
  server.get('/api/messages/:contactId', async (req: FastifyRequest) => {
    const { contactId } = req.params as { contactId: string };
    const messages = await messageRepo.getRecentForContact(contactId, 50);
    return { success: true, messages };
  });

  // Long-Term Memory API
  server.get('/api/memories/:contactId', async (req: FastifyRequest) => {
    const { contactId } = req.params as { contactId: string };
    const memories = await memoryRepo.findByContact(contactId);
    return { success: true, memories };
  });

  server.post('/api/memories', async (req: FastifyRequest) => {
    const body: any = req.body;
    const memory = await memoryRepo.create(body);
    return { success: true, memory };
  });

  // Scheduled Rules API
  server.get('/api/rules', async () => {
    const rules = await ruleRepo.findActive();
    return { success: true, rules };
  });

  server.post('/api/rules', async (req: FastifyRequest) => {
    const body: any = req.body;
    const rule = await ruleRepo.create(body);
    return { success: true, rule };
  });

  // System Settings API
  server.get('/api/settings', async () => {
    const settings = await settingsRepo.getSettings();
    return { success: true, settings };
  });

  server.put('/api/settings', async (req: FastifyRequest) => {
    const body: any = req.body;
    const settings = await settingsRepo.updateSettings(body);
    return { success: true, settings };
  });

  // Decision Logs / Observability API
  server.get('/api/logs', async () => {
    const logs = await decisionLogRepo.getRecentLogs(50);
    return { success: true, logs };
  });
}
