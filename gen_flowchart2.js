const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;
function wrap(name, cells) { return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`; }

const S = {
    start: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=1;',
    proc: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    procGreen: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontColor=#000000;',
    dec: 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    end: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=1;'
};

function generateFlowchart() {
    let c = '';
    const ids = {};
    const CX = 350;

    // Steps matching exactly the Mermaid flowchart content
    const steps = [
        ['n1', 'Mulai', S.start, CX, 20, 120, 50],
        ['n2', 'Pelanggan Mengakses\nWebsite', S.proc, CX, 100, 180, 50],
        ['n3', 'Menelusuri\nKatalog Produk', S.proc, CX, 180, 180, 50],
        ['n4', 'Tertarik dengan\nProduk?', S.dec, CX, 260, 160, 80],
        ['n5', 'Memilih Produk dan\nMenambahkan ke Keranjang', S.proc, CX, 380, 180, 50],
        ['n6', 'Sudah Login?', S.dec, CX, 460, 140, 80],
        ['n7', 'Registrasi / Login', S.procGreen, CX - 220, 560, 160, 50],
        ['n8', 'Login Berhasil?', S.dec, CX - 220, 640, 140, 80],
        ['n9', 'Mengisi Data Pengiriman\ndan Checkout', S.proc, CX, 760, 180, 50],
        ['n10', 'Sistem Membuat Pesanan\ndan Menyimpan ke Database', S.proc, CX, 840, 180, 50],
        ['n11', 'Menampilkan\nKonfirmasi Pesanan', S.proc, CX, 920, 180, 50],
        ['n12', 'Admin Menerima Pesanan\ndi Dashboard', S.proc, CX, 1000, 180, 50],
        ['n13', 'Admin Memperbarui\nStatus Pesanan', S.proc, CX, 1080, 180, 50],
        ['n14', 'Pelanggan Memantau\nStatus via Profil', S.proc, CX, 1160, 180, 50],
        ['n15', 'Selesai', S.end, CX, 1240, 120, 50]
    ];

    steps.forEach(s => {
        ids[s[0]] = n();
        // Calculate centered X if we want the specified X to be center, but mxGeometry x is top-left
        const x = s[3] - (s[5] / 2);
        c += `<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${x}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;
    });

    const edgeStyle = 'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#000000;fontColor=#000000;endArrow=block;endFill=1;';

    const edges = [
        ['n1', 'n2', ''],
        ['n2', 'n3', ''],
        ['n3', 'n4', ''],
        ['n4', 'n3', 'Tidak'], // Loop back
        ['n4', 'n5', 'Ya'],
        ['n5', 'n6', ''],
        ['n6', 'n9', 'Sudah'],
        ['n6', 'n7', 'Belum'],
        ['n7', 'n8', ''],
        ['n8', 'n7', 'Tidak'], // Loop back
        ['n8', 'n9', 'Ya'],
        ['n9', 'n10', ''],
        ['n10', 'n11', ''],
        ['n11', 'n12', ''],
        ['n12', 'n13', ''],
        ['n13', 'n14', ''],
        ['n14', 'n15', '']
    ];

    edges.forEach(e => {
        const i = n();
        const label = e[2] ? ` value="${e[2]}"` : '';
        // Add exit/entry points to loops to make them neat
        let geom = '<mxGeometry as="geometry"/>';
        if (e[0] === 'n4' && e[1] === 'n3') {
            geom = `<mxGeometry as="geometry"><Array as="points"><mxPoint x="${CX + 130}" y="300"/><mxPoint x="${CX + 130}" y="205"/></Array></mxGeometry>`;
        }
        if (e[0] === 'n8' && e[1] === 'n7') {
            geom = `<mxGeometry as="geometry"><Array as="points"><mxPoint x="${CX - 320}" y="680"/><mxPoint x="${CX - 320}" y="585"/></Array></mxGeometry>`;
        }
        c += `<mxCell id="${i}"${label} style="${edgeStyle}" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1">${geom}</mxCell>`;
    });

    return wrap('Flowchart_Proses_Bisnis', c);
}

const filepath = p.join(dir, 'Flowchart_Proses_Bisnis.drawio');
fs.writeFileSync(filepath, generateFlowchart(), 'utf8');
console.log('✅ Flowchart Proses Bisnis successfully generated with FULL 15 steps!');
