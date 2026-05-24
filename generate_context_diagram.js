const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'diagrams_drawio');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

let c = '';

// Helper: rectangle entity
function box(id, label, x, y, w=140, h=60) {
    c += `        <mxCell id="${id}" value="${esc(label)}" style="rounded=0;whiteSpace=wrap;html=1;strokeWidth=2;fontStyle=1;fontSize=12;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`;
}

// Helper: circle process
function circle(id, label, x, y, r=180) {
    c += `        <mxCell id="${id}" value="${esc(label)}" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;strokeWidth=2;fontSize=13;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${r}" height="${r}" as="geometry"/></mxCell>\n`;
}

// Helper: arrow with label
function arrow(id, src, tgt, label, pts) {
    let ptsXml = '';
    if (pts && pts.length > 0) {
        ptsXml = '<Array as="points">';
        pts.forEach(p => { ptsXml += `<mxPoint x="${p[0]}" y="${p[1]}"/>`; });
        ptsXml += '</Array>';
    }
    c += `        <mxCell id="${id}" value="${esc(label)}" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeWidth=1.5;fontSize=10;labelBackgroundColor=#FFFFFF;" edge="1" parent="1" source="${src}" target="${tgt}"><mxGeometry relative="1" as="geometry">${ptsXml}</mxGeometry></mxCell>\n`;
}

// Title
c += `        <mxCell id="title" value="Diagram Konteks" style="text;html=1;align=center;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontSize=16;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="340" y="10" width="160" height="30" as="geometry"/></mxCell>\n`;

// ===== CENTRAL SYSTEM (Circle) =====
circle('SYS', 'Website Sinar Jaya\nKonveksi', 310, 180);

// ===== EXTERNAL ENTITIES (Rectangles) =====
box('E1', 'Pelanggan', 30, 200);
box('E2', 'Admin', 30, 420);
box('E3', 'WhatsApp', 650, 200);
box('E4', 'Database\nServer (SQLite)', 650, 420);

// ===== DATA FLOWS =====
// --- Pelanggan -> Sistem ---
arrow('f1', 'E1', 'SYS', 'Login / Registrasi');
arrow('f2', 'E1', 'SYS', 'Data Pesanan');
arrow('f3', 'E1', 'SYS', 'Pencarian Produk');

// --- Sistem -> Pelanggan ---
arrow('f4', 'SYS', 'E1', 'Info Katalog Produk');
arrow('f5', 'SYS', 'E1', 'Konfirmasi Pesanan');
arrow('f6', 'SYS', 'E1', 'Status Pengiriman');

// --- Admin -> Sistem ---
arrow('f7', 'E2', 'SYS', 'Login Admin');
arrow('f8', 'E2', 'SYS', 'Kelola Produk');
arrow('f9', 'E2', 'SYS', 'Update Status Pesanan');

// --- Sistem -> Admin ---
arrow('f10', 'SYS', 'E2', 'Laporan Penjualan');
arrow('f11', 'SYS', 'E2', 'Data Pesanan Masuk');
arrow('f12', 'SYS', 'E2', 'Statistik Analitik');

// --- Sistem -> WhatsApp ---
arrow('f13', 'SYS', 'E3', 'Notifikasi Pesanan');
arrow('f14', 'E1', 'E3', 'Pesan Kontak');

// --- Sistem <-> Database ---
arrow('f15', 'SYS', 'E4', 'Simpan Data User');
arrow('f16', 'SYS', 'E4', 'Simpan Data Order');
arrow('f17', 'E4', 'SYS', 'Query Data Produk');
arrow('f18', 'E4', 'SYS', 'Query Data Pesanan');

// Build final XML
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" type="device">
  <diagram id="ctx" name="Context Diagram">
    <mxGraphModel dx="1000" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="900" pageHeight="650" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${c}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

fs.writeFileSync(path.join(outDir, 'Context_Diagram.drawio'), xml);
console.log('OK: Context Diagram berhasil dibuat!');
