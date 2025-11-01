import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { apiService } from '../services/api';
import { getSocket } from '../services/socket';
import DeviceList from '../components/DeviceList';
import QRScanner from '../components/QRScanner';
import MessageSender from '../components/MessageSender';
import ActivityLog from '../components/ActivityLog';

function Dashboard({ onLogout }) {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [qrCode, setQrCode] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({});

  useEffect(() => {
    const socket = getSocket();
    loadDevices();

    socket.on('qrcode', (data) => {
      setQrCode(data);
      addLog(`QR Code generated for device ${data.deviceId}`, 'info');
    });

    socket.on('connection-status', (data) => {
      setConnectionStatus(prev => ({
        ...prev,
        [data.deviceId]: data.status
      }));
      addLog(`Device ${data.deviceId} status: ${data.status}`, 'info');
      loadDevices();
    });

    socket.on('message-received', (data) => {
      addLog(`Message received on ${data.deviceId} from ${data.from}`, 'success');
    });

    socket.on('session-started', (data) => {
      toast.success(data.message);
      addLog(`Session started: ${data.deviceId}`, 'success');
    });

    socket.on('logout-success', (data) => {
      toast.success(data.message);
      addLog(`Device logged out: ${data.deviceId}`, 'warning');
      loadDevices();
    });

    socket.on('message-sent', (data) => {
      toast.success('Message sent successfully');
      addLog(`Message sent to ${data.toNumber}`, 'success');
    });

    socket.on('error', (data) => {
      toast.error(data.message);
      addLog(`Error: ${data.message}`, 'error');
    });

    return () => {
      socket.off('qrcode');
      socket.off('connection-status');
      socket.off('message-received');
      socket.off('session-started');
      socket.off('logout-success');
      socket.off('message-sent');
      socket.off('error');
    };
  }, []);

  const loadDevices = async () => {
    try {
      const response = await apiService.getDevices();
      setDevices(response.data.devices);
    } catch (error) {
      console.error('Error loading devices:', error);
      if (error.response?.status === 403) {
        toast.error('Session expired. Please login again.');
        onLogout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const addLog = (message, type = 'info') => {
    const newLog = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const handleStartConnection = (deviceId, deviceName) => {
    const socket = getSocket();
    socket.emit('start-connection', { deviceId, deviceName });
    addLog(`Starting connection for ${deviceName}...`, 'info');
  };

  const handleLogoutDevice = async (deviceId) => {
    try {
      await apiService.logout(deviceId);
      toast.success('Device logged out successfully');
      loadDevices();
    } catch (error) {
      toast.error('Failed to logout device');
      console.error('Logout error:', error);
    }
  };

  const handleSendMessage = async (deviceId, toNumber, message) => {
    try {
      await apiService.sendMessage(deviceId, toNumber, message);
      toast.success('Message sent successfully');
      addLog(`Message sent to ${toNumber}`, 'success');
    } catch (error) {
      toast.error('Failed to send message');
      console.error('Send message error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="ml-3">
                <h1 className="text-xl font-bold text-gray-800">WhatsApp Gateway Dashboard</h1>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DeviceList
            devices={devices}
            loading={loading}
            onStartConnection={handleStartConnection}
            onLogoutDevice={handleLogoutDevice}
            onSelectDevice={setSelectedDevice}
            selectedDevice={selectedDevice}
          />

          <QRScanner qrCode={qrCode} />

          <MessageSender
            devices={devices}
            selectedDevice={selectedDevice}
            onSendMessage={handleSendMessage}
          />

          <ActivityLog logs={logs} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
