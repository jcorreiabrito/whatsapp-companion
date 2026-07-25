import { z } from 'zod';
import { EscalationCategorySchema } from './escalation.js';

export const NotificationSeveritySchema = z.enum(['info', 'warning', 'urgent', 'critical']);
export type NotificationSeverity = z.infer<typeof NotificationSeveritySchema>;

export const NotificationPayloadSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string(),
  contactName: z.string(),
  contactPhone: z.string(),
  category: EscalationCategorySchema.optional(),
  severity: NotificationSeveritySchema.default('urgent'),
  timestamp: z.date().or(z.string()),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type NotificationPayload = z.infer<typeof NotificationPayloadSchema>;
