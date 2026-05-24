// ============================================
// SINAR JAYA KONVEKSI - DATABASE PRODUK
// ============================================

// Categories
const categories = [
    {
        id: 'kaos',
        name: 'Kaos',
        icon: 'fa-tshirt',
        image: 'images/categories/Kaos/kaos polos.png',
        description: 'Kaos polos dan sablon dengan bahan nyaman untuk kebutuhan harian maupun komunitas.',
        features: ['Cotton Combed & Carded', 'Sablon Plastisol/DTF', 'Berbagai Jenis Kerah', 'Custom Desain']
    },
    {
        id: 'kemeja',
        name: 'Kemeja',
        icon: 'fa-user-tie',
        image: 'images/categories/Kemeja/kemeja PDH lengan pendek 1.jpg',
        description: 'Kemeja formal dan casual untuk kerja, seragam kantor, dan acara khusus.',
        features: ['Bahan Drill/Oxford', 'Obras & Jahitan Rantai', 'Lengan Panjang/Pendek', 'Custom Bordir']
    },
    {
        id: 'rompi',
        name: 'Rompi',
        icon: 'fa-vest',
        image: 'images/categories/Rompi/rompi puffer.png',
        description: 'Rompi untuk perlengkapan lapangan, organisasi, atau harian.',
        features: ['Bahan Puffy/Drill', 'Resleting YKK', 'Kantong Fungsional', 'Model Modern']
    },
    {
        id: 'seragam',
        name: 'Seragam Sekolah',
        icon: 'fa-graduation-cap',
        image: 'images/categories/Seragam Sekolah/stelan seragam SMA.jpg',
        description: 'Produksi berbagai jenis seragam sekolah mulai dari tingkat SD, SMP, hingga SMA.',
        features: ['Bahan Osis/Drill', 'Batik Custom Sekolah', 'Stelan Olahraga', 'Atribut Lengkap']
    },
    {
        id: 'jaket',
        name: 'Jaket',
        icon: 'fa-tshirt',
        image: 'images/categories/Jaket/jaket bomber custom.png',
        description: 'Produksi berbagai macam jaket dengan bahan berkualitas untuk instansi, komunitas, maupun brand.',
        features: ['Bahan Taslan/Drill/Fleece', 'Custom Bordir/Sablon', 'Model Bomber/Varsity/Hoodie', 'Full Furing & Padding']
    },
    {
        id: 'lainnya',
        name: 'Lainnya',
        icon: 'fa-box-open',
        image: 'images/categories/lainnya/wearpack 1.png',
        description: 'Berbagai produk konveksi lainnya seperti Wearpack, Blazer, dan Jas Almamater.',
        features: ['Wearpack Standar K3', 'Jas Almamater Rapi', 'Blazer Eksklusif', 'Kualitas Jahit Butik']
    }
];

