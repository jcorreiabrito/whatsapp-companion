import { describe, it, expect, vi } from 'vitest';
import { WhatsAppClient, MediaHandler, LocalWhisperTranscriptionService } from '../index.js';

describe('WhatsApp Package Unit Tests', () => {
  it('emits events and connects in mock mode', async () => {
    const client = new WhatsAppClient('./mock_path', true, true);

    const qrPromise = new Promise<string>((resolve) => {
      client.on('qr', (code) => resolve(code));
    });

    const readyPromise = new Promise<boolean>((resolve) => {
      client.on('ready', () => resolve(true));
    });

    await client.initialize();

    const qrCode = await qrPromise;
    expect(qrCode).toContain('mock-qr-code');

    const isReady = await readyPromise;
    expect(isReady).toBe(true);

    const status = client.getStatus();
    expect(status.isConnected).toBe(true);
    expect(status.isMockMode).toBe(true);
  });

  it('transcribes voice notes via AudioTranscriptionService', async () => {
    const handler = new MediaHandler(new LocalWhisperTranscriptionService());
    const text = await handler.processVoiceNote(Buffer.from('fake-audio-bytes'));
    expect(text).toContain('Transcrição de áudio');
  });
});
