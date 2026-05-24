const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./db/database');

const app = express();
const PORT = 3000;

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

const multer = require('multer');
const fs = require('fs');

// Setup multer for product image uploads
const uploadDir = path.join(__dirname, 'images', 'products');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Safe filename with original extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'prod-' + uniqueSuffix + ext);
    }
});

const upload = multer({ storage: storage });

// --- AUTH HELPER (Simple Session) ---
const sessions = {}; // Menyimpan session token di memori server

// --- ADMIN CREDENTIALS ---
const ADMIN_EMAIL = 'admin@sinarjaya.com';
const ADMIN_PASSWORD = 'Admin@2026';

// --- SEED ADMIN ACCOUNT ---
async function seedAdmin() {
    try {
        const existing = await db.findUserByEmail(ADMIN_EMAIL);
        if (!existing) {
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
            const adminId = uuidv4();
            await db.createUser({
                id: adminId,
                name: 'Administrator',
                email: ADMIN_EMAIL,
                phone: '081234567890',
                password: hashedPassword,
                role: 'admin'
            });
            console.log('✅ Admin account seeded successfully.');
            console.log(`   Email: ${ADMIN_EMAIL}`);
            console.log(`   Password: ${ADMIN_PASSWORD}`);
        } else if (existing.role !== 'admin') {
            // Update role ke admin jika belum
            await db.updateUserRole(existing.id, 'admin');
            console.log('✅ Existing admin account role updated.');
        } else {
            console.log('✅ Admin account already exists.');
        }
    } catch (err) {
        console.error('❌ Failed to seed admin:', err.message);
    }
}

// --- ADMIN AUTH MIDDLEWARE ---
function requireAdmin(req, res, next) {
    const token = req.headers['authorization'];
    if (!token || !sessions[token]) {
        return res.status(401).json({ message: 'Unauthorized: Token tidak valid' });
    }
    if (sessions[token].role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Akses admin diperlukan' });
    }
    req.adminUser = sessions[token];
    next();
}

// --- ROUTES ---

// ============= ADMIN AUTH =============

// Admin Login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`[ADMIN LOGIN ATTEMPT] Email: ${email}`);

        const user = await db.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Email admin tidak terdaftar' });
        }

        // Cek apakah role admin
        if (user.role !== 'admin') {
            console.log(`[ADMIN LOGIN FAIL] User ${email} is not admin`);
            return res.status(403).json({ message: 'Akun ini bukan admin. Gunakan halaman login biasa.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log(`[ADMIN LOGIN FAIL] Wrong password for: ${email}`);
            return res.status(401).json({ message: 'Password salah' });
        }

        // Buat Session Token
        const token = uuidv4();
        sessions[token] = {
            userId: user.id,
            name: user.name,
            email: user.email,
            role: 'admin'
        };

        console.log(`[ADMIN LOGIN SUCCESS] Admin ${user.name} logged in.`);

        res.json({
            status: 'success',
            token: token,
            admin: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: 'admin'
            }
        });

    } catch (err) {
        console.error('Admin Login Error:', err);
        res.status(500).json({ message: 'Gagal login admin' });
    }
});

// Admin Verify Token
app.get('/api/admin/verify', requireAdmin, (req, res) => {
    res.json({
        status: 'success',
        admin: req.adminUser
    });
});

// Admin Logout
app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const token = req.headers['authorization'];
    delete sessions[token];
    res.json({ status: 'success', message: 'Logout berhasil' });
});

// Admin Upload Images
app.post('/api/admin/upload-images', requireAdmin, upload.array('images', 5), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ status: 'error', message: 'Tidak ada gambar yang diunggah' });
        }
        const filenames = req.files.map(f => f.filename);
        res.json({ status: 'success', images: filenames });
    } catch (err) {
        console.error('Upload Error:', err);
        res.status(500).json({ status: 'error', message: 'Gagal mengunggah gambar' });
    }
});

// Admin Reset Test Data
app.post('/api/admin/reset', requireAdmin, async (req, res) => {
    try {
        await db.resetTestData();
        console.log('[ADMIN] All test data has been reset.');
        res.json({ status: 'success', message: 'Semua data testing berhasil dihapus' });
    } catch (err) {
        console.error('Reset Error:', err);
        res.status(500).json({ message: 'Gagal mereset data' });
    }
});

// ============= ADMIN STATISTICS =============

// Get Dashboard Statistics
app.get('/api/admin/statistics', requireAdmin, async (req, res) => {
    try {
        const stats = await db.getStatistics();
        res.json({ status: 'success', data: stats });
    } catch (err) {
        console.error('Stats Error:', err);
        res.status(500).json({ message: 'Gagal memuat statistik' });
    }
});

