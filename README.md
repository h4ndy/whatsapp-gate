# WhatsApp Gateway System

Sistem WhatsApp Gateway pribadi menggunakan Node.js (Baileys) dan React.js dengan arsitektur client-server. Sistem ini memungkinkan Anda menghubungkan banyak nomor WhatsApp, menampilkan QR code via dashboard, mengirim pesan melalui API, dan monitoring status secara real-time via Socket.IO.

## 📋 Fitur

- ✅ Multi-device support (banyak nomor WhatsApp)
- ✅ QR Code scanner via web dashboard
- ✅ REST API untuk kirim pesan
- ✅ Real-time connection status via Socket.IO
- ✅ Dashboard modern dengan Tailwind CSS
- ✅ Activity logging
- ✅ MySQL database integration
- ✅ Docker support
- ✅ HTTPS/SSL support
- ✅ Authentication dengan API key

## 🏗️ Struktur Project

```
onwa/
├── backend/
│   ├── config/
│   ├── database/
│   │   ├── connection.js
│   │   └── setup.js
│   ├── middleware/
│   │   └── auth.js
│   ├── router/
│   │   └── index.js
│   ├── sessions/          (auto-generated)
│   ├── server.js
│   ├── whatsapp.js
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ActivityLog.jsx
│   │   │   ├── DeviceList.jsx
│   │   │   ├── MessageSender.jsx
│   │   │   └── QRScanner.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Login.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── .env.example
│   └── Dockerfile
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Instalasi

### Prasyarat

- Node.js v18+ 
- MySQL 8.0+
- npm atau yarn
- (Opsional) Docker & Docker Compose

### 1. Clone atau Download Project

```bash
cd E:\laragon\www\onwa
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env
```

Edit file `.env` sesuai konfigurasi Anda:

```env
PORT=3112
API_KEY=rahasia-api-key-anda

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=whatsapp_gateway

HTTPS_ENABLED=false
CERT_PATH=./cert.pem
KEY_PATH=./key.pem
```

Install dependencies:

```bash
npm install
```

Setup database:

```bash
npm run db:setup
```

### 3. Setup Frontend

```bash
cd ../frontend
cp .env.example .env
```

Edit file `.env`:

```env
VITE_API_URL=http://localhost:3112/api
VITE_SOCKET_URL=http://localhost:3112
```

Install dependencies:

```bash
npm install
```

## 🎯 Menjalankan Aplikasi

### Development Mode

**Backend:**

```bash
cd backend
npm run dev
```

Server akan berjalan di `http://localhost:3112`

**Frontend:**

```bash
cd frontend
npm run dev
```

Dashboard akan berjalan di `http://localhost:5173`

### Production Mode

**Backend:**

```bash
cd backend
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm run preview
```

## 🐳 Docker Deployment

### 1. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
API_KEY=your-secret-api-key
DB_PASSWORD=your-mysql-password
DB_NAME=whatsapp_gateway
```

### 2. Build dan Run dengan Docker Compose

```bash
docker-compose up -d
```

Aplikasi akan berjalan di:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3112`
- MySQL: `localhost:3306`

### 3. Stop Services

```bash
docker-compose down
```

## 🌐 aaPanel Deployment

Untuk deployment ke server production menggunakan aaPanel, ikuti panduan lengkap:

- 📘 **[DEPLOY_AAPANEL.md](DEPLOY_AAPANEL.md)** - Panduan lengkap deployment
- ⚡ **[QUICKSTART_AAPANEL.md](QUICKSTART_AAPANEL.md)** - Quick start guide (15 menit)

**Quick summary:**
1. Install aaPanel di server Linux
2. Install Nginx, MySQL 8.0, Node.js 20, PM2
3. Upload project ke `/www/wwwroot/whatsapp-gateway`
4. Setup database dan environment
5. Start backend dengan PM2
6. Build frontend dan configure Nginx
7. Setup SSL dengan Let's Encrypt
8. Test dan monitoring

Lihat panduan lengkap untuk detail step-by-step.

## 🔐 HTTPS/SSL Setup

### Generate Self-Signed Certificate (Development)

```bash
cd backend
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

### Generate CSR untuk Production

```bash
openssl req -new -key key.pem -out csr.pem
```

Submit `csr.pem` ke Certificate Authority (CA) Anda.

### Aktifkan HTTPS

Edit `backend/.env`:

```env
HTTPS_ENABLED=true
CERT_PATH=./cert.pem
KEY_PATH=./key.pem
```

## 🌐 Nginx Reverse Proxy

### 1. Install Nginx

```bash
# Ubuntu/Debian
sudo apt install nginx

# Windows (via chocolatey)
choco install nginx
```

### 2. Copy Konfigurasi

```bash
sudo cp nginx/nginx.conf /etc/nginx/sites-available/whatsapp-gateway
sudo ln -s /etc/nginx/sites-available/whatsapp-gateway /etc/nginx/sites-enabled/
```

### 3. Update Domain dan SSL Paths

Edit `/etc/nginx/sites-available/whatsapp-gateway`:

```nginx
server_name wamu.maqiis.com;  # Ganti dengan domain Anda
ssl_certificate /path/to/your/cert.pem;
ssl_certificate_key /path/to/your/key.pem;
```

### 4. Test dan Restart Nginx

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 📡 API Endpoints

Base URL: `http://localhost:3112/api`

Semua endpoint memerlukan header: `x-api-key: your-api-key`

### 1. Send Message

```bash
POST /send-message
Content-Type: application/json
x-api-key: your-api-key

{
  "deviceId": "device-001",
  "toNumber": "628123456789",
  "message": "Hello from WhatsApp Gateway!"
}
```

