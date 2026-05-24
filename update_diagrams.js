const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

// FIX: Start ID from 2 because ID 0 and 1 are already used by the root and default parent in wrap()
let id = 2; const n = () => id++;

function wrap(name, cells) { return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`; }

const S = {
    start: 'ellipse;fillColor=#000000;strokeColor=#000000;',
    end: 'ellipse;shape=doubleEllipse;fillColor=#000000;strokeColor=#000000;strokeWidth=2;',
    proc: 'rounded=1;fillColor=#ffffff;strokeColor=#000000;fontSize=12;whiteSpace=wrap;arcSize=30;',
    dec: 'rhombus;fillColor=#ffffff;strokeColor=#000000;fontSize=12;whiteSpace=wrap;'
};

function actPemesananSwimlane() {
    let c = '';
    const sl1 = n(), sl2 = n();
    c += `<mxCell id="${sl1}" value="Pelanggan" style="swimlane;whiteSpace=wrap;html=1;startSize=30;fillColor=#ffffff;strokeColor=#000000;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="100" y="50" width="300" height="1350" as="geometry"/></mxCell>`;
    c += `<mxCell id="${sl2}" value="Sistem" style="swimlane;whiteSpace=wrap;html=1;startSize=30;fillColor=#ffffff;strokeColor=#000000;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="400" y="50" width="300" height="1350" as="geometry"/></mxCell>`;

    const ids = {};
    const steps = [
        ['start', '', S.start, 1, 90, 30, 30],
        ['p1', 'Membuka Halaman\nKatalog', S.proc, 1, 150, 160, 50],
        ['s1', 'Menampilkan\nKatalog Produk', S.proc, 2, 220, 160, 50],
        ['p2', 'Memilih Produk,\nUkuran &amp; Warna', S.proc, 1, 290, 160, 50],
        ['p3', 'Tambah ke\nKeranjang', S.proc, 1, 370, 160, 50],
        ['d1', 'Lanjut\nBelanja?', S.dec, 1, 450, 120, 80],
        ['p4', 'Membuka Halaman\nKeranjang', S.proc, 1, 560, 160, 50],
        ['s2', 'Menampilkan\nKeranjang Belanja', S.proc, 2, 630, 160, 50],
        ['p5', 'Klik Checkout', S.proc, 1, 700, 160, 50],
        ['s3', 'Cek Status\nLogin', S.dec, 2, 780, 120, 80],
        ['p6', 'Melakukan Login', S.proc, 1, 800, 160, 50],
        ['s4', 'Menampilkan Form\nCheckout', S.proc, 2, 890, 160, 50],
        ['p7', 'Mengisi Data\nPenerima &amp; Alamat', S.proc, 1, 960, 160, 50],
        ['p8', 'Pilih Pengiriman\n&amp; Pembayaran', S.proc, 1, 1040, 160, 50],
        ['p9', 'Klik Buat\nPesanan', S.proc, 1, 1120, 160, 50],
        ['s5', 'Validasi Data', S.dec, 2, 1105, 120, 80],
        ['s6', 'Simpan Pesanan\nke Database', S.proc, 2, 1210, 160, 50],
        ['s7', 'Tampilkan Konfirmasi\nPesanan', S.proc, 2, 1290, 160, 50],
        ['end', '', S.end, 1, 1300, 30, 30]
    ];

    steps.forEach(s => {
        ids[s[0]] = n();
        const laneX = s[3] === 1 ? 100 : 400;
        const cx = laneX + (300 - s[5])/2;
        let px = cx;
        
        if(s[0] === 'p6') px = 100 + 30; // shift to not overlap edge
        
        c += `<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${px}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;
    });

    const edges = [
        ['start', 'p1', ''],
        ['p1', 's1', ''],
        ['s1', 'p2', ''],
        ['p2', 'p3', ''],
        ['p3', 'd1', ''],
        ['d1', 's1', 'Ya'],
        ['d1', 'p4', 'Tidak'],
        ['p4', 's2', ''],
        ['s2', 'p5', ''],
        ['p5', 's3', ''],
        ['s3', 'p6', 'Belum'],
        ['p6', 's4', ''],
        ['s3', 's4', 'Sudah'],
        ['s4', 'p7', ''],
        ['p7', 'p8', ''],
        ['p8', 'p9', ''],
        ['p9', 's5', ''],
        ['s5', 'p7', 'Tidak'],
        ['s5', 's6', 'Ya'],
        ['s6', 's7', ''],
        ['s7', 'end', '']
    ];

    edges.forEach(e => {
        const i = n();
        c += `<mxCell id="${i}" value="${e[2]}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#000000;fontSize=11;html=1;" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    });

    return wrap('Activity_Diagram_Pemesanan', c);
}

