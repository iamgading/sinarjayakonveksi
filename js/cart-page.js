document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
    let selectedItems = new Set(cart.map((_, i) => i)); // All selected by default

    // --- DOM Elements ---
    const elements = {
        cartItemsList: document.getElementById('cartItemsList'),
        emptyCart: document.getElementById('emptyCart'),
        selectAll: document.getElementById('selectAll'),
        selectAllCount: document.getElementById('selectAllCount'),
        deleteSelected: document.getElementById('deleteSelected'),
        cartItemCount: document.getElementById('cartItemCount'),
        selectedCount: document.getElementById('selectedCount'),
        subtotal: document.getElementById('subtotal'),
        discount: document.getElementById('discount'),
        shipping: document.getElementById('shipping'),
        grandTotal: document.getElementById('grandTotal'),
        checkoutBtn: document.getElementById('checkoutBtn'),
        checkoutCount: document.getElementById('checkoutCount')
    };

    // --- Initialization ---
    init();

    function init() {
        renderCartItems();
        updateSummary();
        setupEventListeners();
    }

    // --- Render Cart Items ---
    function renderCartItems() {
        if (cart.length === 0) {
            elements.cartItemsList.style.display = 'none';
            elements.emptyCart.style.display = 'block';
            document.querySelector('.cart-select-all').style.display = 'none';
            elements.checkoutBtn.disabled = true;
            return;
        }

        elements.cartItemsList.style.display = 'block';
        elements.emptyCart.style.display = 'none';
        document.querySelector('.cart-select-all').style.display = 'flex';

        elements.cartItemsList.innerHTML = cart.map((item, index) => `
            <div class="cart-item-card" data-index="${index}">
                <div class="cart-item-checkbox">
                    <label class="custom-checkbox">
                        <input type="checkbox" class="item-checkbox" data-index="${index}" ${selectedItems.has(index) ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                </div>
                <div class="cart-item-image">
                    <img src="${getProductImagePath(item.image)}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/120?text=Produk'">
                </div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-variant">Varian: ${item.color || '-'}, ${item.size || '-'}</p>
                    <p class="cart-item-price">${formatRupiah(item.price)}</p>
                    
                    ${item.addon ? `
                    <div class="cart-item-addon">
                        <input type="checkbox" checked disabled>
                        <span>Tambahan: ${item.addon.name} (+${formatRupiah(item.addon.price)})</span>
                    </div>
                    ` : ''}
                    
                    <div class="cart-item-actions">
                        <button class="favorite-btn" onclick="toggleFavorite(${index})">
                            <i class="far fa-heart"></i> Favorit
                        </button>
                        <button class="delete-btn" onclick="removeItem(${index})">
                            <i class="fas fa-trash"></i> Hapus
                        </button>
                    </div>
                </div>
                <div class="cart-item-right">
                    <div class="quantity-control">
                        <button onclick="updateQuantity(${index}, -1)">-</button>
                        <input type="number" value="${item.qty}" min="1" onchange="setQuantity(${index}, this.value)">
                        <button onclick="updateQuantity(${index}, 1)">+</button>
                    </div>
                    <div class="cart-item-subtotal">
                        <span>Subtotal</span>
                        <p>${formatRupiah(getItemTotal(item))}</p>
                    </div>
                </div>
            </div>
        `).join('');

        // Update counts
        elements.cartItemCount.textContent = `(${cart.length} item)`;
        elements.selectAllCount.textContent = cart.length;

        // Setup checkbox listeners
        document.querySelectorAll('.item-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                if (e.target.checked) {
                    selectedItems.add(index);
                } else {
                    selectedItems.delete(index);
                }
                updateSelectAllState();
                updateSummary();
            });
        });
    }

    // --- Calculate Item Total ---
    function getItemTotal(item) {
        let total = item.price * item.qty;
        if (item.addon) {
            total += item.addon.price * item.qty;
        }
        return total;
    }

    // --- Update Summary ---
    function updateSummary() {
        let subtotal = 0;
        let itemCount = 0;

        selectedItems.forEach(index => {
            if (cart[index]) {
                subtotal += getItemTotal(cart[index]);
                itemCount += cart[index].qty;
            }
        });

        const discount = 0; // Placeholder for discount logic
        const total = subtotal - discount;

        elements.selectedCount.textContent = selectedItems.size;
        elements.subtotal.textContent = formatRupiah(subtotal);
        elements.discount.textContent = discount > 0 ? `-${formatRupiah(discount)}` : '-Rp 0';
        elements.grandTotal.textContent = formatRupiah(total);
        elements.checkoutCount.textContent = selectedItems.size;
        elements.checkoutBtn.disabled = selectedItems.size === 0;
    }

    // --- Update Select All State ---
    function updateSelectAllState() {
        elements.selectAll.checked = selectedItems.size === cart.length && cart.length > 0;
    }

    // --- Global Functions ---
    window.updateQuantity = function (index, change) {
        if (cart[index]) {
            cart[index].qty = Math.max(1, cart[index].qty + change);

            // Update price based on new quantity
            const originalProduct = products.find(p => p.id === cart[index].id);
            if (originalProduct) {
                cart[index].price = cart[index].qty >= 12 ? originalProduct.bulkPrice : originalProduct.unitPrice;
            }

            saveCart();
            renderCartItems();
            updateSummary();
        }
    };

    window.setQuantity = function (index, value) {
        const qty = parseInt(value);
        if (cart[index] && qty >= 1) {
            cart[index].qty = qty;

            // Update price based on new quantity
            const originalProduct = products.find(p => p.id === cart[index].id);
            if (originalProduct) {
                cart[index].price = cart[index].qty >= 12 ? originalProduct.bulkPrice : originalProduct.unitPrice;
            }

            saveCart();
            renderCartItems();
            updateSummary();
        }
    };

    window.removeItem = function (index) {
        cart.splice(index, 1);
        selectedItems.delete(index);
        // Rebuild selected items set with updated indices
        const newSelected = new Set();
        selectedItems.forEach(i => {
            if (i < index) newSelected.add(i);
            else if (i > index) newSelected.add(i - 1);
        });
        selectedItems = newSelected;
        saveCart();
        renderCartItems();
        updateSummary();
        showToast('Produk dihapus dari keranjang');
    };

    window.toggleFavorite = function (index) {
        showToast('Produk ditambahkan ke favorit');
    };

    // --- Event Listeners ---
    function setupEventListeners() {
        // Select All
        elements.selectAll.addEventListener('change', (e) => {
            if (e.target.checked) {
                selectedItems = new Set(cart.map((_, i) => i));
            } else {
                selectedItems = new Set();
            }
            renderCartItems();
            updateSummary();
        });

        // --- Custom Modal Logic ---
        const modal = document.getElementById('deleteConfirmModal');
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        const cancelBtn = document.getElementById('cancelDelete');
        const deleteCountSpan = document.getElementById('deleteCount');

        // Delete Selected Click
        elements.deleteSelected.addEventListener('click', () => {
            if (selectedItems.size === 0) {
                showToast('Pilih produk yang ingin dihapus');
                return;
            }
            // Show Custom Modal
            deleteCountSpan.textContent = selectedItems.size;
            modal.classList.add('show');
        });

        // Cancel Delete
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                modal.classList.remove('show');
            });
        }

        // Confirm Delete
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                modal.classList.remove('show');
                // Remove selected items (from end to start to maintain indices)
                const indices = Array.from(selectedItems).sort((a, b) => b - a);
                indices.forEach(i => cart.splice(i, 1));
                selectedItems = new Set();

                // Uncheck select all logic handled in render
                saveCart();
                renderCartItems();
                updateSummary();
                showToast('Produk berhasil dihapus');
            });
        }

        // Close modal if clicking outside content
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });

        // Checkout Button
        elements.checkoutBtn.addEventListener('click', () => {
            if (selectedItems.size === 0) {
                showToast('Pilih minimal 1 produk untuk checkout');
                return;
            }

            // Show spinner in button for immediate feedback
            elements.checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
            elements.checkoutBtn.disabled = true;

            // Save selected items for checkout
            const checkoutItems = Array.from(selectedItems).map(i => cart[i]);
            localStorage.setItem('sinarJayaCheckout', JSON.stringify(checkoutItems));

            // Navigate after 2 seconds
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 2000);
        });

        // Reset button state when returning via back button (bfcache fix)
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                // Page was restored from cache (back/forward navigation)
                resetCheckoutButton();
            }
        });

        function resetCheckoutButton() {
            if (elements.checkoutBtn) {
                elements.checkoutBtn.innerHTML = `Checkout (<span id="checkoutCount">${selectedItems.size}</span> item)`;
                elements.checkoutBtn.disabled = selectedItems.size === 0;
            }
        }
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

    // --- Helpers ---
    function saveCart() {
        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
    }

    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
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
});
