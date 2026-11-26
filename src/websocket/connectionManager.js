const { WebSocket } = require('ws');
const { verifyToken } = require('../services/authService');
const config = require('../config');

class WebSocketConnectionManager {
  constructor() {
    this.clients = new Set();
    this.heartbeatInterval = null;
  }

  init(wss) {
    this.wss = wss;

    wss.on('connection', (ws, request) => {
      ws.isAlive = true;
      ws.authenticatedUser = null;
      ws.connectedAt = new Date();

      if (this.clients.size >= 150) {
        ws.close(1008, 'Max concurrent WebSocket connections reached');
        return;
      }

      this.clients.add(ws);

      ws.on('pong', () => {
        ws.isAlive = true;
      });

      ws.on('message', (data) => {
        this.handleClientMessage(ws, data);
      });

      ws.on('close', () => {
        this.clients.delete(ws);
      });

      ws.on('error', (err) => {
        console.error('[WebSocket] Client socket error:', err.message);
        this.clients.delete(ws);
      });

      this.sendToClient(ws, 'WS_CONNECTED', {
        serverTime: new Date().toISOString(),
        version: '2.0.0',
        authRequiredForCommands: true,
      });
    });

    this.heartbeatInterval = setInterval(() => {
      for (const ws of this.clients) {
        if (!ws.isAlive) {
          ws.terminate();
          this.clients.delete(ws);
          continue;
        }
        ws.isAlive = false;
        ws.ping();
      }
    }, 30000);
  }

  handleClientMessage(ws, rawData) {
    try {
      const message = JSON.parse(rawData.toString());
      if (!message || typeof message !== 'object') return;

      if (message.type === 'AUTHENTICATE') {
        const token = message.token;
        const decoded = verifyToken(token);
        if (decoded) {
          ws.authenticatedUser = decoded;
          this.sendToClient(ws, 'AUTH_SUCCESS', {
            user: { id: decoded.id, name: decoded.name, role: decoded.role },
          });
        } else {
          this.sendToClient(ws, 'AUTH_FAILED', { message: 'Invalid or expired JWT token' });
        }
        return;
      }

      if (message.type === 'DISPATCH_REQUEST') {
        if (!ws.authenticatedUser || !['ADMIN', 'OPERATOR'].includes(ws.authenticatedUser.role)) {
          this.sendToClient(ws, 'ERROR', {
            code: 'FORBIDDEN',
            message: 'Dispatch command requires an authenticated OPERATOR session.',
          });
          return;
        }
      }
    } catch (err) {
      // Ignore
    }
  }

  sendToClient(ws, type, payload) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({
          type,
          payload,
          timestamp: new Date().toISOString(),
        }));
      } catch (err) {
        // Socket error
      }
    }
  }

  broadcast(type, payload) {
    const message = JSON.stringify({
      type,
      payload,
      timestamp: new Date().toISOString(),
    });

    for (const ws of this.clients) {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(message);
        } catch (err) {
          this.clients.delete(ws);
        }
      }
    }
  }

  closeAll() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    for (const ws of this.clients) {
      try {
        ws.close(1001, 'Server shutting down');
      } catch (err) {
        // Ignore
      }
    }
    this.clients.clear();
  }

  getClientCount() {
    return this.clients.size;
  }
}

const wsInstance = new WebSocketConnectionManager();

module.exports = {
  WebSocketConnectionManager,
  default: wsInstance,
  wsManager: wsInstance,
};
