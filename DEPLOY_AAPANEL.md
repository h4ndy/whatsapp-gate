# 🚀 Deployment Guide - aaPanel

Panduan lengkap deploy WhatsApp Gateway System ke server Linux menggunakan aaPanel.

## 📋 Persiapan

### Requirement Server
- OS: Ubuntu 20.04/22.04 atau CentOS 7/8
- RAM: Minimal 2GB (Rekomendasi 4GB+)
- Storage: Minimal 20GB
- Domain: Sudah pointing ke IP server

### Install aaPanel

```bash
# Ubuntu/Debian
wget -O install.sh http://www.aapanel.com/script/install-ubuntu_6.0_en.sh && sudo bash install.sh aapanel

# CentOS
wget -O install.sh http://www.aapanel.com/script/install_6.0_en.sh && sudo bash install.sh aapanel
```

Catat username, password, dan URL aaPanel yang muncul setelah instalasi.

## 🎯 Setup aaPanel Dashboard

### 1. Login ke aaPanel

Akses: `http://YOUR_SERVER_IP:7800`

### 2. Install Software Stack

Di aaPanel Dashboard, install komponen berikut:
- ✅ **Nginx** (versi terbaru)
- ✅ **MySQL** 8.0 (atau MariaDB 10.6+)
- ✅ **Node.js** (versi 18.x atau 20.x)
- ✅ **PM2** (untuk process manager)
- ✅ **phpMyAdmin** (optional, untuk manage database)

**Cara Install:**
1. Klik menu **App Store**
2. Cari software yang dibutuhkan
3. Klik **Install** untuk setiap software
4. Tunggu sampai selesai (biasanya 5-10 menit)

### 3. Install Node.js Version Manager

```bash
# SSH ke server
ssh root@YOUR_SERVER_IP

# Install NVM (jika belum ada)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Install Node.js LTS
nvm install 20
nvm use 20
nvm alias default 20

# Verify
node -v
npm -v
```

### 4. Install PM2 Globally

```bash
npm install -g pm2
pm2 startup
```

## 📁 Upload Project ke Server

### Metode 1: Via FTP (File Manager aaPanel)

1. Di aaPanel, buka **Files**
2. Navigasi ke `/www/wwwroot/`
3. Buat folder baru: `whatsapp-gateway`
4. Upload semua file project ke folder tersebut
5. Atau gunakan FTP client seperti FileZilla:
   - Host: `YOUR_SERVER_IP`
   - Port: `21`
   - Username: Sesuai user aaPanel
   - Password: Password FTP (buat di aaPanel → FTP)

### Metode 2: Via Git (Recommended)

```bash
# SSH ke server
cd /www/wwwroot

# Clone dari repository (jika sudah di Git)
git clone https://github.com/yourusername/whatsapp-gateway.git

# Atau upload manual lalu extract
cd /www/wwwroot
mkdir whatsapp-gateway
cd whatsapp-gateway
# Upload zip file lalu extract
unzip whatsapp-gateway.zip
```

## 🔧 Setup Database

### 1. Buat Database via aaPanel

1. Di aaPanel Dashboard, klik **Database**
2. Klik **Add Database**
3. Isi form:
   - **Database Name**: `whatsapp_gateway`
   - **Username**: `wa_user` (atau buat username sendiri)
   - **Password**: Gunakan strong password
4. Klik **Submit**

### 2. Setup Database Schema

```bash
cd /www/wwwroot/whatsapp-gateway/backend

# Copy environment file
cp .env.example .env

# Edit .env dengan nano atau vi
nano .env
```

Isi konfigurasi database:
```env
PORT=3112
API_KEY=GANTI-DENGAN-API-KEY-RAHASIA-ANDA

DB_HOST=localhost
DB_USER=wa_user
DB_PASSWORD=password-database-yang-dibuat
DB_NAME=whatsapp_gateway

HTTPS_ENABLED=false
```

Install dependencies dan setup database:
```bash
npm install
npm run db:setup
```

## 🚀 Deploy Backend

### 1. Install Dependencies

```bash
cd /www/wwwroot/whatsapp-gateway/backend
npm install --production
```

### 2. Setup PM2 Process

```bash
# Start backend dengan PM2
pm2 start server.js --name whatsapp-backend

# Set auto-restart on server reboot
pm2 save
pm2 startup

# Monitor logs
pm2 logs whatsapp-backend

# Check status
pm2 status
```

### 3. Commands PM2 yang Berguna

