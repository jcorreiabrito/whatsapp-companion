import { z } from 'zod';

export const MemoryCategorySchema = z.enum([
  'Preference',
  'Event',
  'Project',
  'Hobby',
  'FamilyPet',
  'InsideJoke',
  'Travel',
  'BirthdayImportantDate',
  'General',
]);
export type MemoryCategory = z.infer<typeof MemoryCategorySchema>;

export const LongTermMemorySchema = z.object({
  id: z.string(),
  contactId: z.string(),
  category: MemoryCategorySchema,
  key: z.string(),
  value: z.string(),
  confidence: z.number().min(0).max(1).default(1.0),
  embedding: z.array(z.number()).optional(),
  sourceMessageId: z.string().optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export type LongTermMemory = z.infer<typeof LongTermMemorySchema>;

export const CreateMemorySchema = LongTermMemorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial({
  confidence: true,
  embedding: true,
});

export type CreateMemoryDTO = z.infer<typeof CreateMemorySchema>;

export const ConversationSummarySchema = z.object({
  id: z.string(),
  contactId: z.string(),
  period: z.enum(['daily', 'weekly', 'monthly', 'relationship']),
  summaryText: z.string(),
  keyTopics: z.array(z.string()),
  sentiment: z.enum(['positive', 'neutral', 'negative', 'mixed']),
  startDate: z.date().or(z.string()),
  endDate: z.date().or(z.string()),
  createdAt: z.date().or(z.string()),
});

export type ConversationSummary = z.infer<typeof ConversationSummarySchema>;
