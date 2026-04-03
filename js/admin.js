/**
 * admin.js — Адміністративна панель з підключенням до MySQL через API
 */

const API_BASE = 'php/api';
let confirmCallback = null;

// ======== UTILITIES ========
async function apiFetch(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}/${endpoint}`, options);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    alert('Помилка: ' + error.message);
    throw error;
  }
}

function showSection(name) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.adm-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('sec-' + name).classList.add('active');
  event.target.classList.add('active');

  if (name === 'products') renderAdminProducts();
  if (name === 'categories') renderAdminCategories();
  if (name === 'users') renderAdminUsers();
  if (name === 'stats') renderStats();
}

// ======== PRODUCTS ========
async function renderAdminProducts() {
  try {
    const search = document.getElementById('adm-prod-search')?.value.trim().toLowerCase() || '';
    const catId = document.getElementById('adm-prod-cat')?.value || null;
    
    let products = await apiFetch('products.php');
    
    // Filter by category
    if (catId && catId !== '') {
      products = products.filter(p => p.category_id === catId);
    }
    
    // Filter by search
    if (search) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(search)
      );
    }

    const categories = await apiFetch('categories.php');
    const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

    // Fill category select
    const catSel = document.getElementById('adm-prod-cat');
    if (catSel && catSel.options.length <= 1) {
      categories.forEach(c => {
        const o = document.createElement('option');
        o.value = c.id;
        o.textContent = c.name;
        catSel.appendChild(o);
      });
    }

    document.getElementById('products-tbody').innerHTML = products.map(p => `
      <tr>
        <td>${p.id}</td>
        <td class="table-emoji">${p.category_icon || '📦'}</td>
        <td><strong>${p.name}</strong></td>
        <td>${catMap[p.category_id] || '—'}</td>
        <td>${p.price.toLocaleString('uk')} ₴</td>
        <td>
          <div class="action-btns">
            <button class="btn-edit" onclick="openProductForm('${p.id}')">Редагувати</button>
            <button class="btn-del" onclick="confirmDelete('product', '${p.id}', '${p.name.replace(/'/g,"\\'")}')">Видалити</button>
          </div>
        </td>
      </tr>`).join('');
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

async function openProductForm(id = null) {
  try {
    const categories = await apiFetch('categories.php');
    const sel = document.getElementById('pf-cat');
    sel.innerHTML = categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');

    if (id) {
      const p = await apiFetch(`products.php?id=${id}`);
      document.getElementById('prod-form-title').textContent = 'Редагувати товар';
      document.getElementById('pf-id').value = p.id;
      document.getElementById('pf-name').value = p.name;
      document.getElementById('pf-cat').value = p.category_id;
      document.getElementById('pf-price').value = p.price;
      document.getElementById('pf-oldprice').value = p.old_price || '';
    } else {
      document.getElementById('prod-form-title').textContent = 'Додати товар';
      document.getElementById('product-form').reset();
      document.getElementById('pf-id').value = '';
    }
    document.getElementById('prod-modal-overlay').classList.remove('hidden');
  } catch (error) {
    console.error('Error opening product form:', error);
  }
}

function closeProductForm() {
  document.getElementById('prod-modal-overlay').classList.add('hidden');
}

async function saveProduct(e) {
  e.preventDefault();
  try {
    const id = document.getElementById('pf-id').value;
    const name = document.getElementById('pf-name').value.trim();
    const categoryId = document.getElementById('pf-cat').value;
    const price = parseFloat(document.getElementById('pf-price').value);
    const oldPrice = document.getElementById('pf-oldprice').value ? parseFloat(document.getElementById('pf-oldprice').value) : null;

    // Validate
    if (name.length < 2) {
      alert('Назва товару надто коротка');
      return;
    }
    if (isNaN(price) || price < 0) {
      alert('Введіть коректну ціну');
      return;
    }

    const data = {
      category_id: categoryId,
      name,
      price,
      old_price: oldPrice,
    };

    if (id) {
      data.id = id;
      await apiFetch('products.php', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else {
      await apiFetch('products.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    closeProductForm();
    renderAdminProducts();
  } catch (error) {
    console.error('Error saving product:', error);
  }
}

// ======== CATEGORIES ========
async function renderAdminCategories() {
  try {
    const categories = await apiFetch('categories.php');
    const products = await apiFetch('products.php');

    document.getElementById('categories-tbody').innerHTML = categories.map(c => {
      const count = products.filter(p => p.category_id === c.id).length;
      return `<tr>
        <td>${c.id}</td>
        <td class="table-emoji">${c.icon}</td>
        <td><strong>${c.name}</strong></td>
        <td style="color:var(--text3)">${c.slug}</td>
        <td>${count}</td>
        <td>
          <div class="action-btns">
            <button class="btn-edit" onclick="openCategoryForm('${c.id}')">Редагувати</button>
            <button class="btn-del" onclick="confirmDelete('category', '${c.id}', '${c.name}')">Видалити</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function openCategoryForm(id = null) {
  try {
    if (id) {
      const categories = await apiFetch('categories.php');
      const c = categories.find(x => x.id === id);
      document.getElementById('cat-form-title').textContent = 'Редагувати категорію';
      document.getElementById('cf-id').value = c.id;
      document.getElementById('cf-name').value = c.name;
      document.getElementById('cf-slug').value = c.slug;
      document.getElementById('cf-icon').value = c.icon;
    } else {
      document.getElementById('cat-form-title').textContent = 'Нова категорія';
      document.getElementById('category-form').reset();
      document.getElementById('cf-id').value = '';
    }
    document.getElementById('cat-modal-overlay').classList.remove('hidden');
  } catch (error) {
    console.error('Error opening category form:', error);
  }
}

