// ====== Auto-fill akun demo ======
function isi(username, password) {
  document.getElementById('username').value = username;
  document.getElementById('password').value = password;
}

// ====== Handle Login ======
document.getElementById('loginForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const btn = document.getElementById('loginBtn');
  const msg = document.getElementById('message');

  if (!username || !password) {
    tampilPesan('error', 'Username dan password harus diisi!');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Memproses...';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      tampilPesan('success', '✅ Login berhasil!');
      setTimeout(() => tampilDashboard(data.data), 800);
    } else {
      tampilPesan('error', '❌ ' + data.message);
    }

  } catch (err) {
    tampilPesan('error', '❌ Gagal terhubung ke server. Pastikan server sudah jalan!');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk';
  }
});

// ====== Tampilkan Dashboard ======
function tampilDashboard(data) {
  document.getElementById('loginCard').classList.add('hidden');
  document.getElementById('dashboardCard').classList.remove('hidden');

  document.getElementById('namaUser').textContent = data.user.username;
  document.getElementById('roleUser').textContent = data.user.role;
  document.getElementById('infoId').textContent = data.user.id;
  document.getElementById('infoUsername').textContent = data.user.username;
  document.getElementById('infoRole').textContent = data.user.role;
  document.getElementById('infoToken').textContent = data.token;
  document.getElementById('infoTime').textContent = new Date(data.session_info.login_time).toLocaleString('id-ID');
}

// ====== Logout ======
async function logout() {
  try {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' });
  } catch (err) {}

  document.getElementById('dashboardCard').classList.add('hidden');
  document.getElementById('loginCard').classList.remove('hidden');
  document.getElementById('loginForm').reset();
  document.getElementById('message').classList.add('hidden');
}

// ====== Tampilkan Pesan ======
function tampilPesan(tipe, teks) {
  const msg = document.getElementById('message');
  msg.className = 'message ' + tipe;
  msg.textContent = teks;
  msg.classList.remove('hidden');
}