```bash
# Restart
pm2 restart whatsapp-backend

# Stop
pm2 stop whatsapp-backend

# Delete
pm2 delete whatsapp-backend

# Monitor real-time
pm2 monit
```

## 🎨 Deploy Frontend

### 1. Build Frontend

```bash
cd /www/wwwroot/whatsapp-gateway/frontend

# Edit .env
nano .env
```

Isi dengan URL backend:
```env
VITE_API_URL=https://wamu.maqiis.com/api
VITE_SOCKET_URL=https://wamu.maqiis.com
```

Build production:
```bash
npm install
npm run build
```

Build output ada di folder `dist/`

### 2. Setup Website di aaPanel

1. Di aaPanel, klik **Website**
2. Klik **Add Site**
3. Isi form:
   - **Domain**: `wamu.maqiis.com`
   - **Root Directory**: `/www/wwwroot/whatsapp-gateway/frontend/dist`
   - **PHP Version**: Pilih Static (tidak perlu PHP)
4. Klik **Submit**

## 🔒 Setup SSL Certificate

### 1. Install SSL via Let's Encrypt (Gratis)

1. Di aaPanel → **Website**
2. Klik nama domain `wamu.maqiis.com`
3. Klik tab **SSL**
4. Pilih **Let's Encrypt**
5. Centang domain dan www domain
6. Klik **Apply**
7. Tunggu proses (1-2 menit)
8. Enable **Force HTTPS**

### 2. Update Backend untuk HTTPS

```bash
cd /www/wwwroot/whatsapp-gateway/backend
nano .env
```

Update:
```env
HTTPS_ENABLED=true
CERT_PATH=/www/server/panel/vhost/cert/wamu.maqiis.com/fullchain.pem
KEY_PATH=/www/server/panel/vhost/cert/wamu.maqiis.com/privkey.pem
```

Restart backend:
```bash
pm2 restart whatsapp-backend
```

## 🌐 Configure Nginx Reverse Proxy

### 1. Edit Nginx Config via aaPanel

1. Di aaPanel → **Website**
2. Klik domain `wamu.maqiis.com`
3. Klik **Config File**

### 2. Tambahkan Reverse Proxy Config

Tambahkan location blocks ini di dalam `server` block:

```nginx
# Backend API
location /api {
    proxy_pass http://127.0.0.1:3112;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}

# WebSocket (Socket.IO)
location /socket.io {
    proxy_pass http://127.0.0.1:3112;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
    proxy_read_timeout 86400;
    proxy_send_timeout 86400;
}

# Health check
location /health {
    proxy_pass http://127.0.0.1:3112;
    access_log off;
}
```

Klik **Save** dan reload Nginx di aaPanel.

## 🔥 Setup Firewall

### 1. Configure Firewall di aaPanel

1. Klik **Security**
2. Pastikan port berikut dibuka:
   - `22` (SSH)
   - `80` (HTTP)
   - `443` (HTTPS)
   - `3306` (MySQL - hanya dari localhost)
   - `7800` (aaPanel)

3. **Jangan** expose port `3112` ke public (backend hanya via Nginx)

### 2. Configure di Server Firewall (UFW)

```bash
# Enable UFW
sudo ufw enable

# Allow ports
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 7800

# Check status
sudo ufw status
```

## ✅ Testing Deployment

### 1. Test Backend

```bash
# Via server
curl http://localhost:3112/health

# Via public
curl https://wamu.maqiis.com/health
```

### 2. Test Frontend

Buka browser: `https://wamu.maqiis.com`

Seharusnya muncul halaman login.

### 3. Test WebSocket

Di browser console (F12):
```javascript
const socket = io('https://wamu.maqiis.com');
socket.on('connect', () => console.log('Connected!'));
```

### 4. Test API

```bash
curl -X POST https://wamu.maqiis.com/api/devices \
  -H "x-api-key: YOUR-API-KEY"
```

## 📊 Monitoring & Maintenance

### 1. Monitor PM2 Processes

```bash
# Status
pm2 status

# Logs
pm2 logs whatsapp-backend --lines 100

# Real-time monitoring
pm2 monit

# CPU & Memory usage
pm2 list
```

### 2. Setup Log Rotation (aaPanel)

1. Klik **Cron**
2. Add new cron job:
   - Type: Shell Script
   - Name: `PM2 Log Rotation`
   - Schedule: Daily at 00:00
   - Script: `pm2 flush`

### 3. Database Backup

