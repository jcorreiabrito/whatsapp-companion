import { z } from 'zod';

export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),

  DATABASE_URL: z.string().default('file:./dev.db'),
  REDIS_URL: z.string().optional(),

  // Ollama AI Settings
  OLLAMA_BASE_URL: z.string().url().default('http://localhost:11434'),
  OLLAMA_DEFAULT_MODEL: z.string().default('llama3.1'),
  OLLAMA_VISION_MODEL: z.string().default('llava'),
  OLLAMA_EMBEDDING_MODEL: z.string().default('nomic-embed-text'),
  OLLAMA_TEMPERATURE: z.coerce.number().default(0.7),

  // WhatsApp
  WHATSAPP_SESSION_PATH: z.string().default('./.wwebjs_auth'),
  WHATSAPP_HEADLESS: z.coerce.boolean().default(true),

  // Notifications Webhooks & API Keys
  DISCORD_WEBHOOK_URL: z.string().url().optional().or(z.literal('')),
  TELEGRAM_BOT_TOKEN: z.string().optional().or(z.literal('')),
  TELEGRAM_CHAT_ID: z.string().optional().or(z.literal('')),
  NTFY_TOPIC_URL: z.string().optional().or(z.literal('')),
  ENABLE_DESKTOP_NOTIFICATIONS: z.coerce.boolean().default(true),

  // Email Config
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  NOTIFICATION_EMAIL_TO: z.string().email().optional().or(z.literal('')),

  // Operational Rules
  MAX_CONSECUTIVE_AI_REPLIES: z.coerce.number().int().default(5),
  MIN_REPLY_DELAY_SECONDS: z.coerce.number().int().default(5),
  MAX_REPLY_DELAY_SECONDS: z.coerce.number().int().default(20),
  QUIET_HOURS_ENABLED: z.coerce.boolean().default(true),
  QUIET_HOURS_START: z.coerce.number().int().min(0).max(23).default(23),
  QUIET_HOURS_END: z.coerce.number().int().min(0).max(23).default(7),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export type EnvConfig = z.infer<typeof EnvSchema>;
