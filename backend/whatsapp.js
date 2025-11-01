import makeWASocket, { 
  DisconnectReason, 
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import QRCode from 'qrcode';
import pool from './database/connection.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sessions = new Map();

export async function createWhatsAppSession(deviceId, io) {
  if (sessions.has(deviceId)) {
    return { success: false, message: 'Session already exists' };
  }

  const sessionPath = path.join(__dirname, 'sessions', deviceId);
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
    },
    logger: pino({ level: 'silent' }),
    browser: ['WhatsApp Gateway', 'Chrome', '1.0.0'],
    printQRInTerminal: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      const qrCodeDataUrl = await QRCode.toDataURL(qr);
      io.emit('qrcode', { deviceId, qrCode: qrCodeDataUrl });
      
      await pool.query(
        'UPDATE devices SET qr_code = ?, status = ? WHERE id = ?',
        [qrCodeDataUrl, 'disconnected', deviceId]
      );

      await logActivity(deviceId, 'qr_generated', 'QR Code generated');
    }

    if (connection === 'open') {
      const phoneNumber = sock.user?.id?.split(':')[0];
      
      await pool.query(
        'UPDATE devices SET status = ?, phone_number = ?, last_connected = NOW(), qr_code = NULL WHERE id = ?',
        ['connected', phoneNumber, deviceId]
      );

      io.emit('connection-status', { 
        deviceId, 
        status: 'connected', 
        phoneNumber 
      });

      await logActivity(deviceId, 'connected', `Device connected with number ${phoneNumber}`);
    }

    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error instanceof Boom) 
        ? lastDisconnect.error.output?.statusCode !== DisconnectReason.loggedOut
        : true;

      if (shouldReconnect) {
        await pool.query(
          'UPDATE devices SET status = ? WHERE id = ?',
          ['disconnected', deviceId]
        );

        io.emit('connection-status', { 
          deviceId, 
          status: 'disconnected' 
        });

        await logActivity(deviceId, 'disconnected', 'Device disconnected, attempting reconnect');
        
        setTimeout(() => createWhatsAppSession(deviceId, io), 3000);
      } else {
        sessions.delete(deviceId);
        
        await pool.query(
          'UPDATE devices SET status = ? WHERE id = ?',
          ['unauthorized', deviceId]
        );

        io.emit('connection-status', { 
          deviceId, 
          status: 'unauthorized' 
        });

        await logActivity(deviceId, 'logged_out', 'Device logged out');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type === 'notify') {
      for (const msg of messages) {
        if (!msg.key.fromMe && msg.message) {
          const from = msg.key.remoteJid;
          const messageText = msg.message.conversation || 
                             msg.message.extendedTextMessage?.text || 
                             '';
          
          io.emit('message-received', {
            deviceId,
            from,
            message: messageText,
            timestamp: msg.messageTimestamp
          });

          await logActivity(deviceId, 'message_received', `Message from ${from}: ${messageText.substring(0, 50)}`);
        }
      }
    }
  });

  sessions.set(deviceId, sock);

  return { success: true, message: 'Session created successfully' };
}

export async function sendMessage(deviceId, toNumber, message) {
  const sock = sessions.get(deviceId);

  if (!sock) {
    return { success: false, message: 'Session not found' };
  }

  try {
    const formattedNumber = toNumber.includes('@s.whatsapp.net') 
      ? toNumber 
      : `${toNumber}@s.whatsapp.net`;

    await sock.sendMessage(formattedNumber, { text: message });

    await pool.query(
      'INSERT INTO messages (device_id, to_number, message, status) VALUES (?, ?, ?, ?)',
      [deviceId, toNumber, message, 'sent']
    );

    await logActivity(deviceId, 'message_sent', `Message sent to ${toNumber}`);

    return { success: true, message: 'Message sent successfully' };
  } catch (error) {
    await pool.query(
      'INSERT INTO messages (device_id, to_number, message, status, error_message) VALUES (?, ?, ?, ?, ?)',
      [deviceId, toNumber, message, 'failed', error.message]
    );

    await logActivity(deviceId, 'message_failed', `Failed to send message to ${toNumber}: ${error.message}`);

    return { success: false, message: error.message };
  }
}

export async function logoutDevice(deviceId) {
  const sock = sessions.get(deviceId);

  if (sock) {
    await sock.logout();
    sessions.delete(deviceId);

    await pool.query(
      'UPDATE devices SET status = ?, qr_code = NULL WHERE id = ?',
      ['unauthorized', deviceId]
    );

    await logActivity(deviceId, 'logged_out', 'Device logged out manually');

    return { success: true, message: 'Device logged out successfully' };
  }

  return { success: false, message: 'Session not found' };
}

export function getSession(deviceId) {
  return sessions.get(deviceId);
}

export function getAllSessions() {
  return Array.from(sessions.keys());
}

async function logActivity(deviceId, activityType, description) {
  try {
    await pool.query(
      'INSERT INTO activity_logs (device_id, activity_type, description) VALUES (?, ?, ?)',
      [deviceId, activityType, description]
    );
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}
