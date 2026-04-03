/**
 * catalog.js — Каталог товарів: відображення, пошук, фільтрація, сортування через PHP API
 */

let currentCategorySlug = null;
let currentSearch = '';
let currentMinPrice = null;
let currentMaxPrice = null;
let currentSort = 'default';
let categories = [];
let products = [];

async function init() {
  await loadCategories();
  renderCategories();

  // Зчитати URL параметри
  const params = new URLSearchParams(location.search);
  const catSlug = params.get('cat');
  if (catSlug) {
    currentCategorySlug = catSlug;
    highlightCat(catSlug);
  }

  // Ініціалізація фільтрів
  setupFilters();

  await applyFilters();
}

async function loadCategories() {
  try {
    const response = await fetch('php/api/categories.php');
    categories = await response.json();
  } catch (error) {
    console.error('Error loading categories:', error);
    categories = [];
  }
}

function renderCategories() {
  const list = document.getElementById('cat-list');
  if (!list) return;

  list.innerHTML = `<li><a href="#" onclick="selectCategory(null)" id="cat-all" class="active">🏠 Всі товари</a></li>`;
  categories.forEach(c => {
    list.innerHTML += `<li><a href="#" onclick="selectCategory('${c.slug}')" id="cat-${c.slug}">${c.icon} ${c.name}</a></li>`;
  });
}

function selectCategory(slug) {
  currentCategorySlug = slug;
  highlightCat(slug);
  applyFilters();
}

function highlightCat(slug) {
  document.querySelectorAll('.cat-list a').forEach(a => a.classList.remove('active'));
  const el = slug ? document.getElementById('cat-' + slug) : document.getElementById('cat-all');
  if (el) el.classList.add('active');
}

function setupFilters() {
  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
      currentSearch = searchInput.value.trim();
      applyFilters();
    }, 300));
  }

  // Price filters
  const priceMin = document.getElementById('price-min');
  const priceMax = document.getElementById('price-max');
  if (priceMin) {
    priceMin.addEventListener('input', () => {
      currentMinPrice = priceMin.value ? parseFloat(priceMin.value) : null;
      applyFilters();
    });
  }
  if (priceMax) {
    priceMax.addEventListener('input', () => {
      currentMaxPrice = priceMax.value ? parseFloat(priceMax.value) : null;
      applyFilters();
    });
  }

  // Sort select
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value;
      applyFilters();
    });
  }

  // Filter button
  const filterBtn = document.getElementById('filter-btn');
  if (filterBtn) {
    filterBtn.addEventListener('click', applyFilters);
  }
}

async function applyFilters() {
  try {
    let url = 'php/api/products.php?';

    if (currentCategorySlug) {
      url += `category=${encodeURIComponent(currentCategorySlug)}&`;
    }

    // Note: PHP API doesn't support all filters yet, but we can extend it
    const response = await fetch(url);
    let filteredProducts = await response.json();

    // Client-side filtering for search and price
    if (currentSearch) {
      filteredProducts = filteredProducts.filter(p =>
        p.name.toLowerCase().includes(currentSearch.toLowerCase())
      );
    }

    if (currentMinPrice !== null) {
      filteredProducts = filteredProducts.filter(p => p.price >= currentMinPrice);
    }

    if (currentMaxPrice !== null) {
      filteredProducts = filteredProducts.filter(p => p.price <= currentMaxPrice);
    }

    // Sort
    if (currentSort === 'price-asc') {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'name-asc') {
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'name-desc') {
      filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
    }

    products = filteredProducts;
    renderProducts();
    updateTitle();

  } catch (error) {
    console.error('Error applying filters:', error);
    products = [];
    renderProducts();
  }
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>Товари не знайдені</h3>
        <p>Спробуйте змінити критерії пошуку</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(p => `
    <div class="product-card" onclick="showProductModal('${p.id}')">
      <div class="product-img">
        ${p.image ? `<img src="${p.image}" alt="${p.name}">` : p.category_icon || '📦'}
        ${p.old_price && p.old_price > p.price ? '<div class="product-discount">Акція</div>' : ''}
      </div>
      <div class="product-content">
        <h3 class="product-title">${p.name}</h3>
        <div class="product-price">
          <span class="price-current">${p.price}₴</span>
          ${p.old_price && p.old_price > p.price ? `<span class="price-old">${p.old_price}₴</span>` : ''}
        </div>
        <div class="product-category">${p.category_icon} ${p.category_name}</div>
      </div>
    </div>
  `).join('');
}

function updateTitle() {
  const titleEl = document.getElementById('catalog-title');
  if (!titleEl) return;

  if (currentCategorySlug) {
    const cat = categories.find(c => c.slug === currentCategorySlug);
    titleEl.textContent = cat ? `${cat.icon} ${cat.name}` : 'Каталог';
  } else {
    titleEl.textContent = currentSearch ? `Пошук: «${currentSearch}»` : 'Всі товари';
  }
}

