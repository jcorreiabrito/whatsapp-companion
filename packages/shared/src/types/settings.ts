import { z } from 'zod';

export const QuietHoursSchema = z.object({
  enabled: z.boolean().default(true),
  startHour: z.number().min(0).max(23).default(23), // 23:00
  endHour: z.number().min(0).max(23).default(7),    // 07:00
});
export type QuietHours = z.infer<typeof QuietHoursSchema>;

export const BusinessHoursSchema = z.object({
  enabled: z.boolean().default(false),
  startHour: z.number().min(0).max(23).default(9),
  endHour: z.number().min(0).max(23).default(18),
});
export type BusinessHours = z.infer<typeof BusinessHoursSchema>;

export const SystemSettingsSchema = z.object({
  ollamaBaseUrl: z.string().url().default('http://localhost:11434'),
  defaultModel: z.string().default('llama3.1'),
  visionModel: z.string().default('llava'),
  embeddingModel: z.string().default('nomic-embed-text'),
  temperature: z.number().min(0).max(2).default(0.7),
  maxConsecutiveAIReplies: z.number().int().min(1).default(5),
  minReplyDelaySeconds: z.number().int().min(0).default(5),
  maxReplyDelaySeconds: z.number().int().min(0).default(25),
  quietHours: QuietHoursSchema.default({ enabled: true, startHour: 23, endHour: 7 }),
  businessHours: BusinessHoursSchema.default({ enabled: false, startHour: 9, endHour: 18 }),
  globalAIEnabled: z.boolean().default(true),
  assistantName: z.string().default('João'),
  blockedPhones: z.array(z.string()).default([]),
  allowedPhonesOnly: z.boolean().default(false),
  allowedPhones: z.array(z.string()).default([]),
  humanReviewThreshold: z.number().min(0).max(1).default(0.6),
});

export type SystemSettings = z.infer<typeof SystemSettingsSchema>;
