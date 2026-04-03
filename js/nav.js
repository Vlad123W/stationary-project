/**
 * nav.js — Навігація (відображення в залежності від стану авторизації)
 */
(function() {
  const user = Auth.getCurrentUser();

  // Захист сторінок
  const page = location.pathname.split('/').pop();
  if (page === 'catalog.html' && !user) { window.location.href = 'auth.html'; return; }
  if (page === 'admin.html' && (!user || user.role !== 'admin')) { window.location.href = 'index.html'; return; }

  // Оновлення навігації
  const navAuth = document.getElementById('nav-auth');
  const navUser = document.getElementById('nav-user');
  const navAdmin = document.getElementById('nav-admin');
  const navLogout = document.getElementById('nav-logout');
  const navCatalog = document.getElementById('nav-catalog');

  if (user) {
    if (navAuth) navAuth.style.display = 'none';
    if (navUser) { navUser.textContent = `👤 ${user.name.split(' ')[0]}`; navUser.style.display = 'inline'; }
    if (navAdmin && user.role === 'admin') { navAdmin.href = 'admin.html'; navAdmin.style.display = 'inline'; }
    if (navLogout) { navLogout.style.display = 'inline'; navLogout.addEventListener('click', (e) => { e.preventDefault(); Auth.logout(); }); }
    // Hero buttons update
    const heroCatalog = document.getElementById('hero-catalog-btn');
    const heroAuth = document.getElementById('hero-auth-btn');
    if (heroAuth) heroAuth.style.display = 'none';
    if (heroCatalog) heroCatalog.textContent = 'Переглянути каталог';
  } else {
    if (navUser) navUser.style.display = 'none';
    if (navAdmin) navAdmin.style.display = 'none';
    if (navLogout) navLogout.style.display = 'none';
    // Cat links redirect to auth if not logged in
    if (navCatalog) navCatalog.addEventListener('click', (e) => {
      e.preventDefault(); window.location.href = 'auth.html';
    });
  }
})();