// Products Database
const defaultProducts = [
    // KAOS
    { id: 1, name: 'Kaos Kerah', category: 'kaos', materials: ['cotton-combed-24s', 'cotton-combed-30s', 'teteron'], unitPrice: 65000, bulkPrice: 55000, description: 'Kaos kerah dengan bahan Cotton Combed 24s/30s dan Teteron Cotton yang lembut, adem, serta menyerap keringat. Cocok untuk seragam komunitas, event, dan casual harian. Tersedia berbagai warna dan model kerah.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kaos/kaos kerah 1.jpeg', images: ['images/categories/Kaos/kaos kerah 1.jpeg', 'images/categories/Kaos/kaos kerah 2.jpg'] },
    { id: 3, name: 'Kaos Polos', category: 'kaos', materials: ['cotton-combed-24s', 'cotton-combed-30s', 'cotton-carded'], unitPrice: 55000, bulkPrice: 45000, description: 'Kaos polos berbahan Cotton Combed 24s/30s dan Cotton Carded yang nyaman dipakai sehari-hari. Bahan adem, tidak mudah melar, dan cocok untuk sablon maupun DTF printing. Pilihan ideal untuk produksi partai besar.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kaos/kaos polos.png' },
    { id: 4, name: 'Kaos Raglan', category: 'kaos', materials: ['cotton-combed-24s', 'cotton-combed-30s', 'cotton-carded'], unitPrice: 70000, bulkPrice: 60000, description: 'Kaos raglan dua warna dengan bahan Cotton Combed 24s/30s dan Cotton Carded. Tekstur halus, jahitan rantai rapi, serta kombinasi warna lengan dan badan yang menarik. Ideal untuk kaos olahraga dan komunitas.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kaos/kaos raglan.jpg', images: ['images/categories/Kaos/kaos raglan.jpg', 'images/categories/Kaos/kaos raglan beberapa warna.jpg'] },

    // KEMEJA
    { id: 6, name: 'Kemeja PDH Lengan Pendek', category: 'kemeja', materials: ['drill', 'oxford', 'teteron'], unitPrice: 145000, bulkPrice: 111500, description: 'Kemeja PDH (Pakaian Dinas Harian) berbahan American Drill, Katun Oxford, dan Teteron Cotton. Bahan tebal namun tetap adem, tidak mudah kusut, dan tampilan formal elegan. Cocok untuk seragam kantor dan instansi.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kemeja/kemeja PDH lengan pendek 1.jpg', images: ['images/categories/Kemeja/kemeja PDH lengan pendek 1.jpg', 'images/categories/Kemeja/kemeja PDH lengan pendek 2.jpg'] },
    { id: 8, name: 'Kemeja Lapangan', category: 'kemeja', materials: ['drill', 'teteron'], unitPrice: 155000, bulkPrice: 120000, description: 'Kemeja lapangan berbahan American Drill dan Teteron Cotton yang kokoh serta tahan lama. Dilengkapi saku fungsional dan jahitan kuat, cocok untuk aktivitas outdoor, lapangan, dan kegiatan organisasi.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kemeja/kemeja lapangan.jpeg' },
    { id: 9, name: 'Kemeja Printing', category: 'kemeja', materials: ['oxford', 'teteron', 'polyester'], unitPrice: 165000, bulkPrice: 130000, description: 'Kemeja printing lengan pendek berbahan Katun Oxford, Teteron Cotton, dan Polyester. Bahan ringan dan adem dengan hasil printing tajam dan tahan lama. Ideal untuk seragam komunitas dan branding perusahaan.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Kemeja/kemeja printing lengan pendek.png' },

    // ROMPI
    { id: 10, name: 'Rompi Lapangan', category: 'rompi', materials: ['drill', 'polyester'], unitPrice: 120000, bulkPrice: 95000, description: 'Rompi lapangan berbahan American Drill dan Polyester yang kuat serta tahan lama. Dilengkapi banyak saku fungsional dan resleting berkualitas. Cocok untuk kerja lapangan, wartawan, dan kegiatan outdoor.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Rompi/rompi lapangan 1.webp', images: ['images/categories/Rompi/rompi lapangan 1.webp', 'images/categories/Rompi/rompi lapangan 2.jpeg'] },
    { id: 12, name: 'Rompi Puffer', category: 'rompi', materials: ['polyester'], unitPrice: 180000, bulkPrice: 150000, description: 'Rompi puffer berbahan Polyester waterproof dengan isian dakron tebal. Ringan namun hangat, cocok untuk cuaca dingin. Model trendy yang bisa dipakai casual maupun semi-formal.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Rompi/rompi puffer.png' },
    { id: 13, name: 'Rompi Safety', category: 'rompi', materials: ['polyester'], unitPrice: 110000, bulkPrice: 85000, description: 'Rompi safety berbahan Polyester dengan scotlight reflektor standar K3. Bahan ringan dan breathable, memenuhi standar keselamatan kerja untuk proyek konstruksi dan lalu lintas.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Rompi/rompi safety.jpg' },

    // SERAGAM SEKOLAH
    { id: 14, name: 'Seragam Batik Sekolah Custom', category: 'seragam', materials: ['teteron', 'cotton-carded'], unitPrice: 110000, bulkPrice: 85000, description: 'Seragam batik sekolah custom berbahan Teteron Cotton dan Cotton Carded. Motif batik bisa disesuaikan dengan identitas sekolah. Bahan adem, tidak mudah luntur, dan nyaman dipakai siswa sehari-hari.', sizeRange: 'S-3XL', minOrder: 24, image: 'images/categories/Seragam Sekolah/batik sekolah custom.png' },
    { id: 15, name: 'Stelan Pramuka SD', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 130000, bulkPrice: 100000, description: 'Stelan pramuka SD lengkap berbahan Teteron Cotton dan American Drill. Bahan kuat, tidak mudah kusut, dan warna coklat tahan lama. Jahitan rapi sesuai standar seragam pramuka nasional.', sizeRange: 'S-L', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan pramuka SD.png' },
    { id: 16, name: 'Stelan Pramuka SMP (Laki-laki)', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 140000, bulkPrice: 110000, description: 'Stelan pramuka SMP laki-laki berbahan Teteron Cotton dan American Drill. Bahan tebal namun adem, nyaman untuk kegiatan pramuka dan upacara. Jahitan rantai tahan lama.', sizeRange: 'S-XL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan pramuka smp laki laki.jpg' },
    { id: 17, name: 'Stelan Pramuka SMP (Perempuan)', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 140000, bulkPrice: 110000, description: 'Stelan pramuka SMP perempuan berbahan Teteron Cotton dan American Drill. Rok dan atasan dengan jahitan rapi, bahan tidak menerawang, serta nyaman dipakai untuk kegiatan pramuka.', sizeRange: 'S-XL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan pramuka smp perempuan.jpg' },
    { id: 18, name: 'Stelan Seragam SD', category: 'seragam', materials: ['teteron', 'cotton-carded'], unitPrice: 120000, bulkPrice: 95000, description: 'Stelan seragam SD merah putih berbahan Teteron Cotton dan Cotton Carded. Bahan adem, tidak mudah kusut, dan tahan dicuci berulang kali. Cocok untuk pemakaian harian siswa SD.', sizeRange: 'S-L', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan seragam SD.png' },
    { id: 19, name: 'Stelan Seragam SMA', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 150000, bulkPrice: 120000, description: 'Stelan seragam SMA putih abu-abu berbahan Teteron Cotton dan American Drill. Bahan tebal dengan tekstur halus, tidak mudah kusut, dan tampilan rapi untuk siswa SMA/SMK.', sizeRange: 'S-XXL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan seragam SMA.jpg' },
    { id: 20, name: 'Stelan Olahraga', category: 'seragam', materials: ['polyester', 'teteron'], unitPrice: 135000, bulkPrice: 105000, description: 'Stelan olahraga sekolah berbahan Polyester dan Teteron Cotton. Bahan elastis, ringan, dan cepat kering. Nyaman untuk aktivitas olahraga dan kegiatan luar ruangan siswa.', sizeRange: 'S-XXL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan seragam olahraga 1.jpeg', images: ['images/categories/Seragam Sekolah/stelan seragam olahraga 1.jpeg', 'images/categories/Seragam Sekolah/stelan seragam olahraga 2.jpg'] },
    { id: 22, name: 'Stelan Seragam SMP (Laki-laki)', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 140000, bulkPrice: 110000, description: 'Stelan seragam SMP laki-laki putih biru berbahan Teteron Cotton dan American Drill. Bahan adem dan tahan lama, jahitan obras rapi, cocok untuk pemakaian harian siswa SMP.', sizeRange: 'S-XL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan seragam smp laki laki.jpg' },
    { id: 23, name: 'Stelan Seragam SMP (Perempuan)', category: 'seragam', materials: ['teteron', 'drill'], unitPrice: 140000, bulkPrice: 110000, description: 'Stelan seragam SMP perempuan putih biru berbahan Teteron Cotton dan American Drill. Rok dan atasan dengan bahan tidak menerawang, adem, serta tahan lama untuk pemakaian harian.', sizeRange: 'S-XL', minOrder: 24, image: 'images/categories/Seragam Sekolah/stelan seragam smp perempuan.jpg' },

    // JAKET
    { id: 24, name: 'Jaket Bomber Custom', category: 'jaket', materials: ['polyester', 'drill'], unitPrice: 185000, bulkPrice: 155000, description: 'Jaket bomber custom berbahan Polyester taslan dan American Drill. Bahan waterproof, ringan, dan tampilan sporty. Bisa ditambahkan bordir atau sablon logo sesuai keinginan.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Jaket/jaket bomber custom.png' },
    { id: 25, name: 'Jaket Coach Custom', category: 'jaket', materials: ['polyester'], unitPrice: 165000, bulkPrice: 135000, description: 'Jaket coach berbahan Polyester parasut yang ringan dan anti air. Model minimalis kekinian, cocok untuk komunitas, event, dan merchandise. Bisa custom printing dan bordir.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Jaket/jaket coach custom.png' },
    { id: 26, name: 'Jaket Hoodie Custom', category: 'jaket', materials: ['cotton-combed-24s', 'polyester'], unitPrice: 170000, bulkPrice: 140000, description: 'Jaket hoodie custom berbahan Cotton Combed 24s fleece dan Polyester. Bahan tebal, hangat, dan lembut di kulit. Cocok untuk komunitas, brand clothing, dan merchandise organisasi.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Jaket/jaket hoodie custom.png' },
    { id: 27, name: 'Jaket Printing', category: 'jaket', materials: ['polyester'], unitPrice: 190000, bulkPrice: 160000, description: 'Jaket full printing berbahan Polyester dryfit dengan teknik sublimasi. Desain all-over print yang tajam dan tahan cuci. Ideal untuk jersey, jaket tim, dan branding organisasi.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/Jaket/jaket printing.jpeg' },

    // LAINNYA
    { id: 28, name: 'Blazer', category: 'lainnya', materials: ['drill', 'oxford'], unitPrice: 220000, bulkPrice: 180000, description: 'Blazer formal berbahan American Drill dan Katun Oxford. Bahan tebal berstruktur dengan jahitan presisi butik. Cocok untuk seragam kantor, wisuda, dan acara resmi.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/lainnya/blazer.png' },
    { id: 29, name: 'Jas Almamater', category: 'lainnya', materials: ['drill', 'oxford'], unitPrice: 200000, bulkPrice: 165000, description: 'Jas almamater berbahan American Drill dan Katun Oxford. Bahan kokoh dengan furing dalam yang rapi. Custom bordir logo kampus atau organisasi, tampilan eksklusif dan formal.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/lainnya/jas almamater.jpg' },
    { id: 30, name: 'Jas Lab', category: 'lainnya', materials: ['teteron', 'polyester'], unitPrice: 140000, bulkPrice: 115000, description: 'Jas laboratorium berbahan Teteron Cotton dan Polyester. Bahan anti bakteri, ringan, dan mudah dicuci. Memenuhi standar medis untuk laboratorium, klinik, dan rumah sakit.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/lainnya/jas lab.png' },
    { id: 31, name: 'Wearpack', category: 'lainnya', materials: ['drill', 'polyester'], unitPrice: 160000, bulkPrice: 130000, description: 'Wearpack safety berbahan American Drill dan Polyester. Bahan kuat dan tahan sobek, dilengkapi scotlight reflektor standar K3. Cocok untuk proyek konstruksi, pabrik, dan pertambangan.', sizeRange: 'S-3XL', minOrder: 12, image: 'images/categories/lainnya/wearpack 1.png', images: ['images/categories/lainnya/wearpack 1.png', 'images/categories/lainnya/wearpack 2.jpeg'] }
];

// Available colors
const availableColors = [
    { id: 'hitam', name: 'Hitam', hex: '#2b2b2b' },
    { id: 'putih', name: 'Putih', hex: '#ffffff' },
    { id: 'hijau', name: 'Hijau', hex: '#1e4d40' },
    { id: 'navy', name: 'Navy', hex: '#1a237e' },
    { id: 'merah', name: 'Merah Maroon', hex: '#800000' },
    { id: 'abu', name: 'Abu-abu', hex: '#9e9e9e' },
    { id: 'krem', name: 'Krem', hex: '#f5f5dc' },
    { id: 'coklat', name: 'Coklat', hex: '#795548' }
];

// Available materials
const availableMaterials = [
    { id: 'cotton-combed-24s', name: 'Cotton Combed 24s', priceMultiplier: 1.0 },
    { id: 'cotton-combed-30s', name: 'Cotton Combed 30s', priceMultiplier: 1.15 },
    { id: 'cotton-carded', name: 'Cotton Carded', priceMultiplier: 0.9 },
    { id: 'polyester', name: 'Polyester', priceMultiplier: 0.8 },
    { id: 'teteron', name: 'Teteron Cotton', priceMultiplier: 1.05 },
    { id: 'drill', name: 'American Drill', priceMultiplier: 1.2 },
    { id: 'oxford', name: 'Katun Oxford', priceMultiplier: 1.1 },
    { id: 'rayon', name: 'Rayon Premium', priceMultiplier: 1.25 }
];

// Custom options pricing
const customOptions = {
    sablon: [
        { id: 'sablon-1warna', name: 'Sablon 1 Warna (A4)', price: 5000 },
        { id: 'sablon-2warna', name: 'Sablon 2 Warna (A4)', price: 8000 },
        { id: 'sablon-fullcolor', name: 'Sablon Full Color (A4)', price: 15000 },
        { id: 'sablon-dtf', name: 'Sablon DTF Premium', price: 25000 }
    ],
    bordir: [
        { id: 'bordir-kecil', name: 'Bordir Logo Kecil (5x5cm)', price: 8000 },
        { id: 'bordir-sedang', name: 'Bordir Logo Sedang (10x10cm)', price: 15000 },
        { id: 'bordir-nama', name: 'Bordir Nama/Teks', price: 5000 }
    ]
};

// VERSION CONTROL (Cache Buster)
const DATA_VERSION = '8.0'; // Update this when price structure changes
const currentStoredVersion = localStorage.getItem('sinarJayaVersion');

if (currentStoredVersion !== DATA_VERSION) {
    console.log('Detected old data structure, clearing cache for version:', DATA_VERSION);
    localStorage.removeItem('sinarJayaProducts');
    // We keep the cart but we should be careful if its structure changes too
    localStorage.setItem('sinarJayaVersion', DATA_VERSION);
}

// Initialize products from localStorage or use defaults
let products = JSON.parse(localStorage.getItem('sinarJayaProducts')) || defaultProducts;

let hasNormalized = false;
products.forEach(p => {
    if (p.image && !p.image.includes('/') && !p.image.startsWith('http')) {
        p.image = 'images/products/' + p.image;
        hasNormalized = true;
    }
    if (p.images && Array.isArray(p.images)) {
        p.images = p.images.map(img => {
            if (!img.includes('/') && !img.startsWith('http')) {
                hasNormalized = true;
                return 'images/products/' + img;
            }
            return img;
        });
    }
});

if (hasNormalized) {
    localStorage.setItem('sinarJayaProducts', JSON.stringify(products));
}

// Helper function to save products to localStorage
function saveProducts() {
    localStorage.setItem('sinarJayaProducts', JSON.stringify(products));
}

// Helper function to get next product ID
function getNextProductId() {
    const maxId = products.reduce((max, p) => p.id > max ? p.id : max, 0);
    return maxId + 1;
}

// Helper function to get material info
function getMaterialInfo(materialId) {
    return availableMaterials.find(m => m.id === materialId) || { name: materialId, priceMultiplier: 1 };
}

// Helper function to get color info
function getColorInfo(colorId) {
    return availableColors.find(c => c.id === colorId) || { name: colorId, hex: '#cccccc' };
}

// Helper function to calculate price with options
function calculatePrice(basePrice, materialId, customOptionsSelected = []) {
    const material = getMaterialInfo(materialId);
    let price = basePrice * material.priceMultiplier;

    // Add custom options price
    customOptionsSelected.forEach(opt => {
        const option = [...customOptions.sablon, ...customOptions.bordir].find(o => o.id === opt);
        if (option) {
            price += option.price;
        }
    });

    return Math.round(price);
}

// Global helper to get product image path (compatible with both old and new format)
function getProductImagePath(img) {
    if (!img) return 'https://placehold.co/300x300?text=Produk';
    
    // If it's a full path or URL, return it
    if (img.includes('/') || img.startsWith('http')) {
        return img;
    }
    
    // Otherwise, it's a bare filename, so add the prefix
    return 'images/products/' + img;
}

// Export for use in other files (if using modules, otherwise these are global)
if (typeof window !== 'undefined') {
    window.categories = categories;
    window.products = products;
    window.availableColors = availableColors;
    window.availableMaterials = availableMaterials;
    window.customOptions = customOptions;
    window.saveProducts = saveProducts;
    window.getNextProductId = getNextProductId;
    window.getMaterialInfo = getMaterialInfo;
    window.getColorInfo = getColorInfo;
    window.calculatePrice = calculatePrice;
    window.getProductImagePath = getProductImagePath;
}
