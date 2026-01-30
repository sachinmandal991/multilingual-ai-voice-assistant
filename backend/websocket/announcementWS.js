import { WebSocketServer } from 'ws';
import logger from '../utils/logger.js';

class AnnouncementWebSocket {
  constructor() {
    this.wss = null;
    this.clients = new Set();
  }

  initialize(server) {
    this.wss = new WebSocketServer({ server, path: '/ws/announcements' });

    this.wss.on('connection', (ws, req) => {
      logger.info('WebSocket client connected', { ip: req.socket.remoteAddress });
      this.clients.add(ws);

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          logger.info('WebSocket message received', { data });
        } catch (error) {
          logger.error('WebSocket message error', { error: error.message });
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        logger.info('WebSocket client disconnected');
      });

      ws.on('error', (error) => {
        logger.error('WebSocket error', { error: error.message });
      });

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connected',
        message: 'Connected to announcement stream',
        timestamp: new Date()
      }));
    });

    logger.info('WebSocket server initialized');
  }

  broadcast(announcement) {
    const message = JSON.stringify({
      type: 'announcement',
      data: announcement,
      timestamp: new Date()
    });

    this.clients.forEach(client => {
      if (client.readyState === 1) { // OPEN
        client.send(message);
      }
    });

    logger.info('Announcement broadcasted', { clientCount: this.clients.size });
  }

  broadcastEmergency(message) {
    const emergencyMsg = JSON.stringify({
      type: 'emergency',
      data: { message, priority: 'emergency' },
      timestamp: new Date()
    });

    this.clients.forEach(client => {
      if (client.readyState === 1) {
        client.send(emergencyMsg);
      }
    });

    logger.warn('Emergency broadcast sent', { message });
  }
}

export default new AnnouncementWebSocket();
