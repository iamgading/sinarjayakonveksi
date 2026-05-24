document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let currentProduct = null;
    let selectedSize = null;
    let selectedColor = 'Hitam';
    let quantity = 1;
    let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];

    // --- DOM Elements ---
    const elements = {
        mainImage: document.getElementById('mainImage'),
        thumbnailGallery: document.getElementById('thumbnailGallery'),
        productTitle: document.getElementById('productTitle'),
        productPrice: document.getElementById('productPrice'),
        productDescription: document.getElementById('productDescription'),
        productCategory: document.getElementById('productCategory'),
        productMaterial: document.getElementById('productMaterial'),
        sizeOptions: document.getElementById('sizeOptions'),
        colorOptions: document.getElementById('colorOptions'),
        quantityInput: document.getElementById('quantityInput'),
        qtyPlus: document.getElementById('qtyPlus'),
        qtyMinus: document.getElementById('qtyMinus'),
        addToCartBtn: document.getElementById('addToCartBtn'),
        orderNowBtn: document.getElementById('orderNowBtn'),
        relatedProducts: document.getElementById('relatedProducts'),
        fullDescription: document.getElementById('fullDescription'),
        materialDetail: document.getElementById('materialDetail'),
        breadcrumbCategory: document.getElementById('breadcrumbCategory'),
        breadcrumbProduct: document.getElementById('breadcrumbProduct'),
        cartBtn: document.getElementById('cartBtn'),
        cartCount: document.getElementById('cartCount'),
        cartSidebar: document.getElementById('cartSidebar'),
        closeCart: document.getElementById('closeCart'),
        cartOverlay: document.getElementById('cartOverlay'),
        cartItems: document.getElementById('cartItems'),
        cartTotal: document.getElementById('cartTotal'),
        checkoutBtn: document.getElementById('checkoutBtn'),
        toast: document.getElementById('toast'),
        toastMessage: document.getElementById('toastMessage'),
        tabBtns: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        zoomBtn: document.getElementById('zoomBtn')
    };

    // --- Initialization ---
    init();

    function init() {
        // Get product ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id')) || 1;

        // Find product
        currentProduct = products.find(p => p.id === productId);

        if (!currentProduct) {
            currentProduct = products[0]; // Fallback to first product
        }

        if (currentProduct) {
            renderProduct();
            renderRelatedProducts();
        }

        setupEventListeners();
        updateCartUI();

        // Handle Tab from URL
        const activeTab = urlParams.get('tab');
        if (activeTab) {
            if (activeTab === 'gallery') {
                const galleryEl = document.querySelector('.product-gallery');
                if (galleryEl) {
                    galleryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Highlight thumbnails
                    elements.thumbnailGallery.classList.add('pulse-animation');
                    setTimeout(() => elements.thumbnailGallery.classList.remove('pulse-animation'), 2000);
                }
            } else {
                switchTab(activeTab);
                document.querySelector('.product-tabs').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    function switchTab(tabId) {
        const btn = Array.from(elements.tabBtns).find(b => b.dataset.tab === tabId);
        if (btn) {
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            elements.tabPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const pane = document.getElementById(`tab-${tabId}`);
            if (pane) pane.classList.add('active');
        }
    }

    function renderProduct() {
        const p = currentProduct;
        const cat = categories.find(c => c.id === p.category);

        // Update page title
        document.title = `${p.name} | Sinar Jaya Konveksi`;

        // Breadcrumb
        if (elements.breadcrumbCategory) elements.breadcrumbCategory.textContent = cat ? cat.name : p.category;
        if (elements.breadcrumbProduct) elements.breadcrumbProduct.textContent = p.name;

        // Main image
        if (elements.mainImage) {
            elements.mainImage.src = getProductImagePath(p.image);
            elements.mainImage.alt = p.name;
            elements.mainImage.onerror = function () {
                this.src = 'https://via.placeholder.com/600x600?text=' + encodeURIComponent(p.name);
            };
        }

        // Thumbnail gallery
        if (elements.thumbnailGallery) {
            const images = p.images && p.images.length > 0 ? p.images : [p.image];
            
            elements.thumbnailGallery.innerHTML = images.map((imgSrc, index) => `
                <img src="${getProductImagePath(imgSrc)}" alt="${p.name} ${index+1}" class="${index === 0 ? 'active' : ''}" onerror="this.src='https://via.placeholder.com/100?text=${index+1}'">
            `).join('');

            // Thumbnail click handler
            elements.thumbnailGallery.querySelectorAll('img').forEach(img => {
                img.addEventListener('click', () => {
                    elements.thumbnailGallery.querySelectorAll('img').forEach(i => i.classList.remove('active'));
                    img.classList.add('active');
                    elements.mainImage.src = img.src;
                });
            });
        }

        // Product info
        if (elements.productTitle) elements.productTitle.textContent = p.name;
        if (elements.productPrice) {
            elements.productPrice.innerHTML = `
                <div style="font-size: 0.9rem; color: #666; margin-bottom: 5px;">Satuan: ${formatRupiah(p.unitPrice)}</div>
                <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary);">Grosir (12+): ${formatRupiah(p.bulkPrice)}</div>
            `;
        }
        if (elements.productDescription) elements.productDescription.textContent = p.description;
        if (elements.productCategory) elements.productCategory.textContent = cat ? cat.name : p.category;
        if (elements.productMaterial) {
            if (p.materials && p.materials.length > 0) {
                elements.productMaterial.textContent = p.materials.map(mId => getMaterialInfo(mId).name).join(', ');
            } else {
                const matInfo = getMaterialInfo(p.material);
                elements.productMaterial.textContent = matInfo.name;
            }
        }
        if (elements.fullDescription) elements.fullDescription.textContent = p.fullDescription || p.description;
        if (elements.materialDetail) {
            if (p.materials && p.materials.length > 0) {
                elements.materialDetail.textContent = p.materials.map(mId => getMaterialInfo(mId).name).join(', ');
            } else {
                const matInfo = getMaterialInfo(p.material);
                elements.materialDetail.textContent = matInfo.name;
            }
        }

        // Update Sizing Table based on Category
        updateSizingTable(p.category);

        // Size options
        const allSizesOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL'];
        let productSizes = p.sizes || [];
        
        // Generate sizes from sizeRange if sizes array is empty
        if (productSizes.length === 0 && p.sizeRange) {
            const range = p.sizeRange.split('-').map(s => s.trim());
            if (range.length === 2) {
                const startIdx = allSizesOrder.indexOf(range[0]);
                const endIdx = allSizesOrder.indexOf(range[1]);
                if (startIdx !== -1 && endIdx !== -1) {
                    productSizes = allSizesOrder.slice(startIdx, endIdx + 1);
                }
            }
        }

        if (elements.sizeOptions && productSizes.length > 0) {
            elements.sizeOptions.innerHTML = productSizes.map((size, index) => `
                <button class="size-btn ${index === 0 ? 'active' : ''}" data-size="${size}">${size}</button>
            `).join('');

            selectedSize = productSizes[0];

            elements.sizeOptions.querySelectorAll('.size-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    elements.sizeOptions.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    selectedSize = btn.dataset.size;
                });
            });
        }

        // Color options
        if (elements.colorOptions) {
            elements.colorOptions.querySelectorAll('.color-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    elements.colorOptions.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    selectedColor = btn.title;
                });
            });
        }
    }

    function updateSizingTable(categoryId) {
        const tableBody = document.querySelector('.size-guide-table tbody');
        if (!tableBody) return;

        let rows = '';
        if (categoryId === 'seragam' || categoryId === 'kemeja') {
            rows = `
                <tr><td>S</td><td>96 cm</td><td>68 cm</td><td>42 cm</td></tr>
                <tr><td>M</td><td>100 cm</td><td>70 cm</td><td>44 cm</td></tr>
                <tr><td>L</td><td>104 cm</td><td>72 cm</td><td>46 cm</td></tr>
                <tr><td>XL</td><td>110 cm</td><td>74 cm</td><td>48 cm</td></tr>
                <tr><td>XXL</td><td>116 cm</td><td>76 cm</td><td>50 cm</td></tr>
            `;
        } else if (categoryId === 'kaos') {
            rows = `
                <tr><td>S</td><td>92 cm</td><td>66 cm</td><td>40 cm</td></tr>
                <tr><td>M</td><td>98 cm</td><td>68 cm</td><td>42 cm</td></tr>
                <tr><td>L</td><td>104 cm</td><td>70 cm</td><td>44 cm</td></tr>
                <tr><td>XL</td><td>110 cm</td><td>72 cm</td><td>46 cm</td></tr>
            `;
        } else {
            rows = `
                <tr><td>All Size</td><td>Fit to L-XL</td><td>Sesuai Desain</td><td>Standard</td></tr>
                <tr><td>Jumbo</td><td>Fit to XXL+</td><td>Sesuai Desain</td><td>Wide</td></tr>
            `;
        }
        tableBody.innerHTML = rows;
    }

    function renderRelatedProducts() {
        if (!elements.relatedProducts) return;

        // Get products from same category, excluding current
        const related = products
            .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
            .slice(0, 4);

        if (related.length === 0) {
            // If no related in same category, show random products
            const others = products.filter(p => p.id !== currentProduct.id).slice(0, 4);
            elements.relatedProducts.innerHTML = others.map(p => createRelatedCard(p)).join('');
        } else {
            elements.relatedProducts.innerHTML = related.map(p => createRelatedCard(p)).join('');
        }
    }

    function createRelatedCard(p) {
        return `
            <a href="product-detail.html?id=${p.id}" class="related-card">
                <img src="${getProductImagePath(p.image)}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Produk'">
                <div class="related-card-info">
                    <h4>${p.name}</h4>
                    <span class="price">${formatRupiah(p.bulkPrice)}</span>
                </div>
            </a>
        `;
    }

    function setupEventListeners() {
        // Quantity controls
        if (elements.qtyPlus) {
            elements.qtyPlus.addEventListener('click', () => {
                quantity++;
                elements.quantityInput.value = quantity;
            });
        }

        if (elements.qtyMinus) {
            elements.qtyMinus.addEventListener('click', () => {
                if (quantity > 1) {
                    quantity--;
                    elements.quantityInput.value = quantity;
                }
            });
        }

        if (elements.quantityInput) {
            elements.quantityInput.addEventListener('change', (e) => {
                const val = parseInt(e.target.value);
                if (val >= 1) {
                    quantity = val;
                } else {
                    quantity = 1;
                    e.target.value = 1;
                }
            });
        }

        // Add to cart
        if (elements.addToCartBtn) {
            elements.addToCartBtn.addEventListener('click', () => {
                addToCart();
            });
        }

        // Order now (WhatsApp)
        if (elements.orderNowBtn) {
            elements.orderNowBtn.addEventListener('click', () => {
                orderViaWhatsApp();
            });
        }

        // Tab switching
        elements.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;

                elements.tabBtns.forEach(b => b.classList.remove('active'));
                elements.tabPanes.forEach(p => p.classList.remove('active'));

                btn.classList.add('active');
                document.getElementById(`tab-${tabId}`).classList.add('active');
            });
        });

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

        // --- Zoom Lightbox ---
        if (elements.zoomBtn) {
            elements.zoomBtn.addEventListener('click', () => {
                openZoomLightbox();
            });
        }

        // Also allow clicking the main image to zoom
        if (elements.mainImage) {
            elements.mainImage.addEventListener('click', () => {
                openZoomLightbox();
            });
            elements.mainImage.style.cursor = 'zoom-in';
        }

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

    function addToCart() {
        if (!currentProduct) return;

        const cartItem = {
            id: currentProduct.id,
            name: currentProduct.name,
            price: quantity >= 12 ? currentProduct.bulkPrice : currentProduct.unitPrice,
            image: currentProduct.image,
            size: selectedSize,
            color: selectedColor,
            qty: quantity
        };

        // Check if item with same specs exists
        const existingIndex = cart.findIndex(item =>
            item.id === cartItem.id &&
            item.size === cartItem.size &&
            item.color === cartItem.color
        );

        if (existingIndex >= 0) {
            cart[existingIndex].qty += quantity;
        } else {
            cart.push(cartItem);
        }

        saveCart();
        updateCartUI();
        showToast(`"${currentProduct.name}" ditambahkan ke keranjang`);
        // Tidak membuka sidebar - user bisa ke cart.html
    }

    function orderViaWhatsApp() {
        if (!currentProduct) return;

        const message = `Halo Sinar Jaya Konveksi, saya ingin memesan:

*${currentProduct.name}*
- Ukuran: ${selectedSize || '-'}
- Warna: ${selectedColor}
- Jumlah: ${quantity} pcs
- Harga: ${formatRupiah((quantity >= 12 ? currentProduct.bulkPrice : currentProduct.unitPrice) * quantity)}

Mohon info ketersediaan dan ongkos kirim. Terima kasih.`;

        const waUrl = `https://wa.me/6289682527190?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    }

    function saveCart() {
        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
    }

    function updateCartUI() {
        if (elements.cartCount) {
            elements.cartCount.textContent = cart.reduce((total, item) => total + item.qty, 0);
        }

        if (!elements.cartItems) return;

        if (cart.length === 0) {
            elements.cartItems.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <i class="fas fa-shopping-basket" style="font-size: 3rem; color: #ddd; margin-bottom: 20px;"></i>
                    <p>Keranjang masih kosong.</p>
                </div>
            `;
            if (elements.cartTotal) elements.cartTotal.textContent = formatRupiah(0);
            return;
        }

        elements.cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <img src="images/products/${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/80?text=Produk'">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div style="font-size: 0.8rem; color: #888;">${item.size || ''} ${item.color ? '/ ' + item.color : ''}</div>
                    <div class="cart-item-price">${formatRupiah(item.price)} x ${item.qty}</div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (elements.cartTotal) elements.cartTotal.textContent = formatRupiah(total);
    }

    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        saveCart();
        updateCartUI();
    };

    function openCart() {
        if (elements.cartSidebar) elements.cartSidebar.classList.add('active');
        if (elements.cartOverlay) elements.cartOverlay.classList.add('active');
    }

    function closeCart() {
        if (elements.cartSidebar) elements.cartSidebar.classList.remove('active');
        if (elements.cartOverlay) elements.cartOverlay.classList.remove('active');
    }

    function showToast(message) {
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            toast.style.display = 'flex';
            toast.innerHTML = '<i class="fas fa-check-circle"></i><span id="toastMessage"></span>';
            document.body.appendChild(toast);
        }

        const toastMessage = toast.querySelector('#toastMessage');
        if (toastMessage) toastMessage.textContent = message;

        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    }

    // --- Zoom Lightbox ---
    function openZoomLightbox() {
        if (!elements.mainImage) return;

        // Create lightbox overlay
        const overlay = document.createElement('div');
        overlay.id = 'zoomLightbox';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.9); z-index: 9999;
            display: flex; align-items: center; justify-content: center;
            cursor: zoom-out; opacity: 0; transition: opacity 0.3s ease;
        `;

        // Close button
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '&times;';
        closeBtn.style.cssText = `
            position: absolute; top: 20px; right: 30px;
            font-size: 3rem; color: #fff; background: none; border: none;
            cursor: pointer; z-index: 10000; line-height: 1;
            transition: transform 0.2s ease;
        `;
        closeBtn.addEventListener('mouseenter', () => closeBtn.style.transform = 'scale(1.2)');
        closeBtn.addEventListener('mouseleave', () => closeBtn.style.transform = 'scale(1)');

        // Zoomed image
        const img = document.createElement('img');
        img.src = elements.mainImage.src;
        img.alt = elements.mainImage.alt;
        img.style.cssText = `
            max-width: 90%; max-height: 90vh;
            object-fit: contain; border-radius: 8px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.5);
            transform: scale(0.9); transition: transform 0.3s ease;
        `;

        overlay.appendChild(closeBtn);
        overlay.appendChild(img);
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';

        // Animate in
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            img.style.transform = 'scale(1)';
        });

        // Close function
        function closeLightbox() {
            overlay.style.opacity = '0';
            img.style.transform = 'scale(0.9)';
            setTimeout(() => {
                overlay.remove();
                document.body.style.overflow = '';
            }, 300);
        }

        closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
        overlay.addEventListener('click', closeLightbox);
        img.addEventListener('click', (e) => e.stopPropagation());

        // Escape key
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                closeLightbox();
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);
    }
});
