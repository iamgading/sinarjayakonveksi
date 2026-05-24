document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    const state = {
        products: products,
        filteredProducts: [],
        filters: {
            search: '',
            category: 'all',
            price: 'all',
            priceMin: null,
            priceMax: null,
            materials: [],
            sizes: [],
            colors: [],
            rating: 'all',
            status: []
        },
        sort: 'newest',
        view: 'grid',
        currentPage: 1,
        itemsPerPage: 9
    };

    // --- DOM Elements ---
    const elements = {
        productGrid: document.getElementById('productGrid'),
        pagination: document.getElementById('pagination'),
        resultsCount: document.getElementById('resultsCount'),
        heroSearch: document.getElementById('heroSearch'),
        searchInput: document.getElementById('searchInput'),
        sortSelect: document.getElementById('sortSelect'),
        viewBtns: document.querySelectorAll('.view-btn'),
        filterToggle: document.getElementById('filterToggle'),
        filterSidebar: document.getElementById('filterSidebar'),
        closeFilter: document.getElementById('closeFilter'),
        filterOverlay: document.getElementById('filterOverlay'),
        resetFilters: document.getElementById('resetFilters'),
        applyFilters: document.getElementById('applyFilters'),
        activeFilters: document.getElementById('activeFilters'),
        categoryTree: document.getElementById('categoryTree'),
        materialCheckboxes: document.getElementById('materialCheckboxes'),
        sizeButtons: document.getElementById('sizeButtons'),
        colorSwatches: document.getElementById('colorSwatches'),
        priceMin: document.getElementById('priceMin'),
        priceMax: document.getElementById('priceMax'),
        applyPrice: document.getElementById('applyPrice'),
        countAll: document.getElementById('countAll'),
        cartBtn: document.getElementById('cartBtn'),
        cartCount: document.getElementById('cartCount'),
        cartSidebar: document.getElementById('cartSidebar'),
        closeCart: document.getElementById('closeCart'),
        cartOverlay: document.getElementById('cartOverlay'),
        cartItems: document.getElementById('cartItems'),
        cartTotal: document.getElementById('cartTotal'),
        checkoutBtn: document.getElementById('checkoutBtn'),
        backToTop: document.getElementById('backToTop')
    };

    // --- Initialization ---
    init();

    function init() {
        // Check URL params
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            state.filters.category = categoryParam;
        }

        populateFilters();
        applyFiltersAndRender();
        setupEventListeners();
        updateCartCount();
    }

    // --- Populate Filter Options ---
    function populateFilters() {
        // Product count for "All"
        if (elements.countAll) {
            elements.countAll.textContent = state.products.length;
        }

        // Category Tree
        if (elements.categoryTree) {
            elements.categoryTree.innerHTML = categories.map(cat => {
                const count = state.products.filter(p => p.category === cat.id).length;
                return `
                    <div class="category-group">
                        <label class="filter-radio">
                            <input type="radio" name="category" value="${cat.id}" ${state.filters.category === cat.id ? 'checked' : ''}>
                            <span class="radio-mark"></span>
                            <span class="category-parent"><i class="fas ${cat.icon}"></i> ${cat.name}</span>
                            <span class="count">${count}</span>
                        </label>
                    </div>
                `;
            }).join('');
        }

        // Materials
        if (elements.materialCheckboxes) {
            elements.materialCheckboxes.innerHTML = availableMaterials.map(m => `
                <label class="filter-checkbox">
                    <input type="checkbox" name="material" value="${m.id}">
                    <span class="check-mark"></span>
                    <span class="label-text">${m.name}</span>
                </label>
            `).join('');
        }

        // Sizes - Get unique sizes from products
        const allSizes = [...new Set(state.products.flatMap(p => p.sizes || []))];
        const commonSizes = ['S', 'M', 'L', 'XL', 'XXL', 'All Size'];
        const displaySizes = commonSizes.filter(s => allSizes.includes(s));

        if (elements.sizeButtons) {
            elements.sizeButtons.innerHTML = displaySizes.map(size =>
                `<button class="size-btn" data-size="${size}">${size}</button>`
            ).join('');
        }

        // Colors
        if (elements.colorSwatches) {
            elements.colorSwatches.innerHTML = availableColors.map(c =>
                `<div class="color-swatch" data-color="${c.id}" style="background: ${c.hex}; ${c.id === 'putih' ? 'border: 1px solid #ddd;' : ''}" title="${c.name}"></div>`
            ).join('');
        }
    }

    // --- Apply Filters ---
    function applyFiltersAndRender() {
        let result = state.products.filter(p => {
            // Search
            if (state.filters.search) {
                const term = state.filters.search.toLowerCase();
                const matchName = p.name.toLowerCase().includes(term);
                const matchDesc = (p.description || '').toLowerCase().includes(term);
                if (!matchName && !matchDesc) return false;
            }

            // Category
            if (state.filters.category !== 'all' && p.category !== state.filters.category) return false;

            // Price Range
            if (state.filters.price !== 'all') {
                if (state.filters.price === '0-50000' && p.bulkPrice >= 50000) return false;
                if (state.filters.price === '50000-100000' && (p.bulkPrice < 50000 || p.bulkPrice > 100000)) return false;
                if (state.filters.price === '100000-200000' && (p.bulkPrice < 100000 || p.bulkPrice > 200000)) return false;
                if (state.filters.price === '200000+' && p.bulkPrice < 200000) return false;
            }

            // Custom Price Range
            if (state.filters.priceMin !== null && p.bulkPrice < state.filters.priceMin) return false;
            if (state.filters.priceMax !== null && p.bulkPrice > state.filters.priceMax) return false;

            // Materials
            if (state.filters.materials.length > 0) {
                const productMaterials = p.materials || [];
                if (!state.filters.materials.some(m => productMaterials.includes(m))) return false;
            }

            // Sizes
            if (state.filters.sizes.length > 0) {
                const productSizes = p.sizes || [];
                if (!state.filters.sizes.some(s => productSizes.includes(s))) return false;
            }

            // Colors
            if (state.filters.colors.length > 0) {
                const productColors = p.colors || [];
                if (!state.filters.colors.some(c => productColors.includes(c))) return false;
            }

            // Rating
            if (state.filters.rating !== 'all') {
                const minRating = parseInt(state.filters.rating);
                const productRating = p.rating || 4; // Default rating
                if (productRating < minRating) return false;
            }

            // Status
            if (state.filters.status.length > 0) {
                // Ready Stock = hanya kaos, Pre-Order & Custom = semua produk
                const hasReady = state.filters.status.includes('ready');
                const hasPreorder = state.filters.status.includes('preorder');
                const hasCustom = state.filters.status.includes('custom');

                let statusMatch = false;
                if (hasReady && p.category === 'kaos') statusMatch = true;
                if (hasPreorder || hasCustom) statusMatch = true;
                if (!statusMatch) return false;
            }

            return true;
        });

        // Sort
        switch (state.sort) {
            case 'newest':
                result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'bestseller':
                result.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
                break;
            case 'price-low':
                result.sort((a, b) => a.bulkPrice - b.bulkPrice);
                break;
            case 'price-high':
                result.sort((a, b) => b.bulkPrice - a.bulkPrice);
                break;
            case 'rating':
                result.sort((a, b) => (b.rating || 4) - (a.rating || 4));
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        state.filteredProducts = result;
        state.currentPage = 1;
        renderProducts();
        renderPagination();
        updateActiveFiltersDisplay();
    }

    // --- Render Products ---
    function renderProducts() {
        const start = (state.currentPage - 1) * state.itemsPerPage;
        const end = start + state.itemsPerPage;
        const paginated = state.filteredProducts.slice(start, end);

        if (elements.resultsCount) elements.resultsCount.textContent = state.filteredProducts.length;

        if (paginated.length === 0) {
            elements.productGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Produk tidak ditemukan</h3>
                    <p>Coba sesuaikan filter atau kata kunci pencarian Anda.</p>
                </div>
            `;
            return;
        }

        elements.productGrid.innerHTML = paginated.map(p => {
            const rating = p.rating || (4 + Math.random()).toFixed(1);
            const soldCount = p.soldCount || Math.floor(Math.random() * 200 + 50);
            const colorVariants = (p.colors || []).slice(0, 5);
            const moreColors = (p.colors || []).length > 5 ? (p.colors.length - 5) : 0;

            return `
                <div class="product-card">
                    <div class="product-image">
                        <img src="${getProductImagePath(p.image)}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x300?text=${encodeURIComponent(p.name)}'">
                        
                        ${p.isBestSeller ? '<div class="product-badges"><span class="badge badge-bestseller">Best Seller</span></div>' : ''}
                        
                        <div class="product-image-overlay">
                            <div class="quick-actions">
                                <button class="quick-btn" onclick="quickView(${p.id})" title="Quick View">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="quick-btn" onclick="quickAddToCart(${p.id})" title="Add to Cart">
                                    <i class="fas fa-cart-plus"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="product-info">
                        <div class="product-category">${getCategoryName(p.category)}</div>
                        <h3 class="product-title">${p.name}</h3>
                        
                        <div class="product-rating">
                            <div class="stars">${generateStars(rating)}</div>
                            <span class="rating-text">(${rating}) ${soldCount} terjual</span>
                        </div>
                        
                        <div class="product-price">
                            <span class="price-current">${formatRupiah(p.bulkPrice)}</span>
                        </div>
                        
                        ${colorVariants.length > 0 ? `
                        <div class="product-variants">
                            <div class="variant-colors">
                                ${colorVariants.map(colorId => {
                const color = getColorInfo(colorId);
                return `<div class="variant-color" style="background: ${color.hex}" title="${color.name}"></div>`;
            }).join('')}
                            </div>
                            ${moreColors > 0 ? `<span class="variant-more">+${moreColors} warna</span>` : ''}
                        </div>
                        ` : ''}
                        
                        <div class="product-actions">
                            <button class="btn btn-cart" onclick="quickAddToCart(${p.id})">
                                <i class="fas fa-cart-plus"></i> Keranjang
                            </button>
                            <button class="btn btn-buy" onclick="buyNow(${p.id})">
                                Beli
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Apply view mode
        elements.productGrid.classList.toggle('list-view', state.view === 'list');
    }

    // --- Render Pagination ---
    function renderPagination() {
        const totalPages = Math.ceil(state.filteredProducts.length / state.itemsPerPage);
        if (totalPages <= 1) {
            elements.pagination.innerHTML = '';
            return;
        }

        let html = [];

        // Prev
        html.push(`<button class="page-btn" ${state.currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${state.currentPage - 1})"><i class="fas fa-chevron-left"></i></button>`);

        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= state.currentPage - 1 && i <= state.currentPage + 1)) {
                html.push(`<button class="page-btn ${i === state.currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`);
            } else if (i === state.currentPage - 2 || i === state.currentPage + 2) {
                html.push(`<span style="padding: 0 5px;">...</span>`);
            }
        }

        // Next
        html.push(`<button class="page-btn" ${state.currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${state.currentPage + 1})"><i class="fas fa-chevron-right"></i></button>`);

        elements.pagination.innerHTML = html.join('');
    }

    // --- Update Active Filters Display ---
    function updateActiveFiltersDisplay() {
        if (!elements.activeFilters) return;

        let tags = [];

        if (state.filters.category !== 'all') {
            const catName = getCategoryName(state.filters.category);
            tags.push(`<div class="filter-tag">${catName} <button onclick="clearFilter('category')">&times;</button></div>`);
        }

        if (state.filters.search) {
            tags.push(`<div class="filter-tag">"${state.filters.search}" <button onclick="clearFilter('search')">&times;</button></div>`);
        }

        if (state.filters.price !== 'all') {
            tags.push(`<div class="filter-tag">Harga: ${state.filters.price} <button onclick="clearFilter('price')">&times;</button></div>`);
        }

        state.filters.colors.forEach(c => {
            const color = getColorInfo(c);
            tags.push(`<div class="filter-tag">${color.name} <button onclick="clearColorFilter('${c}')">&times;</button></div>`);
        });

        state.filters.sizes.forEach(s => {
            tags.push(`<div class="filter-tag">Ukuran ${s} <button onclick="clearSizeFilter('${s}')">&times;</button></div>`);
        });

        elements.activeFilters.innerHTML = tags.join('');
    }

    // --- Helper Functions ---
    function getCategoryName(id) {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : id;
    }

    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    }

    function generateStars(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5 ? 1 : 0;
        const empty = 5 - full - half;
        return '<i class="fas fa-star"></i>'.repeat(full) +
            (half ? '<i class="fas fa-star-half-alt"></i>' : '') +
            '<i class="far fa-star"></i>'.repeat(empty);
    }

    // --- Global Functions ---
    window.goToPage = function (page) {
        state.currentPage = page;
        renderProducts();
        renderPagination();
        window.scrollTo({ top: 300, behavior: 'smooth' });
    };

    window.quickView = function (id) {
        window.location.href = `product-detail.html?id=${id}&nocache=` + new Date().getTime();
    };

    window.quickAddToCart = function (id) {
        const product = state.products.find(p => p.id === id);
        if (!product) return;

        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        const existing = cart.find(item => item.id === id);

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.bulkPrice,
                image: product.image,
                size: product.sizes ? product.sizes[0] : 'Standard',
                color: product.colors ? product.colors[0] : 'default',
                qty: 1
            });
        }

        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
        updateCartCount();
        showToast('Produk ditambahkan ke keranjang');
        // Tidak membuka sidebar - user bisa ke cart.html
    };

    window.buyNow = function (id) {
        quickAddToCart(id);
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 500);
    };

    window.clearFilter = function (type) {
        if (type === 'category') {
            state.filters.category = 'all';
            document.querySelector('input[name="category"][value="all"]').checked = true;
        } else if (type === 'search') {
            state.filters.search = '';
            elements.searchInput.value = '';
            elements.heroSearch.value = '';
        } else if (type === 'price') {
            state.filters.price = 'all';
            state.filters.priceMin = null;
            state.filters.priceMax = null;
            document.querySelector('input[name="price"][value="all"]').checked = true;
        }
        applyFiltersAndRender();
    };

    window.clearColorFilter = function (colorId) {
        state.filters.colors = state.filters.colors.filter(c => c !== colorId);
        const swatch = document.querySelector(`.color-swatch[data-color="${colorId}"]`);
        if (swatch) swatch.classList.remove('active');
        applyFiltersAndRender();
    };

    window.clearSizeFilter = function (size) {
        state.filters.sizes = state.filters.sizes.filter(s => s !== size);
        const btn = document.querySelector(`.size-btn[data-size="${size}"]`);
        if (btn) btn.classList.remove('active');
        applyFiltersAndRender();
    };

    // --- Cart Functions ---
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

        if (elements.cartCount) {
            elements.cartCount.textContent = totalItems;
        }

        // Toggle has-items class on cart button for gold styling
        const cartBtn = document.getElementById('cartBtn') || document.querySelector('.cart-btn');
        if (cartBtn) {
            if (totalItems > 0) {
                cartBtn.classList.add('has-items');
            } else {
                cartBtn.classList.remove('has-items');
            }
        }

        renderCartItems();
    }

    function renderCartItems() {
        const cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        if (!elements.cartItems) return;

        if (cart.length === 0) {
            elements.cartItems.innerHTML = '<p style="text-align:center; padding: 30px; color: #888;">Keranjang kosong</p>';
            if (elements.cartTotal) elements.cartTotal.textContent = formatRupiah(0);
            return;
        }

        elements.cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <img src="images/products/${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/80'">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${formatRupiah(item.price)} x ${item.qty}</div>
                </div>
                <button class="remove-item" onclick="removeCartItem(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (elements.cartTotal) elements.cartTotal.textContent = formatRupiah(total);
    }

    window.removeCartItem = function (index) {
        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        cart.splice(index, 1);
        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
        updateCartCount();
    };

    function openCart() {
        if (elements.cartSidebar) elements.cartSidebar.classList.add('active');
        if (elements.cartOverlay) elements.cartOverlay.classList.add('active');
    }

    function closeCart() {
        if (elements.cartSidebar) elements.cartSidebar.classList.remove('active');
        if (elements.cartOverlay) elements.cartOverlay.classList.remove('active');
    }

    function showToast(msg) {
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            toast.style.display = 'flex';
            toast.innerHTML = '<i class="fas fa-check-circle"></i><span id="toastMessage"></span>';
            document.body.appendChild(toast);
        }

        const toastMsg = toast.querySelector('#toastMessage');
        if (toastMsg) toastMsg.textContent = msg;

        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // Search
        if (elements.heroSearch) {
            elements.heroSearch.addEventListener('input', (e) => {
                state.filters.search = e.target.value;
                if (elements.searchInput) elements.searchInput.value = e.target.value;
                applyFiltersAndRender();
            });
        }

        if (elements.searchInput) {
            elements.searchInput.addEventListener('input', (e) => {
                state.filters.search = e.target.value;
                if (elements.heroSearch) elements.heroSearch.value = e.target.value;
                applyFiltersAndRender();
            });
        }

        // Sort
        if (elements.sortSelect) {
            elements.sortSelect.addEventListener('change', (e) => {
                state.sort = e.target.value;
                applyFiltersAndRender();
            });
        }

        // View Toggle
        elements.viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.viewBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.view = btn.dataset.view;
                elements.productGrid.classList.toggle('list-view', state.view === 'list');
            });
        });

        // Filter Sidebar Toggle
        if (elements.filterToggle) {
            elements.filterToggle.addEventListener('click', () => {
                elements.filterSidebar.classList.add('active');
                elements.filterOverlay.classList.add('active');
            });
        }

        if (elements.closeFilter) {
            elements.closeFilter.addEventListener('click', () => {
                elements.filterSidebar.classList.remove('active');
                elements.filterOverlay.classList.remove('active');
            });
        }

        if (elements.filterOverlay) {
            elements.filterOverlay.addEventListener('click', () => {
                elements.filterSidebar.classList.remove('active');
                elements.filterOverlay.classList.remove('active');
            });
        }

        // Category Radio
        document.querySelectorAll('input[name="category"]').forEach(input => {
            input.addEventListener('change', (e) => {
                state.filters.category = e.target.value;
                applyFiltersAndRender();
            });
        });

        // Price Radio
        document.querySelectorAll('input[name="price"]').forEach(input => {
            input.addEventListener('change', (e) => {
                state.filters.price = e.target.value;
                state.filters.priceMin = null;
                state.filters.priceMax = null;
                applyFiltersAndRender();
            });
        });

        // Custom Price
        if (elements.applyPrice) {
            elements.applyPrice.addEventListener('click', () => {
                const min = elements.priceMin.value ? parseInt(elements.priceMin.value) : null;
                const max = elements.priceMax.value ? parseInt(elements.priceMax.value) : null;
                state.filters.price = 'all';
                state.filters.priceMin = min;
                state.filters.priceMax = max;
                document.querySelectorAll('input[name="price"]').forEach(r => r.checked = (r.value === 'all'));
                applyFiltersAndRender();
            });
        }

        // Material Checkboxes
        document.addEventListener('change', (e) => {
            if (e.target.matches('input[name="material"]')) {
                const checked = Array.from(document.querySelectorAll('input[name="material"]:checked')).map(cb => cb.value);
                state.filters.materials = checked;
                applyFiltersAndRender();
            }
        });

        // Size Buttons
        if (elements.sizeButtons) {
            elements.sizeButtons.addEventListener('click', (e) => {
                if (e.target.classList.contains('size-btn')) {
                    e.target.classList.toggle('active');
                    const size = e.target.dataset.size;
                    if (state.filters.sizes.includes(size)) {
                        state.filters.sizes = state.filters.sizes.filter(s => s !== size);
                    } else {
                        state.filters.sizes.push(size);
                    }
                    applyFiltersAndRender();
                }
            });
        }

        // Color Swatches
        if (elements.colorSwatches) {
            elements.colorSwatches.addEventListener('click', (e) => {
                if (e.target.classList.contains('color-swatch')) {
                    e.target.classList.toggle('active');
                    const color = e.target.dataset.color;
                    if (state.filters.colors.includes(color)) {
                        state.filters.colors = state.filters.colors.filter(c => c !== color);
                    } else {
                        state.filters.colors.push(color);
                    }
                    applyFiltersAndRender();
                }
            });
        }

        // Rating Radio
        document.querySelectorAll('input[name="rating"]').forEach(input => {
            input.addEventListener('change', (e) => {
                state.filters.rating = e.target.value;
                applyFiltersAndRender();
            });
        });

        // Status Checkboxes
        document.querySelectorAll('input[name="status"]').forEach(input => {
            input.addEventListener('change', () => {
                const checked = Array.from(document.querySelectorAll('input[name="status"]:checked')).map(cb => cb.value);
                state.filters.status = checked;
                applyFiltersAndRender();
            });
        });

        // Reset Filters
        if (elements.resetFilters) {
            elements.resetFilters.addEventListener('click', () => {
                state.filters = {
                    search: '',
                    category: 'all',
                    price: 'all',
                    priceMin: null,
                    priceMax: null,
                    materials: [],
                    sizes: [],
                    colors: [],
                    rating: 'all',
                    status: []
                };

                // Reset UI
                if (elements.searchInput) elements.searchInput.value = '';
                if (elements.heroSearch) elements.heroSearch.value = '';
                if (elements.priceMin) elements.priceMin.value = '';
                if (elements.priceMax) elements.priceMax.value = '';
                document.querySelector('input[name="category"][value="all"]').checked = true;
                document.querySelector('input[name="price"][value="all"]').checked = true;
                document.querySelector('input[name="rating"][value="all"]').checked = true;
                document.querySelectorAll('input[name="material"]').forEach(cb => cb.checked = false);
                document.querySelectorAll('input[name="status"]').forEach(cb => cb.checked = false);
                document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
                document.querySelectorAll('.color-swatch').forEach(sw => sw.classList.remove('active'));

                applyFiltersAndRender();
            });
        }

        // Apply Filters Button (for mobile drawer)
        if (elements.applyFilters) {
            elements.applyFilters.addEventListener('click', () => {
                elements.filterSidebar.classList.remove('active');
                elements.filterOverlay.classList.remove('active');
            });
        }

        // Cart - Redirect to cart page
        if (elements.cartBtn) {
            elements.cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'cart.html';
            });
        }
        if (elements.checkoutBtn) {
            elements.checkoutBtn.addEventListener('click', () => {
                window.location.href = 'cart.html';
            });
        }

        // Back to top
        if (elements.backToTop) {
            window.addEventListener('scroll', () => {
                elements.backToTop.classList.toggle('active', window.scrollY > 300);
            });
            elements.backToTop.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        // Collapsible filter sections
        document.querySelectorAll('.filter-section-header').forEach(header => {
            header.addEventListener('click', () => {
                const toggleId = header.dataset.toggle;
                const body = document.getElementById(toggleId);
                if (body) {
                    header.classList.toggle('collapsed');
                    body.classList.toggle('collapsed');
                }
            });
        });

        // --- Navbar Scroll Logic (Added for Sticky Header) ---
        const navbar = document.getElementById('navbar');
        if (navbar) {
            const scrollHandler = () => {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            };
            // Init
            scrollHandler();
            // Listen
            window.addEventListener('scroll', scrollHandler);
        }
    }
});
