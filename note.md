Buatkan sistem WhatsApp Gateway menggunakan Node.js (Baileys) dan React.js (frontend dashboard), dengan arsitektur client-server.

✅ Spesifikasi yang dibutuhkan:

1. Backend (Node.js + Express + Socket.IO):

Menggunakan library @whiskeysockets/baileys (versi terbaru, tanpa printQRInTerminal)

Struktur folder modular:

/server/whatsapp.js → untuk inisialisasi koneksi dan event Baileys

/server/router/index.js → untuk endpoint API dasar (misal: kirim pesan manual)

/server/database/ → folder untuk database (gunaka MySQL)

Gunakan .env untuk konfigurasi (PORT, DB_URL, API_KEY, dll)

Gunakan socket.io untuk:

Mengirim QR code dari Baileys ke React (frontend)

Mengirim status koneksi (connected, disconnected, unauthorized)

Menerima event dari frontend seperti StartConnection, LogoutDevice, SendMessage

Pastikan event connection.update digunakan untuk menangani:

QR code (dikirim ke frontend)

Status koneksi

Tambahkan endpoint REST API:

POST /send-message untuk mengirim pesan ke nomor tujuan

GET /devices untuk daftar device aktif

DELETE /logout/:id untuk logout

Sertakan script untuk menjalankan server HTTPS dengan cert.pem, key.pem, csr.pem

Buat Dockerfile untuk containerisasi backend

2. Frontend (React.js + Vite):

Halaman dashboard modern menggunakan Tailwind CSS + Axios + Socket.IO client

Komponen:

Login Page (API key based)

Dashboard Page:

Section “Device List” → menampilkan status koneksi

Section “QR Scanner” → tampilkan QR code saat koneksi baru

Section “Message Sender” → form kirim pesan (nomor + teks)

Section “Log Activity” → realtime log dari socket.io

Event yang harus ditangani:

qrcode → tampilkan QR code

connection-open → tampilkan status “Connected”

connection-close → tampilkan status “Disconnected”

message → tampilkan notifikasi atau log pesan

Gunakan socket.io-client untuk komunikasi realtime dengan backend.

Buat Dockerfile untuk frontend.

3. Deployment:

Backend dijalankan di port 3112 (wss://domain:3112)

Frontend di port 5173

Nginx reverse proxy dengan SSL

Tambahkan contoh konfigurasi nginx.conf untuk domain wamu.maqiis.com

4. Bonus (opsional):

Tambahkan fitur multi-device (multi nomor)

Tambahkan penyimpanan pesan terakhir di database

Tambahkan monitoring koneksi di dashboard

Output yang diharapkan:

Struktur project lengkap (folder + file utama)

Kode backend (server.js, whatsapp.js, dsb)

Kode frontend (React component utama)

Contoh .env

Contoh konfigurasi nginx.conf

Penjelasan cara menjalankan: npm install, npm run dev, node server.js, dsb

Tujuan akhir: Sistem WhatsApp Gateway pribadi yang bisa menghubungkan banyak nomor WhatsApp, menampilkan QR code via React, mengirim pesan melalui API, dan realtime status via socket.io.