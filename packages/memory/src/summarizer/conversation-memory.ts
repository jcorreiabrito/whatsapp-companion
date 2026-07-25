import { MessageRepository } from '@companion/database';
import { Message } from '@companion/shared';

export class ConversationMemoryManager {
  constructor(private messageRepo: MessageRepository) {}

  async getFormattedHistory(contactId: string, limit = 15): Promise<{ role: string; content: string }[]> {
    const messages = await this.messageRepo.getRecentForContact(contactId, limit);
    
    return messages.map((msg) => {
      const role = msg.sender === 'Contact' ? 'user' : 'assistant';
      return {
        role,
        content: msg.transcription ? `[Voice Note]: ${msg.transcription}` : msg.content,
      };
    });
  }

  async buildSummaryPrompt(messages: Message[]): Promise<string> {
    const transcript = messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join('\n');

    return `Summarize the following recent WhatsApp conversation concisely. Highlight key topics discussed, sentiment, and any important follow-up items:\n\n${transcript}`;
  }
}
