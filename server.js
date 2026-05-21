/**
 * ============================================================
 * DUMMY LOGIN SERVER - Untuk Analisis Keamanan (Charles Proxy)
 * ============================================================
 * 
 * PERINGATAN: Server ini SENGAJA dibuat TIDAK AMAN untuk tujuan
 * pembelajaran dan analisis keamanan. JANGAN gunakan di production!
 * 
 * Kelemahan yang sengaja dibuat:
 * 1. Menggunakan HTTP (bukan HTTPS) - data tidak terenkripsi
 * 2. Password disimpan dalam plain text (tidak di-hash)
 * 3. Tidak ada rate limiting (rentan brute force)
 * 4. Session token sederhana (mudah ditebak)
 * 5. Tidak ada CSRF protection
 * 6. Cookie tanpa Secure/HttpOnly flag
 * 7. Tidak ada input validation yang ketat
 * 8. Credential dikirim di body tanpa enkripsi
 */

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// ===================== MIDDLEWARE =====================

// Enable CORS (sengaja permissive untuk demo)
app.use(cors({
  origin: true,
  credentials: true
}));

// Parse JSON body
app.use(express.json());

// Parse URL-encoded body (form data)
app.use(express.urlencoded({ extended: true }));

// Parse cookies
app.use(cookieParser());

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, 'public')));

// Request logging middleware - untuk melihat semua request di console
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log('\n' + '='.repeat(60));
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  if (req.cookies && Object.keys(req.cookies).length > 0) {
    console.log('Cookies:', JSON.stringify(req.cookies, null, 2));
  }
  console.log('='.repeat(60));
  next();
});

// ===================== DUMMY DATABASE =====================

// Sengaja plain text, tidak di-hash (kelemahan #2)
const users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'administrator' },
  { id: 2, username: 'user', password: 'password', role: 'user' },
  { id: 3, username: 'demo', password: 'demo456', role: 'user' }
];

// Simple session store (kelemahan #4 - token mudah ditebak)
const sessions = {};

// Login attempt counter (tapi TIDAK ada rate limiting - kelemahan #3)
const loginAttempts = {};

// ===================== HELPER FUNCTIONS =====================

function generateSimpleToken(username) {
  // Token sederhana yang mudah ditebak (kelemahan #4)
  const timestamp = Date.now();
  return Buffer.from(`${username}:${timestamp}:session`).toString('base64');
}

// ===================== API ROUTES =====================

/**
 * POST /api/login
 * 
 * Endpoint login utama.
 * Menerima username dan password via JSON body atau form-urlencoded.
 * 
 * Request Body:
 *   - username: string
 *   - password: string
 * 
 * Ini yang akan di-intercept oleh Charles Proxy untuk analisis.
 */
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  // Track login attempts (tapi tidak blocking - kelemahan #3)
  if (!loginAttempts[username]) {
    loginAttempts[username] = 0;
  }
  loginAttempts[username]++;

  console.log(`\n🔐 LOGIN ATTEMPT #${loginAttempts[username]} for user: "${username}"`);
  console.log(`   Password received (PLAIN TEXT!): "${password}"`);

  // Validasi minimal
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username dan password harus diisi',
      error_code: 'MISSING_CREDENTIALS'
    });
  }

  // Cek credentials (plain text comparison - kelemahan #2)
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    console.log(`   ❌ Login GAGAL untuk user: "${username}"`);
    return res.status(401).json({
      success: false,
      message: 'Username atau password salah',
      error_code: 'INVALID_CREDENTIALS',
      attempts: loginAttempts[username]
      // Kelemahan: menampilkan jumlah percobaan (information disclosure)
    });
  }

  // Login berhasil
  console.log(`   ✅ Login BERHASIL untuk user: "${username}" (role: ${user.role})`);

  // Generate session token
  const token = generateSimpleToken(username);
  sessions[token] = {
    userId: user.id,
    username: user.username,
    role: user.role,
    loginTime: new Date().toISOString(),
    ip: req.ip
  };

  // Set cookie TANPA Secure dan HttpOnly flag (kelemahan #6)
  res.cookie('session_token', token, {
    maxAge: 24 * 60 * 60 * 1000, // 24 jam
    // secure: false,     // Tidak ada Secure flag
    // httpOnly: false,    // Tidak ada HttpOnly flag  
    // sameSite: 'none'    // Tidak ada SameSite
  });

  // Response dengan data sensitif (kelemahan - information disclosure)
  return res.status(200).json({
    success: true,
    message: 'Login berhasil!',
    data: {
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      token: token,
      session_info: {
        login_time: sessions[token].loginTime,
        expires_in: '24 hours'
      }
    }
  });
});

/**
 * GET /api/profile
 * 
 * Endpoint profil pengguna (membutuhkan autentikasi).
 * Menggunakan session token dari cookie atau Authorization header.
 */
app.get('/api/profile', (req, res) => {
  const token = req.cookies.session_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token || !sessions[token]) {
    return res.status(401).json({
      success: false,
      message: 'Anda belum login atau session sudah kadaluarsa',
      error_code: 'UNAUTHORIZED'
    });
  }

  const session = sessions[token];
  const user = users.find(u => u.id === session.userId);

  return res.status(200).json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      role: user.role,
      session: {
        login_time: session.loginTime,
        ip_address: session.ip
      }
    }
  });
});

/**
 * POST /api/logout
 * 
 * Endpoint logout.
 */
app.post('/api/logout', (req, res) => {
  const token = req.cookies.session_token || req.headers.authorization?.replace('Bearer ', '');

  if (token && sessions[token]) {
    delete sessions[token];
  }

  res.clearCookie('session_token');
  return res.status(200).json({
    success: true,
    message: 'Logout berhasil'
  });
});

/**
 * GET /api/status
 * 
 * Health check endpoint - untuk verifikasi server berjalan.
 */
app.get('/api/status', (req, res) => {
  return res.status(200).json({
    status: 'running',
    server: 'Dummy Login Server',
    protocol: 'HTTP (tidak aman!)',
    port: PORT,
    timestamp: new Date().toISOString(),
    active_sessions: Object.keys(sessions).length,
    registered_users: users.length
  });
});

// ===================== SERVE FRONTEND =====================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ===================== START SERVER =====================

app.listen(PORT, () => {
  console.log('\n' + '═'.repeat(60));
  console.log('  🔓 DUMMY LOGIN SERVER (INSECURE - FOR TESTING ONLY)');
  console.log('═'.repeat(60));
  console.log(`  🌐 Server berjalan di: http://localhost:${PORT}`);
  console.log(`  📡 Protocol: HTTP (TIDAK terenkripsi)`);
  console.log(`  🔑 Dummy Users:`);
  users.forEach(u => {
    console.log(`     - ${u.username} / ${u.password} (${u.role})`);
  });
  console.log('═'.repeat(60));
  console.log('  ⚠️  Server ini SENGAJA tidak aman untuk tujuan');
  console.log('     analisis keamanan. Jangan digunakan di production!');
  console.log('═'.repeat(60));
  console.log('\n📋 Siap di-intercept dengan Charles Proxy...\n');
});
