import { z } from 'zod';

export const SentimentTrendSchema = z.enum(['Improving', 'Stable', 'Declining']);
export type SentimentTrend = z.infer<typeof SentimentTrendSchema>;

export const RelationshipHealthSchema = z.enum(['Excellent', 'Good', 'Fair', 'NeedsAttention']);
export type RelationshipHealth = z.infer<typeof RelationshipHealthSchema>;

export const RelationshipAnalyticsSchema = z.object({
  contactId: z.string(),
  daysSinceLastConversation: z.number().min(0),
  avgResponseTimeMs: z.number().min(0),
  totalMessagesExchanged: z.number().min(0),
  topicDistribution: z.record(z.string(), z.number()), // e.g. { "work": 40, "hobbies": 60 }
  sentimentTrend: SentimentTrendSchema,
  interactionFrequency: z.number(), // messages per week
  engagementScore: z.number().min(0).max(100),
  relationshipHealth: RelationshipHealthSchema,
  lastCalculatedAt: z.date().or(z.string()),
});

export type RelationshipAnalytics = z.infer<typeof RelationshipAnalyticsSchema>;
