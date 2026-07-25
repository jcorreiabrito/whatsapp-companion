import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { loadConfig } from '@companion/config';
import {
  getPrismaClient,
  ContactRepository,
  MessageRepository,
  MemoryRepository,
  SettingsRepository,
  DecisionLogRepository,
  ScheduledRuleRepository,
} from '@companion/database';
import { OllamaClient } from '@companion/ai';
import { WhatsAppClient } from '@companion/whatsapp';
import { NotificationService } from '@companion/notifications';
import { SchedulerService } from '@companion/scheduler';
import { WebSocketGateway } from './realtime/ws-gateway.js';
import { ChatOrchestrator } from './orchestrator/chat-orchestrator.js';
import { registerApiRoutes } from './routes/api-routes.js';

export async function createServer() {
  const config = loadConfig();

  const app = Fastify({
    logger: {
      level: config.LOG_LEVEL,
    },
  });

  await app.register(cors, { origin: true });
  await app.register(websocket);

  // Initialize DB and Repositories
  const prisma = getPrismaClient();
  const contactRepo = new ContactRepository(prisma);
  const messageRepo = new MessageRepository(prisma);
  const memoryRepo = new MemoryRepository(prisma);
  const settingsRepo = new SettingsRepository(prisma);
  const decisionLogRepo = new DecisionLogRepository(prisma);
  const ruleRepo = new ScheduledRuleRepository(prisma);

  // Realtime Gateway
  const wsGateway = new WebSocketGateway();

  // WebSockets endpoint
  app.get('/ws', { websocket: true }, (connection: any) => {
    wsGateway.registerClient(connection.socket);
    connection.socket.send(
      JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })
    );
  });

  // Services Initialization
  const ollamaClient = new OllamaClient(config.OLLAMA_BASE_URL, config.OLLAMA_DEFAULT_MODEL, config.OLLAMA_VISION_MODEL);
  
  const notificationService = new NotificationService({
    discordWebhookUrl: config.DISCORD_WEBHOOK_URL,
    telegramBotToken: config.TELEGRAM_BOT_TOKEN,
    telegramChatId: config.TELEGRAM_CHAT_ID,
    ntfyTopicUrl: config.NTFY_TOPIC_URL,
    enableDesktop: config.ENABLE_DESKTOP_NOTIFICATIONS,
    emailTo: config.NOTIFICATION_EMAIL_TO,
    smtpHost: config.SMTP_HOST,
    smtpPort: config.SMTP_PORT,
    smtpUser: config.SMTP_USER,
    smtpPass: config.SMTP_PASS,
  });

  const whatsappClient = new WhatsAppClient(
    config.WHATSAPP_SESSION_PATH,
    config.WHATSAPP_HEADLESS,
    process.env.NODE_ENV === 'test'
  );

  const orchestrator = new ChatOrchestrator(
    contactRepo,
    messageRepo,
    memoryRepo,
    settingsRepo,
    decisionLogRepo,
    ollamaClient,
    whatsappClient,
    notificationService,
    wsGateway
  );

  whatsappClient.on('qr', (qrCode) => {
    wsGateway.broadcast('qr_code', { qrCode });
  });

  whatsappClient.on('message', async (dto) => {
    try {
      await orchestrator.handleIncomingMessage(dto);
    } catch (err) {
      app.log.error(err, 'Error handling incoming WhatsApp message');
    }
  });

  // Scheduler Service for Proactive Reminders / Rules
  const scheduler = new SchedulerService(ruleRepo, async (trigger) => {
    app.log.info(`[Scheduler] Triggered proactive rule: ${trigger.title}`);
  });

  // Register REST API Routes
  await registerApiRoutes(app, {
    contactRepo,
    messageRepo,
    memoryRepo,
    settingsRepo,
    decisionLogRepo,
    ruleRepo,
    whatsappClient,
    wsGateway,
  });

  return { app, whatsappClient, scheduler, config };
}

if (process.env.NODE_ENV !== 'test') {
  createServer().then(async ({ app, whatsappClient, scheduler, config }) => {
    try {
      await app.listen({ port: config.PORT, host: config.HOST });
      console.log(`\n🚀 Server listening on http://${config.HOST}:${config.PORT}\n`);
      await whatsappClient.initialize();
      await scheduler.start();
    } catch (err) {
      app.log.error(err);
      process.exit(1);
    }
  });
}