function actLoginSwimlane() {
    let c = '';
    const sl1 = n(), sl2 = n();
    c += `<mxCell id="${sl1}" value="Pengguna" style="swimlane;whiteSpace=wrap;html=1;startSize=30;fillColor=#ffffff;strokeColor=#000000;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="100" y="50" width="300" height="1050" as="geometry"/></mxCell>`;
    c += `<mxCell id="${sl2}" value="Sistem" style="swimlane;whiteSpace=wrap;html=1;startSize=30;fillColor=#ffffff;strokeColor=#000000;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="400" y="50" width="300" height="1050" as="geometry"/></mxCell>`;

    const ids = {};
    const steps = [
        ['start', '', S.start, 1, 90, 30, 30],
        ['u1', 'Membuka Halaman\nLogin', S.proc, 1, 150, 160, 50],
        ['s1', 'Menampilkan\nForm Login', S.proc, 2, 220, 160, 50],
        ['u2', 'Memasukkan Email\n&amp; Password', S.proc, 1, 290, 160, 50],
        ['u3', 'Klik Tombol\nMasuk Akun', S.proc, 1, 370, 160, 50],
        ['s2', 'Validasi\nEmail?', S.dec, 2, 440, 120, 80],
        ['s3', 'Tampilkan Pesan:\nEmail Tidak Terdaftar', S.proc, 2, 550, 160, 50],
        ['s4', 'Verifikasi\nPassword?', S.dec, 2, 630, 120, 80],
        ['s5', 'Tampilkan Pesan:\nPassword Salah', S.proc, 2, 730, 160, 50],
        ['s6', 'Generate Token\n&amp; Simpan Sesi', S.proc, 2, 820, 160, 50],
        ['s7', 'Redirect ke\nHalaman Tujuan', S.proc, 2, 890, 160, 50],
        ['end', '', S.end, 1, 970, 30, 30]
    ];

    steps.forEach(s => {
        ids[s[0]] = n();
        const laneX = s[3] === 1 ? 100 : 400;
        const cx = laneX + (300 - s[5])/2;
        let px = cx;
        
        if(s[0] === 's3' || s[0] === 's5') px = 400 + 120; // Shift errors right to avoid edge overlap
        
        c += `<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${px}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;
    });

    const edges = [
        ['start', 'u1', ''],
        ['u1', 's1', ''],
        ['s1', 'u2', ''],
        ['u2', 'u3', ''],
        ['u3', 's2', ''],
        ['s2', 's3', 'Tidak'],
        ['s3', 'u2', ''], // loop back
        ['s2', 's4', 'Ya'],
        ['s4', 's5', 'Tidak'],
        ['s5', 'u2', ''], // loop back
        ['s4', 's6', 'Ya'],
        ['s6', 's7', ''],
        ['s7', 'end', '']
    ];

    edges.forEach(e => {
        const i = n();
        c += `<mxCell id="${i}" value="${e[2]}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#000000;fontSize=11;html=1;" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    });

    return wrap('Activity_Diagram_Login', c);
}

fs.writeFileSync(p.join(dir, 'Activity_Diagram_Pemesanan.drawio'), actPemesananSwimlane(), 'utf8');
fs.writeFileSync(p.join(dir, 'Activity_Diagram_Login.drawio'), actLoginSwimlane(), 'utf8');
console.log('✅ Activity Diagrams successfully fixed and updated with Swimlanes format!');
