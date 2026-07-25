import { AIToolCall, AIToolDefinition, AIToolResult } from '@companion/shared';

export class AIToolsRegistry {
  private definitions: Map<string, AIToolDefinition> = new Map();
  private handlers: Map<string, (args: any) => Promise<any>> = new Map();

  constructor() {
    this.registerBuiltInTools();
  }

  private registerBuiltInTools() {
    this.registerTool(
      {
        name: 'checkCalendar',
        description: 'Verifica eventos ou compromissos na agenda do João para uma determinada data.',
        parameters: {
          date: { type: 'string', description: 'Data no formato YYYY-MM-DD ou "hoje", "amanhã"', required: true },
        },
      },
      async (args) => {
        return {
          date: args.date,
          events: [
            { time: '10:00', title: 'Reunião de Alinhamento de Projeto' },
            { time: '15:30', title: 'Academia' },
          ],
        };
      }
    );

    this.registerTool(
      {
        name: 'getWeather',
        description: 'Obtém a previsão do tempo atual para uma cidade.',
        parameters: {
          city: { type: 'string', description: 'Nome da cidade, ex: São Paulo', required: true },
        },
      },
      async (args) => {
        return {
          city: args.city || 'São Paulo',
          temperature: '24°C',
          condition: 'Parcialmente nublado',
          humidity: '65%',
        };
      }
    );

    this.registerTool(
      {
        name: 'getNotesAndTasks',
        description: 'Lista notas ou tarefas pendentes do João.',
        parameters: {
          category: { type: 'string', description: 'Categoria opcional (trabalho, pessoal, compras)' },
        },
      },
      async (args) => {
        return {
          tasks: [
            { id: 1, title: 'Comprar ração do cachorro', done: false },
            { id: 2, title: 'Enviar relatório semanal', done: true },
          ],
        };
      }
    );

    this.registerTool(
      {
        name: 'createReminder',
        description: 'Cria um lembrete para o João.',
        parameters: {
          title: { type: 'string', description: 'Título do lembrete', required: true },
          dateTime: { type: 'string', description: 'Data e hora do lembrete', required: true },
        },
      },
      async (args) => {
        return {
          success: true,
          reminderId: 'rem-' + Date.now(),
          title: args.title,
          scheduledFor: args.dateTime,
        };
      }
    );
  }

  public registerTool(definition: AIToolDefinition, handler: (args: any) => Promise<any>) {
    this.definitions.set(definition.name, definition);
    this.handlers.set(definition.name, handler);
  }

  public getSummary(): string {
    return Array.from(this.definitions.values())
      .map((d) => `- ${d.name}: ${d.description}`)
      .join('\n');
  }

  public async executeTool(toolCall: AIToolCall): Promise<AIToolResult> {
    const handler = this.handlers.get(toolCall.name);
    if (!handler) {
      return {
        toolCallId: toolCall.id,
        name: toolCall.name,
        success: false,
        error: `Tool '${toolCall.name}' is not registered or allowed.`,
      };
    }

    try {
      const data = await handler(toolCall.arguments);
      return {
        toolCallId: toolCall.id,
        name: toolCall.name,
        success: true,
        data,
      };
    } catch (err: any) {
      return {
        toolCallId: toolCall.id,
        name: toolCall.name,
        success: false,
        error: err?.message || String(err),
      };
    }
  }
}
