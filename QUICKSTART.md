# 🚀 Quick Start Guide

Panduan singkat untuk memulai WhatsApp Gateway System dengan cepat.

## 📋 Prerequisites

Pastikan sudah terinstal:
- ✅ Node.js v18+ ([Download](https://nodejs.org/))
- ✅ MySQL 8.0+ ([Download](https://dev.mysql.com/downloads/))
- ✅ Git (optional)

## ⚡ Setup dalam 5 Menit

### 1. Setup Backend (2 menit)

```bash
# Masuk ke folder backend
cd backend

# Copy environment file
copy .env.example .env

# Edit .env dan set API_KEY Anda (bisa pakai text editor apapun)
# Misal: API_KEY=rahasia123

# Install dependencies
npm install

# Setup database
npm run db:setup
```

### 2. Setup Frontend (2 menit)

```bash
# Masuk ke folder frontend (dari root project)
cd frontend

# Copy environment file
copy .env.example .env

# Install dependencies
npm install
```

### 3. Jalankan Aplikasi (1 menit)

Buka 2 terminal/command prompt:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## 🎉 Selesai!

Aplikasi sudah berjalan di:
- 🌐 Frontend: http://localhost:5173
- 🔌 Backend: http://localhost:3112

## 📱 Cara Pakai

### Step 1: Login
1. Buka http://localhost:5173
2. Masukkan API key yang Anda set di `backend/.env`
3. Klik Login

### Step 2: Tambah Device
1. Di dashboard, section **Device List**
2. Isi Device ID (contoh: `device-001`)
3. Isi Device Name (contoh: `HP Saya`)
4. Klik **Start Connection**

### Step 3: Scan QR Code
1. QR Code akan muncul di section **QR Scanner**
2. Buka WhatsApp di HP
3. Menu → Linked Devices → Link a Device
4. Scan QR Code
5. Tunggu sampai status jadi **connected** (hijau)

### Step 4: Kirim Pesan
1. Di section **Message Sender**
2. Pilih device yang sudah connected
3. Masukkan nomor tujuan (contoh: `628123456789`)
4. Ketik pesan
5. Klik **Send Message**

## 🐛 Troubleshooting

### Backend error "Cannot connect to database"
```bash
# Windows - Start MySQL
net start MySQL80

# Atau cek apakah MySQL sudah berjalan di Services
```

### Frontend tidak bisa connect ke backend
```bash
# Pastikan backend berjalan di port 3112
# Cek di terminal backend, harusnya ada message:
# "Server running on http://localhost:3112"
```

### QR Code tidak muncul
1. Refresh halaman
2. Coba start connection lagi
3. Cek console browser (F12) untuk error

## 📚 Next Steps

- Baca [README.md](README.md) untuk dokumentasi lengkap
- Test API dengan cURL atau Postman
- Deploy ke production dengan Docker
- Setup Nginx reverse proxy untuk SSL

## 💡 Tips

- API Key bisa apa saja, pastikan sama antara backend dan login
- Nomor tujuan harus pakai format internasional tanpa + (contoh: 628123456789)
- Satu device bisa kirim ke banyak nomor
- Activity Log menampilkan semua event real-time

## 📞 Contoh Kirim Pesan via API

```bash
curl -X POST http://localhost:3112/api/send-message ^
  -H "Content-Type: application/json" ^
  -H "x-api-key: rahasia123" ^
  -d "{\"deviceId\":\"device-001\",\"toNumber\":\"628123456789\",\"message\":\"Hello!\"}"
```

## ✅ Checklist

- [ ] Backend berjalan tanpa error
- [ ] Frontend terbuka di browser
- [ ] Berhasil login ke dashboard
- [ ] Device ditambahkan dan QR Code muncul
- [ ] WhatsApp berhasil di-scan dan connect
- [ ] Pesan berhasil terkirim

Selamat mencoba! 🎊
