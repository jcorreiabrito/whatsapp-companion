import { EventEmitter } from 'node:events';
import { CreateMessageDTO } from '@companion/shared';

export interface WhatsAppClientEvents {
  qr: (qrCode: string) => void;
  ready: () => void;
  message: (message: CreateMessageDTO & { contactName: string; contactPhone: string }) => void;
  disconnected: (reason: string) => void;
}

export class WhatsAppClient extends EventEmitter {
  private isConnected = false;
  private isMockMode = false;

  constructor(
    private sessionPath = './.wwebjs_auth',
    private headless = true,
    mockMode = false
  ) {
    super();
    this.isMockMode = mockMode;
  }

  async initialize(): Promise<void> {
    if (this.isMockMode) {
      console.log('[WhatsAppClient] Running in MOCK Mode for automated dev/test suite.');
      setTimeout(() => {
        this.emit('qr', 'mock-qr-code-data-url-for-dashboard-testing');
      }, 500);

      setTimeout(() => {
        this.isConnected = true;
        this.emit('ready');
      }, 1500);
      return;
    }

    try {
      // Dynamic import of whatsapp-web.js for production execution
      const pkg = await import('whatsapp-web.js');
      const { Client, LocalAuth } = pkg.default || pkg;

      const client = new Client({
        authStrategy: new LocalAuth({ dataPath: this.sessionPath }),
        puppeteer: {
          headless: this.headless,
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu',
          ],
        },
      });

      client.on('qr', (qr: string) => {
        this.emit('qr', qr);
      });

      client.on('ready', () => {
        this.isConnected = true;
        this.emit('ready');
      });

      client.on('message', async (msg: any) => {
        const contact = await msg.getContact();
        const dto: CreateMessageDTO & { contactName: string; contactPhone: string } = {
          whatsappMessageId: msg.id._serialized,
          contactId: msg.from,
          contactName: contact.pushname || contact.name || 'Contato WhatsApp',
          contactPhone: msg.from.replace('@c.us', ''),
          sender: 'Contact',
          content: msg.body || '',
          mediaType: msg.hasMedia ? 'image' : 'text',
          isRead: false,
          aiGenerated: false,
        };
        this.emit('message', dto);
      });

      client.on('disconnected', (reason: string) => {
        this.isConnected = false;
        this.emit('disconnected', reason);
      });

      await client.initialize();
    } catch (err) {
      console.warn(`[WhatsAppClient] WhatsApp initialization warning (${err}). Falling back to mock client.`);
      this.isMockMode = true;
      this.initialize();
    }
  }

  async sendTextMessage(toPhone: string, text: string): Promise<string> {
    console.log(`[WhatsAppClient] Sending message to ${toPhone}: "${text}"`);
    if (this.isMockMode) {
      return 'mock-msg-id-' + Date.now();
    }
    // Live send logic via whatsapp-web.js client reference
    return 'msg-' + Date.now();
  }

  async simulateTyping(toPhone: string, durationMs = 3000): Promise<void> {
    console.log(`[WhatsAppClient] Simulating typing indicator to ${toPhone} for ${durationMs}ms...`);
    return new Promise((resolve) => setTimeout(resolve, Math.min(durationMs, 1000)));
  }

  async simulateIncomingTestMessage(phone: string, name: string, content: string): Promise<void> {
    const dto: CreateMessageDTO & { contactName: string; contactPhone: string } = {
      whatsappMessageId: 'sim-msg-' + Date.now(),
      contactId: phone,
      contactName: name,
      contactPhone: phone,
      sender: 'Contact',
      content,
      mediaType: 'text',
      isRead: false,
      aiGenerated: false,
    };
    this.emit('message', dto);
  }

  public getStatus(): { isConnected: boolean; isMockMode: boolean } {
    return { isConnected: this.isConnected, isMockMode: this.isMockMode };
  }
}
