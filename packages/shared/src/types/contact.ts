import { z } from 'zod';

export const RelationshipTagSchema = z.enum([
  'Friend',
  'Family',
  'Coworker',
  'Client',
  'VIP',
  'Acquaintance',
  'Blocked',
]);
export type RelationshipTag = z.infer<typeof RelationshipTagSchema>;

export const ConversationToneSchema = z.enum([
  'Casual',
  'Formal',
  'Humorous',
  'Warm',
  'Direct',
  'Professional',
]);
export type ConversationTone = z.infer<typeof ConversationToneSchema>;

export const ContactSchema = z.object({
  id: z.string(),
  phoneNumber: z.string().min(5),
  name: z.string(),
  nickname: z.string().optional(),
  relationship: z.string().default('Friend'),
  tags: z.array(RelationshipTagSchema).default(['Friend']),
  aiEnabled: z.boolean().default(true),
  conversationTone: ConversationToneSchema.default('Casual'),
  interests: z.array(z.string()).default([]),
  importantDates: z.record(z.string(), z.string()).default({}), // e.g. { "Birthday": "1992-05-15" }
  preferredLanguage: z.string().default('pt-BR'),
  priority: z.number().int().min(1).max(5).default(3),
  notes: z.string().default(''),
  createdAt: z.date().or(z.string()).default(() => new Date()),
  updatedAt: z.date().or(z.string()).default(() => new Date()),
});

export type Contact = z.infer<typeof ContactSchema>;

export const CreateContactSchema = ContactSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial({
  relationship: true,
  tags: true,
  aiEnabled: true,
  conversationTone: true,
  interests: true,
  importantDates: true,
  preferredLanguage: true,
  priority: true,
  notes: true,
});

export type CreateContactDTO = z.infer<typeof CreateContactSchema>;
