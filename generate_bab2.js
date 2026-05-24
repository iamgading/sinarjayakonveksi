const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType } = require('docx');
const fs = require('fs');

// Helper: Bold text run
const bold = (text) => new TextRun({ text, bold: true, font: 'Times New Roman', size: 24 });
const normal = (text) => new TextRun({ text, font: 'Times New Roman', size: 24 });
const italic = (text) => new TextRun({ text, italics: true, font: 'Times New Roman', size: 24 });
const boldItalic = (text) => new TextRun({ text, bold: true, italics: true, font: 'Times New Roman', size: 24 });

// Helper: Heading paragraph
function heading(text, level = HeadingLevel.HEADING_1) {
    return new Paragraph({
        children: [new TextRun({ text, bold: true, font: 'Times New Roman', size: level === HeadingLevel.HEADING_1 ? 28 : level === HeadingLevel.HEADING_2 ? 26 : 24 })],
        heading: level,
        spacing: { before: 240, after: 120 },
    });
}

// Helper: Normal paragraph
function para(...runs) {
    return new Paragraph({
        children: runs,
        spacing: { after: 120, line: 360 },
        alignment: AlignmentType.JUSTIFIED,
    });
}

// Helper: Numbered item
function numbered(num, ...runs) {
    return new Paragraph({
        children: [bold(`${num}. `), ...runs],
        spacing: { after: 80, line: 360 },
        alignment: AlignmentType.JUSTIFIED,
        indent: { left: 360 },
    });
}

// Helper: table cell
const noBorder = { style: BorderStyle.SINGLE, size: 1, color: '999999' };
const borders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function cell(text, isHeader = false) {
    return new TableCell({
        children: [new Paragraph({
            children: [new TextRun({ text, bold: isHeader, font: 'Times New Roman', size: 22 })],
            spacing: { before: 40, after: 40 },
        })],
        borders,
        shading: isHeader ? { type: ShadingType.SOLID, color: '0f3d24', fill: '0f3d24' } : undefined,
        width: { size: 100, type: WidthType.AUTO },
    });
}

function cellWhite(text, isBold = false) {
    return new TableCell({
        children: [new Paragraph({
            children: [new TextRun({ text, bold: isBold, font: 'Times New Roman', size: 22 })],
            spacing: { before: 40, after: 40 },
        })],
        borders,
    });
}

function headerCell(text) {
    return new TableCell({
        children: [new Paragraph({
            children: [new TextRun({ text, bold: true, font: 'Times New Roman', size: 22, color: 'FFFFFF' })],
            spacing: { before: 40, after: 40 },
            alignment: AlignmentType.CENTER,
        })],
        borders,
        shading: { type: ShadingType.SOLID, color: '0f3d24', fill: '0f3d24' },
    });
}