### 2. Get All Devices

```bash
GET /devices
x-api-key: your-api-key
```

### 3. Get Device by ID

```bash
GET /devices/:id
x-api-key: your-api-key
```

### 4. Logout Device

```bash
DELETE /logout/:id
x-api-key: your-api-key
```

### 5. Get Activity Logs

```bash
GET /logs/:deviceId?limit=50
x-api-key: your-api-key
```

### 6. Get Messages

```bash
GET /messages/:deviceId?limit=50
x-api-key: your-api-key
```

## 🔌 Socket.IO Events

### Client → Server

**Start Connection:**
```javascript
socket.emit('start-connection', {
  deviceId: 'device-001',
  deviceName: 'Device Utama'
});
```

**Logout Device:**
```javascript
socket.emit('logout-device', {
  deviceId: 'device-001'
});
```

**Send Message:**
```javascript
socket.emit('send-message', {
  deviceId: 'device-001',
  toNumber: '628123456789',
  message: 'Hello!'
});
```

### Server → Client

**QR Code:**
```javascript
socket.on('qrcode', (data) => {
  // data: { deviceId, qrCode }
});
```

**Connection Status:**
```javascript
socket.on('connection-status', (data) => {
  // data: { deviceId, status, phoneNumber }
});
```

**Message Received:**
```javascript
socket.on('message-received', (data) => {
  // data: { deviceId, from, message, timestamp }
});
```

**Errors:**
```javascript
socket.on('error', (data) => {
  // data: { message }
});
```

## 🎨 Menggunakan Dashboard

### 1. Login

1. Buka `http://localhost:5173`
2. Masukkan API key yang sama dengan yang ada di `backend/.env`
3. Klik Login

### 2. Menambah Device Baru

1. Di section **Device List**, isi:
   - Device ID: `device-001`
   - Device Name: `Device Utama`
2. Klik **Start Connection**
3. QR Code akan muncul di section **QR Scanner**

### 3. Scan QR Code

1. Buka WhatsApp di HP Anda
2. Tap **Menu** → **Linked Devices** → **Link a Device**
3. Scan QR Code yang muncul di dashboard
4. Tunggu hingga status berubah menjadi **connected**

### 4. Kirim Pesan

1. Di section **Message Sender**:
   - Pilih device yang sudah connected
   - Masukkan nomor tujuan (format: 628123456789)
   - Ketik pesan
2. Klik **Send Message**

### 5. Monitor Activity

Semua aktivitas akan tercatat real-time di section **Activity Log**

## 🧪 Testing API

### Menggunakan cURL

```bash
# Send Message
curl -X POST http://localhost:3112/api/send-message \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "deviceId": "device-001",
    "toNumber": "628123456789",
    "message": "Test message"
  }'

# Get Devices
curl http://localhost:3112/api/devices \
  -H "x-api-key: your-api-key"
```

### Menggunakan Postman

1. Import Collection (opsional)
2. Set Header: `x-api-key: your-api-key`
3. Test semua endpoints

## 🗄️ Database Schema

### Tabel: devices

| Field | Type | Description |
|-------|------|-------------|
| id | VARCHAR(50) | Primary key |
| name | VARCHAR(100) | Nama device |
| phone_number | VARCHAR(20) | Nomor WhatsApp |
| status | ENUM | connected/disconnected/unauthorized |
| qr_code | TEXT | QR code base64 |
| last_connected | TIMESTAMP | Waktu terakhir connect |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu update |

### Tabel: messages

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Auto increment |
| device_id | VARCHAR(50) | Foreign key ke devices |
| to_number | VARCHAR(20) | Nomor tujuan |
| message | TEXT | Isi pesan |
| status | ENUM | pending/sent/failed |
| error_message | TEXT | Error jika gagal |
| created_at | TIMESTAMP | Waktu dibuat |

### Tabel: activity_logs

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Auto increment |
| device_id | VARCHAR(50) | Foreign key ke devices |
| activity_type | VARCHAR(50) | Tipe aktivitas |
| description | TEXT | Deskripsi |
| created_at | TIMESTAMP | Waktu dibuat |

## 🛠️ Troubleshooting

### Backend tidak bisa connect ke database

```bash
# Cek MySQL berjalan
# Windows
net start MySQL80

# Linux
sudo systemctl status mysql
```

### QR Code tidak muncul

- Pastikan backend berjalan di port 3112
- Cek console browser untuk error Socket.IO
- Pastikan tidak ada firewall yang memblokir

### Session terputus terus

- Cek koneksi internet
- Pastikan folder `backend/sessions` memiliki permission write
- Restart backend

### Error "API key required"

- Pastikan header `x-api-key` sudah benar
- Cek API key di `backend/.env`

## 📦 Dependencies

### Backend

- @whiskeysockets/baileys - WhatsApp library
- express - Web framework
- socket.io - Real-time communication
- mysql2 - MySQL client
- dotenv - Environment variables
- cors - CORS middleware
- qrcode - QR code generator
- pino - Logger

### Frontend

- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- socket.io-client - Socket.IO client
- react-hot-toast - Notifications
- tailwindcss - CSS framework
- vite - Build tool

## 🔄 Update & Maintenance

### Update Dependencies

```bash
# Backend
cd backend
npm update

# Frontend
cd frontend
npm update
```

### Backup Database

```bash
mysqldump -u root -p whatsapp_gateway > backup.sql
```

### Restore Database

```bash
mysql -u root -p whatsapp_gateway < backup.sql
```

## 📝 License

ISC License

## 👨‍💻 Author

WhatsApp Gateway System - 2024

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Support

Give a ⭐️ if this project helped you!
