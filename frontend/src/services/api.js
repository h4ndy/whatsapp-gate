import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3112/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem('apiKey');
  if (apiKey) {
    config.headers['x-api-key'] = apiKey;
  }
  return config;
});

export const apiService = {
  sendMessage: (deviceId, toNumber, message) => 
    api.post('/send-message', { deviceId, toNumber, message }),

  getDevices: () => 
    api.get('/devices'),

  getDevice: (id) => 
    api.get(`/devices/${id}`),

  logout: (id) => 
    api.delete(`/logout/${id}`),

  getLogs: (deviceId, limit = 50) => 
    api.get(`/logs/${deviceId}`, { params: { limit } }),

  getMessages: (deviceId, limit = 50) => 
    api.get(`/messages/${deviceId}`, { params: { limit } }),
};

export default api;
