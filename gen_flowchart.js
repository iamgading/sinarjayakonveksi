const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;
function wrap(name, cells) { return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`; }

const S = {
    start: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    proc: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    procGreen: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontColor=#000000;',
    dec: 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    end: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;'
};

function generateFlowchart() {
    let c = '';
    const ids = {};
    const W = 160, H = 60, CX = 350;

    // Nodes definition
    // id, label, style, x, y, w, h
    const steps = [
        ['n1', 'Mulai', S.start, CX, 20, 160, 60],
        ['n2', 'Akses Website\nSinar Jaya', S.proc, CX, 130, 160, 60],
        ['n3', 'Pilih Produk &amp;\nKeranjang', S.proc, CX, 240, 160, 60],
        ['n4', 'Proses Checkout', S.proc, CX, 350, 160, 60],
        ['n5', 'Sudah Login?', S.dec, CX, 460, 160, 80],
        ['n6', 'Registrasi / Login', S.procGreen, CX - 220, 570, 160, 60], // Side branch
        ['n7', 'Isi Data\nPengiriman', S.proc, CX, 570, 160, 60],
        ['n8', 'Sistem Menyimpan\nPesanan', S.proc, CX, 680, 160, 60],
        ['n9', 'Konfirmasi &amp;\nStatus Pesanan', S.proc, CX, 790, 160, 60],
        ['n10', 'Selesai', S.end, CX, 900, 160, 60]
    ];

    steps.forEach(s => {
        ids[s[0]] = n();
        c += `<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;
    });

    const edgeStyle = 'edgeStyle=none;html=1;strokeColor=#000000;fontColor=#000000;endArrow=block;endFill=1;';

    // Edges definition
    // source, target, label
    const edges = [
        ['n1', 'n2', ''],
        ['n2', 'n3', ''],
        ['n3', 'n4', ''],
        ['n4', 'n5', ''],
        ['n5', 'n7', 'Ya'],
        ['n5', 'n6', 'Tidak'], // Diagonal edge to the left
        ['n6', 'n7', ''],      // Horizontal edge to the right
        ['n7', 'n8', ''],
        ['n8', 'n9', ''],
        ['n9', 'n10', '']
    ];

    edges.forEach(e => {
        const i = n();
        const label = e[2] ? ` value="${e[2]}"` : '';
        c += `<mxCell id="${i}"${label} style="${edgeStyle}" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    });

    return wrap('Flowchart_Proses_Bisnis', c);
}

const filepath = p.join(dir, 'Flowchart_Proses_Bisnis.drawio');
fs.writeFileSync(filepath, generateFlowchart(), 'utf8');
console.log('✅ Flowchart Proses Bisnis successfully generated with the new visual style!');
