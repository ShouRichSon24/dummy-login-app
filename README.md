# 🔓 Dummy Login App — Intercept & Modify Web Traffic

Aplikasi dummy login untuk **Tugas Kelompok Pertemuan 12: Intercept & Modify Web Traffic**  
Mata Kuliah: **Keamanan Sistem Informasi / Keamanan Aplikasi Web**

## 📋 Informasi Proyek

| Item | Detail |
|------|--------|
| **Tool** | Charles Proxy |
| **Skenario** | Kasus 1 - Analisis Form Login Dummy |
| **Protokol** | HTTP (sengaja tidak aman) |
| **Port** | 3000 |

## 🚀 Cara Menjalankan

### 1. Install Dependencies
```bash
cd dummy-login-app
npm install
```

### 2. Jalankan Server
```bash
npm start
```

### 3. Buka Browser
```
http://localhost:3000
```

### 4. Akun Demo
| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Administrator |
| `user` | `password` | User |
| `demo` | `demo456` | User |

---

## 🔍 Panduan Intercept dengan Charles Proxy

### Langkah 1: Setup Charles Proxy
1. Buka Charles Proxy
2. Pastikan **Recording** aktif (Proxy → Start Recording)
3. Pastikan proxy berjalan di port default (8888)

### Langkah 2: Konfigurasi Browser
1. Set browser proxy ke `localhost:8888`
2. Atau gunakan menu **Proxy → Windows Proxy** di Charles

### Langkah 3: Lakukan Login
1. Buka `http://localhost:3000` di browser
2. Masukkan credentials (misal: `admin` / `admin123`)
3. Klik tombol **Masuk**

### Langkah 4: Analisis di Charles Proxy
Di Charles Proxy, cari request ke `localhost:3000/api/login`:

#### Yang Bisa Dianalisis:
- **Method**: POST
- **URL/Endpoint**: `/api/login`
- **Headers**: Content-Type, Accept, Cookie, X-Requested-With
- **Body/Parameter**: `{ "username": "admin", "password": "admin123" }` (plain text!)
- **Response**: Status code, token, session info
- **Cookie**: `session_token` (tanpa Secure/HttpOnly flag)

### Langkah 5: Modifikasi Request (Opsional)
1. Di Charles, klik kanan pada request → **Compose** atau **Repeat**
2. Ubah parameter di body (misal ganti password)
3. Amati response dari server

---

## ⚠️ Kelemahan Keamanan (Sengaja Dibuat)

| # | Kelemahan | Tingkat | Deskripsi |
|---|-----------|---------|-----------|
| 1 | Plain HTTP | 🔴 Kritis | Data tidak terenkripsi, bisa di-sniff |
| 2 | Plain Text Password | 🔴 Kritis | Password dikirim tanpa hashing |
| 3 | No Rate Limiting | 🟡 Tinggi | Rentan brute force attack |
| 4 | Insecure Cookie | 🟡 Tinggi | Tanpa Secure & HttpOnly flag |
| 5 | Predictable Token | 🟠 Sedang | Session token Base64, mudah ditebak |
| 6 | No CSRF Protection | 🟠 Sedang | Tidak ada token CSRF |
| 7 | Info Disclosure | 🟠 Sedang | Response berisi detail error & attempt count |

---

## 📝 Rekomendasi Keamanan

1. **Gunakan HTTPS/TLS** — Enkripsi semua komunikasi client-server
2. **Hash Password** — Gunakan bcrypt/argon2 untuk hashing password
3. **Rate Limiting** — Batasi percobaan login (misal: 5x per 15 menit)
4. **Secure Cookie Flags** — Set `Secure`, `HttpOnly`, dan `SameSite=Strict`
5. **Session Management** — Gunakan token yang kriptografis (UUID v4, JWT)
6. **CSRF Token** — Implementasikan anti-CSRF token pada form
7. **Input Validation** — Validasi dan sanitasi semua input di server-side
8. **Account Lockout** — Kunci akun setelah beberapa kali gagal login
9. **Security Headers** — Tambahkan CSP, X-Frame-Options, HSTS
10. **Logging & Monitoring** — Log semua aktivitas login untuk audit

---

## 📂 Struktur File

```
dummy-login-app/
├── package.json          # Dependencies & scripts
├── server.js             # Express.js backend (sengaja insecure)
├── public/
│   ├── index.html        # Halaman login & dashboard
│   ├── style.css         # Premium dark theme styling
│   └── app.js            # Frontend logic & network monitor
└── README.md             # Dokumentasi ini
```

## 🛑 Disclaimer

Aplikasi ini **SENGAJA dibuat tidak aman** untuk tujuan pembelajaran dan analisis keamanan.
- Hanya gunakan di lingkungan lokal (localhost)
- Jangan masukkan data pribadi asli
- Jangan deploy ke server publik
