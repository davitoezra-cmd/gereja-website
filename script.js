// =============================
// == USER STORAGE SYSTEM ======
// =============================
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "{}");
}
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// =============================
// == REGISTER SYSTEM =========
// =============================
function registerUser(username, password, role = "user") {
  if (!username || !password) return alert("Isi semua form!");

  const users = getUsers();
  if (users[username]) return alert("Username sudah dipakai!");

  users[username] = { password, role };
  saveUsers(users);

  alert("Registrasi berhasil!");
  location.href = "login.html";
}

// =============================
// == GET IP & DEVICE =========
// =============================
async function getPublicIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip || "-";
  } catch (e) {
    return "-";
  }
}

function getDeviceInfo() {
  return navigator.userAgent;
}

// Simpan riwayat login otomatis
async function saveRealLogin(username, status = "Berhasil") {
  const logins = JSON.parse(localStorage.getItem("loginHistory") || "[]");

  const ip = await getPublicIP();
  const device = getDeviceInfo();

  logins.push({
    user: username,
    ip,
    device,
    status,
    time: new Date().toLocaleString()
  });

  localStorage.setItem("loginHistory", JSON.stringify(logins));
}

// =============================
// == LOGIN SYSTEM ============
// =============================
async function loginSystem(username, password) {
  const users = getUsers();
  const data = users[username];

  // Jika login gagal
  if (!data || data.password !== password) {
    await saveRealLogin(username || "(unknown)", "Gagal");
    return alert("Username atau password salah!");
  }

  // Jika login berhasil
  await saveRealLogin(username, "Berhasil");

  localStorage.setItem("currentUser", JSON.stringify({ username, role: data.role }));

  if (data.role === "admin") {
    location.href = "admin_dashboard.html";
  } else {
    location.href = "user_select.html";
  }
}

// =============================
// == REQUIRE LOGIN ===========
// =============================
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser") || "null");
}

function requireLogin(role) {
  const user = getCurrentUser();
  if (!user || (role && user.role !== role)) {
    location.href = "login.html";
  }
}

// =============================
// == LOGOUT ==================
// =============================
function logout() {
  localStorage.removeItem("currentUser");
  location.href = "login.html";
}

// =============================
// == USER KIRIM DOA ==========
// =============================
function userSubmitPrayer(event) {
  event.preventDefault();

  const sender = document.getElementById("doaName").value;
  const content = document.getElementById("doaContent").value;

  const list = JSON.parse(localStorage.getItem("doaMessages") || "[]");
  list.push({ sender, content, time: new Date().toLocaleString() });

  localStorage.setItem("doaMessages", JSON.stringify(list));

  alert("Permintaan doa terkirim!");
  event.target.reset();
}

// =============================
// == ADMIN LOAD DOA ==========
// =============================
function loadDoaMessages() {
  const list = JSON.parse(localStorage.getItem("doaMessages") || "[]");
  const container = document.getElementById("doa-message-list");

  if (!container) return;

  container.innerHTML = "";

  list.forEach((msg, i) => {
    container.innerHTML += `
      <div class="message">
        <strong>${msg.sender}</strong> 
        <small>${msg.time}</small><br>
        ${msg.content}
        <br>
        <button class="btn small" onclick="deleteDoa(${i})">Hapus</button>
      </div>
    `;
  });
}

function deleteDoa(i) {
  const list = JSON.parse(localStorage.getItem("doaMessages") || "[]");
  list.splice(i, 1);
  localStorage.setItem("doaMessages", JSON.stringify(list));
  loadDoaMessages();
}

// =============================
// == LOGIN HISTORY (ADMIN) ===
// =============================
function loadLoginHistory() {
  const list = JSON.parse(localStorage.getItem("loginHistory") || "[]");
  const tbody = document.getElementById("login-tbody");

  if (!tbody) return;

  tbody.innerHTML = "";

  list.forEach((l, i) => {
    const row = tbody.insertRow();
    row.insertCell().textContent = l.user;
    row.insertCell().textContent = l.time;
    row.insertCell().textContent = l.ip;
    row.insertCell().textContent = l.device;
    row.insertCell().textContent = l.status;

    const del = row.insertCell();
    del.innerHTML = `<button class="btn small" onclick="deleteLogin(${i})">Hapus</button>`;
  });
}

function deleteLogin(i) {
  const list = JSON.parse(localStorage.getItem("loginHistory") || "[]");
  list.splice(i, 1);
  localStorage.setItem("loginHistory", JSON.stringify(list));
  loadLoginHistory();
}

// =============================
// SIMULASI LOGIN (ADMIN TOOLS)
// =============================
function simulateUserLogin() {
  const user = document.getElementById("sim-login-username").value;
  const ip   = document.getElementById("sim-login-ip").value;
  const status = document.getElementById("sim-login-status").value;

  const list = JSON.parse(localStorage.getItem("loginHistory") || "[]");

  list.push({
    user,
    ip,
    device: "Simulated Device",
    status,
    time: new Date().toLocaleString()
  });

  localStorage.setItem("loginHistory", JSON.stringify(list));
  loadLoginHistory();
}

// =============================
// SIMULASI KIRIM DOA =========
// =============================
function simulateSendDoa() {
  const sender = document.getElementById("sim-doa-sender").value;
  const content = document.getElementById("sim-doa-content").value;

  if (!sender || !content) return alert("Isi semua form!");
  const list = JSON.parse(localStorage.getItem("doaMessages") || "[]");
    list.push({ sender, content, time: new Date().toLocaleString() });
    localStorage.setItem("doaMessages", JSON.stringify(list));
    loadDoaMessages();
    alert("Simulasi permintaan doa terkirim!");
}
