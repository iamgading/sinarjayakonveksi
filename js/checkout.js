document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let cart = JSON.parse(localStorage.getItem('sinarJayaCart')) || [];

    // --- DOM Elements ---
    const elements = {
        cartItemsContainer: document.getElementById('checkoutCartItems'),
        summarySubtotal: document.getElementById('summarySubtotal'),
        summaryTotal: document.getElementById('summaryTotal'),
        checkoutForm: document.getElementById('checkoutForm')
    };

    // --- Initialization ---
    init();

    function init() {
        renderCartItems();
        setupEventListeners();
    }

    // --- Render Cart Items ---
    function renderCartItems() {
        if (cart.length === 0) {
            elements.cartItemsContainer.innerHTML = `
                <div class="empty-cart-msg">
                    <i class="fas fa-shopping-basket" style="font-size: 3rem; color: #ddd; margin-bottom: 15px; display: block;"></i>
                    <p>Keranjang Anda kosong.</p>
                    <a href="products.html" class="btn btn-outline btn-sm">Belanja Sekarang</a>
                </div>
            `;
            updateSummary();
            return;
        }

        elements.cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="checkout-cart-item">
                <img src="images/products/${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70?text=Produk'">
                <div class="checkout-item-info">
                    <h4>${item.name}</h4>
                    <div class="item-specs">${item.size || '-'} / ${item.color || '-'}</div>
                    <div class="item-price">${formatRupiah(item.price)}</div>
                </div>
                <div class="checkout-item-qty">
                    <button onclick="updateQty(${index}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQty(${index}, 1)">+</button>
                </div>
                <button class="checkout-item-remove" onclick="removeItem(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');

        updateSummary();
    }

    // --- Update Summary ---
    function updateSummary() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        if (elements.summarySubtotal) elements.summarySubtotal.textContent = formatRupiah(subtotal);
        if (elements.summaryTotal) elements.summaryTotal.textContent = formatRupiah(subtotal);
    }

    // --- Cart Actions (Global) ---
    window.updateQty = function (index, change) {
        if (cart[index]) {
            cart[index].qty += change;
            if (cart[index].qty < 1) cart[index].qty = 1;
            saveCart();
            renderCartItems();
        }
    };

    window.removeItem = function (index) {
        cart.splice(index, 1);
        saveCart();
        renderCartItems();
    };

    function saveCart() {
        localStorage.setItem('sinarJayaCart', JSON.stringify(cart));
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        if (elements.checkoutForm) {
            elements.checkoutForm.addEventListener('submit', handleSubmit);
        }
    }

    // --- Handle Form Submit ---
    function handleSubmit(e) {
        e.preventDefault();

        if (cart.length === 0) {
            alert('Keranjang Anda masih kosong. Silakan tambahkan produk terlebih dahulu.');
            return;
        }

        const formData = new FormData(elements.checkoutForm);
        const data = Object.fromEntries(formData.entries());

        // Validate required fields
        if (!data.name || !data.phone || !data.city || !data.address) {
            alert('Harap lengkapi semua data yang wajib diisi (*).');
            return;
        }

        // Calculate total
        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        // Build WhatsApp message
        let message = `Halo Sinar Jaya Konveksi, saya ingin memesan:\n\n`;
        message += `*DATA PEMESAN*\n`;
        message += `Nama: ${data.name}\n`;
        message += `No. HP: ${data.phone}\n`;
        message += `Kota: ${data.city}\n`;
        message += `Alamat: ${data.address}\n`;

        if (data.notes) {
            message += `Catatan: ${data.notes}\n`;
        }

        message += `\n*DETAIL PESANAN*\n`;
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name}\n`;
            message += `   Ukuran: ${item.size || '-'}, Warna: ${item.color || '-'}\n`;
            message += `   Jumlah: ${item.qty} pcs @ ${formatRupiah(item.price)}\n`;
            message += `   Subtotal: ${formatRupiah(item.price * item.qty)}\n\n`;
        });

        message += `*TOTAL: ${formatRupiah(total)}*\n\n`;
        message += `Mohon info ketersediaan, estimasi pengerjaan, dan ongkos kirim. Terima kasih!`;

        // Open WhatsApp
        const waNumber = '6289682527190'; // Replace with actual number
        const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

        // Clear cart after sending
        localStorage.removeItem('sinarJayaCart');
        cart = [];

        // Redirect to WhatsApp
        window.open(waUrl, '_blank');

        // Show success and redirect
        setTimeout(() => {
            window.location.href = 'index.html'; // Or a success page
        }, 1000);
    }

    // --- Helper ---
    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    }
});