function closeCategoryForm() {
  document.getElementById('cat-modal-overlay').classList.add('hidden');
}

async function saveCategory(e) {
  e.preventDefault();
  try {
    // Categories are read-only from database
    alert('Редагування категорій через API не реалізовано.\nСкористайтеся phpMyAdmin або безпосередньо БД.');
  } catch (error) {
    console.error('Error saving category:', error);
  }
}

// ======== USERS ========
async function renderAdminUsers() {
  try {
    const users = await apiFetch('users.php');
    const roleMap = { admin: '🔑 Адмін', user: '👤 Користувач' };
    
    document.getElementById('users-tbody').innerHTML = users.map(u => `
      <tr>
        <td>${u.id}</td>
        <td><strong>${u.name}</strong></td>
        <td>${u.email}</td>
        <td>${u.phone || '—'}</td>
        <td>${roleMap[u.role] || u.role}</td>
        <td>${u.created_at}</td>
        <td>
          ${u.role !== 'admin' ? `<button class="btn-del" onclick="confirmDelete('user', '${u.id}', '${u.name.replace(/'/g,"\\'")}')">Видалити</button>` : '<span style="color:var(--text3)">—</span>'}
        </td>
      </tr>`).join('');
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

// ======== STATS ========
async function renderStats() {
  try {
    const products = await apiFetch('products.php');
    const users = await apiFetch('users.php');
    const categories = await apiFetch('categories.php');
    
    const instock = products.filter(p => p.price > 0).length;
    const avgPrice = products.length ? Math.round(products.reduce((s, p) => s + p.price, 0) / products.length) : 0;

    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card"><div class="stat-label">Товарів</div><div class="stat-val">${products.length}</div><div class="stat-sub">в каталозі</div></div>
      <div class="stat-card"><div class="stat-label">Категорій</div><div class="stat-val">${categories.length}</div><div class="stat-sub">активних</div></div>
      <div class="stat-card"><div class="stat-label">Користувачів</div><div class="stat-val">${users.length}</div><div class="stat-sub">зареєстрованих</div></div>
      <div class="stat-card"><div class="stat-label">Середня ціна</div><div class="stat-val" style="font-size:32px">${avgPrice.toLocaleString('uk')}₴</div><div class="stat-sub">по каталогу</div></div>
    `;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// ======== CONFIRM DELETE ========
function confirmDelete(type, id, name) {
  document.getElementById('confirm-text').textContent = `Видалити "${name}"?`;
  confirmCallback = async () => {
    try {
      if (type === 'product') {
        await apiFetch(`products.php?id=${id}`, { method: 'DELETE' });
        renderAdminProducts();
      }
      if (type === 'category') {
        alert('Видалення категорій не реалізовано');
      }
      if (type === 'user') {
        alert('Видалення користувачів не реалізовано');
      }
      closeConfirm();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };
  document.getElementById('confirm-ok-btn').onclick = confirmCallback;
  document.getElementById('confirm-overlay').classList.remove('hidden');
}

function closeConfirm() {
  document.getElementById('confirm-overlay').classList.add('hidden');
  confirmCallback = null;
}

function renderBrandFilterInForm() { /* placeholder */ }

// ======== INIT ========
(function() {
  renderAdminProducts();
})();
