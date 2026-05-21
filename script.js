let cart = [];
let allProducts = [];
let selectedCategory = 'All';
let heroCarouselIndex = 0;
let heroCarouselInterval = null;

const SAMPLE_PRODUCTS = [
    {
        product_id: 101,
        name: 'Skyler Runner Sneakers',
        price: 2999,
        stock: 15,
        image: 'https://images.unsplash.com/photo-1519741491708-6409f7d8fb66?auto=format&fit=crop&w=800&q=80',
        description: 'Lightweight sneakers with breathable mesh and cushioned comfort.',
        category: 'Fashion'
    },
    {
        product_id: 102,
        name: 'Aura Wireless Headphones',
        price: 6499,
        stock: 12,
        image: 'https://images.unsplash.com/photo-1511376777868-611b54f68947?auto=format&fit=crop&w=800&q=80',
        description: 'Noise cancelling headphones with premium sound clarity.',
        category: 'Electronics'
    },
    {
        product_id: 103,
        name: 'Luna Table Lamp',
        price: 1499,
        stock: 8,
        image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=800&q=80',
        description: 'Minimalist lamp with warm LED light and matte finish.',
        category: 'Home'
    },
    {
        product_id: 104,
        name: 'Breeze Smartwatch',
        price: 8999,
        stock: 5,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
        description: 'Sleek smartwatch with health tracking and long battery life.',
        category: 'Electronics'
    },
    {
        product_id: 105,
        name: 'Evergreen Linen Jacket',
        price: 3999,
        stock: 20,
        image: 'https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=800&q=80',
        description: 'Smart casual jacket crafted from breathable linen fabrics.',
        category: 'Fashion'
    },
    {
        product_id: 106,
        name: 'Glow Beauty Serum',
        price: 1199,
        stock: 25,
        image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
        description: 'Daily face serum for balanced hydration and glow.',
        category: 'Beauty'
    },
    {
        product_id: 107,
        name: 'Orion Travel Backpack',
        price: 2499,
        stock: 18,
        image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80',
        description: 'Durable backpack with organizer pockets for daily carry.',
        category: 'Fashion'
    },
    {
        product_id: 108,
        name: 'Sage Kitchen Set',
        price: 2699,
        stock: 10,
        image: 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80',
        description: 'Stylish kitchen essentials set for modern homes.',
        category: 'Home'
    },
    {
        product_id: 109,
        name: 'Focus Study Journal',
        price: 499,
        stock: 40,
        image: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=800&q=80',
        description: 'Premium notebook set for planning and productivity.',
        category: 'Lifestyle'
    },
    {
        product_id: 110,
        name: 'Pure Comfort Hoodie',
        price: 2199,
        stock: 22,
        image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80',
        description: 'Soft hoodie with thermal lining for everyday comfort.',
        category: 'Fashion'
    }
];

async function getProducts() {
    const response = await fetch('/products');
    const products = await response.json();
    const uniqueProducts = dedupeProducts(Array.isArray(products) ? products : []);
    const initialProducts = uniqueProducts.length > 0 ? uniqueProducts : SAMPLE_PRODUCTS;
    allProducts = initialProducts.map(product => ({
        ...product,
        category: normalizeCategory(product.category || product.category_name || deriveCategory(product))
    }));

    const categories = getCategories(allProducts);
    renderCategories(categories);
    renderCategoryCards(categories);
    renderHeroCarousel(allProducts);
    renderProducts(allProducts);
    loadCart();
}

function normalizeCategory(category) {
    if (!category || typeof category !== 'string') return 'General';
    return category.trim() || 'General';
}