// Get Monthly Sales Data (Chart)
app.get('/api/admin/sales-chart', requireAdmin, async (req, res) => {
    try {
        const salesData = await db.getMonthlySales();
        res.json({ status: 'success', data: salesData });
    } catch (err) {
        console.error('Sales Chart Error:', err);
        res.status(500).json({ message: 'Gagal memuat data penjualan' });
    }
});

// ============= ADMIN ORDER MANAGEMENT =============

// Get All Orders (Admin)
app.get('/api/admin/orders', requireAdmin, async (req, res) => {
    try {
        const { status, search } = req.query;
        let orders;

        if (search) {
            orders = await db.searchOrders(search);
        } else {
            orders = await db.getAllOrders();
        }

        // Filter by status if provided
        if (status && status !== 'all') {
            orders = orders.filter(o => o.status === status);
        }

        res.json({ status: 'success', data: orders });
    } catch (err) {
        console.error('Admin Orders Error:', err);
        res.status(500).json({ message: 'Gagal memuat pesanan' });
    }
});

// Update Order Status (Admin)
app.patch('/api/admin/orders/:orderNumber/status', requireAdmin, async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Status tidak valid' });
        }

        const result = await db.updateStatus(orderNumber, status);
        console.log(`[ADMIN] Order ${orderNumber} status updated to: ${status}`);

        res.json({ status: 'success', data: result });
    } catch (err) {
        console.error('Update Order Error:', err);
        res.status(500).json({ message: 'Gagal update status pesanan' });
    }
});

// ============= USER AUTH (EXISTING) =============

// 1. REGISTER
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Semua kolom wajib diisi' });
        }

        const existingUser = await db.findUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'Email sudah terdaftar' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = uuidv4();

        await db.createUser({
            id: userId,
            name,
            email,
            phone,
            password: hashedPassword
        });

        res.status(201).json({ status: 'success', message: 'Registrasi berhasil' });

    } catch (err) {
        console.error('Register Error:', err);
        res.status(500).json({ message: 'Gagal mendaftar' });
    }
});

// 2. LOGIN
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`[LOGIN ATTEMPT] Email: ${email}`);

        const user = await db.findUserByEmail(email);
        if (!user) {
            console.log(`[LOGIN FAIL] User not found: ${email}`);
            return res.status(401).json({ message: 'Email tidak terdaftar' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log(`[LOGIN FAIL] Wrong password for: ${email}`);
            return res.status(401).json({ message: 'Password salah' });
        }

        const token = uuidv4();
        sessions[token] = { userId: user.id, name: user.name, role: user.role };

        console.log(`[LOGIN SUCCESS] User ${user.name} logged in.`);

        res.json({
            status: 'success',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ message: 'Gagal login' });
    }
});

// 3. GET USER ORDERS (Protected)
app.get('/api/user/orders', async (req, res) => {
    const token = req.headers['authorization'];

    if (!token || !sessions[token]) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const userId = sessions[token].userId;

    try {
        const orders = await db.getUserOrders(userId);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Gagal mengambil data pesanan' });
    }
});

// --- PUBLIC ORDER ROUTES ---

app.get('/api/orders', async (req, res) => {
    try {
        const { search } = req.query;
        if (!search) {
            const orders = await db.getAllOrders();
            return res.json(orders);
        }

        const cleanSearch = search.trim();
        const phoneSearch = cleanSearch.replace(/\D/g, '');
        const term = phoneSearch.length > 5 ? phoneSearch : cleanSearch;
        const results = await db.searchOrders(term);
        res.json(results);
    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const newOrder = req.body;

        if (!newOrder.orderNumber || !newOrder.items) {
            return res.status(400).json({ status: 'error', message: 'Invalid order data' });
        }

        await db.createOrder(newOrder);
        console.log(`[NEW ORDER SQL] ${newOrder.orderNumber} - ${newOrder.total}`);
        res.status(201).json({ status: 'success', order: newOrder });
    } catch (err) {
        console.error('Create Order Error:', err);
        res.status(500).json({ status: 'error', message: 'Failed to save order' });
    }
});

app.patch('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const result = await db.updateStatus(id, status);
        res.json(result);
    } catch (err) {
        res.status(404).json({ message: 'Order not found' });
    }
});

// --- Start Server ---
app.listen(PORT, async () => {
    console.log(`===============================================`);
    console.log(`SERVER IS RUNNING at http://localhost:${PORT}`);
    console.log(`Database System: SQLite (Professional SQL)`);
    console.log(`Features: Auth (Login/Register) + Admin Panel`);
    console.log(`===============================================`);

    // Seed admin account
    await seedAdmin();

    console.log(`-----------------------------------------------`);
    console.log(`ADMIN LOGIN:`);
    console.log(`  URL:      http://localhost:${PORT}/admin-login.html`);
    console.log(`  Email:    ${ADMIN_EMAIL}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
    console.log(`===============================================`);
});
