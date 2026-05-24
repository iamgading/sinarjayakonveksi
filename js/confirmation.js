document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    const order = JSON.parse(localStorage.getItem('sinarJayaLastOrder'));

    // --- DOM Elements ---
    const elements = {
        orderNumber: document.getElementById('orderNumber'),
        orderDate: document.getElementById('orderDate'),
        bankName: document.getElementById('bankName'),
        accountNumber: document.getElementById('accountNumber'),
        totalAmount: document.getElementById('totalAmount'),
        paymentDeadline: document.getElementById('paymentDeadline'),
        customerEmail: document.getElementById('customerEmail'),
        customerPhone: document.getElementById('customerPhone'),
        orderProducts: document.getElementById('orderProducts'),
        confirmSubtotal: document.getElementById('confirmSubtotal'),
        confirmShipping: document.getElementById('confirmShipping'),
        confirmService: document.getElementById('confirmService'),
        confirmTotal: document.getElementById('confirmTotal'),
        confirmRecipient: document.getElementById('confirmRecipient'),
        confirmAddress: document.getElementById('confirmAddress'),
        confirmCourier: document.getElementById('confirmCourier'),
        proofUpload: document.getElementById('proofUpload'),
        uploadPreview: document.getElementById('uploadPreview'),
        previewImage: document.getElementById('previewImage'),
        finalConfirmationBtn: document.getElementById('finalConfirmationBtn')
    };

    // --- Initialization ---
    init();

    // Navbar Scroll Logic
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    function init() {
        if (!order) {
            alert('Data pesanan tidak ditemukan.');
            window.location.href = 'index.html';
            return;
        }

        renderOrderDetails();
        setupEventListeners();
    }

    // --- Render Order Details ---
    // --- Render Order Details ---
    function renderOrderDetails() {
        // Order Number (Gunakan Nomor Pesanan Asli, bukan simulasi Resi)
        // User transfer manual belum dpt resi kurir, jadi Order ID lebih relevan.
        elements.orderNumber.textContent = order.orderNumber;

        // Tanggal Pesanan (Pastikan menggunakan field yang benar dari checkout)
        // Checkout mengirim 'createdAt', bukan 'date'
        const dateString = order.createdAt || order.date || new Date();
        elements.orderDate.textContent = formatDate(dateString);

        // Payment info Logic - handle both old (string) and new (object) format
        const paymentMethod = typeof order.payment === 'object' ? (order.payment.method || 'bsi') : (order.payment || order.paymentMethod || 'bsi');
        const bankLogo = document.getElementById('bankLogo');
        const bankInfoContainer = document.querySelector('.bank-details');

        // Map logos (Colored SVGs)
        const logos = {
            'bsi': 'images/logo bank/logo bank BSI.png?v=3',
            'mandiri': 'images/logo bank/logo bank Mandiri.jpg?v=3',
            'bri': 'images/logo bank/logo bank BRI.png?v=3',
            'bca': 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Bank_Central_Asia.svg',
            'qris': 'images/logo bank/logo QRIS.png?v=3',
            'dana': 'images/logo bank/logo dana.png?v=3',
            'shopeepay': 'images/logo bank/logo spay.png?v=3'
        };

        // Update Logo
        if (bankLogo) {
            if (paymentMethod === 'qris') {
                bankLogo.src = 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=Pembayaran+Sinar+Jaya+Konveksi';
            } else {
                bankLogo.src = logos[paymentMethod] || 'https://via.placeholder.com/100x50?text=Bank';
            }
            // Reset inline styles
            bankLogo.removeAttribute('style');

            // Add class for styling
            if (paymentMethod === 'qris') {
                bankLogo.classList.add('qr-code-img');
            } else {
                bankLogo.classList.remove('qr-code-img');
            }
        }

        // Bank name mapping for fallback
        const bankNames = {
            'bsi': 'Bank Syariah Indonesia (BSI)',
            'mandiri': 'Bank Mandiri',
            'bri': 'Bank BRI',
            'qris': 'QRIS / GoPay',
            'dana': 'DANA',
            'shopeepay': 'ShopeePay'
        };
        const accountNumbers = {
            'bsi': '720 180 4550',
            'mandiri': '135 00 1234 5678',
            'bri': '0123 0100 1234 567',
            'qris': '-',
            'dana': '0896 8252 7190',
            'shopeepay': '0896 8252 7190'
        };

        const displayBankName = (typeof order.payment === 'object' && order.payment.bankName) ? order.payment.bankName : (bankNames[paymentMethod] || 'Transfer Bank');
        const displayAccountNumber = (typeof order.payment === 'object' && order.payment.accountNumber) ? order.payment.accountNumber : (accountNumbers[paymentMethod] || '-');

        elements.bankName.textContent = displayBankName;

        // Custom Layout for QRIS vs Bank
        if (paymentMethod === 'qris') {
            elements.accountNumber.style.display = 'none';
            document.querySelector('.account-name').textContent = 'Scan QRIS di samping';
            // Hide copy button for account number
            const copyBtn = bankInfoContainer.querySelector('.btn-copy');
            if (copyBtn) copyBtn.style.display = 'none';
        } else {
            elements.accountNumber.style.display = 'block';

            elements.accountNumber.textContent = displayAccountNumber;

            document.querySelector('.account-name').textContent = 'a.n. Sinar Jaya Konveksi';
        }

        elements.totalAmount.textContent = formatRupiah(order.total);

        // Payment deadline (24 hours from now)
        // Gunakan createdAt yang sama
        const orderTime = new Date(dateString);
        const deadline = new Date(orderTime);
        deadline.setHours(deadline.getHours() + 24);
        elements.paymentDeadline.textContent = `${formatDate(deadline)} (24 jam)`;

        // Products
        elements.orderProducts.innerHTML = order.items.map(item => {
            const priceTotal = item.price * item.qty + (item.addon ? item.addon.price * item.qty : 0);

            const imageSrc = getProductImagePath(item.image);

            return `
                <div class="checkout-product-item">
                    <img src="${imageSrc}" alt="${item.name}" onerror="this.src='https://placehold.co/70x70/e2e8f0/64748b?text=Error'">
                    <div class="checkout-product-info">
                        <h4>${item.name}</h4>
                        <p>${item.color || '-'}, ${item.size || '-'} × ${item.qty}</p>
                        ${item.addon ? `<p style="color: var(--secondary);">+ ${item.addon.name}</p>` : ''}
                    </div>
                    <div class="checkout-product-price">${formatRupiah(priceTotal)}</div>
                </div>
            `;
        }).join('');

        // Summary
        elements.confirmSubtotal.textContent = formatRupiah(order.subtotal);
        elements.confirmShipping.textContent = order.shippingCost > 0 ? formatRupiah(order.shippingCost) : 'Gratis';
        elements.confirmService.textContent = formatRupiah(order.serviceFee);
        elements.confirmTotal.textContent = formatRupiah(order.total);

        // Shipping info
        elements.confirmRecipient.textContent = `${order.address.name} | ${order.address.phone}`;
        elements.confirmAddress.textContent = `${order.address.address}, ${order.address.city}, ${order.address.province} ${order.address.postal || ''}`;
        elements.confirmCourier.textContent = getShippingName(order.shipping.method);
    }

    function getShippingName(method) {
        const names = {
            'jnt-kargo': 'J&T Kargo',
            'jne': 'JNE',
            'jnt': 'J&T Express',
            'lainnya': 'Ekspedisi Lainnya'
        };
        return names[method] || method;
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // File Upload Logic (Restored)
        if (elements.proofUpload) {
            elements.proofUpload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                        showToast('Ukuran file maksimal 5MB');
                        return;
                    }
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        elements.previewImage.src = e.target.result;
                        elements.uploadPreview.style.display = 'block';
                        document.querySelector('.upload-placeholder').style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Final Confirmation Button (WhatsApp)
        if (elements.finalConfirmationBtn) {
            elements.finalConfirmationBtn.addEventListener('click', () => {
                // Check if file is selected
                if (elements.proofUpload && elements.proofUpload.files.length === 0) {
                    showToast('Harap upload bukti transfer terlebih dahulu!');
                    // Scroll to upload area
                    document.getElementById('uploadArea').scrollIntoView({ behavior: 'smooth', block: 'center' });
                    return;
                }

                const adminPhone = '6289682527190'; // Sinar Jaya Admin
                const message = `Halo Admin Sinar Jaya, saya sudah transfer untuk pesanan *${order.orderNumber}* senilai *${formatRupiah(order.total)}*.\n\nIni buktinya (saya lampirkan foto). Mohon diproses ya. Terima kasih.`;

                const waUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;

                // Open WA
                window.open(waUrl, '_blank');

                // Update UI
                elements.finalConfirmationBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Membuka WhatsApp...';
                setTimeout(() => {
                    elements.finalConfirmationBtn.disabled = true;
                    elements.finalConfirmationBtn.innerHTML = '<i class="fas fa-check"></i> Menunggu Konfirmasi Admin';
                    showToast('Silakan kirim foto bukti tadi di WhatsApp yg terbuka.');
                }, 2000);
            });
        }
    }

    // Restore Helper
    window.removeUpload = function () {
        elements.proofUpload.value = '';
        elements.uploadPreview.style.display = 'none';
        document.querySelector('.upload-placeholder').style.display = 'block';
    };

    window.copyAccountNumber = function () {
        navigator.clipboard.writeText(order.payment.accountNumber);
        showToast('Nomor rekening disalin!');
    };

    window.copyAmount = function () {
        navigator.clipboard.writeText(order.total.toString());
        showToast('Nominal disalin!');
    };

    window.contactWhatsApp = function () {
        const message = `Halo Admin Sinar Jaya, saya ingin konfirmasi pesanan:\n\nNo. Pesanan: ${order.orderNumber}\nTotal: ${formatRupiah(order.total)}\n\nMohon info status pembayaran saya. Terima kasih.`;
        const waUrl = `https://wa.me/6289682527190?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    };

    // --- Helpers ---
    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    }

    function formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('id-ID', options) + ' WIB';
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
