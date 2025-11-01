import express from 'express';
import { authenticateApiKey } from '../middleware/auth.js';
import { sendMessage, logoutDevice, getAllSessions } from '../whatsapp.js';
import pool from '../database/connection.js';

const router = express.Router();

router.post('/send-message', authenticateApiKey, async (req, res) => {
  try {
    const { deviceId, toNumber, message } = req.body;

    if (!deviceId || !toNumber || !message) {
      return res.status(400).json({ 
        error: 'deviceId, toNumber, and message are required' 
      });
    }

    const result = await sendMessage(deviceId, toNumber, message);

    if (result.success) {
      res.json({ success: true, message: result.message });
    } else {
      res.status(400).json({ success: false, error: result.message });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/devices', authenticateApiKey, async (req, res) => {
  try {
    const [devices] = await pool.query('SELECT * FROM devices ORDER BY created_at DESC');
    
    const activeSessions = getAllSessions();
    const devicesWithStatus = devices.map(device => ({
      ...device,
      isActive: activeSessions.includes(device.id)
    }));

    res.json({ success: true, devices: devicesWithStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/devices/:id', authenticateApiKey, async (req, res) => {
  try {
    const { id } = req.params;
    const [devices] = await pool.query('SELECT * FROM devices WHERE id = ?', [id]);

    if (devices.length === 0) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json({ success: true, device: devices[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/logout/:id', authenticateApiKey, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await logoutDevice(id);

    if (result.success) {
      res.json({ success: true, message: result.message });
    } else {
      res.status(400).json({ success: false, error: result.message });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/logs/:deviceId', authenticateApiKey, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const limit = parseInt(req.query.limit) || 50;

    const [logs] = await pool.query(
      'SELECT * FROM activity_logs WHERE device_id = ? ORDER BY created_at DESC LIMIT ?',
      [deviceId, limit]
    );

    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/messages/:deviceId', authenticateApiKey, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const limit = parseInt(req.query.limit) || 50;

    const [messages] = await pool.query(
      'SELECT * FROM messages WHERE device_id = ? ORDER BY created_at DESC LIMIT ?',
      [deviceId, limit]
    );

    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