function deriveCategory(product) {
    const text = `${product.name ?? ''} ${product.description ?? ''}`.toLowerCase();
    if (/shirt|jacket|coat|jeans|dress|sneaker|shoe|bag/.test(text)) return 'Fashion';
    if (/phone|laptop|headphone|camera|charger|tablet|watch/.test(text)) return 'Electronics';
    if (/bed|sofa|lamp|decor|kitchen|cookware|bottle/.test(text)) return 'Home';
    if (/book|stationery|office|notebook|pen/.test(text)) return 'Lifestyle';
    if (/skincare|makeup|health|fitness|wellness|supplement/.test(text)) return 'Beauty';
    return 'Featured';
}

function loadCart() {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
        try {
            cart = JSON.parse(storedCart) || [];
        } catch (error) {
            cart = [];
        }
    } else {
        cart = [];
    }
    renderCart();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

function dedupeProducts(products) {
    const seen = new Set();
    return products.filter(product => {
        const key = `${product.name?.toLowerCase().trim() ?? ''}|${product.image ?? ''}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function getCategories(products) {
    const categories = new Set(['All']);
    products.forEach(product => categories.add(product.category || 'General'));
    return Array.from(categories);
}

function renderCategories(categories) {
    const list = document.getElementById('category-list');
    if (!list) return;
    list.innerHTML = categories
        .map(category => `<button class="category-pill ${category === selectedCategory ? 'active' : ''}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`)
        .join('');

    list.querySelectorAll('.category-pill').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });
}

function renderCategoryCards(categories) {
    const grid = document.getElementById('category-cards');
    if (!grid) return;
    grid.innerHTML = categories
        .map(category => `
            <button class="category-card ${category === selectedCategory ? 'active' : ''}" type="button" data-category="${escapeHtml(category)}">
                <div class="category-card__content">
                    <span class="category-card__label">${escapeHtml(category)}</span>
                    <span class="category-card__subtitle">Explore ${escapeHtml(category)}</span>
                </div>
            </button>
        `)
        .join('');

    grid.querySelectorAll('.category-card').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });
}

function renderHeroCarousel(products) {
    const carousel = document.getElementById('hero-carousel');
    if (!carousel) return;

    const slides = products.slice(0, 3);
    if (!slides.length) {
        carousel.innerHTML = '<div class="hero-carousel__empty">No featured products available.</div>';
        return;
    }

    heroCarouselIndex = 0;
    carousel.innerHTML = slides.map((product, index) => `
        <div class="hero-carousel__slide ${index === 0 ? 'active' : ''}" data-carousel-index="${index}">
            <img class="hero-carousel__image" src="${getCarouselImage(product)}" alt="${escapeHtml(product.name)}">
            <div class="hero-carousel__content">
                <span class="hero-carousel__category">${escapeHtml(product.category)}</span>
                <h3 class="hero-carousel__name">${escapeHtml(product.name)}</h3>
                <p class="hero-carousel__price">${product.price != null ? `₹${Number(product.price).toFixed(2)}` : 'Contact for price'}</p>
                <span class="hero-carousel__status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">${product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
            </div>
        </div>
    `).join('');

    if (heroCarouselInterval) {
        clearInterval(heroCarouselInterval);
    }
    heroCarouselInterval = setInterval(() => advanceHeroCarousel(slides.length), 5000);
}

function getCarouselImage(product) {
    if (product.image) {
        if (/^(https?:)?\/\//.test(product.image) || product.image.startsWith('/')) {
            return product.image;
        }
        return `/static/images/${encodeURIComponent(product.image)}`;
    }
    return 'https://via.placeholder.com/400x300?text=Featured';
}

function advanceHeroCarousel(length) {
    heroCarouselIndex = (heroCarouselIndex + 1) % length;
    document.querySelectorAll('.hero-carousel__slide').forEach((slide, index) => {
        slide.classList.toggle('active', index === heroCarouselIndex);
    });
}

function setCategory(category) {
    selectedCategory = category;
    renderCategories(getCategories(allProducts));
    renderCategoryCards(getCategories(allProducts));
    renderProducts(allProducts);
    initMotionAnimations();
}

function getFilteredProducts(products) {
    if (selectedCategory === 'All') return products;
    return products.filter(product => product.category === selectedCategory);
}

