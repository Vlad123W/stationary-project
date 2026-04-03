/**
 * auth.js — Авторизація та управління сесією через PHP API
 */

const Auth = {
  SESSION_KEY: 'current_user',

  getCurrentUser() {
    const raw = sessionStorage.getItem(this.SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  async login(email, password) {
    try {
      const response = await fetch('php/api/users.php?login=1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (result.success) {
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(result.user));
        return { ok: true, user: result.user };
      } else {
        return { ok: false, msg: result.error || 'Помилка авторизації' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { ok: false, msg: 'Помилка з\'єднання з сервером' };
    }
  },

  async register(name, email, password, phone) {
    try {
      const response = await fetch('php/api/users.php?register=1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password, phone })
      });

      const result = await response.json();

      if (result.success) {
        // Auto-login after registration
        const loginResult = await this.login(email, password);
        return loginResult;
      } else {
        return { ok: false, msg: result.error || 'Помилка реєстрації' };
      }
    } catch (error) {
      console.error('Register error:', error);
      return { ok: false, msg: 'Помилка з\'єднання з сервером' };
    }
  },

  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.href = 'index.html';
  },

  requireAuth() {
    if (!this.getCurrentUser()) {
      window.location.href = 'auth.html';
      return false;
    }
    return true;
  },

  requireAdmin() {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'admin') {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  }
};

// ======== HANDLERS ========
async function handleLogin(e) {
  e.preventDefault();
  clearErrors(['login-email', 'login-pass']);
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;

  let valid = true;
  if (!email) { showError('err-login-email', 'Введіть email'); valid = false; }
  else if (!isValidEmail(email)) { showError('err-login-email', 'Невірний формат email'); valid = false; }
  if (!pass) { showError('err-login-pass', 'Введіть пароль'); valid = false; }
  if (!valid) return;

  const msgEl = document.getElementById('login-msg');
  msgEl.textContent = 'Підключення...';
  msgEl.className = 'form-msg';

  try {
    const result = await Auth.login(email, pass);
    if (!result.ok) {
      msgEl.textContent = result.msg;
      msgEl.className = 'form-msg error';
    } else {
      msgEl.textContent = `Ласкаво просимо, ${result.user.name}!`;
      msgEl.className = 'form-msg success';
      setTimeout(() => { window.location.href = 'catalog.html'; }, 800);
    }
  } catch (error) {
    msgEl.textContent = 'Сервер недоступний';
    msgEl.className = 'form-msg error';
    console.error(error);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  clearErrors(['reg-name', 'reg-email', 'reg-pass', 'reg-pass2', 'reg-phone', 'reg-agree']);

  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;
  const agree = document.getElementById('reg-agree').checked;

  let valid = true;
  if (!name || name.length < 2) { showError('err-reg-name', 'Ім\'я має містити мінімум 2 символи'); valid = false; }
  if (!email) { showError('err-reg-email', 'Введіть email'); valid = false; }
  else if (!isValidEmail(email)) { showError('err-reg-email', 'Невірний формат email'); valid = false; }
  if (phone && !isValidPhone(phone)) { showError('err-reg-phone', 'Формат: +380501234567'); valid = false; }
  if (pass.length < 6) { showError('err-reg-pass', 'Пароль мінімум 6 символів'); valid = false; }
  if (pass !== pass2) { showError('err-reg-pass2', 'Паролі не співпадають'); valid = false; }
  if (!agree) { showError('err-reg-agree', 'Необхідно прийняти умови'); valid = false; }
  if (!valid) return;

  const msgEl = document.getElementById('register-msg');
  msgEl.textContent = 'Підключення...';
  msgEl.className = 'form-msg';

  try {
    const result = await Auth.register(name, email, pass, phone);
    if (!result.ok) {
      msgEl.textContent = result.msg;
      msgEl.className = 'form-msg error';
    } else {
      msgEl.textContent = 'Реєстрація успішна! Перенаправлення...';
      msgEl.className = 'form-msg success';
      setTimeout(() => { window.location.href = 'catalog.html'; }, 800);
    }
  } catch (error) {
    msgEl.textContent = 'Сервер недоступний';
    msgEl.className = 'form-msg error';
    console.error(error);
  }
}

// HELPERS
function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearErrors(fields) {
  fields.forEach(f => { const el = document.getElementById('err-' + f); if (el) el.textContent = ''; });
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function isValidPhone(phone) {
  return /^\+380\d{9}$/.test(phone);
}
