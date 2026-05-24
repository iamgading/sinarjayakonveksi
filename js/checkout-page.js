/**
 * CHECKOUT PAGE - Sinar Jaya Konveksi
 * Versi bersih dan sederhana untuk port 3000
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('[CHECKOUT] Initializing...');

    // 0. AUTH GUARD (Wajib Login)
    const token = localStorage.getItem('sinarJayaToken');
    if (!token) {
        // Simpan "Niat" User untuk balik ke checkout
        localStorage.setItem('redirectAfterLogin', 'checkout.html');

        // TAMPILKAN MODAL PROFESIONAL (Bukan Alert)
        const modal = document.getElementById('loginAlertModal');
        if (modal) {
            modal.classList.add('active');
        } else {
            // Fallback jika modal tidak ada (misal cache lama)
            window.location.href = 'login.html';
        }
        return; // Stop script execution (Halaman Checkout terkunci di balik modal)
    }

    // 1. Initial Render handled by init() below
    // --- State ---
    let checkoutItems = JSON.parse(localStorage.getItem('sinarJayaCheckout')) ||
        JSON.parse(localStorage.getItem('sinarJayaCart')) || [];
    let selectedShipping = 'jne-reg';
    let shippingCost = 0;
    let selectedPayment = 'bsi';
    const SERVICE_FEE = 5000;

    // --- DOM Elements ---
    const elements = {
        checkoutProducts: document.getElementById('checkoutProducts'),
        itemCount: document.getElementById('itemCount'),
        subtotalPrice: document.getElementById('subtotalPrice'),
        discountPrice: document.getElementById('discountPrice'),
        shippingPrice: document.getElementById('shippingPrice'),
        servicePrice: document.getElementById('servicePrice'),
        totalPayment: document.getElementById('totalPayment'),
        agreeTerms: document.getElementById('agreeTerms'),
        placeOrderBtn: document.getElementById('placeOrderBtn'),
        sellerNotes: document.getElementById('sellerNotes'),
        // Form Alamat
        recipientName: document.getElementById('FullName'),
        recipientPhone: document.getElementById('PhoneNumber'),
        province: document.getElementById('Province'),
        city: document.getElementById('City'),
        district: document.getElementById('District'),
        postalCode: document.getElementById('PostalCode'),
        fullAddress: document.getElementById('FullAddress'),
        saveAddress: document.getElementById('saveAddress')
    };

    // Log elemen yang ditemukan
    console.log('[CHECKOUT] Elements found:', {
        placeOrderBtn: !!elements.placeOrderBtn,
        agreeTerms: !!elements.agreeTerms,
        recipientName: !!elements.recipientName,
        recipientPhone: !!elements.recipientPhone,
        province: !!elements.province,
        city: !!elements.city,
        district: !!elements.district,
        postalCode: !!elements.postalCode,
        fullAddress: !!elements.fullAddress
    });

    // --- VALIDASI FORM ---
    function isFormValid() {
        const name = elements.recipientName?.value?.trim() || '';
        const phone = elements.recipientPhone?.value?.trim().replace(/\D/g, '') || '';
        const province = elements.province?.value || '';
        const city = elements.city?.value || '';
        const district = elements.district?.value?.trim() || '';
        const postal = elements.postalCode?.value?.trim() || '';
        const address = elements.fullAddress?.value?.trim() || '';
        const termsChecked = elements.agreeTerms?.checked || false;

        const validations = {
            name: name.length >= 3,
            phone: phone.length >= 10,
            province: province !== '',
            city: city !== '',
            district: district.length >= 2,
            postal: postal.length >= 5,
            address: address.length >= 10,
            terms: termsChecked
        };

        console.log('[CHECKOUT] Validations:', validations);

        return Object.values(validations).every(v => v === true);
    }

    // --- UPDATE BUTTON STATE ---
    function updateButtonState() {
        const isValid = isFormValid();

        if (elements.placeOrderBtn) {
            elements.placeOrderBtn.disabled = !isValid;

            if (isValid) {
                elements.placeOrderBtn.classList.add('ready');
                elements.placeOrderBtn.style.background = '';
                elements.placeOrderBtn.style.opacity = '1';
                elements.placeOrderBtn.title = 'Siap membuat pesanan';
                console.log('[CHECKOUT] Button ENABLED');
            } else {
                elements.placeOrderBtn.classList.remove('ready');
                elements.placeOrderBtn.title = 'Lengkapi semua field wajib dan centang S&K';
                console.log('[CHECKOUT] Button DISABLED');
            }
        }
    }

    // --- SETUP EVENT LISTENERS ---
    function setupEventListeners() {
        // Form fields - listen to input, change, blur
        const formFields = ['recipientName', 'recipientPhone', 'province', 'city', 'district', 'postalCode', 'fullAddress'];

        formFields.forEach(fieldName => {
            const field = elements[fieldName];
            if (field) {
                field.addEventListener('input', updateButtonState);
                field.addEventListener('change', updateButtonState);
                field.addEventListener('blur', updateButtonState);
            }
        });

        // Checkbox S&K
        if (elements.agreeTerms) {
            elements.agreeTerms.addEventListener('change', () => {
                console.log('[CHECKOUT] Checkbox changed:', elements.agreeTerms.checked);
                updateButtonState();
            });
        }

        // Tombol Buat Pesanan
        if (elements.placeOrderBtn) {
            elements.placeOrderBtn.addEventListener('click', handlePlaceOrder);
        }

        // Shipping options
        document.querySelectorAll('input[name="shipping"]').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedShipping = e.target.value;
                if (selectedShipping === 'jnt-kargo') {
                    shippingCost = 0; // Or specific cost if required
                } else if (selectedShipping === 'jne') {
                    shippingCost = 0;
                } else if (selectedShipping === 'jnt') {
                    shippingCost = 0;
                } else {
                    // lainnya
                    shippingCost = 0;
                }
                updateSummary();
            });
        });

        // Payment options
        document.querySelectorAll('input[name="payment"]').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedPayment = e.target.value;
            });
        });

        // Navbar scroll
        const navbar = document.getElementById('navbar');
        if (navbar) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            });
        }
    }

    // --- HANDLE PLACE ORDER ---
    function handlePlaceOrder(e) {
        e.preventDefault();
        console.log('[CHECKOUT] Place order clicked');

        // Double check validasi
        if (!isFormValid()) {
            showToast('Mohon lengkapi semua data dan centang S&K', 'error');
            return;
        }

        // Show loading
        elements.placeOrderBtn.disabled = true;
        elements.placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';

        // Simpan alamat jika checkbox checked
        if (elements.saveAddress?.checked) {
            localStorage.setItem('sinarJayaAddress', JSON.stringify(getAddressFromForm()));
        }

        // Process order
        setTimeout(() => {
            placeOrder();
        }, 800);
    }

    // --- GET ADDRESS FROM FORM ---
    function getAddressFromForm() {
        return {
            name: elements.recipientName?.value?.trim() || '',
            phone: elements.recipientPhone?.value?.trim() || '',
            province: elements.province?.value?.trim() || '',
            city: elements.city?.value?.trim() || '',
            district: elements.district?.value?.trim() || '',
            postal: elements.postalCode?.value?.trim() || '',
            address: elements.fullAddress?.value?.trim() || ''
        };
    }

    // --- PLACE ORDER ---
    function placeOrder() {
        const now = new Date();
        const orderNumber = `SJ-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

        const customerAddress = getAddressFromForm();

        const subtotal = checkoutItems.reduce((sum, item) => {
            return sum + (item.price * item.qty) + (item.addon ? item.addon.price * item.qty : 0);
        }, 0);
        const total = subtotal + shippingCost + SERVICE_FEE;

        // Payment details mapping with random generated dummy accounts
        const genBSI = '720' + Math.floor(1000000 + Math.random() * 9000000).toString();
        const genMandiri = '135' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
        const genBRI = '0123' + Math.floor(10000000000 + Math.random() * 90000000000).toString();

        const paymentDetails = {
            'bsi': { bankName: 'Bank Syariah Indonesia (BSI)', accountNumber: genBSI.match(/.{1,4}/g).join(' ') },
            'mandiri': { bankName: 'Bank Mandiri', accountNumber: genMandiri.match(/.{1,4}/g).join(' ') },
            'bri': { bankName: 'Bank BRI', accountNumber: genBRI.match(/.{1,4}/g).join(' ') },
            'qris': { bankName: 'QRIS / GoPay', accountNumber: '-' },
            'dana': { bankName: 'DANA', accountNumber: '0896' + Math.floor(10000000 + Math.random() * 90000000).toString() },
            'shopeepay': { bankName: 'ShopeePay', accountNumber: '0812' + Math.floor(10000000 + Math.random() * 90000000).toString() }
        };
        const paymentInfo = paymentDetails[selectedPayment] || { bankName: 'Transfer Bank', accountNumber: '-' };

        const order = {
            orderNumber,
            items: checkoutItems,
            address: customerAddress,
            shipping: {
                method: selectedShipping,
                cost: shippingCost
            },
            payment: {
                method: selectedPayment,
                bankName: paymentInfo.bankName,
                accountNumber: paymentInfo.accountNumber
            },
            paymentMethod: selectedPayment,
            subtotal,
            shippingCost: shippingCost,
            serviceFee: SERVICE_FEE,
            total,
            notes: elements.sellerNotes?.value || '',
            status: 'pending',
            createdAt: now.toISOString()
        };

        // Attach User ID if logged in
        const userStr = localStorage.getItem('sinarJayaUser');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                order.userId = user.id;
            } catch (e) { console.error('Error parsing user data'); }
        }

        console.log('[CHECKOUT] Sending order to server:', order);

        // Kirim ke server
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        })
            .then(res => res.json())
            .then(data => {
                console.log('[CHECKOUT] Server response:', data);

                // Server mengembalikan {status: 'success'} bukan {success: true}
                if (data.status === 'success') {
                    // Simpan order untuk halaman konfirmasi
                    localStorage.setItem('sinarJayaLastOrder', JSON.stringify(order));

                    // Hapus cart
                    localStorage.removeItem('sinarJayaCart');
                    localStorage.removeItem('sinarJayaCheckout');

                    // Redirect ke halaman konfirmasi
                    window.location.href = 'order-confirmation.html';
                } else {
                    throw new Error(data.message || 'Gagal membuat pesanan');
                }
            })
            .catch(err => {
                console.error('[CHECKOUT] Error:', err);
                showToast('Gagal membuat pesanan. Coba lagi.', 'error');

                // Reset button
                elements.placeOrderBtn.disabled = false;
                elements.placeOrderBtn.innerHTML = 'Buat Pesanan';
                updateButtonState();
            });
    }

    // --- RENDER PRODUCTS ---
    function renderProducts() {
        if (!elements.checkoutProducts) return;

        elements.checkoutProducts.innerHTML = checkoutItems.map(item => {
            const priceTotal = item.price * item.qty + (item.addon ? item.addon.price * item.qty : 0);
            return `
                <div class="checkout-product-item">
                    <img src="${getProductImagePath(item.image)}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70'">
                    <div class="checkout-product-info">
                        <h4>${item.name}</h4>
                        <p>${item.color || '-'}, ${item.size || '-'} × ${item.qty}</p>
                        ${item.addon ? `<p style="color: var(--secondary);">+ ${item.addon.name}</p>` : ''}
                    </div>
                    <div class="checkout-product-price">${formatRupiah(priceTotal)}</div>
                </div>
            `;
        }).join('');

        if (elements.itemCount) {
            elements.itemCount.textContent = checkoutItems.reduce((sum, i) => sum + i.qty, 0);
        }
    }

    // --- UPDATE SUMMARY ---
    function updateSummary() {
        const subtotal = checkoutItems.reduce((sum, item) => {
            return sum + (item.price * item.qty) + (item.addon ? item.addon.price * item.qty : 0);
        }, 0);

        const discount = 0;
        const total = subtotal - discount + shippingCost + SERVICE_FEE;

        if (elements.subtotalPrice) elements.subtotalPrice.textContent = formatRupiah(subtotal);
        if (elements.discountPrice) elements.discountPrice.textContent = discount > 0 ? `-${formatRupiah(discount)}` : '-Rp 0';
        if (elements.shippingPrice) {
            elements.shippingPrice.textContent = shippingCost > 0 ? formatRupiah(shippingCost) : 'Gratis';
            elements.shippingPrice.className = shippingCost > 0 ? '' : 'free-shipping';
        }
        if (elements.servicePrice) elements.servicePrice.textContent = formatRupiah(SERVICE_FEE);
        if (elements.totalPayment) elements.totalPayment.textContent = formatRupiah(total);
    }

    // --- LOAD SAVED ADDRESS ---
    function loadSavedAddress() {
        const savedAddress = JSON.parse(localStorage.getItem('sinarJayaAddress')) || {};
        if (savedAddress.name) {
            if (elements.recipientName) elements.recipientName.value = savedAddress.name || '';
            if (elements.recipientPhone) elements.recipientPhone.value = savedAddress.phone || '';
            if (elements.province) elements.province.value = savedAddress.province || '';
            if (elements.city) elements.city.value = savedAddress.city || '';
            if (elements.district) elements.district.value = savedAddress.district || '';
            if (elements.postalCode) elements.postalCode.value = savedAddress.postal || '';
            if (elements.fullAddress) elements.fullAddress.value = savedAddress.address || '';
        }
    }

    // --- FORMAT RUPIAH ---
    function formatRupiah(num) {
        return 'Rp ' + num.toLocaleString('id-ID');
    }

    // --- SHOW TOAST ---
    function showToast(msg, type = 'success') {
        const toast = document.getElementById('toast');
        if (!toast) {
            alert(msg);
            return;
        }

        const toastMsg = toast.querySelector('#toastMessage');
        if (toastMsg) toastMsg.textContent = msg;

        toast.className = `toast ${type}`;
        toast.classList.add('show');

        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // --- INIT ---
    function init() {
        console.log('[CHECKOUT] Starting init...');

        // Setup event listeners FIRST
        setupEventListeners();

        // Check cart
        if (checkoutItems.length === 0) {
            alert('Tidak ada produk untuk checkout. Silakan pilih produk dari keranjang.');
            window.location.href = 'cart.html';
            return;
        }

        // Render UI
        renderProducts();
        loadSavedAddress();
        updateSummary();

        // Update button state AFTER everything is loaded
        setTimeout(() => {
            updateButtonState();
        }, 100);

        console.log('[CHECKOUT] Init complete');
    }

    // Start
    init();
});
