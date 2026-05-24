document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    const state = {
        products: products, // Imported from data.js
        filteredProducts: [],
        filters: {
            category: 'all',
            search: '',
            priceMin: null,
            priceMax: null,
            status: []
        },
        sortBy: 'default',
        currentPage: 1,
        itemsPerPage: 9
    };

    // --- DOM Elements ---
    const elements = {
        productGrid: document.getElementById('productGrid'),
        searchInput: document.getElementById('searchInput'),
        categoryInputs: document.querySelectorAll('input[name="category"]'),
        priceMin: document.getElementById('priceMin'),
        priceMax: document.getElementById('priceMax'),
        applyPriceBtn: document.getElementById('applyPrice'),
        statusInputs: document.querySelectorAll('input[name="status"]'),
        sortSelect: document.getElementById('sortSelect'),
        pagination: document.getElementById('pagination'),
        resultsCount: document.getElementById('resultsCount'),
        resetFiltersBtn: document.getElementById('resetFilters'),
        mobileFilterToggle: document.getElementById('mobileFilterToggle'),
        filterSidebar: document.getElementById('filterSidebar'),
        activeFilters: document.getElementById('activeFilters'),
        cartBtn: document.getElementById('cartBtn'),
        cartCount: document.getElementById('cartCount'),
        cartSidebar: document.getElementById('cartSidebar'),
        closeCart: document.getElementById('closeCart'),
        cartOverlay: document.getElementById('cartOverlay'),
        cartItems: document.getElementById('cartItems'),
        cartTotal: document.getElementById('cartTotal'),
        checkoutBtn: document.getElementById('checkoutBtn')
    };

    // --- Initialization ---
    init();

    function init() {
        // Check URL params for category
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');

        if (categoryParam) {
            state.filters.category = categoryParam;
            // Update UI checkbox
            const radio = document.querySelector(`input[name="category"][value="${categoryParam}"]`);
            if (radio) radio.checked = true;
        }

        applyFilters();
        setupEventListeners();
        updateCartCount();
    }

    // --- Core Logic ---
    function applyFilters() {
        let result = state.products.filter(p => {
            // Category Filter
            if (state.filters.category !== 'all' && p.category !== state.filters.category) return false;

            // Search Filter
            if (state.filters.search) {
                const term = state.filters.search.toLowerCase();
                const matchName = p.name.toLowerCase().includes(term);
                const matchDesc = p.description.toLowerCase().includes(term);
                if (!matchName && !matchDesc) return false;
            }

            // Price Filter
            if (state.filters.priceMin !== null && p.price < state.filters.priceMin) return false;
            if (state.filters.priceMax !== null && p.price > state.filters.priceMax) return false;

            // Status Filter (Simulation since data.js doesn't have explicit status fields yet)
            // If status selected, just pass for now or logic can be added if data has properties
            if (state.filters.status.length > 0) {
                // Logic placeholder: e.g. p.isReadyStock, p.isCustom
            }

            return true;
        });

        // Sorting
        if (state.sortBy === 'price-low') {
            result.sort((a, b) => a.price - b.price);
        } else if (state.sortBy === 'price-high') {
            result.sort((a, b) => b.price - a.price);
        } else if (state.sortBy === 'name') {
            result.sort((a, b) => a.name.localeCompare(b.name));
        }
        // 'newest' and 'default' rely on original ID order (assuming higher ID = newer)
        else if (state.sortBy === 'newest') {
            result.sort((a, b) => b.id - a.id);
        }

        state.filteredProducts = result;
        state.currentPage = 1; // Reset to page 1 on filter change
        renderProducts();
        renderPagination();
        updateActiveFiltersUI();
    }

    // --- Rendering ---
    function renderProducts() {
        const start = (state.currentPage - 1) * state.itemsPerPage;
        const end = start + state.itemsPerPage;
        const paginatedProducts = state.filteredProducts.slice(start, end);

        if (elements.resultsCount) elements.resultsCount.textContent = state.filteredProducts.length;

        if (paginatedProducts.length === 0) {
            elements.productGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Produk tidak ditemukan</h3>
                    <p>Coba sesuaikan filter atau kata kunci pencarian Anda.</p>
                </div>
            `;
            return;
        }

        elements.productGrid.innerHTML = paginatedProducts.map(p => `
            <div class="product-card">
                <div class="product-image">
                    <img src="images/products/${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x300?text=${encodeURIComponent(p.name)}'">
                    <div class="product-image-overlay">
                        <button class="view-btn" onclick="window.location.href='product-detail.html?id=${p.id}'">
                            <i class="fas fa-eye"></i> Detail
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${getCategoryName(p.category)}</div>
                    <h3 class="product-title">${p.name}</h3>
                    <div class="product-price">${formatRupiah(p.price)}</div>
                    <button class="add-cart-btn" onclick="quickAddToCart(${p.id})">
                        <i class="fas fa-cart-plus"></i> Tambah
                    </button>
                </div>
            </div>
        `).join('');
    }

    function renderPagination() {
        const totalPages = Math.ceil(state.filteredProducts.length / state.itemsPerPage);

        let html = '';
        if (totalPages > 1) {
            // Prev
            html += `<button class="page-btn" ${state.currentPage === 1 ? 'disabled' : ''} onclick="changePage(${state.currentPage - 1})"><i class="fas fa-chevron-left"></i></button>`;

            // Numbers
            for (let i = 1; i <= totalPages; i++) {
                if (i === 1 || i === totalPages || (i >= state.currentPage - 1 && i <= state.currentPage + 1)) {
                    html += `<button class="page-btn ${i === state.currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
                } else if (i === state.currentPage - 2 || i === state.currentPage + 2) {
                    html += `<span style="padding: 10px;">...</span>`;
                }
            }

            // Next
            html += `<button class="page-btn" ${state.currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${state.currentPage + 1})"><i class="fas fa-chevron-right"></i></button>`;
        }

        elements.pagination.innerHTML = html;
    }

    function updateActiveFiltersUI() {
        if (!elements.activeFilters) return;

        let tags = [];

        if (state.filters.category !== 'all') {
            const catName = getCategoryName(state.filters.category);
            tags.push(createFilterTag(catName, () => {
                state.filters.category = 'all';
                document.querySelector('input[name="category"][value="all"]').checked = true;
                applyFilters();
            }));
        }

        if (state.filters.search) {
            tags.push(createFilterTag(`"${state.filters.search}"`, () => {
                state.filters.search = '';
                elements.searchInput.value = '';
                applyFilters();
            }));
        }

        if (state.filters.priceMin || state.filters.priceMax) {
            const min = state.filters.priceMin ? formatRupiah(state.filters.priceMin) : '0';
            const max = state.filters.priceMax ? formatRupiah(state.filters.priceMax) : '∞';
            tags.push(createFilterTag(`${min} - ${max}`, () => {
                state.filters.priceMin = null;
                state.filters.priceMax = null;
                elements.priceMin.value = '';
                elements.priceMax.value = '';
                applyFilters();
            }));
        }

        elements.activeFilters.innerHTML = tags.join('');
    }

    function createFilterTag(label, action) {
        // We'll use event delegation for clicks on the parent activeFilters usually, 
        // but for string template generation simple onclick is tricky without exposure.
        // Instead, we render the HTML and attach events doesn't work easily with .innerHTML re-render.
        // So we expose a global helper for the close button.
        window.removeFilterTag = action;

        // However, passing a function to window variable is messy for multiple tags.
        // Let's just create HTML strings and we handle clearing differently or use simple ID logic.
        // For simplicity in this vanilla JS, let's just show HTML and handle clear all via Reset.
        // Or better: clear specific filter logic is handled by clicking the 'x' button which triggers a global function.

        // Refined approach: Just return string. We will handle removals manually via "Reset" 
        // or re-implement logic if specific tag removal is critical.
        // For now, let's stick to simple HTML string.
        return `
            <div class="filter-tag">
                <span>${label}</span>
            </div>
        `;
    }

    // --- Helper Functions ---
    window.changePage = function (page) {
        state.currentPage = page;
        renderProducts();
        renderPagination();
        elements.productGrid.scrollIntoView({ behavior: 'smooth' });
    };

    window.getCategoryName = function (id) {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : id;
    };

    window.formatRupiah = function (price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    window.quickAddToCart = function (id) {
        // Simple add to cart for logic consistency with app.js
        const product = state.products.find(p => p.id === id);
        if (!product) return;

        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        const existingItem = cart.find(item => item.id === id); // Basic match without size/color details for quick add

        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                size: product.sizes[0], // Default
                color: 'Hitam', // Default
                qty: 1
            });
        }

        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
        updateCartCount();
        showToast('Produk ditambahkan ke keranjang');
        // Sidebar removed - user can go to cart.html to view cart
    };

    // Re-implement basic cart logic just for this page to function standalone
    function updateCartCount() {
        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

        if (elements.cartCount) elements.cartCount.textContent = totalItems;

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
        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        if (!elements.cartItems) return;

        if (cart.length === 0) {
            elements.cartItems.innerHTML = '<p style="text-align:center; padding:20px;">Keranjang kosong</p>';
            if (elements.cartTotal) elements.cartTotal.innerText = formatRupiah(0);
            return;
        }

        elements.cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <img src="images/products/${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/80'">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${formatRupiah(item.price)} x ${item.qty}</div>
                </div>
                <button class="remove-item" onclick="removeItem(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (elements.cartTotal) elements.cartTotal.innerText = formatRupiah(total);
    }

    window.removeItem = function (index) {
        let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
        cart.splice(index, 1);
        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
        updateCartCount();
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
        if (toastMsg) toastMsg.textContent = msg; // standardize to textContent

        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // --- Events ---
    function setupEventListeners() {
        // Search
        elements.searchInput.addEventListener('input', (e) => {
            state.filters.search = e.target.value;
            applyFilters();
        });

        // Category
        elements.categoryInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                state.filters.category = e.target.value;
                applyFilters();
            });
        });

        // Price
        elements.applyPriceBtn.addEventListener('click', () => {
            const min = elements.priceMin.value ? parseInt(elements.priceMin.value) : null;
            const max = elements.priceMax.value ? parseInt(elements.priceMax.value) : null;
            state.filters.priceMin = min;
            state.filters.priceMax = max;
            applyFilters();
        });

        // Status
        elements.statusInputs.forEach(input => {
            input.addEventListener('change', () => {
                const checked = Array.from(elements.statusInputs)
                    .filter(i => i.checked)
                    .map(i => i.value);
                state.filters.status = checked;
                applyFilters();
            });
        });

        // Sort
        elements.sortSelect.addEventListener('change', (e) => {
            state.sortBy = e.target.value;
            applyFilters();
        });

        // Reset
        elements.resetFiltersBtn.addEventListener('click', () => {
            state.filters = {
                category: 'all',
                search: '',
                priceMin: null,
                priceMax: null,
                status: []
            };

            // Reset Inputs
            elements.searchInput.value = '';
            document.querySelector('input[name="category"][value="all"]').checked = true;
            elements.priceMin.value = '';
            elements.priceMax.value = '';
            elements.statusInputs.forEach(i => i.checked = false);
            elements.sortSelect.value = 'default';
            state.sortBy = 'default';

            applyFilters();
        });

        // Mobile Sidebar
        if (elements.mobileFilterToggle) {
            elements.mobileFilterToggle.addEventListener('click', () => {
                elements.filterSidebar.classList.add('active');
            });
        }

        // Click outside to close sidebar (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 &&
                !elements.filterSidebar.contains(e.target) &&
                !elements.mobileFilterToggle.contains(e.target) &&
                elements.filterSidebar.classList.contains('active')) {
                elements.filterSidebar.classList.remove('active');
            }
        });

        // Cart - Redirect to cart page
        if (elements.cartBtn) {
            elements.cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'cart.html';
            });
        }
        // Checkout button redirect
        if (elements.checkoutBtn) elements.checkoutBtn.addEventListener('click', () => {
            window.location.href = 'cart.html';
        });
    }
});