async function showProductModal(productId) {
  try {
    const response = await fetch(`php/api/products.php?id=${productId}`);
    const product = await response.json();

    if (product.error) {
      console.error('Product not found');
      return;
    }

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="product-modal">
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
        <div class="modal-product-header">
          <div class="modal-product-img">
            ${product.image ? `<img src="${product.image}" alt="${product.name}">` : `<div style="font-size: 80px;">${product.category_icon || '📦'}</div>`}
          </div>
          <div class="modal-product-info">
            <h2>${product.name}</h2>
            <div class="product-price">
              <span class="price-current">${product.price}₴</span>
              ${product.old_price && product.old_price > product.price ? `<span class="price-old">${product.old_price}₴</span>` : ''}
            </div>
            <div class="product-category">${product.category_icon} ${product.category_name}</div>
            ${product.tags && product.tags.length > 0 ? `<div class="product-tags">${product.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>` : ''}
            <button class="btn-primary" style="margin-top: 16px;">Додати в кошик</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

  } catch (error) {
    console.error('Error loading product:', error);
  }
}

// Utility function for debouncing
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

function selectCategory(id) {
  currentCategoryId = id;
  highlightCat(id);
  applyFilters();
}

function highlightCat(id) {
  document.querySelectorAll('.cat-list a').forEach(a => a.classList.remove('active'));
  const el = id ? document.getElementById('cat-' + id) : document.getElementById('cat-all');
  if (el) el.classList.add('active');
}

function applyFilters() {
  const search = document.getElementById('search-input')?.value.trim() || '';
  const minPrice = parseFloat(document.getElementById('price-min')?.value) || 0;
  const maxPrice = parseFloat(document.getElementById('price-max')?.value) || Infinity;
  const instock = document.getElementById('filter-instock')?.checked || false;
  const sort = document.getElementById('sort-select')?.value || 'default';

  let products = DB.getProducts({
    categoryId: currentCategoryId,
    search,
    minPrice: minPrice || null,
    maxPrice: maxPrice === Infinity ? null : maxPrice,
    instock,
  });

  // Filter by brands
  if (currentBrands.length > 0) {
    products = products.filter(p => currentBrands.includes(p.brand));
  }

  // Sort
  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'name-asc') products.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'name-desc') products.sort((a, b) => b.name.localeCompare(a.name));

  // Title
  const titleEl = document.getElementById('catalog-title');
  if (titleEl) {
    if (currentCategoryId) {
      const cat = DB.getCategories().find(c => c.id === currentCategoryId);
      titleEl.textContent = cat ? `${cat.icon} ${cat.name}` : 'Каталог';
    } else {
      titleEl.textContent = search ? `Пошук: «${search}»` : 'Всі товари';
    }
  }

  document.getElementById('result-count').textContent = `${products.length} товарів`;

  renderProducts(products);
}

function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  const empty = document.getElementById('empty-state');

  if (!products.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  grid.innerHTML = products.map(p => {
    const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const statusMap = { instock: 'В наявності', outofstock: 'Немає', preorder: 'Передзамовлення' };
    const statusClass = { instock: 'status-instock', outofstock: 'status-outofstock', preorder: 'status-preorder' };
    return `
      <div class="product-card" onclick="openProduct(${p.id})">
        ${discount > 0 ? `<div class="product-discount">-${discount}%</div>` : ''}
        <div class="product-img">${p.emoji}</div>
        <div class="product-body">
          <div class="product-brand">${p.brand}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-prices">
            <span class="product-price">${p.price.toLocaleString('uk')} ₴</span>
            ${p.oldPrice ? `<span class="product-old-price">${p.oldPrice.toLocaleString('uk')} ₴</span>` : ''}
          </div>
          <span class="product-status ${statusClass[p.status] || ''}">${statusMap[p.status] || p.status}</span>
        </div>
      </div>`;
  }).join('');
}

function openProduct(id) {
  const p = DB.getProductById(id);
  if (!p) return;
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const statusMap = { instock: 'В наявності', outofstock: 'Немає в наявності', preorder: 'Передзамовлення' };
  const statusClass = { instock: 'status-instock', outofstock: 'status-outofstock', preorder: 'status-preorder' };

  const specsHtml = p.specs
    ? Object.entries(p.specs).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')
    : '';

  document.getElementById('modal-content').innerHTML = `
    <div class="modal-product-header">
      <div class="modal-product-img">${p.emoji}</div>
      <div class="modal-product-info">
        <div class="product-brand">${p.brand}</div>
        <h2>${p.name}</h2>
        <div class="product-prices">
          <span class="product-price">${p.price.toLocaleString('uk')} ₴</span>
          ${p.oldPrice ? `<span class="product-old-price">${p.oldPrice.toLocaleString('uk')} ₴</span>` : ''}
          ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ''}
        </div>
        <div><span class="product-status ${statusClass[p.status] || ''}">${statusMap[p.status] || p.status}</span></div>
      </div>
    </div>
    <div class="modal-desc">
      <h3>ОПИС</h3>
      <p>${p.description}</p>
    </div>
    ${specsHtml ? `
    <div class="modal-specs">
      <h3>ХАРАКТЕРИСТИКИ</h3>
      <table class="specs-table"><tbody>${specsHtml}</tbody></table>
    </div>` : ''}
  `;

  document.getElementById('modal-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal(e) {
  if (e.target === document.getElementById('modal-overlay')) closeModalBtn();
}
function closeModalBtn() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.body.style.overflow = '';
}

function resetFilters() {
  currentCategoryId = null;
  currentBrands = [];
  document.getElementById('search-input').value = '';
  document.getElementById('price-min').value = '';
  document.getElementById('price-max').value = '';
  document.getElementById('filter-instock').checked = false;
  document.getElementById('sort-select').value = 'default';
  document.querySelectorAll('#brand-filters input').forEach(i => i.checked = false);
  highlightCat(null);
  applyFilters();
}

// Keyboard: Escape to close modal
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalBtn(); });

init();
