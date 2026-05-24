const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;

function wrap(name, cells) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
}

function genUseCase() {
    let c = '';

    const actorStyle = 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=11;fontStyle=1;';
    const ucStyle = 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;align=center;verticalAlign=middle;';
    const sysStyle = 'rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#000000;fontSize=13;align=center;verticalAlign=top;fontStyle=1;spacingTop=8;';
    const lineStyle = 'endArrow=none;html=1;strokeColor=#000000;strokeWidth=1;';
    const incStyle = 'endArrow=open;endFill=0;dashed=1;html=1;strokeColor=#000000;fontSize=9;fontStyle=0;align=center;verticalAlign=middle;labelBackgroundColor=#ffffff;';
    const extStyle = 'endArrow=open;endFill=0;dashed=1;html=1;strokeColor=#000000;fontSize=9;fontStyle=0;align=center;verticalAlign=middle;labelBackgroundColor=#ffffff;';

    const ids = {};
    const UCW = 160, UCH = 42;

    function uc(key, label, x, y, w) {
        const uid = n();
        ids[key] = uid;
        const width = w || UCW;
        c += `<mxCell id="${uid}" value="${label}" style="${ucStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${width}" height="${UCH}" as="geometry"/></mxCell>`;
    }
    function assoc(actorId, ucKey) {
        c += `<mxCell id="${n()}" style="${lineStyle}" edge="1" parent="1" source="${actorId}" target="${ids[ucKey]}"><mxGeometry relative="1" as="geometry"/></mxCell>`;
    }
    function incl(fromKey, toKey) {
        const eid = n();
        c += `<mxCell id="${eid}" value="" style="${incStyle}" edge="1" parent="1" source="${ids[fromKey]}" target="${ids[toKey]}"><mxGeometry relative="1" as="geometry"/></mxCell>`;
        c += `<mxCell id="${n()}" value="&lt;&lt;include&gt;&gt;" style="edgeLabel;html=1;fontSize=9;fontStyle=0;labelBackgroundColor=#ffffff;fontColor=#000000;" connectable="0" vertex="1" parent="${eid}"><mxGeometry x="0" relative="1" as="geometry"/></mxCell>`;
    }
    function ext(fromKey, toKey) {
        const eid = n();
        c += `<mxCell id="${eid}" value="" style="${extStyle}" edge="1" parent="1" source="${ids[fromKey]}" target="${ids[toKey]}"><mxGeometry relative="1" as="geometry"/></mxCell>`;
        c += `<mxCell id="${n()}" value="&lt;&lt;extend&gt;&gt;" style="edgeLabel;html=1;fontSize=9;fontStyle=0;labelBackgroundColor=#ffffff;fontColor=#000000;" connectable="0" vertex="1" parent="${eid}"><mxGeometry x="0" relative="1" as="geometry"/></mxCell>`;
    }

    // === System Boundary ===
    c += `<mxCell id="${n()}" value="Sistem Informasi Sinar Jaya Konveksi" style="${sysStyle}" vertex="1" parent="1"><mxGeometry x="130" y="10" width="530" height="620" as="geometry"/></mxCell>`;

    // === ACTORS ===
    const adminId = n();
    c += `<mxCell id="${adminId}" value="Admin" style="${actorStyle}" vertex="1" parent="1"><mxGeometry x="30" y="250" width="40" height="60" as="geometry"/></mxCell>`;

    const userId = n();
    c += `<mxCell id="${userId}" value="Pelanggan" style="${actorStyle}" vertex="1" parent="1"><mxGeometry x="730" y="220" width="40" height="60" as="geometry"/></mxCell>`;

    // ======== USE CASES - LEFT SIDE (Admin) ========
    uc('login',      'Login',                    160, 55);
    uc('kelola',     'Kelola Pesanan',           160, 170);
    uc('dashboard',  'Lihat Dashboard',          160, 280);
    uc('logout',     'Logout',                   160, 390);

    // Include targets from Kelola Pesanan (positioned right of Kelola)
    uc('updateStatus', 'Update Status\nPesanan',   370, 120, 140);
    uc('verifikasi',   'Verifikasi\nAdmin',         370, 230, 140);

    // ======== USE CASES - RIGHT SIDE (Pelanggan) ========
    uc('registrasi', 'Registrasi Akun',          490, 55);
    uc('katalog',    'Lihat Katalog\nProduk',    490, 170);
    uc('keranjang',  'Mengelola\nKeranjang',      490, 280);
    uc('checkout',   'Checkout\nPesanan',         490, 390);
    uc('riwayat',    'Riwayat Pesanan',          490, 500);

    // Extend targets from Katalog (positioned left of Katalog)
    uc('detail',     'Lihat Detail\nProduk',     330, 340, 140);
    uc('filter',     'Filter\nKategori',         330, 440, 140);

    // Include target from Checkout
    uc('validasi',   'Validasi Form\nData',      330, 540, 140);

    // ======== ASSOCIATIONS ========
    // Admin
    assoc(adminId, 'login');
    assoc(adminId, 'kelola');
    assoc(adminId, 'dashboard');
    assoc(adminId, 'logout');

    // Pelanggan
    assoc(userId, 'registrasi');
    assoc(userId, 'katalog');
    assoc(userId, 'keranjang');
    assoc(userId, 'checkout');
    assoc(userId, 'riwayat');

    // ======== INCLUDE ========
    incl('kelola', 'updateStatus');       // Kelola Pesanan <<include>> Update Status
    incl('kelola', 'verifikasi');         // Kelola Pesanan <<include>> Verifikasi Admin
    incl('dashboard', 'verifikasi');      // Dashboard <<include>> Verifikasi Admin
    incl('checkout', 'validasi');         // Checkout <<include>> Validasi Form
    incl('riwayat', 'login');            // Riwayat <<include>> Login
    incl('checkout', 'login');           // Checkout <<include>> Login

    // ======== EXTEND ========
    ext('detail', 'katalog');            // Detail Produk <<extend>> Katalog
    ext('filter', 'katalog');            // Filter Kategori <<extend>> Katalog

    // === KETERANGAN ===
    const legX = 150, legY = 650, legW = 490, legH = 90;
    c += `<mxCell id="${n()}" value="Keterangan" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=11;fontStyle=1;align=left;verticalAlign=top;spacingTop=5;spacingLeft=8;" vertex="1" parent="1"><mxGeometry x="${legX}" y="${legY}" width="${legW}" height="${legH}" as="geometry"/></mxCell>`;

    // Asosiasi
    c += `<mxCell id="${n()}" value="" style="endArrow=none;html=1;strokeColor=#000000;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${legX+15}" y="${legY+35}" as="sourcePoint"/><mxPoint x="${legX+70}" y="${legY+35}" as="targetPoint"/></mxGeometry></mxCell>`;
    c += `<mxCell id="${n()}" value="= Asosiasi (hubungan aktor ke use case)" style="text;html=1;fontSize=9;align=left;fillColor=none;strokeColor=none;" vertex="1" parent="1"><mxGeometry x="${legX+75}" y="${legY+25}" width="250" height="20" as="geometry"/></mxCell>`;

    // Include
    c += `<mxCell id="${n()}" value="" style="endArrow=open;endFill=0;dashed=1;html=1;strokeColor=#000000;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${legX+15}" y="${legY+55}" as="sourcePoint"/><mxPoint x="${legX+70}" y="${legY+55}" as="targetPoint"/></mxGeometry></mxCell>`;
    c += `<mxCell id="${n()}" value="&lt;&lt;include&gt;&gt; = Relasi wajib (harus dilakukan)" style="text;html=1;fontSize=9;align=left;fillColor=none;strokeColor=none;" vertex="1" parent="1"><mxGeometry x="${legX+75}" y="${legY+45}" width="250" height="20" as="geometry"/></mxCell>`;

    // Extend
    c += `<mxCell id="${n()}" value="" style="endArrow=open;endFill=0;dashed=1;html=1;strokeColor=#000000;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${legX+15}" y="${legY+75}" as="sourcePoint"/><mxPoint x="${legX+70}" y="${legY+75}" as="targetPoint"/></mxGeometry></mxCell>`;
    c += `<mxCell id="${n()}" value="&lt;&lt;extend&gt;&gt; = Relasi opsional (bisa dilakukan)" style="text;html=1;fontSize=9;align=left;fillColor=none;strokeColor=none;" vertex="1" parent="1"><mxGeometry x="${legX+75}" y="${legY+65}" width="250" height="20" as="geometry"/></mxCell>`;

    return wrap('UseCase_Diagram', c);
}

const filepath = p.join(dir, 'UseCase_Diagram.drawio');
fs.writeFileSync(filepath, genUseCase(), 'utf8');
console.log('✅ Use Case Diagram (Reference Style) successfully generated!');