function makeTable(headers, rows) {
    return new Table({
        rows: [
            new TableRow({ children: headers.map(h => headerCell(h)), tableHeader: true }),
            ...rows.map(row => new TableRow({
                children: row.map((c, i) => cellWhite(c, i === 0))
            }))
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
    });
}

// ====== BUILD DOCUMENT ======
const doc = new Document({
    styles: {
        default: {
            document: { run: { font: 'Times New Roman', size: 24 } }
        }
    },
    sections: [{
        properties: {
            page: { margin: { top: 1440, bottom: 1440, left: 1800, right: 1440 } }
        },
        children: [
            // ===== TITLE =====
            new Paragraph({
                children: [new TextRun({ text: 'BAB 2', bold: true, font: 'Times New Roman', size: 32 })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'PERANCANGAN', bold: true, font: 'Times New Roman', size: 32 })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 360 },
            }),

            // ===== 2.1 PROSES BISNIS =====
            heading('2.1 Proses Bisnis', HeadingLevel.HEADING_2),
            para(
                normal('Proses bisnis pada sistem informasi Website Sinar Jaya Konveksi dimulai dari pelanggan mengakses website, menelusuri katalog produk, memilih produk yang diinginkan, melakukan registrasi atau login, menyelesaikan proses checkout, hingga admin mengelola dan memperbarui status pesanan. Berikut adalah penjelasan alur proses bisnis secara bertahap:')
            ),
            numbered(1, normal('Pelanggan mengakses website Sinar Jaya Konveksi melalui browser.')),
            numbered(2, normal('Pelanggan menelusuri halaman katalog untuk melihat produk yang tersedia.')),
            numbered(3, normal('Pelanggan memilih produk yang diinginkan, menentukan ukuran, warna, dan jumlah, kemudian menambahkannya ke keranjang belanja.')),
            numbered(4, normal('Pelanggan membuka halaman keranjang dan meninjau isi pesanan.')),
            numbered(5, normal('Pelanggan melanjutkan ke halaman checkout. Jika belum login, sistem mengarahkan ke halaman login terlebih dahulu.')),
            numbered(6, normal('Pelanggan mengisi data penerima (nama, telepon, alamat lengkap), memilih metode pengiriman, dan memilih metode pembayaran.')),
            numbered(7, normal('Pelanggan menyetujui syarat dan ketentuan, kemudian menekan tombol "Buat Pesanan".')),
            numbered(8, normal('Sistem memvalidasi data, membuat nomor pesanan unik (format: SJ-YYYYMMDD-XXXX), dan menyimpan pesanan ke database SQLite melalui API.')),
            numbered(9, normal('Sistem menampilkan halaman konfirmasi pesanan beserta detail pembayaran.')),
            numbered(10, normal('Administrator menerima pesanan pada dashboard admin dan memperbarui status pesanan (pending, confirmed, processing, shipped, delivered, atau cancelled).')),
            numbered(11, normal('Pelanggan dapat memantau status pesanan melalui halaman profil.')),

            para(
                italic('Catatan: Flowchart proses bisnis dapat digambarkan menggunakan diagram alir berdasarkan tahapan di atas. Diagram tersedia dalam format Mermaid pada file BAB_2_Perancangan.md.')
            ),

            // ===== 2.2 PERANCANGAN DATABASE =====
            heading('2.2 Perancangan Database', HeadingLevel.HEADING_2),
            para(
                normal('Perancangan database pada sistem ini menggunakan SQLite sebagai '), italic('database management system'), normal(' (DBMS). Terdapat dua tabel utama yang disimpan dalam database, yaitu tabel '), bold('Users'), normal(' dan tabel '), bold('Orders'), normal('. Sementara data produk disimpan secara statis dalam file JavaScript ('), italic('data.js'), normal(').')
            ),

            // 2.2.1 ERD
            heading('2.2.1 Entity Relationship Diagram (ERD)', HeadingLevel.HEADING_3),
            para(
                normal('ERD sistem ini menggambarkan hubungan antara entitas Users, Orders, dan Products. Relasi utama adalah '), bold('Users'), normal(' memiliki hubungan '), italic('one-to-many'), normal(' dengan '), bold('Orders'), normal(', yang berarti satu pengguna dapat membuat banyak pesanan. Entitas Products bersifat standalone karena datanya disimpan di luar database.')
            ),
            para(italic('Catatan: Diagram ERD dalam format visual tersedia pada file BAB_2_Perancangan.md.')),

            // 2.2.2 Relasi
            heading('2.2.2 Relasi Antar Tabel', HeadingLevel.HEADING_3),
            makeTable(
                ['Tabel Asal', 'Tabel Tujuan', 'Jenis Relasi', 'Keterangan'],
                [
                    ['Users', 'Orders', 'One-to-Many', 'Satu pengguna dapat memiliki banyak pesanan. Kolom user_id pada tabel Orders merujuk ke kolom id pada tabel Users.'],
                    ['Products', '—', 'Standalone', 'Data produk disimpan statis dalam file JavaScript (data.js) dan tidak berelasi langsung di database.'],
                ]
            ),

            new Paragraph({ spacing: { after: 200 } }),

            // 2.2.3 Struktur Tabel Users
            heading('2.2.3 Struktur Tabel Users', HeadingLevel.HEADING_3),
            makeTable(
                ['Nama Kolom', 'Tipe Data', 'Constraint', 'Keterangan'],
                [
                    ['id', 'TEXT', 'PRIMARY KEY', 'ID unik pengguna (UUID)'],
                    ['name', 'TEXT', 'NOT NULL', 'Nama lengkap pengguna'],
                    ['email', 'TEXT', 'UNIQUE', 'Alamat email untuk login'],
                    ['password', 'TEXT', 'NOT NULL', 'Password di-hash menggunakan Bcrypt'],
                    ['phone', 'TEXT', '—', 'Nomor telepon pengguna'],
                    ['role', 'TEXT', "DEFAULT 'customer'", 'Peran: customer atau admin'],
                    ['created_at', 'DATETIME', 'DEFAULT CURRENT_TIMESTAMP', 'Waktu pendaftaran akun'],
                ]
            ),

            new Paragraph({ spacing: { after: 200 } }),

            // 2.2.4 Struktur Tabel Orders
            heading('2.2.4 Struktur Tabel Orders', HeadingLevel.HEADING_3),
            makeTable(
                ['Nama Kolom', 'Tipe Data', 'Constraint', 'Keterangan'],
                [
                    ['order_number', 'TEXT', 'PRIMARY KEY', 'Nomor pesanan unik (SJ-YYYYMMDD-XXXX)'],
                    ['user_id', 'TEXT', 'FOREIGN KEY', 'Merujuk ke id pada tabel Users'],
                    ['customer_name', 'TEXT', '—', 'Nama penerima pesanan'],
                    ['customer_phone', 'TEXT', '—', 'Nomor telepon penerima'],
                    ['total_price', 'REAL', '—', 'Total harga pesanan (Rupiah)'],
                    ['status', 'TEXT', "DEFAULT 'pending'", 'Status: pending, confirmed, processing, shipped, delivered, cancelled'],
                    ['created_at', 'DATETIME', 'DEFAULT CURRENT_TIMESTAMP', 'Waktu pembuatan pesanan'],
                    ['order_json', 'TEXT', '—', 'Data lengkap pesanan dalam format JSON'],
                ]
            ),

            new Paragraph({ spacing: { after: 200 } }),

            // 2.2.5 Struktur Data Produk
            heading('2.2.5 Struktur Data Produk (Statis)', HeadingLevel.HEADING_3),
            para(
                normal('Data produk disimpan dalam file '), italic('js/data.js'), normal(' sebagai array JavaScript, bukan di database SQLite. Berikut adalah struktur data produk:')
            ),
            makeTable(
                ['Nama Field', 'Tipe Data', 'Keterangan'],
                [
                    ['id', 'Integer', 'ID unik produk'],
                    ['name', 'String', 'Nama produk'],
                    ['category', 'String', 'Kategori: kaos, kemeja, rompi, seragam, jaket, lainnya'],
                    ['materials', 'Array', 'Daftar ID bahan yang tersedia'],
                    ['unitPrice', 'Integer', 'Harga satuan (Rp)'],
                    ['bulkPrice', 'Integer', 'Harga partai/grosir (Rp)'],
                    ['description', 'String', 'Deskripsi lengkap produk'],
                    ['sizeRange', 'String', 'Rentang ukuran (contoh: S-3XL)'],
                    ['minOrder', 'Integer', 'Minimal pemesanan (unit)'],
                    ['image', 'String', 'Path gambar utama produk'],
                    ['images', 'Array', 'Path gambar tambahan (opsional)'],
                ]
            ),

            new Paragraph({ spacing: { after: 200 } }),

            // ===== 2.3 ACTIVITY DIAGRAM PEMESANAN =====
            heading('2.3 Activity Diagram Pemesanan', HeadingLevel.HEADING_2),
            para(
                normal('Activity diagram pemesanan menggambarkan alur aktivitas yang dilakukan oleh pelanggan saat melakukan pemesanan produk melalui website. Berikut adalah tahapan aktivitas dalam proses pemesanan:')
            ),
            numbered(1, normal('Pelanggan membuka halaman katalog produk.')),
            numbered(2, normal('Pelanggan memilih produk, menentukan ukuran, warna, dan jumlah.')),
            numbered(3, normal('Pelanggan menambahkan produk ke keranjang belanja.')),
            numbered(4, normal('Jika ingin melanjutkan belanja, pelanggan kembali ke katalog. Jika tidak, pelanggan membuka halaman keranjang.')),
            numbered(5, normal('Pelanggan meninjau isi keranjang dan klik tombol Checkout.')),
            numbered(6, normal('Sistem memeriksa status login. Jika belum login, pelanggan diarahkan ke halaman login terlebih dahulu.')),
            numbered(7, normal('Setelah login berhasil, pelanggan kembali ke halaman checkout.')),
            numbered(8, normal('Pelanggan mengisi data penerima (nama, telepon, alamat), memilih metode pengiriman, dan memilih metode pembayaran.')),
            numbered(9, normal('Pelanggan mencentang syarat dan ketentuan, kemudian klik "Buat Pesanan".')),
            numbered(10, normal('Sistem memvalidasi data. Jika tidak valid, pelanggan diminta melengkapi data.')),
            numbered(11, normal('Jika valid, sistem mengirim data ke server melalui API POST /api/orders.')),
            numbered(12, normal('Server menyimpan pesanan ke database SQLite.')),
            numbered(13, normal('Sistem menampilkan halaman konfirmasi pesanan.')),
            para(italic('Catatan: Diagram visual dalam format Mermaid tersedia pada file BAB_2_Perancangan.md.')),

            // ===== 2.4 ACTIVITY DIAGRAM LOGIN =====
            heading('2.4 Activity Diagram Login', HeadingLevel.HEADING_2),
            para(
                normal('Activity diagram login menggambarkan alur aktivitas autentikasi pengguna pada sistem. Berikut tahapannya:')
            ),
            numbered(1, normal('Pengguna membuka halaman login.')),
            numbered(2, normal('Pengguna memasukkan alamat email dan password.')),
            numbered(3, normal('Pengguna menekan tombol "Masuk Akun".')),
            numbered(4, normal('Client mengirim request POST ke endpoint /api/auth/login.')),
            numbered(5, normal('Server mencari user berdasarkan email di database. Jika email tidak ditemukan, sistem menampilkan pesan error "Email tidak terdaftar".')),
            numbered(6, normal('Jika email ditemukan, server memverifikasi password menggunakan Bcrypt. Jika password tidak cocok, sistem menampilkan pesan error "Password salah" disertai animasi shake.')),
            numbered(7, normal('Jika password cocok, server membuat token sesi berupa UUID dan menyimpannya di memory server.')),
            numbered(8, normal('Server mengirim response berisi token dan data user ke client.')),
            numbered(9, normal('Client menyimpan token dan data user ke localStorage browser.')),
            numbered(10, normal('Sistem menampilkan modal "Login Berhasil" dan melakukan redirect ke halaman tujuan setelah 1,5 detik.')),
            para(italic('Catatan: Diagram visual dalam format Mermaid tersedia pada file BAB_2_Perancangan.md.')),

            // ===== 2.5 SEQUENCE DIAGRAM CHECKOUT =====
            heading('2.5 Sequence Diagram Checkout', HeadingLevel.HEADING_2),
            para(
                normal('Sequence diagram checkout menggambarkan interaksi antar komponen sistem saat pelanggan melakukan proses checkout. Aktor dan komponen yang terlibat adalah '), bold('Pelanggan'), normal(', '), bold('Frontend (Browser)'), normal(', '), bold('Server Express.js'), normal(', dan '), bold('Database SQLite'), normal('. Berikut urutan interaksinya:')
            ),
            numbered(1, normal('Pelanggan menekan tombol Checkout pada halaman keranjang.')),
            numbered(2, normal('Frontend memeriksa token login di localStorage. Jika belum login, sistem menampilkan modal "Wajib Login" dan mengarahkan pelanggan untuk login terlebih dahulu.')),
            numbered(3, normal('Frontend menampilkan formulir alamat pengiriman kepada pelanggan.')),
            numbered(4, normal('Pelanggan mengisi data penerima (nama, telepon, alamat, provinsi, kota), memilih metode pengiriman, dan memilih metode pembayaran.')),
            numbered(5, normal('Pelanggan mencentang syarat dan ketentuan, kemudian menekan "Buat Pesanan".')),
            numbered(6, normal('Frontend memvalidasi seluruh field wajib. Jika tidak valid, ditampilkan pesan error.')),
            numbered(7, normal('Frontend men-generate nomor pesanan dengan format SJ-YYYYMMDD-XXXX dan menghitung subtotal, biaya layanan, serta total pembayaran.')),
            numbered(8, normal('Frontend mengirim request POST /api/orders dengan body JSON berisi data pesanan lengkap ke server.')),
            numbered(9, normal('Server memvalidasi data pesanan dan menyimpannya ke tabel orders di database SQLite menggunakan query INSERT.')),
            numbered(10, normal('Database mengembalikan konfirmasi berhasil ke server.')),
            numbered(11, normal('Server mengirim response JSON dengan status "success" ke frontend.')),
            numbered(12, normal('Frontend menghapus data keranjang dari localStorage, menyimpan data pesanan terakhir, dan melakukan redirect ke halaman konfirmasi pesanan.')),
            para(italic('Catatan: Diagram visual dalam format Mermaid tersedia pada file BAB_2_Perancangan.md.')),

            // ===== 2.6 SEQUENCE DIAGRAM LOGIN =====
            heading('2.6 Sequence Diagram Login', HeadingLevel.HEADING_2),
            para(
                normal('Sequence diagram login menggambarkan interaksi antar komponen saat pengguna melakukan proses autentikasi. Aktor dan komponen yang terlibat adalah '), bold('Pengguna'), normal(', '), bold('Frontend (Browser)'), normal(', '), bold('Server Express.js'), normal(', dan '), bold('Database SQLite'), normal('. Berikut urutan interaksinya:')
            ),
            numbered(1, normal('Pengguna membuka halaman login dan frontend menampilkan formulir login.')),
            numbered(2, normal('Pengguna mengisi email dan password, kemudian menekan tombol "Masuk Akun".')),
            numbered(3, normal('Frontend menampilkan loading state dan mengirim request POST ke /api/auth/login dengan body berisi email dan password.')),
            numbered(4, normal('Server menjalankan query SELECT pada tabel users berdasarkan email.')),
            numbered(5, normal('Jika email tidak ditemukan, database mengembalikan null dan server mengirim response 401 "Email tidak terdaftar" ke frontend. Frontend menampilkan pesan error.')),
            numbered(6, normal('Jika email ditemukan, server memverifikasi password menggunakan Bcrypt.compare().')),
            numbered(7, normal('Jika password tidak cocok, server mengirim response 401 "Password salah". Frontend menampilkan pesan error disertai animasi shake pada card login.')),
            numbered(8, normal('Jika password cocok, server men-generate token sesi berupa UUID dan menyimpan data sesi di memory server.')),
            numbered(9, normal('Server mengirim response 200 berisi token dan data user (id, name, email, phone) ke frontend.')),
            numbered(10, normal('Frontend menyimpan token dan data user ke localStorage browser.')),
            numbered(11, normal('Frontend menampilkan modal "Login Berhasil" dan melakukan redirect ke halaman tujuan setelah 1,5 detik.')),
            para(italic('Catatan: Diagram visual dalam format Mermaid tersedia pada file BAB_2_Perancangan.md.')),

            // ===== 2.7 CLASS DIAGRAM =====
            heading('2.7 Class Diagram Sistem', HeadingLevel.HEADING_2),
            para(
                normal('Class diagram sistem menggambarkan struktur kelas-kelas utama beserta atribut dan metode yang terdapat dalam sistem informasi Website Sinar Jaya Konveksi. Berikut penjelasan masing-masing kelas:')
            ),

            // User
            para(bold('1. Kelas User')),
            para(normal('Kelas User merepresentasikan entitas pengguna sistem. Atribut meliputi id (UUID), name, email, password (hashed), phone, role (customer/admin), dan created_at. Metode yang tersedia: register() untuk pendaftaran akun baru, login() untuk autentikasi, dan getProfile() untuk mengambil data profil.')),

            // Order
            para(bold('2. Kelas Order')),
            para(normal('Kelas Order merepresentasikan entitas pesanan. Atribut meliputi order_number (SJ-YYYYMMDD-XXXX), user_id, customer_name, customer_phone, total_price, status, created_at, dan order_json. Metode: create() untuk membuat pesanan baru, updateStatus() untuk memperbarui status, search() untuk pencarian, dan getByUser() untuk mengambil pesanan berdasarkan pengguna.')),

            // Product
            para(bold('3. Kelas Product')),
            para(normal('Kelas Product merepresentasikan entitas produk. Atribut meliputi id, name, category, materials, unitPrice, bulkPrice, description, sizeRange, minOrder, dan image. Metode: getAll() untuk mengambil semua produk, getByCategory() untuk filter kategori, getById() untuk detail produk, dan calculatePrice() untuk kalkulasi harga.')),

            // Cart
            para(bold('4. Kelas Cart')),
            para(normal('Kelas Cart merepresentasikan keranjang belanja yang disimpan di localStorage browser. Atribut utama adalah items (array). Metode: addItem(), removeItem(), updateQuantity(), getTotal(), dan clear().')),

            // AuthController
            para(bold('5. Kelas AuthController')),
            para(normal('Kelas AuthController menangani proses autentikasi. Atribut sessions menyimpan data sesi di memory server. Metode: register(), login(), verifyToken(), dan requireAdmin() sebagai middleware otorisasi admin.')),

            // AdminController
            para(bold('6. Kelas AdminController')),
            para(normal('Kelas AdminController menangani fitur-fitur administrasi. Metode: getAllOrders(), updateOrderStatus(), getStatistics(), getMonthlySales(), uploadImages(), dan resetTestData().')),

            // Database
            para(bold('7. Kelas Database')),
            para(normal('Kelas Database merupakan lapisan akses data yang berinteraksi langsung dengan SQLite. Metode meliputi findUserByEmail(), findUserById(), createUser(), updateUserRole(), getAllOrders(), getUserOrders(), searchOrders(), createOrder(), updateStatus(), getStatistics(), dan getMonthlySales().')),

            // Relasi
            new Paragraph({ spacing: { after: 120 } }),
            para(bold('Relasi antar kelas:')),
            numbered(1, normal('User memiliki relasi one-to-many dengan Order (satu user dapat membuat banyak pesanan).')),
            numbered(2, normal('Cart memiliki relasi one-to-many dengan Product (satu keranjang dapat berisi banyak produk).')),
            numbered(3, normal('AuthController mengelola kelas User untuk proses autentikasi.')),
            numbered(4, normal('AdminController mengelola kelas Order untuk manajemen pesanan.')),
            numbered(5, normal('AuthController dan AdminController mengakses kelas Database untuk operasi CRUD.')),

            para(italic('Catatan: Diagram visual class diagram dalam format Mermaid tersedia pada file BAB_2_Perancangan.md.')),
        ]
    }]
});

// Generate file
Packer.toBuffer(doc).then(buffer => {
    const outputPath = 'd:\\Website PKL\\Website Sinar Jaya Konveksi\\BAB_2_Perancangan_Lengkap.docx';
    fs.writeFileSync(outputPath, buffer);
    console.log('File Word berhasil dibuat: ' + outputPath);
}).catch(err => {
    console.error('Error:', err);
});
