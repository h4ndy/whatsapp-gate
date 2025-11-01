import express from 'express';
import { createServer } from 'https';
import { createServer as createHttpServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import router from './router/index.js';
import { createWhatsAppSession, logoutDevice } from './whatsapp.js';
import pool from './database/connection.js';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3112;
const HTTPS_ENABLED = process.env.HTTPS_ENABLED === 'true';

app.use(cors());
app.use(express.json());
app.use('/api', router);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

let server;

if (HTTPS_ENABLED) {
  const certPath = path.resolve(__dirname, process.env.CERT_PATH || './cert.pem');
  const keyPath = path.resolve(__dirname, process.env.KEY_PATH || './key.pem');

  if (!existsSync(certPath) || !existsSync(keyPath)) {
    console.error('SSL certificates not found. Please generate cert.pem and key.pem');
    console.log('You can generate self-signed certificates with:');
    console.log('openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes');
    process.exit(1);
  }

  const httpsOptions = {
    cert: readFileSync(certPath),
    key: readFileSync(keyPath)
  };

  server = createServer(httpsOptions, app);
  console.log('HTTPS enabled');
} else {
  server = createHttpServer(app);
  console.log('HTTP mode (HTTPS disabled)');
}

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const sessionsDir = path.join(__dirname, 'sessions');
if (!existsSync(sessionsDir)) {
  mkdirSync(sessionsDir, { recursive: true });
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('start-connection', async (data) => {
    try {
      const { deviceId, deviceName } = data;

      if (!deviceId || !deviceName) {
        socket.emit('error', { message: 'deviceId and deviceName are required' });
        return;
      }

      const [existing] = await pool.query('SELECT * FROM devices WHERE id = ?', [deviceId]);

      if (existing.length === 0) {
        await pool.query(
          'INSERT INTO devices (id, name, status) VALUES (?, ?, ?)',
          [deviceId, deviceName, 'disconnected']
        );
      }

      const result = await createWhatsAppSession(deviceId, io);
      
      if (result.success) {
        socket.emit('session-started', { deviceId, message: result.message });
      } else {
        socket.emit('error', { message: result.message });
      }
    } catch (error) {
      console.error('Error starting connection:', error);
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('logout-device', async (data) => {
    try {
      const { deviceId } = data;

      if (!deviceId) {
        socket.emit('error', { message: 'deviceId is required' });
        return;
      }

      const result = await logoutDevice(deviceId);
      
      if (result.success) {
        socket.emit('logout-success', { deviceId, message: result.message });
        io.emit('connection-status', { deviceId, status: 'unauthorized' });
      } else {
        socket.emit('error', { message: result.message });
      }
    } catch (error) {
      console.error('Error logging out device:', error);
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('send-message', async (data) => {
    try {
      const { deviceId, toNumber, message } = data;

      if (!deviceId || !toNumber || !message) {
        socket.emit('error', { message: 'deviceId, toNumber, and message are required' });
        return;
      }

      const { sendMessage } = await import('./whatsapp.js');
      const result = await sendMessage(deviceId, toNumber, message);

      if (result.success) {
        socket.emit('message-sent', { deviceId, toNumber, message: result.message });
      } else {
        socket.emit('error', { message: result.message });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on ${HTTPS_ENABLED ? 'https' : 'http'}://localhost:${PORT}`);
  console.log('WebSocket server ready');
});
