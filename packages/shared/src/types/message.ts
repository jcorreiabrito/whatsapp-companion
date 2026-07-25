import { z } from 'zod';

export const MessageSenderSchema = z.enum(['User', 'Contact', 'AI']);
export type MessageSender = z.infer<typeof MessageSenderSchema>;

export const MediaTypeSchema = z.enum(['text', 'image', 'audio', 'document', 'sticker']);
export type MediaType = z.infer<typeof MediaTypeSchema>;

export const ConversationStatusSchema = z.enum([
  'ActiveAI',       // AI automatically replying
  'HumanTakeover',  // AI paused, João replying manually
  'Escalated',      // Safety/Emotional trigger, frozen for human review
  'WaitingApproval' // Low-confidence response pending manual approval
]);
export type ConversationStatus = z.infer<typeof ConversationStatusSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  whatsappMessageId: z.string(),
  contactId: z.string(),
  sender: MessageSenderSchema,
  content: z.string(),
  mediaType: MediaTypeSchema.default('text'),
  mediaUrl: z.string().optional(),
  transcription: z.string().optional(), // Speech-to-text output for voice notes
  isRead: z.boolean().default(false),
  aiGenerated: z.boolean().default(false),
  confidenceScore: z.number().optional(),
  decisionReason: z.string().optional(),
  quotedMessageId: z.string().optional(),
  timestamp: z.date().or(z.string()),
});

export type Message = z.infer<typeof MessageSchema>;

export const CreateMessageSchema = MessageSchema.omit({
  id: true,
  timestamp: true,
}).partial({
  mediaType: true,
  isRead: true,
  aiGenerated: true,
});

export type CreateMessageDTO = z.infer<typeof CreateMessageSchema>;
