document.addEventListener('DOMContentLoaded', () => {
    // --- Auth Check ---
    const adminToken = localStorage.getItem('sinarJayaAdminToken');
    const adminData = JSON.parse(localStorage.getItem('sinarJayaAdmin') || 'null');

    if (!adminToken) {
        window.location.href = 'admin-login.html';
        return;
    }

    // Verify token with server
    fetch('/api/admin/verify', {
        headers: { 'Authorization': adminToken }
    }).then(res => {
        if (!res.ok) {
            localStorage.removeItem('sinarJayaAdminToken');
            localStorage.removeItem('sinarJayaAdmin');
            window.location.href = 'admin-login.html';
        }
    }).catch(() => {
        // If server is not reachable, just continue with local data
        console.warn('Server not reachable, using local admin data');
    });

    // Display admin name
    const adminNameDisplay = document.getElementById('adminNameDisplay');
    if (adminNameDisplay && adminData) {
        adminNameDisplay.textContent = adminData.name || 'Admin';
    }

    // --- State ---
    let editingProductId = null;
    let deletingProductId = null;
    let allOrders = [];

    // --- DOM Elements ---
    const elements = {
        // Navigation
        navLinks: document.querySelectorAll('.admin-nav-link'),
        sections: document.querySelectorAll('.admin-section'),
        pageTitle: document.getElementById('pageTitle'),
        sidebarToggle: document.getElementById('sidebarToggle'),
        sidebar: document.querySelector('.admin-sidebar'),

        // Dashboard
        totalProducts: document.getElementById('totalProducts'),
        totalOrders: document.getElementById('totalOrders'),
        totalRevenue: document.getElementById('totalRevenue'),
        pendingOrders: document.getElementById('pendingOrders'),
        recentOrdersTable: document.getElementById('recentOrdersTable'),
        recentProductsTable: document.getElementById('recentProductsTable'),

        // Statistics
        statsCards: document.getElementById('statsCards'),
        salesChart: document.getElementById('salesChart'),
        revenueSummary: document.getElementById('revenueSummary'),

        // Products
        productsTableBody: document.getElementById('productsTableBody'),
        productSearch: document.getElementById('productSearch'),
        categoryFilter: document.getElementById('categoryFilter'),

        // Product Modal
        productModal: document.getElementById('productModal'),
        productForm: document.getElementById('productForm'),
        productModalTitle: document.getElementById('productModalTitle'),
        productId: document.getElementById('productId'),
        productName: document.getElementById('productName'),
        productCategory: document.getElementById('productCategory'),
        productPrice: document.getElementById('productPrice'),
        productBulkPrice: document.getElementById('productBulkPrice'),
        materialCheckboxes: document.getElementById('materialCheckboxes'),
        productStock: document.getElementById('productStock'),
        productMinOrder: document.getElementById('productMinOrder'),
        productStatus: document.getElementById('productStatus'),
        productDescription: document.getElementById('productDescription'),
        productFullDescription: document.getElementById('productFullDescription'),
        productSizes: document.getElementById('productSizes'),
        productImages: document.getElementById('productImages'),
        productImageUpload: document.getElementById('productImageUpload'),
        imagePreviewContainer: document.getElementById('imagePreviewContainer'),
        productIsCustomizable: document.getElementById('productIsCustomizable'),
        productIsBestSeller: document.getElementById('productIsBestSeller'),
        colorCheckboxes: document.getElementById('colorCheckboxes'),

        // Delete Modal
        deleteModal: document.getElementById('deleteModal'),
        deleteProductName: document.getElementById('deleteProductName'),

        // Orders
        ordersTableBody: document.getElementById('ordersTableBody'),
        orderSearch: document.getElementById('orderSearch'),
        orderStatusFilter: document.getElementById('orderStatusFilter'),
        orderStatsRow: document.getElementById('orderStatsRow'),

        // Order Detail Modal
        orderDetailModal: document.getElementById('orderDetailModal'),
        orderDetailTitle: document.getElementById('orderDetailTitle'),
        orderDetailBody: document.getElementById('orderDetailBody'),

        // Categories
        categoriesGrid: document.getElementById('categoriesGrid')
    };

    // --- Initialization ---
    init();

    function init() {
        populateDropdowns();
        renderProductsTable();
        renderCategories();
        setupEventListeners();
        loadDashboardData();
        loadOrders();
    }

    // --- Load Dashboard Data from Server ---
    async function loadDashboardData() {
        try {
            const res = await fetch('/api/admin/statistics', {
                headers: { 'Authorization': adminToken }
            });

            if (!res.ok) throw new Error('Failed to load statistics');

            const { data } = await res.json();

            // Update Dashboard Cards
            if (elements.totalProducts) elements.totalProducts.textContent = products.length;

            // Also update dashboard with local product revenue estimate if server has no orders
            if (!data.totalRevenue && products.length > 0) {
                // Show product count at minimum
            }
            if (elements.totalOrders) elements.totalOrders.textContent = data.totalOrders || 0;
            if (elements.totalRevenue) elements.totalRevenue.textContent = formatRupiah(data.totalRevenue || 0);
            if (elements.pendingOrders) elements.pendingOrders.textContent = data.pendingOrders || 0;

            // Render Recent Orders in Dashboard
            renderRecentOrders(data.recentOrders || []);

            // Render Recent Products
            renderRecentProducts();

            // Render Statistics Section
            renderStatisticsCards(data);

            // Load Chart Data
            loadSalesChart();

        } catch (err) {
            console.error('Dashboard load error:', err);
            // Fallback to local data
            if (elements.totalProducts) elements.totalProducts.textContent = products.length;
            renderRecentProducts();
        }
    }

    // --- Render Recent Orders (Dashboard) ---
    function renderRecentOrders(orders) {
        if (!elements.recentOrdersTable) return;

        if (!orders.length) {
            elements.recentOrdersTable.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 40px; color: #aaa;">
                        <i class="fas fa-inbox" style="font-size: 2rem; display: block; margin-bottom: 10px;"></i>
                        Belum ada pesanan
                    </td>
                </tr>`;
            return;
        }

        elements.recentOrdersTable.innerHTML = orders.map(o => `
            <tr>
                <td><strong style="color: var(--primary);">${o.orderNumber}</strong></td>
                <td>${o.customerName || '-'}</td>
                <td><strong>${formatRupiah(o.total || 0)}</strong></td>
                <td>${o.itemCount || 0} item</td>
                <td><span class="status-badge status-${o.status}">${getOrderStatusLabel(o.status)}</span></td>
                <td>${formatDate(o.createdAt)}</td>
            </tr>
        `).join('');
    }

    // --- Render Recent Products (Dashboard) ---
    function renderRecentProducts() {
        if (!elements.recentProductsTable) return;

        const recent = [...products].slice(0, 5);
        elements.recentProductsTable.innerHTML = recent.map(p => {
            const imgSrc = getProductImage(p);
            const price = p.unitPrice || p.bulkPrice || p.basePrice || 0;
            const stock = p.stock !== undefined ? p.stock : '∞';
            const status = p.status || 'ready';
            return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${imgSrc}" alt="${p.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 8px;" onerror="this.src='https://via.placeholder.com/40'">
                        <span>${p.name}</span>
                    </div>
                </td>
                <td>${getCategoryName(p.category)}</td>
                <td>${formatRupiah(price)}</td>
                <td>${stock}</td>
                <td><span class="status-badge status-${status}">${getStatusLabel(status)}</span></td>
            </tr>
        `;
        }).join('');
    }

    // --- Statistics Section ---
    function renderStatisticsCards(data) {
        if (!elements.statsCards) return;

        elements.statsCards.innerHTML = `
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #27ae60, #2ecc71);">
                    <i class="fas fa-money-bill-wave"></i>
                </div>
                <div class="stat-info">
                    <h3 style="font-size: 1.3rem; color: #27ae60;">${formatRupiah(data.totalRevenue || 0)}</h3>
                    <p>Total Pendapatan</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #1e4d40, #2d6a5a);">
                    <i class="fas fa-shopping-bag"></i>
                </div>
                <div class="stat-info">
                    <h3>${data.totalOrders || 0}</h3>
                    <p>Total Pesanan</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #3498db, #2980b9);">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-info">
                    <h3>${data.totalCustomers || 0}</h3>
                    <p>Total Pelanggan</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #f39c12, #e67e22);">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="stat-info">
                    <h3>${data.pendingOrders || 0}</h3>
                    <p>Menunggu Konfirmasi</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #9b59b6, #8e44ad);">
                    <i class="fas fa-cogs"></i>
                </div>
                <div class="stat-info">
                    <h3>${data.processingOrders || 0}</h3>
                    <p>Sedang Diproses</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #1abc9c, #16a085);">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-info">
                    <h3>${data.deliveredOrders || 0}</h3>
                    <p>Selesai Dikirim</p>
                </div>
            </div>
        `;
    }

    // --- Sales Chart ---
    async function loadSalesChart() {
        try {
            const res = await fetch('/api/admin/sales-chart', {
                headers: { 'Authorization': adminToken }
            });

            if (!res.ok) throw new Error('Failed to load chart');

            const { data } = await res.json();

            renderBarChart(data);
            renderRevenueSummary(data);
        } catch (err) {
            console.error('Chart load error:', err);
            if (elements.salesChart) {
                elements.salesChart.innerHTML = `
                    <div style="text-align: center; width: 100%; color: #aaa; padding: 60px 0;">
                        <i class="fas fa-chart-bar" style="font-size: 2rem; display: block; margin-bottom: 10px;"></i>
                        Belum ada data penjualan
                    </div>`;
            }
        }
    }

    function renderBarChart(data) {
        if (!elements.salesChart) return;

        if (!data || data.length === 0) {
            elements.salesChart.innerHTML = `
                <div style="text-align: center; width: 100%; color: #aaa; padding: 60px 0;">
                    <i class="fas fa-chart-bar" style="font-size: 2rem; display: block; margin-bottom: 10px;"></i>
                    Belum ada data penjualan untuk ditampilkan
                </div>`;
            return;
        }

        // Reverse so oldest is on left
        const chartData = [...data].reverse();
        const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];

        elements.salesChart.innerHTML = chartData.map(d => {
            const height = Math.max((d.revenue / maxRevenue) * 180, 8);
            const monthNum = parseInt(d.month.split('-')[1]) - 1;
            const monthLabel = monthNames[monthNum] || d.month;

            return `
                <div class="bar-item">
                    <div class="bar-fill" style="height: ${height}px;">
                        <div class="bar-tooltip">${formatRupiah(d.revenue)} (${d.orderCount} order)</div>
                    </div>
                    <span class="bar-label">${monthLabel}</span>
                </div>
            `;
        }).join('');
    }

    function renderRevenueSummary(data) {
        if (!elements.revenueSummary) return;

        const totalRev = data.reduce((sum, d) => sum + d.revenue, 0);
        const totalOrd = data.reduce((sum, d) => sum + d.orderCount, 0);
        const avgOrderValue = totalOrd > 0 ? totalRev / totalOrd : 0;

        elements.revenueSummary.innerHTML = `
            <div class="detail-item" style="text-align: center;">
                <label>Total Revenue (${data.length} Bulan)</label>
                <span class="revenue-highlight">${formatRupiah(totalRev)}</span>
            </div>
            <div class="detail-item" style="text-align: center;">
                <label>Total Order</label>
                <span style="font-size: 1.5rem; font-weight: 700; color: var(--primary);">${totalOrd}</span>
            </div>
            <div class="detail-item" style="text-align: center;">
                <label>Rata-rata per Order</label>
                <span style="font-size: 1.2rem; font-weight: 700; color: #3498db;">${formatRupiah(avgOrderValue)}</span>
            </div>
        `;
    }

    // --- Orders Management ---
    async function loadOrders() {
        try {
            const res = await fetch('/api/admin/orders', {
                headers: { 'Authorization': adminToken }
            });

            if (!res.ok) throw new Error('Failed to load orders');

            const result = await res.json();
            allOrders = result.data || [];

            renderOrderStats();
            renderOrdersTable();
        } catch (err) {
            console.error('Orders load error:', err);
            allOrders = [];
            renderOrderStats();
            renderOrdersTable();
        }
    }

    function renderOrderStats() {
        if (!elements.orderStatsRow) return;

        const pending = allOrders.filter(o => o.status === 'pending').length;
        const processing = allOrders.filter(o => o.status === 'processing' || o.status === 'confirmed').length;
        const shipped = allOrders.filter(o => o.status === 'shipped').length;
        const delivered = allOrders.filter(o => o.status === 'delivered').length;

        elements.orderStatsRow.innerHTML = `
            <div class="order-stat-mini" onclick="filterOrders('pending')">
                <h4 style="color: #f57c00;">${pending}</h4>
                <p><i class="fas fa-clock"></i> Pending</p>
            </div>
            <div class="order-stat-mini" onclick="filterOrders('processing')">
                <h4 style="color: #7b1fa2;">${processing}</h4>
                <p><i class="fas fa-cogs"></i> Diproses</p>
            </div>
            <div class="order-stat-mini" onclick="filterOrders('shipped')">
                <h4 style="color: #3f51b5;">${shipped}</h4>
                <p><i class="fas fa-truck"></i> Dikirim</p>
            </div>
            <div class="order-stat-mini" onclick="filterOrders('delivered')">
                <h4 style="color: #27ae60;">${delivered}</h4>
                <p><i class="fas fa-check-circle"></i> Selesai</p>
            </div>
        `;
    }

    function renderOrdersTable(statusFilter = 'all', searchTerm = '') {
        if (!elements.ordersTableBody) return;

        let filtered = allOrders.filter(o => {
            const matchStatus = statusFilter === 'all' || o.status === statusFilter;
            const matchSearch = !searchTerm ||
                (o.orderNumber && o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (o.address && o.address.name && o.address.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (o.address && o.address.phone && o.address.phone.includes(searchTerm));
            return matchStatus && matchSearch;
        });

        if (filtered.length === 0) {
            elements.ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 50px; color: #aaa;">
                        <i class="fas fa-inbox" style="font-size: 2.5rem; display: block; margin-bottom: 12px;"></i>
                        ${statusFilter !== 'all' ? `Tidak ada pesanan dengan status "${getOrderStatusLabel(statusFilter)}"` : 'Belum ada pesanan'}
                    </td>
                </tr>`;
            return;
        }

        elements.ordersTableBody.innerHTML = filtered.map(o => `
            <tr>
                <td><strong style="color: var(--primary); cursor: pointer;" onclick='viewOrderDetail(${JSON.stringify(o).replace(/'/g, "\\'")})'>${o.orderNumber || '-'}</strong></td>
                <td>${o.address ? o.address.name : '-'}</td>
                <td>${o.address ? o.address.phone : '-'}</td>
                <td><strong>${formatRupiah(o.total || 0)}</strong></td>
                <td>
                    <select class="status-select" onchange="updateOrderStatus('${o.orderNumber}', this.value)" style="background: white;">
                        <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>⏳ Pending</option>
                        <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>✅ Dikonfirmasi</option>
                        <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>⚙️ Diproses</option>
                        <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>🚚 Dikirim</option>
                        <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>📦 Selesai</option>
                        <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>❌ Dibatalkan</option>
                    </select>
                </td>
                <td>${formatDate(o.createdAt)}</td>
                <td>
                    <button class="action-btn edit" onclick='viewOrderDetail(${JSON.stringify(o).replace(/'/g, "\\'")})' title="Lihat Detail">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // --- Update Order Status ---
    window.updateOrderStatus = async function (orderNumber, newStatus) {
        try {
            const res = await fetch(`/api/admin/orders/${orderNumber}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': adminToken
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!res.ok) throw new Error('Gagal update status');

            // Update local data
            const orderIndex = allOrders.findIndex(o => o.orderNumber === orderNumber);
            if (orderIndex !== -1) {
                allOrders[orderIndex].status = newStatus;
            }

            renderOrderStats();
            loadDashboardData();

            // Success feedback
            showToast(`Status pesanan ${orderNumber} diubah ke "${getOrderStatusLabel(newStatus)}"`, 'success');
        } catch (err) {
            console.error('Update status error:', err);
            showToast('Gagal mengubah status pesanan', 'error');
            loadOrders(); // Reload to revert
        }
    };

    // --- View Order Detail ---
    window.viewOrderDetail = function (order) {
        if (!elements.orderDetailModal || !elements.orderDetailBody) return;

        elements.orderDetailTitle.textContent = `Detail Pesanan: ${order.orderNumber}`;

        let itemsHtml = '';
        if (order.items && order.items.length > 0) {
            itemsHtml = order.items.map(item => `
                <div class="order-item-row">
                    <div class="order-item-info">
                        <img src="${getProductImagePath(item.image)}" onerror="this.src='https://via.placeholder.com/45'" alt="${item.name}">
                        <div>
                            <div class="order-item-name">${item.name || '-'}</div>
                            <div class="order-item-meta">
                                ${item.size ? `Ukuran: ${item.size}` : ''} 
                                ${item.color ? `| Warna: ${item.color}` : ''} 
                                | Qty: ${item.qty || item.quantity || 1}
                            </div>
                        </div>
                    </div>
                    <div class="order-item-price">${formatRupiah(item.subtotal || item.price || 0)}</div>
                </div>
            `).join('');
        }

        elements.orderDetailBody.innerHTML = `
            <div class="order-detail-grid">
                <div class="detail-item">
                    <label>No. Order</label>
                    <span>${order.orderNumber}</span>
                </div>
                <div class="detail-item">
                    <label>Status</label>
                    <span class="status-badge status-${order.status}">${getOrderStatusLabel(order.status)}</span>
                </div>
                <div class="detail-item">
                    <label>Pelanggan</label>
                    <span>${order.address ? order.address.name : '-'}</span>
                </div>
                <div class="detail-item">
                    <label>Telepon</label>
                    <span>${order.address ? order.address.phone : '-'}</span>
                </div>
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <label>Alamat</label>
                    <span>${order.address ? `${order.address.address || order.address.street || ''}, ${order.address.city || ''}, ${order.address.province || ''} ${order.address.postal || order.address.postalCode || ''}` : '-'}</span>
                </div>
                <div class="detail-item">
                    <label>Metode Pembayaran</label>
                    <span>${order.payment ? (order.payment.bankName || order.payment.method || order.paymentMethod || '-') : (order.paymentMethod || '-')}</span>
                </div>
                <div class="detail-item">
                    <label>Kurir Pengiriman</label>
                    <span>${order.shipping ? (
                        order.shipping.method === 'jnt-kargo' ? 'J&T Kargo' :
                        order.shipping.method === 'jne' ? 'JNE' :
                        order.shipping.method === 'jnt' ? 'J&T Express' :
                        order.shipping.method === 'lainnya' ? 'Ekspedisi Lainnya' :
                        order.shipping.method || '-'
                    ) : '-'}</span>
                </div>
                <div class="detail-item">
                    <label>Tanggal Pesanan</label>
                    <span>${formatDate(order.createdAt)}</span>
                </div>
            </div>
            <h4 style="margin: 20px 0 10px; color: var(--primary);">
                <i class="fas fa-shopping-bag" style="margin-right: 8px;"></i>Item Pesanan
            </h4>
            <div class="order-items-list">
                ${itemsHtml || '<p style="color: #aaa; text-align: center; padding: 20px;">Tidak ada item</p>'}
            </div>
            <div style="text-align: right; margin-top: 20px; padding-top: 15px; border-top: 2px solid #f0f0f0;">
                <span style="font-size: 1rem; color: #888;">Total:</span>
                <span style="font-size: 1.3rem; font-weight: 700; color: var(--primary); margin-left: 10px;">${formatRupiah(order.total || 0)}</span>
            </div>
        `;

        elements.orderDetailModal.classList.add('active');
    };

    window.closeOrderDetailModal = function () {
        if (elements.orderDetailModal) {
            elements.orderDetailModal.classList.remove('active');
        }
    };

    // --- Filter Orders ---
    window.filterOrders = function (status) {
        if (elements.orderStatusFilter) {
            elements.orderStatusFilter.value = status;
        }
        renderOrdersTable(status, elements.orderSearch ? elements.orderSearch.value : '');
    };

    // --- Populate Dropdowns ---
    function populateDropdowns() {
        if (elements.categoryFilter) {
            elements.categoryFilter.innerHTML = '<option value="all">Semua Kategori</option>' +
                categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }

        if (elements.productCategory) {
            elements.productCategory.innerHTML = '<option value="">Pilih Kategori</option>' +
                categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }

        if (elements.materialCheckboxes) {
            elements.materialCheckboxes.innerHTML = availableMaterials.map(m => `
                <label class="color-checkbox">
                    <input type="checkbox" name="materials" value="${m.id}">
                    <span style="font-size: 0.9em;">${m.name}</span>
                </label>
            `).join('');
        }

        if (elements.colorCheckboxes) {
            elements.colorCheckboxes.innerHTML = availableColors.map(c => `
                <label class="color-checkbox">
                    <input type="checkbox" name="colors" value="${c.id}">
                    <span style="width: 15px; height: 15px; background: ${c.hex}; border-radius: 50%; display: inline-block; border: 1px solid #ddd;"></span>
                    ${c.name}
                </label>
            `).join('');
        }
    }

    // --- Products Table ---
    // Helper to get product image path (compatible with both old and new format)
    function getProductImage(p) {
        if (p.image) return getProductImagePath(p.image);
        if (p.images && p.images.length > 0) {
            return getProductImagePath(p.images[0]);
        }
        return 'https://via.placeholder.com/50?text=No+Img';
    }

    function renderProductsTable(filterCategory = 'all', searchTerm = '') {
        if (!elements.productsTableBody) return;

        let filtered = products.filter(p => {
            const matchCategory = filterCategory === 'all' || p.category === filterCategory;
            const matchSearch = !searchTerm ||
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.description || '').toLowerCase().includes(searchTerm.toLowerCase());
            return matchCategory && matchSearch;
        });

        if (filtered.length === 0) {
            elements.productsTableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 40px;">
                        <i class="fas fa-box-open" style="font-size: 2rem; color: #ddd; margin-bottom: 10px; display: block;"></i>
                        Tidak ada produk ditemukan.
                    </td>
                </tr>
            `;
            return;
        }

        elements.productsTableBody.innerHTML = filtered.map(p => {
            const imgSrc = getProductImage(p);
            const price = p.unitPrice || p.bulkPrice || p.basePrice || 0;
            const stock = p.stock !== undefined ? p.stock : '∞';
            const status = p.status || 'ready';
            return `
            <tr>
                <td>${p.id}</td>
                <td>
                    <img src="${imgSrc}" alt="${p.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;" onerror="this.src='https://via.placeholder.com/50'">
                </td>
                <td><strong>${p.name}</strong></td>
                <td>${getCategoryName(p.category)}</td>
                <td>
                    <div style="font-size: 0.85rem;">
                        <div>Satuan: ${formatRupiah(p.unitPrice || p.basePrice || 0)}</div>
                        ${p.bulkPrice ? `<div style="color: var(--primary); font-weight: 700;">Grosir: ${formatRupiah(p.bulkPrice)}</div>` : ''}
                    </div>
                </td>
                <td>${stock}</td>
                <td><span class="status-badge status-${status}">${getStatusLabel(status)}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="action-btn edit" onclick="editProduct(${p.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="deleteProduct(${p.id})" title="Hapus">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');
    }

    // --- Categories ---
    function renderCategories() {
        if (!elements.categoriesGrid) return;

        elements.categoriesGrid.innerHTML = categories.map(c => {
            const count = products.filter(p => p.category === c.id).length;
            return `
                <div class="category-card-admin">
                    <i class="fas ${c.icon}"></i>
                    <h4>${c.name}</h4>
                    <p>${count} produk</p>
                </div>
            `;
        }).join('');
    }

    // --- Helper Functions ---
    function getCategoryName(id) {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : id;
    }

    function getStatusLabel(status) {
        const labels = {
            'ready': 'Ready Stock',
            'preorder': 'Pre-Order',
            'custom': 'Custom'
        };
        return labels[status] || status;
    }

    function getOrderStatusLabel(status) {
        const labels = {
            'pending': 'Menunggu',
            'confirmed': 'Dikonfirmasi',
            'processing': 'Diproses',
            'shipped': 'Dikirim',
            'delivered': 'Selesai',
            'cancelled': 'Dibatalkan'
        };
        return labels[status] || status;
    }

    function formatRupiah(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateStr;
        }
    }

    // --- Toast Notification ---
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            border-radius: 12px;
            color: white;
            font-size: 14px;
            font-weight: 600;
            z-index: 9999;
            animation: slideInRight 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            ${type === 'success' ? 'background: linear-gradient(135deg, #27ae60, #2ecc71);' : 'background: linear-gradient(135deg, #e74c3c, #c0392b);'}
        `;

        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // --- Product Modal Functions (Global) ---
    window.openProductModal = function () {
        editingProductId = null;
        elements.productForm.reset();
        elements.productModalTitle.textContent = 'Tambah Produk Baru';
        elements.colorCheckboxes.querySelectorAll('input').forEach(cb => cb.checked = false);
        if(elements.materialCheckboxes) elements.materialCheckboxes.querySelectorAll('input').forEach(cb => cb.checked = false);
        if(elements.productBulkPrice) elements.productBulkPrice.value = '';
        if(elements.productImageUpload) elements.productImageUpload.value = '';
        if(elements.imagePreviewContainer) elements.imagePreviewContainer.innerHTML = '';
        elements.productModal.classList.add('active');
    };

    window.closeProductModal = function () {
        elements.productModal.classList.remove('active');
        editingProductId = null;
    };

    window.editProduct = function (id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        editingProductId = id;
        elements.productModalTitle.textContent = 'Edit Produk';

        elements.productId.value = product.id;
        elements.productName.value = product.name;
        elements.productCategory.value = product.category;
        elements.productPrice.value = product.unitPrice || product.basePrice || 0;
        if(elements.productBulkPrice) elements.productBulkPrice.value = product.bulkPrice || '';
        
        // Handle materials checkboxes
        const activeMaterials = product.materials || (product.material ? [product.material] : []);
        if(elements.materialCheckboxes) {
            elements.materialCheckboxes.querySelectorAll('input').forEach(cb => {
                cb.checked = activeMaterials.includes(cb.value);
            });
        }
        elements.productStock.value = product.stock || 0;
        elements.productMinOrder.value = product.minOrder || 1;
        elements.productStatus.value = product.status || 'ready';
        elements.productDescription.value = product.description || '';
        elements.productFullDescription.value = product.fullDescription || '';
        
        // Handle sizes: could be array or sizeRange string
        if (product.sizes && product.sizes.length > 0) {
            elements.productSizes.value = product.sizes.join(', ');
        } else if (product.sizeRange) {
            elements.productSizes.value = product.sizeRange;
        } else {
            elements.productSizes.value = '';
        }
        
        // Handle images: could be 'image' string or 'images' array
        const allImages = product.images || (product.image ? [product.image] : []);
        elements.productImages.value = allImages.join(', ');
        if(elements.imagePreviewContainer) renderImagePreviews(allImages);
        elements.productIsCustomizable.checked = product.isCustomizable || false;
        elements.productIsBestSeller.checked = product.isBestSeller || false;

        elements.colorCheckboxes.querySelectorAll('input').forEach(cb => {
            cb.checked = (product.colors || []).includes(cb.value);
        });

        elements.productModal.classList.add('active');
    };

    window.deleteProduct = function (id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        deletingProductId = id;
        elements.deleteProductName.textContent = product.name;
        elements.deleteModal.classList.add('active');
    };

    window.closeDeleteModal = function () {
        elements.deleteModal.classList.remove('active');
        deletingProductId = null;
    };

    window.confirmDelete = function () {
        if (deletingProductId) {
            products = products.filter(p => p.id !== deletingProductId);
            saveProducts();
            renderProductsTable();
            loadDashboardData();
            closeDeleteModal();
            showToast('Produk berhasil dihapus!', 'success');
        }
    };

    window.showSection = function (sectionName) {
        elements.navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === sectionName);
        });
        elements.sections.forEach(section => {
            section.classList.toggle('active', section.id === `section-${sectionName}`);
        });

        const titles = {
            'dashboard': 'Dashboard',
            'statistics': 'Statistik Penjualan',
            'products': 'Manajemen Produk',
            'orders': 'Manajemen Pesanan',
            'categories': 'Kategori',
            'analytics': 'Analitik Lanjutan'
        };
        elements.pageTitle.textContent = titles[sectionName] || sectionName;

        // Reload data when switching sections
        if (sectionName === 'statistics') loadDashboardData();
        if (sectionName === 'orders') loadOrders();
        if (sectionName === 'analytics') loadAnalytics();
    };

    // --- Navigation Event Handler ---
    function setupEventListeners() {
        // Navigation
        elements.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(link.dataset.section);
            });
        });

        // Sidebar toggle
        if (elements.sidebarToggle) {
            elements.sidebarToggle.addEventListener('click', () => {
                elements.sidebar.classList.toggle('active');
            });
        }

        // Product search
        if (elements.productSearch) {
            elements.productSearch.addEventListener('input', (e) => {
                renderProductsTable(elements.categoryFilter.value, e.target.value);
            });
        }

        // Category filter
        if (elements.categoryFilter) {
            elements.categoryFilter.addEventListener('change', (e) => {
                renderProductsTable(e.target.value, elements.productSearch.value);
            });
        }

        // Product form submit
        if (elements.productForm) {
            elements.productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                saveProduct();
            });
        }

        // Order search
        if (elements.orderSearch) {
            elements.orderSearch.addEventListener('input', (e) => {
                renderOrdersTable(
                    elements.orderStatusFilter ? elements.orderStatusFilter.value : 'all',
                    e.target.value
                );
            });
        }

        // Order status filter
        if (elements.orderStatusFilter) {
            elements.orderStatusFilter.addEventListener('change', (e) => {
                renderOrdersTable(
                    e.target.value,
                    elements.orderSearch ? elements.orderSearch.value : ''
                );
            });
        }

        // Image upload handler
        if (elements.productImageUpload) {
            elements.productImageUpload.addEventListener('change', async (e) => {
                const files = e.target.files;
                if(files.length === 0) return;

                const formData = new FormData();
                Array.from(files).forEach(f => formData.append('images', f));

                try {
                    const originalText = elements.productImageUpload.previousElementSibling.textContent;
                    elements.productImageUpload.previousElementSibling.textContent = 'MENGUNGGAH...';
                    
                    const res = await fetch('/api/admin/upload-images', {
                        method: 'POST',
                        headers: { 'Authorization': adminToken },
                        body: formData
                    });
                    
                    const data = await res.json();
                    if(data.status === 'success') {
                        const oldImages = elements.productImages.value ? elements.productImages.value.split(',').map(s=>s.trim()).filter(s=>s) : [];
                        const uploadedWithPaths = data.images.map(img => 'images/products/' + img);
                        const allImages = [...oldImages, ...uploadedWithPaths];
                        elements.productImages.value = allImages.join(', ');
                        
                        renderImagePreviews(allImages);
                        showToast('Gambar berhasil diunggah', 'success');
                    } else {
                        throw new Error(data.message || 'Gagal ungga');
                    }
                    
                    elements.productImageUpload.previousElementSibling.textContent = originalText;
                    elements.productImageUpload.value = ''; // clear input prompt
                } catch (err) {
                    showToast(err.message, 'error');
                }
            });
        }
    }

    // --- Image Preview Logic ---
    function renderImagePreviews(images) {
        if (!elements.imagePreviewContainer) return;
        elements.imagePreviewContainer.innerHTML = images.map((img, index) => {
            const src = getProductImagePath(img);
            return `
                <div style="position: relative; width: 60px; height: 60px;">
                    <img src="${src}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 6px; border: 1px solid #ddd;">
                    <button type="button" onclick="removeUploadedImage(${index})" title="Hapus Gambar" style="position: absolute; top: -5px; right: -5px; background: red; color: white; border: none; border-radius: 50%; width: 20px; height: 20px; font-size: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }).join('');
    }

    window.removeUploadedImage = function(index) {
        let images = elements.productImages.value ? elements.productImages.value.split(',').map(s=>s.trim()).filter(s=>s) : [];
        images.splice(index, 1);
        elements.productImages.value = images.join(', ');
        renderImagePreviews(images);
    };

    // --- Save Product ---
    function saveProduct() {
        const selectedColors = Array.from(elements.colorCheckboxes.querySelectorAll('input:checked'))
            .map(cb => cb.value);

        const selectedMaterials = elements.materialCheckboxes ? 
            Array.from(elements.materialCheckboxes.querySelectorAll('input:checked')).map(cb => cb.value) : [];

        const sizesStr = elements.productSizes.value;
        const sizes = sizesStr ? sizesStr.split(',').map(s => s.trim()).filter(s => s) : [];

        const imagesStr = elements.productImages.value;
        const images = imagesStr ? imagesStr.split(',').map(s => s.trim()).filter(s => s) : ['placeholder.jpg'];

        const priceVal = parseInt(elements.productPrice.value) || 0;
        const bulkPriceVal = elements.productBulkPrice && elements.productBulkPrice.value ? 
            parseInt(elements.productBulkPrice.value) : Math.round(priceVal * 0.85);
        
        const productData = {
            id: editingProductId || getNextProductId(),
            name: elements.productName.value,
            category: elements.productCategory.value,
            unitPrice: priceVal,
            bulkPrice: bulkPriceVal,
            description: elements.productDescription.value,
            fullDescription: elements.productFullDescription.value,
            materials: selectedMaterials,
            image: images[0] || '',
            images: images,
            sizeRange: sizes.length >= 2 ? `${sizes[0]}-${sizes[sizes.length - 1]}` : (sizes[0] || 'S-XL'),
            sizes: sizes,
            colors: selectedColors,
            stock: parseInt(elements.productStock.value) || 0,
            minOrder: parseInt(elements.productMinOrder.value) || 1,
            isCustomizable: elements.productIsCustomizable.checked,
            customOptions: [],
            status: elements.productStatus.value,
            isBestSeller: elements.productIsBestSeller.checked,
            createdAt: editingProductId ?
                (products.find(p => p.id === editingProductId)?.createdAt || new Date().toISOString().split('T')[0]) :
                new Date().toISOString().split('T')[0]
        };

        if (editingProductId) {
            const index = products.findIndex(p => p.id === editingProductId);
            if (index !== -1) {
                products[index] = productData;
            }
        } else {
            products.push(productData);
        }

        saveProducts();
        renderProductsTable();
        loadDashboardData();
        closeProductModal();

        showToast(editingProductId ? 'Produk berhasil diperbarui!' : 'Produk berhasil ditambahkan!', 'success');
    }

    // --- Admin Logout ---
    window.adminLogout = async function () {
        if (!confirm('Apakah Anda yakin ingin keluar dari Admin Panel?')) return;

        try {
            await fetch('/api/admin/logout', {
                method: 'POST',
                headers: { 'Authorization': adminToken }
            });
        } catch (err) {
            console.error('Logout error:', err);
        }

        localStorage.removeItem('sinarJayaAdminToken');
        localStorage.removeItem('sinarJayaAdmin');
        window.location.href = 'admin-login.html';
    };

    // --- Reset Logic ---
    window.resetTestData = async function () {
        if (confirm('PERINGATAN: HAPUS SEMUA DATA TESTING?\n\nTindakan ini akan menghapus:\n- Semua Pesanan (dari Database & History)\n- Semua User Non-Admin\n- Semua Item di Keranjang\n- Data Alamat\n- Produk yang baru Anda input (bukan bawaan sistem)\n\nData akan kembali fresh seperti awal.')) {
            try {
                // 1. Reset database via server API
                const res = await fetch('/api/admin/reset', {
                    method: 'POST',
                    headers: { 'Authorization': adminToken }
                });

                if (!res.ok) throw new Error('Gagal mereset database');

                // 2. Reset localStorage (keep admin session)
                const savedToken = localStorage.getItem('sinarJayaAdminToken');
                const savedAdmin = localStorage.getItem('sinarJayaAdmin');
                localStorage.clear();
                if (savedToken) localStorage.setItem('sinarJayaAdminToken', savedToken);
                if (savedAdmin) localStorage.setItem('sinarJayaAdmin', savedAdmin);

                alert('Semua data testing berhasil dihapus dari database & browser!\nWebsite fresh kembali.');
                window.location.reload();
            } catch (err) {
                console.error('Reset error:', err);
                alert('Gagal mereset data: ' + err.message);
            }
        }
    };

    // =============================================
    // === ANALYTICS MODULE (Additive - No Changes to Existing Code) ===
    // =============================================

    async function loadAnalytics() {
        // Ensure orders are loaded
        if (allOrders.length === 0) {
            try {
                const res = await fetch('/api/admin/orders', {
                    headers: { 'Authorization': adminToken }
                });
                if (res.ok) {
                    const result = await res.json();
                    allOrders = result.data || [];
                }
            } catch (err) {
                console.error('Analytics load error:', err);
            }
        }

        renderAnalyticsSummary();
        renderStatusPieChart();
        renderTopProducts();
        renderCustomerCities();
    }

    function renderAnalyticsSummary() {
        const container = document.getElementById('analyticsSummary');
        if (!container) return;

        const totalOrders = allOrders.length;
        const totalRevenue = allOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        const completedOrders = allOrders.filter(o => o.status === 'delivered').length;
        const completionRate = totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(1) : 0;

        // Unique customers
        const uniqueCustomers = new Set(allOrders.map(o => o.address?.phone || o.address?.name || 'unknown')).size;

        // Total items sold
        const totalItemsSold = allOrders.filter(o => o.status !== 'cancelled')
            .reduce((sum, o) => sum + (o.items ? o.items.reduce((s, i) => s + (i.qty || 1), 0) : 0), 0);

        container.innerHTML = `
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #27ae60, #2ecc71);">
                    <i class="fas fa-money-bill-wave"></i>
                </div>
                <div class="stat-info">
                    <h3 style="font-size: 1.2rem; color: #27ae60;">${formatRupiah(totalRevenue)}</h3>
                    <p>Total Pendapatan</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #3498db, #2980b9);">
                    <i class="fas fa-calculator"></i>
                </div>
                <div class="stat-info">
                    <h3 style="color: #3498db;">${formatRupiah(avgOrderValue)}</h3>
                    <p>Rata-rata per Order</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #9b59b6, #8e44ad);">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="stat-info">
                    <h3 style="color: #9b59b6;">${completionRate}%</h3>
                    <p>Tingkat Penyelesaian</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #f39c12, #e67e22);">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-info">
                    <h3 style="color: #f39c12;">${uniqueCustomers}</h3>
                    <p>Pelanggan Unik</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #1abc9c, #16a085);">
                    <i class="fas fa-cubes"></i>
                </div>
                <div class="stat-info">
                    <h3 style="color: #1abc9c;">${totalItemsSold}</h3>
                    <p>Total Item Terjual</p>
                </div>
            </div>
            <div class="stat-card-lg">
                <div class="stat-icon" style="background: linear-gradient(135deg, #e74c3c, #c0392b);">
                    <i class="fas fa-shopping-bag"></i>
                </div>
                <div class="stat-info">
                    <h3 style="color: #e74c3c;">${totalOrders}</h3>
                    <p>Total Transaksi</p>
                </div>
            </div>
        `;
    }

    function renderStatusPieChart() {
        const container = document.getElementById('statusPieChart');
        if (!container) return;

        const statusCounts = {
            'pending': { label: 'Menunggu', color: '#f39c12', count: 0 },
            'confirmed': { label: 'Dikonfirmasi', color: '#3498db', count: 0 },
            'processing': { label: 'Diproses', color: '#9b59b6', count: 0 },
            'shipped': { label: 'Dikirim', color: '#3f51b5', count: 0 },
            'delivered': { label: 'Selesai', color: '#27ae60', count: 0 },
            'cancelled': { label: 'Dibatalkan', color: '#e74c3c', count: 0 }
        };

        allOrders.forEach(o => {
            if (statusCounts[o.status]) statusCounts[o.status].count++;
        });

        const total = allOrders.length;
        if (total === 0) {
            container.innerHTML = '<p style="color: #aaa; text-align: center;">Belum ada data pesanan</p>';
            return;
        }

        // Build CSS conic-gradient pie chart
        let gradientParts = [];
        let currentDeg = 0;
        const activeStatuses = Object.entries(statusCounts).filter(([, v]) => v.count > 0);

        activeStatuses.forEach(([, val]) => {
            const deg = (val.count / total) * 360;
            gradientParts.push(`${val.color} ${currentDeg}deg ${currentDeg + deg}deg`);
            currentDeg += deg;
        });

        const legendHtml = activeStatuses.map(([, val]) => `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <div style="width: 14px; height: 14px; border-radius: 4px; background: ${val.color}; flex-shrink: 0;"></div>
                <span style="font-size: 13px; color: #555;">${val.label}</span>
                <span style="font-size: 13px; font-weight: 700; color: #333; margin-left: auto;">${val.count} <span style="color: #aaa; font-weight: 400;">(${((val.count / total) * 100).toFixed(0)}%)</span></span>
            </div>
        `).join('');

        container.innerHTML = `
            <div style="display: flex; align-items: center; gap: 30px; width: 100%; flex-wrap: wrap; justify-content: center;">
                <div style="width: 180px; height: 180px; border-radius: 50%; background: conic-gradient(${gradientParts.join(', ')}); box-shadow: 0 5px 20px rgba(0,0,0,0.1); position: relative; flex-shrink: 0;">
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 90px; height: 90px; background: white; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.05);">
                        <span style="font-size: 22px; font-weight: 700; color: var(--primary);">${total}</span>
                        <span style="font-size: 10px; color: #888;">PESANAN</span>
                    </div>
                </div>
                <div style="flex: 1; min-width: 180px;">
                    ${legendHtml}
                </div>
            </div>
        `;
    }

    function renderTopProducts() {
        const container = document.getElementById('topProductsList');
        if (!container) return;

        // Count product occurrences from all orders
        const productMap = {};
        allOrders.filter(o => o.status !== 'cancelled').forEach(o => {
            if (o.items) {
                o.items.forEach(item => {
                    const key = item.name || 'Unknown';
                    if (!productMap[key]) {
                        productMap[key] = { name: key, qty: 0, revenue: 0 };
                    }
                    productMap[key].qty += (item.qty || 1);
                    productMap[key].revenue += (item.price || 0) * (item.qty || 1);
                });
            }
        });

        const sorted = Object.values(productMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

        if (sorted.length === 0) {
            container.innerHTML = '<p style="color: #aaa; text-align: center; padding: 40px;">Belum ada data produk terjual</p>';
            return;
        }

        const maxQty = sorted[0].qty;
        const medals = ['🥇', '🥈', '🥉', '4.', '5.'];

        container.innerHTML = sorted.map((p, i) => `
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 10px; background: ${i === 0 ? '#fffbeb' : '#fafafa'}; margin-bottom: 8px; transition: transform 0.2s;" onmouseenter="this.style.transform='translateX(5px)'" onmouseleave="this.style.transform='translateX(0)'">
                <span style="font-size: 20px; width: 30px; text-align: center;">${medals[i]}</span>
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: #2d3748; font-size: 14px;">${p.name}</div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
                        <div style="flex: 1; height: 6px; background: #f0f0f0; border-radius: 3px; overflow: hidden;">
                            <div style="height: 100%; width: ${(p.qty / maxQty * 100)}%; background: linear-gradient(90deg, var(--primary), #2ecc71); border-radius: 3px;"></div>
                        </div>
                        <span style="font-size: 12px; color: #888; white-space: nowrap;">${p.qty} pcs</span>
                    </div>
                </div>
                <span style="font-weight: 700; color: var(--primary); font-size: 13px; white-space: nowrap;">${formatRupiah(p.revenue)}</span>
            </div>
        `).join('');
    }

    function renderCustomerCities() {
        const container = document.getElementById('customerCities');
        if (!container) return;

        // Count orders by city
        const cityMap = {};
        allOrders.forEach(o => {
            const city = (o.address?.city || 'Tidak diketahui').trim();
            if (!cityMap[city]) cityMap[city] = { count: 0, revenue: 0 };
            cityMap[city].count++;
            cityMap[city].revenue += (o.total || 0);
        });

        const sorted = Object.entries(cityMap)
            .map(([city, data]) => ({ city, ...data }))
            .sort((a, b) => b.count - a.count);

        if (sorted.length === 0) {
            container.innerHTML = '<p style="color: #aaa; text-align: center; padding: 40px;">Belum ada data kota</p>';
            return;
        }

        const colors = ['#e74c3c', '#3498db', '#27ae60', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22'];
        const maxCount = sorted[0].count;

        container.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
                ${sorted.map((c, i) => `
                    <div style="display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 12px; background: #fafafa; border-left: 4px solid ${colors[i % colors.length]};">
                        <div style="width: 40px; height: 40px; border-radius: 10px; background: ${colors[i % colors.length]}15; color: ${colors[i % colors.length]}; display: flex; align-items: center; justify-content: center; font-size: 16px;">
                            <i class="fas fa-map-marker-alt"></i>
                        </div>
                        <div style="flex: 1;">
                            <div style="font-weight: 600; color: #2d3748; font-size: 14px;">${c.city}</div>
                            <div style="font-size: 12px; color: #888;">${c.count} pesanan · ${formatRupiah(c.revenue)}</div>
                            <div style="height: 4px; background: #f0f0f0; border-radius: 2px; margin-top: 6px; overflow: hidden;">
                                <div style="height: 100%; width: ${(c.count / maxCount * 100)}%; background: ${colors[i % colors.length]}; border-radius: 2px;"></div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
});
