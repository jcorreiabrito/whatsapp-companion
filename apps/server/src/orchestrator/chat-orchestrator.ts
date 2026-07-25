import {
  ContactRepository,
  MessageRepository,
  MemoryRepository,
  SettingsRepository,
  DecisionLogRepository,
} from '@companion/database';
import { SemanticMemorySearch } from '@companion/memory';
import { OllamaClient, PersonaEngine, EscalationEngine, AIToolsRegistry, GuardrailService } from '@companion/ai';
import { WhatsAppClient } from '@companion/whatsapp';
import { NotificationService } from '@companion/notifications';
import { WebSocketGateway } from '../realtime/ws-gateway.js';
import { CreateMessageDTO } from '@companion/shared';

export class ChatOrchestrator {
  private semanticSearch: SemanticMemorySearch;
  private personaEngine: PersonaEngine;
  private escalationEngine: EscalationEngine;
  private toolsRegistry: AIToolsRegistry;
  private guardrailService: GuardrailService;

  constructor(
    private contactRepo: ContactRepository,
    private messageRepo: MessageRepository,
    private memoryRepo: MemoryRepository,
    private settingsRepo: SettingsRepository,
    private decisionLogRepo: DecisionLogRepository,
    private ollamaClient: OllamaClient,
    private whatsappClient: WhatsAppClient,
    private notificationService: NotificationService,
    private wsGateway: WebSocketGateway
  ) {
    this.semanticSearch = new SemanticMemorySearch(this.memoryRepo, (ollamaClient as any).embedder || new (require('@companion/memory').OllamaEmbedder)());
    this.personaEngine = new PersonaEngine();
    this.escalationEngine = new EscalationEngine();
    this.toolsRegistry = new AIToolsRegistry();
    this.guardrailService = new GuardrailService();
  }

  async handleIncomingMessage(dto: CreateMessageDTO & { contactName: string; contactPhone: string }): Promise<void> {
    const startTime = Date.now();

    // 1. Resolve or create contact profile
    let contact = await this.contactRepo.findByPhone(dto.contactPhone);
    if (!contact) {
      contact = await this.contactRepo.create({
        phoneNumber: dto.contactPhone,
        name: dto.contactName,
        relationship: 'Friend',
        tags: ['Friend'],
        aiEnabled: true,
        conversationTone: 'Casual',
      });
    }

    // 2. Persist incoming message
    const savedMsg = await this.messageRepo.create({ ...dto, contactId: contact.id });

    this.wsGateway.broadcast('message_received', { message: savedMsg, contact });

    // 3. Check current conversation takeover / escalation status
    const currentStatus = await this.contactRepo.getStatus(contact.id);
    if (currentStatus === 'HumanTakeover') {
      console.log(`[Orchestrator] AI skipped for ${contact.name}: Human Takeover is active.`);
      await this.decisionLogRepo.log({
        contactId: contact.id,
        messageContent: dto.content,
        decision: 'TakeoverPaused',
        reason: 'Human Takeover active',
        confidence: 1.0,
        modelUsed: 'none',
        latencyMs: Date.now() - startTime,
      });
      return;
    }

    // 4. Escalation Engine check (Sadness, Grief, Financial, Emergency, Invite, etc.)
    const escalationCheck = this.escalationEngine.evaluate(dto.content);
    if (escalationCheck.shouldEscalate) {
      console.log(`[Orchestrator] 🚨 Escalation triggered for ${contact.name}: ${escalationCheck.reason}`);
      
      // Update status to Escalated (silent human takeover)
      await this.contactRepo.updateStatus(contact.id, 'Escalated');

      // Send alert notification across active adapters (Discord, Telegram, ntfy, Desktop, Email)
      await this.notificationService.notify({
        id: 'esc-' + Date.now(),
        title: `Escalation Triggered: ${contact.name}`,
        message: dto.content,
        contactName: contact.name,
        contactPhone: contact.phoneNumber,
        category: escalationCheck.category,
        severity: 'urgent',
        timestamp: new Date().toISOString(),
      });

      // Broadcast urgent state update to dashboard
      this.wsGateway.broadcast('conversation_escalated', {
        contactId: contact.id,
        reason: escalationCheck.reason,
        category: escalationCheck.category,
      });

      await this.decisionLogRepo.log({
        contactId: contact.id,
        messageContent: dto.content,
        decision: 'Escalated',
        reason: escalationCheck.reason || 'Sensitive topic escalation',
        confidence: escalationCheck.confidence,
        modelUsed: 'escalation-engine-heuristics',
        latencyMs: Date.now() - startTime,
      });
      return;
    }

    // 5. Guardrails operational checks
    const settings = await this.settingsRepo.getSettings();
    const consecutiveReplies = await this.messageRepo.countConsecutiveAIReplies(contact.id);
    const guardrailResult = this.guardrailService.checkAllowedToReply(contact, consecutiveReplies, settings);

    if (!guardrailResult.allowed) {
      console.log(`[Orchestrator] Guardrail prevented AI reply: ${guardrailResult.reason}`);
      if (guardrailResult.actionRequired === 'PauseAI') {
        await this.contactRepo.updateStatus(contact.id, 'WaitingApproval');
        this.wsGateway.broadcast('status_changed', { contactId: contact.id, status: 'WaitingApproval' });
      }

      await this.decisionLogRepo.log({
        contactId: contact.id,
        messageContent: dto.content,
        decision: 'Ignored',
        reason: guardrailResult.reason || 'Guardrail restriction',
        confidence: 1.0,
        modelUsed: 'none',
        latencyMs: Date.now() - startTime,
      });
      return;
    }

    // 6. Memory vector retrieval
    const relevantMemories = await this.semanticSearch.findRelevantMemories(contact.id, dto.content, 4);

    // 7. Build dynamic persona system prompt
    const systemPrompt = this.personaEngine.buildSystemPrompt(contact, relevantMemories, this.toolsRegistry.getSummary());

    // 8. Generate response via Ollama LLM
    const recentMessages = await this.messageRepo.getRecentForContact(contact.id, 10);
    const ollamaMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...recentMessages.map((m) => ({
        role: m.sender === 'Contact' ? ('user' as const) : ('assistant' as const),
        content: m.content,
      })),
    ];

    const llmResult = await this.ollamaClient.chat(ollamaMessages, settings.defaultModel, settings.temperature);
    const replyText = llmResult.message.content.trim();

    // 9. Simulate natural typing indicator delay
    const replyDelay = this.guardrailService.computeReplyDelayMs(settings);
    await this.whatsappClient.simulateTyping(contact.phoneNumber, Math.min(replyDelay, 2000));

    // 10. Dispatch WhatsApp message reply & persist
    const whatsappMsgId = await this.whatsappClient.sendTextMessage(contact.phoneNumber, replyText);

    const savedAIReply = await this.messageRepo.create({
      whatsappMessageId: whatsappMsgId,
      contactId: contact.id,
      sender: 'AI',
      content: replyText,
      mediaType: 'text',
      aiGenerated: true,
      confidenceScore: 0.95,
      decisionReason: `Generated via ${llmResult.model}`,
    });

    this.wsGateway.broadcast('message_sent', { message: savedAIReply, contactId: contact.id });

    // 11. Record decision log for observability
    await this.decisionLogRepo.log({
      contactId: contact.id,
      messageContent: dto.content,
      decision: 'Replied',
      reason: `Replied via ${llmResult.model}`,
      confidence: 0.95,
      modelUsed: llmResult.model,
      memoriesUsed: relevantMemories.map((m) => `${m.key}: ${m.value}`),
      latencyMs: Date.now() - startTime,
    });
  }
}
