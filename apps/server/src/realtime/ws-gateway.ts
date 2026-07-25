import { WebSocket } from 'ws';

export class WebSocketGateway {
  private clients: Set<WebSocket> = new Set();

  public registerClient(ws: WebSocket): void {
    this.clients.add(ws);

    ws.on('close', () => {
      this.clients.delete(ws);
    });
  }

  public broadcast(type: string, payload: any): void {
    const messageStr = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });

    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(messageStr);
        } catch (err) {
          console.error('[WebSocketGateway] Broadcast error:', err);
        }
      }
    }
  }

  public getConnectedClientCount(): number {
    return this.clients.size;
  }
}
