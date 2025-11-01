# ⚡ Quick Start - aaPanel Deployment

Panduan cepat deploy WhatsApp Gateway ke server dengan aaPanel dalam 15 menit.

## 🎯 Prerequisites (5 menit)

- ✅ Server Linux (Ubuntu/CentOS) dengan minimal 2GB RAM
- ✅ Domain sudah pointing ke IP server
- ✅ aaPanel sudah terinstall
- ✅ SSH access ke server

## 📦 Step 1: Install Required Software (5 menit)

### Via aaPanel Dashboard

Login ke aaPanel: `http://YOUR_SERVER_IP:7800`

Install software berikut via **App Store**:
1. **Nginx** - Install versi terbaru
2. **MySQL 8.0** - Install versi 8.0
3. **Node.js** - Install versi 20.x
4. **PM2** - Install untuk process manager

## 🗄️ Step 2: Setup Database (2 menit)

1. Di aaPanel → **Database** → **Add Database**
2. Database Name: `whatsapp_gateway`
3. Username: `wa_user`
4. Password: Buat strong password
5. Klik **Submit**

Catat username dan password!

## 📁 Step 3: Upload Project (3 menit)

### Metode A: Via FTP/File Manager

1. Di aaPanel → **Files**
2. Navigasi ke `/www/wwwroot/`
3. Upload project atau extract zip disana
4. Rename folder jadi `whatsapp-gateway`

### Metode B: Via SSH (Recommended)

```bash
ssh root@YOUR_SERVER_IP
cd /www/wwwroot
# Upload zip file lalu extract, atau:
# git clone https://github.com/yourusername/whatsapp-gateway.git
```

## ⚙️ Step 4: Configure Backend (2 menit)

```bash
cd /www/wwwroot/whatsapp-gateway/backend

# Copy .env
cp .env.example .env

# Edit .env
nano .env
```

Update konfigurasi:
```env
PORT=3112
API_KEY=rahasia-api-key-anda-12345

DB_HOST=localhost
DB_USER=wa_user
DB_PASSWORD=password-dari-step2
DB_NAME=whatsapp_gateway

HTTPS_ENABLED=false
```

Save: `Ctrl+X` → `Y` → `Enter`

Install & Setup:
```bash
npm install
npm run db:setup
```

## 🚀 Step 5: Start Backend (1 menit)

```bash
# Start dengan PM2
pm2 start server.js --name whatsapp-backend

# Auto-restart on reboot
pm2 save
pm2 startup

# Check status
pm2 status
```

## 🎨 Step 6: Build & Deploy Frontend (3 menit)

```bash
cd /www/wwwroot/whatsapp-gateway/frontend

# Edit .env
nano .env
```

Update URL (ganti dengan domain Anda):
```env
VITE_API_URL=https://wamu.maqiis.com/api
VITE_SOCKET_URL=https://wamu.maqiis.com
```

Build:
```bash
npm install
npm run build
```

## 🌐 Step 7: Setup Nginx Website (2 menit)

### Create Website

1. aaPanel → **Website** → **Add Site**
2. Domain: `wamu.maqiis.com`
3. Root: `/www/wwwroot/whatsapp-gateway/frontend/dist`
4. PHP: Static
5. **Submit**

### Configure Reverse Proxy

1. Klik domain `wamu.maqiis.com`
2. Tab **Config File**
3. Tambahkan sebelum `}` terakhir:

```nginx
location /api {
    proxy_pass http://127.0.0.1:3112;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}

location /socket.io {
    proxy_pass http://127.0.0.1:3112;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_read_timeout 86400;
}
```

4. **Save** dan reload Nginx

## 🔒 Step 8: Setup SSL (2 menit)

1. aaPanel → **Website** → Klik `wamu.maqiis.com`
2. Tab **SSL**
3. Pilih **Let's Encrypt**
4. Centang domain
5. **Apply**
6. Enable **Force HTTPS**

Setelah SSL aktif, update backend:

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

## 🔥 Step 9: Configure Firewall (1 menit)

aaPanel → **Security**

Pastikan port terbuka:
- ✅ `22` - SSH
- ✅ `80` - HTTP
- ✅ `443` - HTTPS
- ✅ `7800` - aaPanel
- ❌ `3112` - **JANGAN** expose (via Nginx saja)

## ✅ Step 10: Test & Verify (2 menit)

### 1. Test Backend
```bash
curl https://wamu.maqiis.com/health
```

Seharusnya return: `{"status":"ok",...}`

### 2. Test Frontend
Buka browser: `https://wamu.maqiis.com`

### 3. Login
- Masukkan API key dari `.env`
- Klik Login
- Seharusnya masuk ke Dashboard

### 4. Test Add Device
1. Device ID: `device-001`
2. Device Name: `Test Device`
3. Klik **Start Connection**
4. QR Code muncul

## 🎉 Selesai!

Aplikasi sudah running di: `https://wamu.maqiis.com`

## 🔧 Commands Berguna

```bash
# Check backend status
pm2 status

# View logs
pm2 logs whatsapp-backend

# Restart backend
pm2 restart whatsapp-backend

# Check Nginx status
systemctl status nginx

# View Nginx logs
tail -f /www/wwwlogs/wamu.maqiis.com.error.log
```

## 📊 Monitoring via aaPanel

1. **Dashboard** - CPU, RAM, Disk usage
2. **Process Manager** - PM2 processes
3. **Database** - MySQL status dan usage
4. **Files** - Access logs dan sessions

## 🐛 Troubleshooting Cepat

### Backend tidak running
```bash
pm2 logs whatsapp-backend
pm2 restart whatsapp-backend
```

### Database error
```bash
# Test connection
mysql -u wa_user -p whatsapp_gateway

# Re-setup database
cd /www/wwwroot/whatsapp-gateway/backend
npm run db:setup
```

### SSL tidak berfungsi
1. aaPanel → Website → SSL → Renew
2. Check domain DNS pointing
3. Disable firewall sementara untuk test

### 502 Bad Gateway
```bash
# Check backend running
pm2 status

# Check Nginx config
nginx -t

# Restart services
pm2 restart whatsapp-backend
systemctl restart nginx
```

## 📞 Next Steps

- 📖 Baca [DEPLOY_AAPANEL.md](DEPLOY_AAPANEL.md) untuk detail lengkap
- 🔐 Setup database backup otomatis
- 📊 Configure monitoring alerts
- 🔄 Setup auto-update scripts

## ⚡ Quick Links

- Dashboard: `https://wamu.maqiis.com`
- aaPanel: `http://YOUR_IP:7800`
- API Health: `https://wamu.maqiis.com/health`
- API Docs: [README.md](README.md)

## 💡 Pro Tips

1. **Backup**: Setup cron job untuk backup database daily
2. **Monitoring**: Enable email alerts di aaPanel
3. **Security**: Change aaPanel default port
4. **Performance**: Monitor PM2 memory usage
5. **Updates**: Update npm packages monthly

## 📱 Test Koneksi WhatsApp

1. Login dashboard: `https://wamu.maqiis.com`
2. Add device baru
3. Scan QR code dengan WhatsApp
4. Status jadi **connected** (hijau)
5. Test kirim pesan

Selamat! WhatsApp Gateway sudah live! 🚀