function renderProducts(products) {
    const filteredProducts = getFilteredProducts(products);
    const container = document.getElementById('products-container');
    const count = filteredProducts.length;

    document.getElementById('product-count').textContent = `${count} items`;
    document.getElementById('category-description').textContent = selectedCategory === 'All'
        ? 'Browse our top selections across categories.'
        : `Showing ${count} ${selectedCategory.toLowerCase()} products.`;

    if (!Array.isArray(filteredProducts) || filteredProducts.length === 0) {
        container.innerHTML = `<div class="empty-state">No products are available in this category yet.</div>`;
        initMotionAnimations();
        return;
    }

    container.innerHTML = filteredProducts.map(product => renderProductCard(product)).join('');
    attachCartHandlers(filteredProducts);
    initMotionAnimations();
}

function renderProductCard(product) {
    let imageUrl = 'https://via.placeholder.com/640x480?text=Product+Image';
    if (product.image) {
        if (/^(https?:)?\/\//.test(product.image) || product.image.startsWith('/')) {
            imageUrl = product.image;
        } else {
            imageUrl = `/static/images/${encodeURIComponent(product.image)}`;
        }
    }

    const description = product.description || 'A premium product selected for you.';
    const priceText = product.price != null ? `₹${Number(product.price).toFixed(2)}` : 'Price unavailable';

    return `
        <article class="card" data-product-id="${product.product_id}">
            <img class="card__image" src="${imageUrl}" alt="${escapeHtml(product.name)}">
            <div class="card__body">
                <span class="eyebrow">${escapeHtml(product.category)}</span>
                <h3 class="card__title">${escapeHtml(product.name)}</h3>
                <p class="card__price">${priceText}</p>
                <p class="card__description">${escapeHtml(description)}</p>
                <div class="card__meta">
                    <span>Stock: ${product.stock ?? 'N/A'}</span>
                    <button class="card__button" data-action="add-to-cart">Add to Cart</button>
                </div>
            </div>
        </article>
    `;
}

function attachCartHandlers(products) {
    const buttons = document.querySelectorAll('[data-action="add-to-cart"]');
    buttons.forEach(button => {
        button.addEventListener('click', event => {
            const card = event.target.closest('.card');
            const productId = card?.dataset.productId;
            const product = products.find(item => String(item.product_id) === productId);
            if (product) {
                addToCart(product);
            }
        });
    });
}

function addToCart(product) {
    const productPrice = product.price != null ? Number(product.price) : 0;
    const existingItem = cart.find(item => item.id === product.product_id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.product_id,
            name: product.name,
            price: productPrice,
            quantity: 1
        });
    }
    saveCart();
    notify(`Added ${product.name} to cart`);
}

function notify(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.className = 'toast-notification';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2200);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== Number(productId));
    saveCart();
}

function renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `<div class="cart-empty">Your cart is empty. Add a product to see it here.</div>`;
        updateCartCount();
        return;
    }

    let total = 0;
    const itemsHtml = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <strong>${escapeHtml(item.name)}</strong>
                    <span>₹${item.price.toFixed(2)} × ${item.quantity}</span>
                </div>
                <div class="cart-item-meta">
                    <span>Total: ₹${itemTotal.toFixed(2)}</span>
                    <button class="cart-remove" data-product-id="${item.id}">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="cart-items">${itemsHtml}</div>
        <div class="cart-summary">Grand total: ₹${total.toFixed(2)}</div>
    `;

    container.querySelectorAll('.cart-remove').forEach(button => {
        button.addEventListener('click', () => removeFromCart(button.dataset.productId));
    });

    updateCartCount();
}

function updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = count;
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function initMotionAnimations() {
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.animate-section, .category-card, .card').forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, observerRef) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observerRef.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.animate-section, .category-card, .card').forEach(el => {
        observer.observe(el);
    });
}

function scrollToProducts() {
    document.getElementById('products-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

getProducts();