/**
 * validate.js — Додаткова клієнтська валідація форм
 */

// Real-time email validation
document.getElementById('reg-email')?.addEventListener('blur', function() {
  const val = this.value.trim();
  const err = document.getElementById('err-reg-email');
  if (!err) return;
  if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    err.textContent = 'Невірний формат email';
    this.style.borderColor = 'var(--danger)';
  } else {
    err.textContent = '';
    this.style.borderColor = '';
  }
});

document.getElementById('reg-email')?.addEventListener('focus', function() {
  this.style.borderColor = '';
  document.getElementById('err-reg-email').textContent = '';
});

// Real-time phone validation
document.getElementById('reg-phone')?.addEventListener('input', function() {
  const val = this.value.trim();
  const err = document.getElementById('err-reg-phone');
  if (!err) return;
  if (val && !/^\+380\d{0,9}$/.test(val)) {
    err.textContent = 'Формат: +380XXXXXXXXX';
  } else {
    err.textContent = '';
  }
});

// Password match check
document.getElementById('reg-pass2')?.addEventListener('input', function() {
  const pass = document.getElementById('reg-pass')?.value;
  const err = document.getElementById('err-reg-pass2');
  if (!err) return;
  if (this.value && this.value !== pass) {
    err.textContent = 'Паролі не співпадають';
  } else {
    err.textContent = '';
  }
});

// Login email real-time
document.getElementById('login-email')?.addEventListener('blur', function() {
  const val = this.value.trim();
  const err = document.getElementById('err-login-email');
  if (!err) return;
  if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    err.textContent = 'Невірний формат email';
  } else {
    err.textContent = '';
  }
});
