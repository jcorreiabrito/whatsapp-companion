import { z } from 'zod';

export const EscalationCategorySchema = z.enum([
  'SadnessOrGrief',
  'MedicalEmergency',
  'FinancialRequest',
  'ConflictOrAnger',
  'WorkOpportunity',
  'UrgentQuestion',
  'PersonalInvitation',
  'BindingCommitmentAttempt',
  'PrivateInfoRequest',
  'OtherEmergency',
]);
export type EscalationCategory = z.infer<typeof EscalationCategorySchema>;

export const EscalationEventSchema = z.object({
  id: z.string(),
  contactId: z.string(),
  messageId: z.string(),
  category: EscalationCategorySchema,
  reason: z.string(),
  confidence: z.number(),
  triggeredAt: z.date().or(z.string()),
  resolvedAt: z.date().or(z.string()).optional(),
  resolvedByHuman: z.boolean().default(false),
});

export type EscalationEvent = z.infer<typeof EscalationEventSchema>;
