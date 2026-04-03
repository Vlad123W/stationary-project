// Slider functionality for products
class ProductSlider {
    constructor(containerId, trackId, prevBtnId, nextBtnId, apiEndpoint) {
        this.container = document.getElementById(containerId);
        this.track = document.getElementById(trackId);
        this.prevBtn = document.getElementById(prevBtnId);
        this.nextBtn = document.getElementById(nextBtnId);
        this.apiEndpoint = apiEndpoint;
        this.currentIndex = 0;
        this.itemsPerView = this.calculateItemsPerView();
        this.products = [];

        this.init();
    }

    calculateItemsPerView() {
        const containerWidth = this.container.offsetWidth;
        const itemWidth = 236; // 220px + 16px gap
        return Math.floor(containerWidth / itemWidth) || 1;
    }

    async init() {
        await this.loadProducts();
        this.renderProducts();
        this.updateButtons();
        this.bindEvents();

        // Recalculate on window resize
        window.addEventListener('resize', () => {
            this.itemsPerView = this.calculateItemsPerView();
            this.updateButtons();
        });
    }

    async loadProducts() {
        try {
            const response = await fetch(this.apiEndpoint);
            const data = await response.json();
            this.products = Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('Error loading products:', error);
            this.products = [];
        }
    }

    renderProducts() {
        this.track.innerHTML = '';
        this.products.forEach(product => {
            const item = this.createProductItem(product);
            this.track.appendChild(item);
        });
    }

    createProductItem(product) {
        const item = document.createElement('div');
        item.className = 'slider-item';
        item.onclick = () => this.showProductModal(product);

        const hasDiscount = product.old_price && product.old_price > product.price;

        item.innerHTML = `
            <div class="slider-img">
                ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">` : product.category_icon || '📦'}
                ${hasDiscount ? '<div class="slider-discount">Акція</div>' : ''}
            </div>
            <div class="slider-content">
                <div class="slider-title">${product.name}</div>
                <div class="slider-price">
                    <span class="slider-price-current">${product.price}₴</span>
                    ${hasDiscount ? `<span class="slider-price-old">${product.old_price}₴</span>` : ''}
                </div>
                <div class="slider-category">${product.category_icon} ${product.category_name}</div>
            </div>
        `;

        return item;
    }

    showProductModal(product) {
        // Create modal for product details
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
    }

    bindEvents() {
        this.prevBtn.addEventListener('click', () => this.slide(-1));
        this.nextBtn.addEventListener('click', () => this.slide(1));
    }

    slide(direction) {
        const maxIndex = Math.max(0, this.products.length - this.itemsPerView);
        this.currentIndex = Math.max(0, Math.min(maxIndex, this.currentIndex + direction * this.itemsPerView));
        this.updatePosition();
        this.updateButtons();
    }

    updatePosition() {
        const itemWidth = 236; // 220px + 16px gap
        const translateX = -this.currentIndex * itemWidth;
        this.track.style.transform = `translateX(${translateX}px)`;
    }

    updateButtons() {
        const maxIndex = Math.max(0, this.products.length - this.itemsPerView);
        this.prevBtn.disabled = this.currentIndex <= 0;
        this.nextBtn.disabled = this.currentIndex >= maxIndex;
    }
}

// Initialize sliders when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Featured products slider
    new ProductSlider(
        'featured-slider',
        'featured-track',
        'featured-prev',
        'featured-next',
        'php/api/products.php?featured=1'
    );

    // Recommendations slider
    new ProductSlider(
        'recommendations-slider',
        'recommendations-track',
        'recommendations-prev',
        'recommendations-next',
        'php/api/products.php?recommendations=1'
    );
});