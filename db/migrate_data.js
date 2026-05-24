const fs = require('fs');
const path = require('path');
const db = require('./database');

const OLD_DB_FILE = path.join(__dirname, '../data/orders.json');

console.log('🔄 Starting Data Migration...');

if (fs.existsSync(OLD_DB_FILE)) {
    try {
        const raw = fs.readFileSync(OLD_DB_FILE, 'utf-8');
        const oldOrders = JSON.parse(raw);

        console.log(`📊 Found ${oldOrders.length} orders to migrate.`);

        let successCount = 0;

        // Proses migrasi satu per satu
        const migrate = async () => {
            for (const order of oldOrders) {
                try {
                    // Cek apakah order sudah ada (prevents duplicates if ran twice)
                    // Kami gunakan try catch pada insert, karena order_number UNIQUE akan error jika duplikat
                    await db.createOrder(order);
                    successCount++;
                    process.stdout.write('.'); // Progress dot
                } catch (err) {
                    if (err.message && err.message.includes('UNIQUE constraint failed')) {
                        // Skip duplicate
                    } else {
                        console.error('\n❌ Failed to migrate order:', order.orderNumber, err.message);
                    }
                }
            }
            console.log(`\n✅ Migration Complete! ${successCount} orders migrated.`);
        };

        // Tunggu DB ready sebentar (async init)
        setTimeout(() => {
            migrate();
        }, 1000);

    } catch (err) {
        console.error('❌ Error reading old DB:', err);
    }
} else {
    console.log('⚠️ Old database file not found. Skipping migration.');
}
