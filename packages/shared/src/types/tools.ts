import { z } from 'zod';

export const AIToolNameSchema = z.enum([
  'checkCalendar',
  'addCalendarEvent',
  'getWeather',
  'getNotesAndTasks',
  'createNoteOrTask',
  'searchLongTermMemory',
  'readContactProfile',
  'getRecentMessages',
  'createReminder',
]);

export type AIToolName = z.infer<typeof AIToolNameSchema>;

export interface AIToolParameter {
  type: string;
  description: string;
  enum?: string[];
  required?: boolean;
}

export interface AIToolDefinition {
  name: AIToolName;
  description: string;
  parameters: Record<string, AIToolParameter>;
}

export interface AIToolCall {
  id: string;
  name: AIToolName;
  arguments: Record<string, any>;
}

export interface AIToolResult {
  toolCallId: string;
  name: AIToolName;
  success: boolean;
  data?: any;
  error?: string;
}
