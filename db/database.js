const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Lokasi file database
const DB_PATH = path.join(__dirname, 'sinarjaya.sqlite');

// Koneksi Database
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('❌ Database error:', err.message);
    } else {
        console.log('✅ Connected to SQLite database.');
        initDB();
    }
});

// Inisialisasi Tabel
function initDB() {
    db.serialize(() => {
        // 1. Tabel Orders
        db.run(`CREATE TABLE IF NOT EXISTS orders (
            order_number TEXT PRIMARY KEY,
            user_id TEXT,
            customer_name TEXT,
            customer_phone TEXT,
            total_price REAL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            order_json TEXT
        )`);

        // 2. Tabel Users
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            phone TEXT,
            role TEXT DEFAULT 'customer',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        console.log('✅ Database tables (Orders & Users) ready.');
    });
}

// Helper Functions
const dbOps = {
    // --- USER MANAGEMENT ---

    // Cari User by Email
    findUserByEmail: (email) => {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM users WHERE email = ?", [email], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    },

    // Cari User by ID
    findUserById: (id) => {
        return new Promise((resolve, reject) => {
            db.get("SELECT id, name, email, phone, role FROM users WHERE id = ?", [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    },

    // Register User Baru (Support role parameter)
    createUser: (user) => {
        return new Promise((resolve, reject) => {
            const role = user.role || 'customer';
            const sql = `INSERT INTO users (id, name, email, password, phone, role) VALUES (?, ?, ?, ?, ?, ?)`;
            db.run(sql, [user.id, user.name, user.email, user.password, user.phone, role], function (err) {
                if (err) reject(err);
                else resolve(user.id);
            });
        });
    },

    // Update User Role
    updateUserRole: (userId, role) => {
        return new Promise((resolve, reject) => {
            db.run("UPDATE users SET role = ? WHERE id = ?", [role, userId], function (err) {
                if (err) reject(err);
                else resolve({ changes: this.changes });
            });
        });
    },

    // --- ORDER MANAGEMENT ---

    // Ambil Semua Order
    getAllOrders: () => {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM orders ORDER BY created_at DESC", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows.map(row => JSON.parse(row.order_json)));
            });
        });
    },

    // Ambil Order Milik User Tertentu
    getUserOrders: (userId) => {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows.map(row => JSON.parse(row.order_json)));
            });
        });
    },

    // Cari Order
    searchOrders: (query) => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM orders 
                WHERE order_number LIKE ? 
                OR customer_phone LIKE ?
                OR customer_name LIKE ?
                ORDER BY created_at DESC
            `;
            const param = `%${query}%`;
            db.all(sql, [param, param, param], (err, rows) => {
                if (err) reject(err);
                else resolve(rows.map(row => JSON.parse(row.order_json)));
            });
        });
    },

    // Tambah Order Baru
    createOrder: (order) => {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO orders (order_number, user_id, customer_name, customer_phone, total_price, status, created_at, order_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const orderNum = order.orderNumber;
            const userId = order.userId || null;
            const name = order.address.name;
            const phone = order.address.phone.replace(/\D/g, '');
            const total = order.total;
            const status = order.status || 'pending';
            const createdAt = order.createdAt || new Date().toISOString();
            const json = JSON.stringify(order);

            db.run(sql, [orderNum, userId, name, phone, total, status, createdAt, json], function (err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    },

    // Update Status
    updateStatus: (orderNumber, newStatus) => {
        return new Promise((resolve, reject) => {
            db.get("SELECT order_json FROM orders WHERE order_number = ?", [orderNumber], (err, row) => {
                if (err || !row) {
                    reject(err || 'Order not found');
                    return;
                }

                let orderData = JSON.parse(row.order_json);
                orderData.status = newStatus;

                const updateSql = `
                    UPDATE orders 
                    SET status = ?, order_json = ? 
                    WHERE order_number = ?
                `;

                db.run(updateSql, [newStatus, JSON.stringify(orderData), orderNumber], function (err) {
                    if (err) reject(err);
                    else resolve({ status: 'success', order: orderData });
                });
            });
        });
    },

    // --- STATISTICS (Admin Dashboard) ---

    // Get Overall Statistics
    getStatistics: () => {
        return new Promise((resolve, reject) => {
            const stats = {};

            db.serialize(() => {
                // Total Orders
                db.get("SELECT COUNT(*) as total FROM orders", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.totalOrders = row.total;
                });

                // Total Revenue
                db.get("SELECT COALESCE(SUM(total_price), 0) as total FROM orders WHERE status != 'cancelled'", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.totalRevenue = row.total;
                });

                // Pending Orders
                db.get("SELECT COUNT(*) as total FROM orders WHERE status = 'pending'", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.pendingOrders = row.total;
                });

                // Processing Orders
                db.get("SELECT COUNT(*) as total FROM orders WHERE status = 'processing' OR status = 'confirmed'", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.processingOrders = row.total;
                });

                // Delivered Orders
                db.get("SELECT COUNT(*) as total FROM orders WHERE status = 'delivered'", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.deliveredOrders = row.total;
                });

                // Total Customers
                db.get("SELECT COUNT(*) as total FROM users WHERE role = 'customer'", [], (err, row) => {
                    if (err) { reject(err); return; }
                    stats.totalCustomers = row.total;
                });

                // Recent Orders (last 5)
                db.all("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5", [], (err, rows) => {
                    if (err) { reject(err); return; }
                    stats.recentOrders = rows.map(row => {
                        const orderData = JSON.parse(row.order_json);
                        return {
                            orderNumber: row.order_number,
                            customerName: row.customer_name,
                            total: row.total_price,
                            status: row.status,
                            createdAt: row.created_at,
                            itemCount: orderData.items ? orderData.items.length : 0
                        };
                    });

                    resolve(stats);
                });
            });
        });
    },

    // Get Monthly Sales Data
    getMonthlySales: () => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT 
                    strftime('%Y-%m', created_at) as month,
                    COUNT(*) as orderCount,
                    COALESCE(SUM(total_price), 0) as revenue
                FROM orders 
                WHERE status != 'cancelled'
                GROUP BY strftime('%Y-%m', created_at)
                ORDER BY month DESC
                LIMIT 12
            `;
            db.all(sql, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    },

    // Reset Test Data (Clear all orders and non-admin users)
    resetTestData: () => {
        return new Promise((resolve, reject) => {
            db.serialize(() => {
                db.run("DELETE FROM orders", [], (err) => {
                    if (err) { reject(err); return; }
                });
                db.run("DELETE FROM users WHERE role != 'admin'", [], (err) => {
                    if (err) { reject(err); return; }
                    resolve({ status: 'success', message: 'All test data cleared' });
                });
            });
        });
    }
};

module.exports = dbOps;