Di aaPanel → **Database**:
1. Pilih database `whatsapp_gateway`
2. Klik **Backup**
3. Setup automatic backup:
   - Di **Cron** → Add new
   - Type: Backup Database
   - Schedule: Daily

### 4. Monitor Disk Space

```bash
# Check disk usage
df -h

# Check folder size
du -sh /www/wwwroot/whatsapp-gateway/*

# Clean PM2 logs
pm2 flush
```

### 5. Setup Alert Email (aaPanel)

1. Klik **Panel Settings**
2. Tab **Email**
3. Configure SMTP
4. Enable alert for:
   - CPU > 80%
   - Memory > 80%
   - Disk > 80%

## 🔄 Update Application

### 1. Backup Current Version

```bash
cd /www/wwwroot
cp -r whatsapp-gateway whatsapp-gateway-backup-$(date +%Y%m%d)
```

### 2. Update Code

```bash
cd /www/wwwroot/whatsapp-gateway

# Via Git
git pull origin main

# Atau upload file baru via FTP
```

### 3. Update Backend

```bash
cd backend
npm install
pm2 restart whatsapp-backend
```

### 4. Update Frontend

```bash
cd ../frontend
npm install
npm run build

# Frontend akan auto-update karena serving static files
```

## 🐛 Troubleshooting

### Backend tidak start

```bash
# Check PM2 logs
pm2 logs whatsapp-backend --lines 50

# Check if port 3112 available
netstat -tulpn | grep 3112

# Restart PM2
pm2 restart whatsapp-backend
```

### Database connection error

```bash
# Test MySQL connection
mysql -u wa_user -p whatsapp_gateway

# Check MySQL status di aaPanel
# Dashboard → Database → Check service status
```

### SSL error

```bash
# Regenerate SSL
# aaPanel → Website → wamu.maqiis.com → SSL → Let's Encrypt → Renew

# Check cert expiry
openssl x509 -in /www/server/panel/vhost/cert/wamu.maqiis.com/fullchain.pem -noout -dates
```

### Nginx error

```bash
# Test Nginx config
nginx -t

# Reload Nginx
nginx -s reload

# Check Nginx error log
tail -f /www/wwwlogs/wamu.maqiis.com.error.log
```

### High memory usage

```bash
# Check process memory
ps aux --sort=-%mem | head

# Restart PM2 process
pm2 restart whatsapp-backend

# Clear sessions (jika terlalu banyak)
cd /www/wwwroot/whatsapp-gateway/backend
rm -rf sessions/*
```

## 🎯 Production Checklist

- [ ] Domain sudah pointing ke server IP
- [ ] aaPanel installed dan accessible
- [ ] Node.js 18+ installed
- [ ] PM2 installed dan configured
- [ ] MySQL database created
- [ ] Backend environment configured (.env)
- [ ] Backend running via PM2
- [ ] Frontend built dan deployed
- [ ] Nginx configured untuk reverse proxy
- [ ] SSL certificate installed (Let's Encrypt)
- [ ] Firewall configured (only necessary ports open)
- [ ] API tested dan berfungsi
- [ ] WebSocket connection tested
- [ ] Auto-backup database configured
- [ ] PM2 auto-restart on reboot configured
- [ ] Log rotation configured
- [ ] Monitoring alerts configured

## 📞 Helpful Commands Cheat Sheet

```bash
# PM2
pm2 status                    # Check all processes
pm2 restart app-name          # Restart specific app
pm2 logs app-name            # View logs
pm2 monit                    # Real-time monitoring
pm2 save                     # Save process list
pm2 resurrect                # Restore saved processes

# Nginx
nginx -t                     # Test configuration
nginx -s reload              # Reload config
systemctl restart nginx      # Restart service

# MySQL
mysql -u root -p             # Connect as root
systemctl status mysql       # Check status
systemctl restart mysql      # Restart service

# System
htop                         # System monitor
df -h                        # Disk usage
free -h                      # Memory usage
netstat -tulpn              # Port usage

# Logs
tail -f /path/to/log        # Follow log file
journalctl -u service       # View service logs
```

## 🔗 Resources

- [aaPanel Official Docs](https://doc.aapanel.com/)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)

## 💡 Tips

1. **Gunakan PM2 Ecosystem File** untuk konfigurasi advanced
2. **Setup monitoring** dengan PM2 Plus (free tier available)
3. **Regular backup** database dan sessions folder
4. **Update dependencies** secara berkala untuk security
5. **Monitor logs** untuk detect issues early
6. **Setup staging environment** sebelum production deploy

Selamat deploy! 🚀
