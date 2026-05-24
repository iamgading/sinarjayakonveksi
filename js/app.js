document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    const state = {
        products: products, // imported from data.js
        cart: JSON.parse(localStorage.getItem('sinarJayaCart')) || [],
        filter: 'all',
        sortBy: 'default',
        searchQuery: ''
    };

    // --- DOM Elements ---
    const elements = {
        productGrid: document.getElementById('productGrid'),
        mainProductsContainer: document.getElementById('mainProductsContainer'),
        cartBtn: document.getElementById('cartBtn'),
        cartCount: document.getElementById('cartCount'),
        cartSidebar: document.getElementById('cartSidebar'),
        closeCart: document.getElementById('closeCart'),
        cartOverlay: document.getElementById('cartOverlay'),
        cartItems: document.getElementById('cartItems'),
        cartTotal: document.getElementById('cartTotal'),
        checkoutBtn: document.getElementById('checkoutBtn'),
        searchInput: document.getElementById('searchInput'),
        filterBtns: document.querySelectorAll('.filter-btn'),
        sortSelect: document.getElementById('sortSelect'),
        modal: document.getElementById('productModal'),
        modalBody: document.getElementById('modalBody'),
        modalClose: document.getElementById('modalClose'),
        orderModal: document.getElementById('orderModal'),
        orderModalClose: document.getElementById('orderModalClose'),
        orderForm: document.getElementById('orderForm'),
        orderSummary: document.getElementById('orderSummary'),
        cancelOrder: document.getElementById('cancelOrder'),
        navbar: document.getElementById('navbar'),
        navMenu: document.getElementById('navMenu'),
        hamburger: document.getElementById('hamburger'),
        preloader: document.getElementById('preloader'),
        backToTop: document.getElementById('backToTop'),
        toast: document.getElementById('toast'),
        toastMessage: document.getElementById('toastMessage'),
        contactForm: document.getElementById('contactForm')
    };

    // --- Initialization ---
    init();

    function init() {
        // Remove preloader
        if (elements.preloader) {
            setTimeout(() => {
                elements.preloader.style.opacity = '0';
                setTimeout(() => {
                    elements.preloader.style.display = 'none';
                }, 300); // Reduced from 500
            }, 200); // Reduced from 1000
        }

        // Check for URL parameters for filtering
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            state.filter = categoryParam;
            // Update active button if exists
            if (elements.filterBtns) {
                elements.filterBtns.forEach(btn => {
                    if (btn.getAttribute('data-category') === categoryParam) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        }

        // Initialize Scroll Reveal
        initScrollReveal();

        initScrollReveal();

        // Render content
        renderMainProducts();
        renderProducts();
        updateCartUI();
        setupEventListeners();
    }

    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.hero-content, .section-header, .about-image, .about-text, .category-card');

        // Add reveal class initially to hide them
        revealElements.forEach(el => el.classList.add('reveal'));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        });

        revealElements.forEach(el => observer.observe(el));
    }

    // --- Rendering Functions ---
    function renderMainProducts() {
        if (!elements.mainProductsContainer) return;

        elements.mainProductsContainer.innerHTML = categories.map(cat => {
            const catProducts = products.filter(p => p.category === cat.id);
            if (catProducts.length === 0) return '';

            return `
                <div class="category-section" style="margin-bottom: 60px;">
                    <h2 class="category-title-main">${cat.name}</h2>
                    <div class="product-grid-main">
                        ${catProducts.map(p => `
                            <div class="product-item-main">
                                <div class="p-image-main">
                                    <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/300x300?text=${p.name}';">
                                </div>
                                <div class="p-info-main">
                                    <h3 class="p-name-main">${p.name}</h3>
                                    <p class="p-spec-main">${p.sizeRange} | Min. Order ${p.minOrder} pcs</p>
                                    <div class="p-prices-main">
                                        <p class="p-unit-price-main">Harga Satuan: Rp ${p.unitPrice.toLocaleString('id-ID')}</p>
                                        <p class="p-bulk-price-main">Harga Grosir (12+ pcs): Rp ${p.bulkPrice.toLocaleString('id-ID')}</p>
                                    </div>
                                    <button class="btn-wa-main" onclick="consultWA('${p.name}')">
                                        <i class="fab fa-whatsapp"></i> Konsultasikan
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');

        initScrollReveal();
    }

    window.consultWA = function (productName) {
        const message = `Halo Sinar Jaya Konveksi, saya tertarik dengan produk ${productName}. Bisa bantu informasi detailnya?`;
        const waUrl = `https://wa.me/6289682527190?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    };

    function renderProducts() {
        if (!elements.productGrid) return;

        let filtered = state.products.filter(p => {
            const matchesCategory = state.filter === 'all' || p.category === state.filter;
            const matchesSearch = p.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                p.description.toLowerCase().includes(state.searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });

        // Sorting
        if (state.sortBy === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (state.sortBy === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (state.sortBy === 'name') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        if (filtered.length === 0) {
            elements.productGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 50px;">
                    <i class="fas fa-search" style="font-size: 3rem; color: #ddd; margin-bottom: 20px;"></i>
                    <h3>Produk tidak ditemukan</h3>
                    <p>Coba kata kunci lain atau ubah filter kategori.</p>
                </div>
            `;
            return;
        }

        elements.productGrid.innerHTML = filtered.map(p => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/300x300?text=Produk';">
                    <div class="product-image-overlay">
                        <button class="view-btn" onclick="openProductModal(${p.id})">
                            <i class="fas fa-eye"></i> Detail
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${getCategoryName(p.category)}</div>
                    <h3 class="product-title">${p.name}</h3>
                    <div class="product-price">${formatRupiah(p.bulkPrice)}</div>
                    <button class="add-cart-btn" onclick="addToCart(${p.id})">
                        <i class="fas fa-cart-plus"></i> Tambah ke Keranjang
                    </button>
                </div>
            </div>
        `).join('');
    }

    // --- Helper Functions ---
    function getCategoryName(id) {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : id;
    }

    window.formatRupiah = function (price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    // --- Event Listeners ---
    function setupEventListeners() {
        // Sticky Navbar Logic
        if (elements.navbar) {
            // Universal Navbar Behavior
            const scrollHandler = () => {
                if (window.scrollY > 50) {
                    elements.navbar.classList.add('scrolled');
                } else {
                    elements.navbar.classList.remove('scrolled');
                }
            };

            // Apply immediately to handle refresh position
            scrollHandler();

            // Add listener
            window.addEventListener('scroll', scrollHandler);
        } else {
            console.warn('Navbar element not found');
        }

        // Back to Top Scroll Logic (Independent)
        if (elements.backToTop) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 300) {
                    elements.backToTop.classList.add('active');
                } else {
                    elements.backToTop.classList.remove('active');
                }
            });
        }

        // Back to top
        if (elements.backToTop) {
            elements.backToTop.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        // Mobile Menu
        if (elements.hamburger) {
            elements.hamburger.addEventListener('click', () => {
                elements.hamburger.classList.toggle('active');
                elements.navMenu.classList.toggle('active');
            });
        }

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                if (elements.hamburger) elements.hamburger.classList.remove('active');
                if (elements.navMenu) elements.navMenu.classList.remove('active');
            });
        });

        // Cart
        // Cart - Redirect to separate page
        if (elements.cartBtn) {
            elements.cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'cart.html';
            });
        }
        // Sidebar event listeners removed/disabled
        if (elements.closeCart) elements.closeCart.addEventListener('click', closeCart);
        if (elements.cartOverlay) elements.cartOverlay.addEventListener('click', closeCart);

        // Filter Buttons
        if (elements.filterBtns) {
            elements.filterBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // Check if we are on the products page
                    if (window.location.pathname.includes('products.html')) {
                        elements.filterBtns.forEach(b => b.classList.remove('active'));
                        e.target.classList.add('active');
                        state.filter = e.target.getAttribute('data-category');
                        renderProducts();
                    } else {
                        // Redirect if clicked on another page, though usually these are on the products page
                        window.location.href = `products.html?category=${e.target.getAttribute('data-category')}`;
                    }
                });
            });
        }

        // Search
        if (elements.searchInput) {
            elements.searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value;
                renderProducts();
            });
        }

        // Sort
        if (elements.sortSelect) {
            elements.sortSelect.addEventListener('change', (e) => {
                state.sortBy = e.target.value;
                renderProducts();
            });
        }

        // Modals
        if (elements.modalClose) {
            elements.modalClose.addEventListener('click', () => {
                elements.modal.classList.remove('active');
            });
        }

        if (elements.modal) {
            elements.modal.addEventListener('click', (e) => {
                if (e.target === elements.modal) elements.modal.classList.remove('active');
            });
        }

        if (elements.orderModalClose) {
            elements.orderModalClose.addEventListener('click', () => {
                elements.orderModal.classList.remove('active');
            });
        }

        if (elements.cancelOrder) {
            elements.cancelOrder.addEventListener('click', () => {
                elements.orderModal.classList.remove('active');
            });
        }

        if (elements.checkoutBtn) elements.checkoutBtn.addEventListener('click', openOrderModal);

        // Order Form
        if (elements.orderForm) elements.orderForm.addEventListener('submit', handleOrderSubmit);

        // Contact Form
        if (elements.contactForm) {
            elements.contactForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const formData = new FormData(elements.contactForm);
                const name = formData.get('name');
                const phone = formData.get('phone');
                const text = formData.get('message');

                if (!name || !phone || !text) {
                    showToast('Mohon lengkapi semua kolom!');
                    return;
                }

                const message = `Assalamualaikum Sinar Jaya Konveksi, perkenalkan saya ${name} (${phone}).\n\n${text}`;
                const waUrl = `https://wa.me/6289682527190?text=${encodeURIComponent(message)}`;

                window.open(waUrl, '_blank');
                elements.contactForm.reset();
                showToast('Membuka WhatsApp...');
            });
        }
    }

    // --- Global Functions (exposed for inline onclick) ---
    window.filterByCategory = function (catId) {
        // Simple redirect
        window.location.href = `products.html?category=${catId}`;
    };

    window.openProductModal = function (id) {
        const product = state.products.find(p => p.id === id);
        if (!product || !elements.modal) return;

        elements.modalBody.innerHTML = `
            <div class="product-detail-layout">
                <div class="detail-image">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/500x500?text=Sinar+Jaya'">
                </div>
                <div class="detail-info">
                    <span class="section-badge">${getCategoryName(product.category)}</span>
                    <h2>${product.name}</h2>
                    <div class="detail-prices" style="margin-bottom: 15px;">
                        <div style="font-size: 0.9rem; color: #666;">Satuan: ${formatRupiah(product.unitPrice)}</div>
                        <div style="font-size: 1.3rem; font-weight: 800; color: var(--primary);">Grosir (12+): ${formatRupiah(product.bulkPrice)}</div>
                    </div>
                    <p class="detail-desc">${product.description}</p>
                    
                    <div class="detail-meta">
                        <div class="meta-item">
                            <span class="meta-label">Bahan:</span>
                            <span>${product.material}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-label">Ukuran:</span>
                            <span>${product.sizeRange || (product.sizes ? product.sizes.join(', ') : 'S-3XL')}</span>
                        </div>
                    </div>

                    <div class="form-group">
                         <label for="modalQty">Jumlah:</label>
                         <input type="number" id="modalQty" value="1" min="1" style="width: 80px; margin-bottom: 15px;">
                    </div>

                    <button class="btn btn-primary" onclick="addToCartFromModal(${product.id})">
                        <i class="fas fa-cart-plus"></i> Tambah ke Keranjang
                    </button>
                </div>
            </div>
        `;

        elements.modal.classList.add('active');
    };

    window.addToCartFromModal = function (id) {
        const qtyInput = document.getElementById('modalQty');
        const qty = qtyInput ? parseInt(qtyInput.value) : 1;
        addToCart(id, qty);
        if (elements.modal) elements.modal.classList.remove('active');
    };

    window.addToCart = function (id, qty = 1) {
        const product = state.products.find(p => p.id === id);
        const existingItem = state.cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.qty += qty;
            existingItem.price = existingItem.qty >= 12 ? product.bulkPrice : product.unitPrice;
        } else {
            state.cart.push({
                ...product,
                qty: qty,
                price: qty >= 12 ? product.bulkPrice : product.unitPrice
            });
        }

        saveCart();
        updateCartUI();
        showToast(`"${product.name}" ditambahkan ke keranjang`);
        openCart();
    };

    window.removeFromCart = function (id) {
        state.cart = state.cart.filter(item => item.id !== id);
        saveCart();
        updateCartUI();
    };

    window.updateQty = function (id, change) {
        const item = state.cart.find(item => item.id === id);
        if (item) {
            item.qty += change;
            if (item.qty < 1) item.qty = 1;

            // Re-find product to get current pricing
            const originalProduct = products.find(p => p.id === id);
            if (originalProduct) {
                item.price = item.qty >= 12 ? originalProduct.bulkPrice : originalProduct.unitPrice;
            }

            saveCart();
            updateCartUI();
        }
    };

    function saveCart() {
        localStorage.setItem('sinarJayaCart', JSON.stringify(state.cart));
    }

    function openCart() {
        if (!elements.cartSidebar) return;
        elements.cartSidebar.classList.add('active');
        elements.cartOverlay.classList.add('active');
    }

    function closeCart() {
        if (!elements.cartSidebar) return;
        elements.cartSidebar.classList.remove('active');
        elements.cartOverlay.classList.remove('active');
    }

    function updateCartUI() {
        if (!elements.cartCount) return;

        elements.cartCount.textContent = state.cart.reduce((total, item) => total + item.qty, 0);

        if (!elements.cartItems) return;

        if (state.cart.length === 0) {
            elements.cartItems.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-shopping-basket" style="font-size: 3rem; color: #ddd; margin-bottom: 20px;"></i>
                    <p>Keranjang belanja masih kosong.</p>
                    <button class="btn btn-outline" style="margin-top: 15px; color: var(--primary); border-color: var(--primary)" onclick="closeCart(); document.getElementById('catalog').scrollIntoView();">
                        Mulai Belanja
                    </button>
                </div>
            `;
            if (elements.cartTotal) elements.cartTotal.innerText = formatRupiah(0);
            return;
        }

        elements.cartItems.innerHTML = state.cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/100?text=Produk'">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${formatRupiah(item.price)}</div>
                    <div class="cart-item-controls">
                        <div class="qty-control">
                            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                            <span class="qty-value">${item.qty}</span>
                            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        const total = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (elements.cartTotal) elements.cartTotal.innerText = formatRupiah(total);
    }

    function showToast(message) {
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            toast.style.display = 'flex'; // Ensure flex layout
            toast.innerHTML = '<i class="fas fa-check-circle"></i><span id="toastMessage"></span>';
            document.body.appendChild(toast);
        }

        const toastMessage = toast.querySelector('#toastMessage');
        if (toastMessage) toastMessage.textContent = message;

        // Trigger reflow/repaint to ensure transition works
        void toast.offsetWidth;

        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    function openOrderModal() {
        if (state.cart.length === 0) {
            showToast('Keranjang kosong, pilih produk dulu!');
            return;
        }

        closeCart();

        const total = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        if (elements.orderSummary) {
            elements.orderSummary.innerHTML = `
                <h3>Ringkasan Pesanan</h3>
                <ul style="margin: 15px 0;">
                    ${state.cart.map(item => `
                        <li style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9rem;">
                            <span>${item.name} x ${item.qty}</span>
                            <span>${formatRupiah(item.price * item.qty)}</span>
                        </li>
                    `).join('')}
                </ul>
                <div style="border-top: 1px dashed #ccc; padding-top: 10px; display: flex; justify-content: space-between; font-weight: bold;">
                    <span>Total Bayar:</span>
                    <span>${formatRupiah(total)}</span>
                </div>
            `;
        }

        if (elements.orderModal) elements.orderModal.classList.add('active');
    }

    function handleOrderSubmit(e) {
        e.preventDefault();

        const formData = new FormData(elements.orderForm);
        const data = Object.fromEntries(formData.entries());

        const total = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        let message = `Halo Sinar Jaya Konveksi, saya ingin memesan:\n\n`;
        message += `*DATA PEMESAN*\n`;
        message += `Nama: ${data.customerName}\n`;
        message += `No. HP: ${data.customerPhone}\n`;
        message += `Alamat: ${data.customerAddress}, ${data.customerCity} ${data.customerPostal || ''}\n\n`;

        if (data.orderNotes) {
            message += `Catatan: ${data.orderNotes}\n\n`;
        }

        message += `*DETAIL PESANAN*\n`;
        state.cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name} (${item.qty}x) = ${formatRupiah(item.price * item.qty)}\n`;
        });

        message += `\n*TOTAL: ${formatRupiah(total)}*\n\n`;
        message += `Mohon info ketersediaan dan ongkos kirim. Terima kasih.`;

        const waUrl = `https://wa.me/6289682527190?text=${encodeURIComponent(message)}`;

        // Open WhatsApp
        window.open(waUrl, '_blank');

        // Clear cart and close modal
        state.cart = [];
        saveCart();
        updateCartUI();
        if (elements.orderModal) elements.orderModal.classList.remove('active');
        if (elements.orderForm) elements.orderForm.reset();
    }
});
