# 💎 Block Blast Game

**Block Blast Game** adalah permainan puzzle blok bertema neon futuristik yang dibangun dengan teknologi web modern. Game ini dirancang sebagai **Progressive Web App (PWA)**, memungkinkan pengalaman bermain yang mulus di perangkat Android, iOS, maupun Desktop.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Netlify](https://img.shields.io/badge/Deployed%20on-Netlify-00C7B7?logo=netlify)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)

---

## 🚀 Fitur Unggulan

* **Gameplay Adiktif**: Mekanisme drag-and-drop blok perhiasan yang responsif.
* **Leaderboard Global**: Sistem peringkat waktu nyata (real-time) menggunakan MongoDB Atlas.
* **PWA Ready**: Dapat diinstal di perangkat Anda dan dimainkan layaknya aplikasi native.
* **Optimalisasi Mobile**: Kontrol sentuh yang dikunci untuk mencegah scroll layar yang tidak disengaja.
* **Offline Support**: Menggunakan Service Worker untuk memuat aset lebih cepat dan mendukung mode offline.

---

## 🛠️ Teknologi yang Digunakan

* **Frontend**: HTML5 Canvas, Tailwind CSS, JavaScript (Vanilla).
* **Backend**: Netlify Functions (Serverless Node.js).
* **Database**: MongoDB Atlas.
* **Static Site Generator**: Jekyll.

---

## 📦 Cara Instalasi Lokal

1. **Clone repositori ini**:

```bash
   git clone https://github.com/IshikawaUta/block-blast-game
```

2. **Konfigurasi Environment Variables**:
Buat file `.env` dan tambahkan URI MongoDB Anda:

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/blockblast
```

3. **Jalankan Netlify Dev**:

```bash
netlify dev
```

---

## 📱 Cara Instalasi di Perangkat (PWA)

* **Android (Chrome)**: Buka URL game, klik menu titik tiga, lalu pilih **"Install App"**.
* **iOS (Safari)**: Klik ikon **Share**, lalu pilih **"Add to Home Screen"**.
* **Desktop**: Klik ikon instalasi di ujung kanan address bar browser Anda.

---

## 📝 Lisensi

Proyek ini dilisensikan di bawah **MIT License**.