const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

let id = 2;
const n = () => id++;

function wrap(name, cells) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
}

// Styles
const extStyle = 'rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=11;fontStyle=1;align=center;verticalAlign=middle;';
const procStyle = 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=11;align=center;verticalAlign=middle;';
const procRectStyle = 'rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;align=center;verticalAlign=middle;arcSize=20;';
const dsStyle = 'shape=partialRectangle;top=0;right=0;bottom=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;align=center;verticalAlign=middle;';
const arrowStyle = 'endArrow=block;endFill=1;html=1;strokeColor=#000000;fontSize=9;align=center;verticalAlign=bottom;labelBackgroundColor=#ffffff;';

// ============================================================
// 1. CONTEXT DIAGRAM
// ============================================================
function genContext() {
    let c = '';

    const circleStyle = 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=12;fontStyle=1;align=center;verticalAlign=middle;';
    const plainArrow = 'endArrow=block;endFill=1;html=1;strokeColor=#000000;';
    const labelStyle = 'text;html=1;fontSize=9;fontStyle=2;align=left;verticalAlign=middle;fillColor=none;strokeColor=none;fontColor=#000000;';

    // Central Process (circle)
    const cx = 320, cy = 250, cw = 200, ch = 200;
    c += `<mxCell id="${n()}" value="SI\nKatalog dan\nPemesanan\nSinar Jaya\nKonveksi" style="${circleStyle}" vertex="1" parent="1"><mxGeometry x="${cx}" y="${cy}" width="${cw}" height="${ch}" as="geometry"/></mxCell>`;

    // External Entity: ADMIN (top-left)
    c += `<mxCell id="${n()}" value="ADMIN" style="${extStyle}fontSize=12;" vertex="1" parent="1"><mxGeometry x="80" y="40" width="140" height="80" as="geometry"/></mxCell>`;

    // External Entity: PELANGGAN (right)
    c += `<mxCell id="${n()}" value="PELANGGAN" style="${extStyle}fontSize=12;" vertex="1" parent="1"><mxGeometry x="690" y="260" width="140" height="140" as="geometry"/></mxCell>`;

    // Helper: plain arrow (no label)
    function arr(x1, y1, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/></mxGeometry></mxCell>`;
    }
    // Helper: bent arrow (orthogonal)
    function arrBent(x1, y1, px, py, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}edgeStyle=orthogonalEdgeStyle;rounded=0;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/><Array as="points"><mxPoint x="${px}" y="${py}"/></Array></mxGeometry></mxCell>`;
    }
    // Helper: text label
    function lbl(x, y, text, w) {
        c += `<mxCell id="${n()}" value="${text}" style="${labelStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w || 160}" height="16" as="geometry"/></mxCell>`;
    }

    // ====== ADMIN (top-left) <-> Sistem (bent arrows) ======
    const aX = 220;   // right edge of Admin box
    const aBot = cy;  // top of circle
    
    // Arrow 1: Admin -> Sistem (Data Login Admin)
    arrBent(aX, 50, 390, 50, 390, aBot);
    lbl(aX + 10, 36, 'Data Login Admin');

    // Arrow 2: Admin -> Sistem (Update Status Pesanan)
    arrBent(aX, 70, 410, 70, 410, aBot);
    lbl(aX + 10, 56, 'Update Status Pesanan');

    // Arrow 3: Sistem -> Admin (Data Pesanan)
    arrBent(430, aBot, 430, 90, aX, 90);
    lbl(aX + 10, 76, 'Data Pesanan');

    // Arrow 4: Sistem -> Admin (Statistik Penjualan)
    arrBent(450, aBot, 450, 110, aX, 110);
    lbl(aX + 10, 96, 'Data Statistik Penjualan');

    // ====== PELANGGAN (right) <-> Sistem (horizontal arrows) ======
    const pLeft = cx + cw;  // right edge of circle
    const pRight = 690;     // left edge of pelanggan box
    let pY = 280;
    const pSpacing = 18;

    // Arrow 1: Pelanggan -> Sistem (Data Registrasi)
    arr(pRight, pY, pLeft, pY);
    lbl(pLeft + 10, pY - 14, 'Data Registrasi');
    pY += pSpacing;

    // Arrow 2: Pelanggan -> Sistem (Data Login)
    arr(pRight, pY, pLeft, pY);
    lbl(pLeft + 10, pY - 14, 'Data Login');
    pY += pSpacing;

    // Arrow 3: Pelanggan -> Sistem (Data Pesanan)
    arr(pRight, pY, pLeft, pY);
    lbl(pLeft + 10, pY - 14, 'Data Pesanan');
    pY += pSpacing;

    // Arrow 4: Sistem -> Pelanggan (Validasi Pendaftaran)
    arr(pLeft, pY, pRight, pY);
    lbl(pLeft + 10, pY - 14, 'Validasi Pendaftaran');
    pY += pSpacing;

    // Arrow 5: Sistem -> Pelanggan (Info Katalog Produk)
    arr(pLeft, pY, pRight, pY);
    lbl(pLeft + 10, pY - 14, 'Info Katalog Produk');
    pY += pSpacing;

    // Arrow 6: Sistem -> Pelanggan (Konfirmasi Pesanan)
    arr(pLeft, pY, pRight, pY);
    lbl(pLeft + 10, pY - 14, 'Konfirmasi Pesanan');
    pY += pSpacing;

    // Arrow 7: Sistem -> Pelanggan (Info Status Pesanan)
    arr(pLeft, pY, pRight, pY);
    lbl(pLeft + 10, pY - 14, 'Info Status Pesanan');

    return wrap('Context_Diagram', c);
}

// ============================================================
// 2. DFD LEVEL 0
// ============================================================
function genDFD0() {
    let c = '';

    const plainArrow = 'endArrow=block;endFill=1;html=1;strokeColor=#000000;';
    const labelStyle = 'text;html=1;fontSize=9;fontStyle=2;align=left;verticalAlign=middle;fillColor=none;strokeColor=none;fontColor=#000000;';

    function entity(id, label, x, y, h) {
        c += `<mxCell id="${id}" value="${label}" style="${extStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="120" height="${h}" as="geometry"/></mxCell>`;
    }
    function proc(id, num, label, x, y) {
        c += `<mxCell id="${id}" value="${num}\n${label}" style="${procRectStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="160" height="55" as="geometry"/></mxCell>`;
    }
    function ds(id, label, x, y) {
        c += `<mxCell id="${id}" value="${label}" style="${dsStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="140" height="35" as="geometry"/></mxCell>`;
    }
    // Helper: Orthogonal bent arrow (Horizontal-Vertical-Horizontal)
    function arrBent(x1, y1, bendX, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}edgeStyle=orthogonalEdgeStyle;rounded=0;" edge="1" parent="1">
            <mxGeometry relative="1" as="geometry">
                <mxPoint x="${x1}" y="${y1}" as="sourcePoint"/>
                <mxPoint x="${x2}" y="${y2}" as="targetPoint"/>
                <Array as="points"><mxPoint x="${bendX}" y="${y1}"/><mxPoint x="${bendX}" y="${y2}"/></Array>
            </mxGeometry>
        </mxCell>`;
    }
    function lbl(x, y, text, w) {
        c += `<mxCell id="${n()}" value="${text}" style="${labelStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w || 160}" height="16" as="geometry"/></mxCell>`;
    }

    // === NODES ===
    // Left: Entities
    entity('e1', 'PELANGGAN', 20, 130, 100);
    entity('e2', 'ADMIN', 20, 350, 80);

    // Center: Processes
    proc('p1', '1.0', 'Registrasi dan\nLogin', 360, 50);
    proc('p2', '2.0', 'Pengelolaan\nKatalog Produk', 360, 130);
    proc('p3', '3.0', 'Pengelolaan\nKeranjang', 360, 210);
    proc('p4', '4.0', 'Pemesanan\n(Checkout)', 360, 290);
    proc('p5', '5.0', 'Administrasi\nPesanan', 360, 370);

    // Right: Data Stores
    ds('d1', 'D1  Users', 740, 60);
    ds('d3', 'D3  Products', 740, 180);
    ds('d2', 'D2  Orders', 740, 340);

    // === FLOWS (Left to Center) ===
    const L = 140; // right edge of entities
    const C1 = 360; // left edge of processes

    // 1. Pel -> P1
    arrBent(L, 140, 200, C1, 60);
    lbl(L + 5, 126, 'Data Registrasi dan Login');
    
    // 2. P1 -> Pel
    arrBent(C1, 75, 220, L, 155);
    lbl(L + 5, 141, 'Token dan Data User');
    
    // 3. P2 -> Pel
    arrBent(C1, 155, 240, L, 170);
    lbl(L + 5, 156, 'Info Katalog Produk');
    
    // 4. Pel -> P3
    arrBent(L, 185, 240, C1, 235);
    lbl(L + 5, 171, 'Pilihan Produk dan Jumlah');
    
    // 5. Pel -> P4
    arrBent(L, 200, 220, C1, 305);
    lbl(L + 5, 186, 'Data Pesanan dan Pengiriman');
    
    // 6. P4 -> Pel
    arrBent(C1, 320, 200, L, 215);
    lbl(L + 5, 201, 'Konfirmasi Pesanan');

    // 7. Adm -> P1 (Bypass Route - avoids crossing Pelanggan lines completely)
    c += `<mxCell id="${n()}" value="" style="${plainArrow}rounded=0;" edge="1" parent="1">
        <mxGeometry relative="1" as="geometry">
            <mxPoint x="20" y="370" as="sourcePoint"/>
            <mxPoint x="440" y="50" as="targetPoint"/>
            <Array as="points"><mxPoint x="5" y="370"/><mxPoint x="5" y="30"/><mxPoint x="440" y="30"/></Array>
        </mxGeometry>
    </mxCell>`;
    lbl(15, 14, 'Data Login Admin');
    
    // 8. Adm -> P5
    arrBent(L, 380, 200, C1, 380);
    lbl(L + 5, 366, 'Update Status Pesanan');
    
    // 9. P5 -> Adm
    arrBent(C1, 400, 200, L, 400);
    lbl(L + 5, 386, 'Data Pesanan dan Statistik');

    // === FLOWS (Center to Right) ===
    const C2 = 520; // right edge of processes
    const R = 740;  // left edge of data stores
    const bxR = 630; // perfectly shared bendX for right side

    // P1 <-> D1
    arrBent(C2, 65, bxR, R, 65);
    lbl(C2 + 5, 51, 'Simpan Data User');
    arrBent(R, 85, bxR, C2, 85);
    lbl(C2 + 5, 71, 'Verifikasi User');

    // P2 <- D3
    arrBent(R, 190, bxR, C2, 155);
    lbl(C2 + 5, 141, 'Data Produk');

    // P3 <- D3
    arrBent(R, 210, bxR, C2, 235);
    lbl(C2 + 5, 221, 'Baca Data Produk');

    // P4 -> D2
    arrBent(C2, 315, bxR, R, 350);
    lbl(C2 + 5, 301, 'Simpan Pesanan');

    // P5 <-> D2
    arrBent(R, 365, bxR, C2, 375);
    lbl(C2 + 5, 361, 'Baca Data Pesanan');
    arrBent(C2, 395, bxR, R, 385);
    lbl(C2 + 5, 381, 'Update Status');

    return wrap('DFD_Level_0', c);
}

// ============================================================
// 3. DFD LEVEL 1
// ============================================================
function genDFD1() {
    let c = '';

    const plainArrow = 'endArrow=block;endFill=1;html=1;strokeColor=#000000;';
    const labelStyle = 'text;html=1;fontSize=9;fontStyle=2;align=center;verticalAlign=middle;fillColor=#ffffff;strokeColor=none;fontColor=#000000;';
    const circleStyle = 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;align=center;verticalAlign=middle;';

    // Entities
    function entity(label, x, y) {
        c += `<mxCell id="${n()}" value="${label}" style="${extStyle}" vertex="1" parent="1"><mxGeometry x="${x - 60}" y="${y - 25}" width="120" height="50" as="geometry"/></mxCell>`;
    }
    // Processes
    function proc(num, label, x, y) {
        c += `<mxCell id="${n()}" value="${num}\n${label}" style="${circleStyle}" vertex="1" parent="1"><mxGeometry x="${x - 55}" y="${y - 55}" width="110" height="110" as="geometry"/></mxCell>`;
    }
    // Data Stores
    function ds(label, x, y) {
        c += `<mxCell id="${n()}" value="${label}" style="${dsStyle}" vertex="1" parent="1"><mxGeometry x="${x - 65}" y="${y - 17.5}" width="130" height="35" as="geometry"/></mxCell>`;
    }
    // Centered label
    function lbl(cx, cy, text) {
        c += `<mxCell id="${n()}" value="${text}" style="${labelStyle}" vertex="1" parent="1"><mxGeometry x="${cx - 60}" y="${cy - 8}" width="120" height="16" as="geometry"/></mxCell>`;
    }
    
    // Explicit Routing Helpers (Absolute Coordinates - NO auto-routing bugs!)
    function arrStraight(x1, y1, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/></mxGeometry></mxCell>`;
    }
    function arrBent(x1, y1, bendX, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}edgeStyle=orthogonalEdgeStyle;rounded=0;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/><Array as="points"><mxPoint x="${bendX}" y="${y1}"/><mxPoint x="${bendX}" y="${y2}"/></Array></mxGeometry></mxCell>`;
    }
    function arrBentV(x1, y1, bendY, x2, y2) {
        c += `<mxCell id="${n()}" value="" style="${plainArrow}edgeStyle=orthogonalEdgeStyle;rounded=0;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/><Array as="points"><mxPoint x="${x1}" y="${bendY}"/><mxPoint x="${x2}" y="${bendY}"/></Array></mxGeometry></mxCell>`;
    }
    function arrPath(pts) {
        let pStr = pts.map(p => `<mxPoint x="${p[0]}" y="${p[1]}"/>`).join('');
        c += `<mxCell id="${n()}" value="" style="${plainArrow}edgeStyle=orthogonalEdgeStyle;rounded=0;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${pts[0][0]}" y="${pts[0][1]}" as="sourcePoint"/><mxPoint x="${pts[pts.length-1][0]}" y="${pts[pts.length-1][1]}" as="targetPoint"/><Array as="points">${pStr}</Array></mxGeometry></mxCell>`;
    }

    // === NODES (Centers) ===
    entity('PELANGGAN', 250, 500);
    entity('ADMIN', 250, 80);

    proc('5.2', 'Update Status', 100, 220);
    proc('1.2', 'Login', 250, 220);
    proc('1.1', 'Registrasi', 450, 220);
    proc('2.1', 'Katalog', 450, 500);
    proc('2.2', 'Detail', 650, 500);
    proc('3.1', 'Keranjang', 850, 500);
    proc('4.1', 'Validasi', 450, 640);
    proc('4.2', 'Simpan Pesanan', 650, 640);
    proc('5.1', 'Dashboard', 850, 80);

    ds('D1 Users', 450, 80);
    ds('D3 Products', 650, 360);
    ds('D2 Orders', 850, 360);

    // === FLOWS (Absolute Coordinates - Pixel Perfect) ===
    // 1. Pelanggan
    arrBentV(270, 475, 290, 450, 275);    lbl(350, 280, 'Data Registrasi');
    arrStraight(230, 475, 230, 275);      lbl(180, 375, 'Email dan Password');
    arrStraight(310, 490, 395, 490);      lbl(352, 480, 'Request Katalog');
    arrBentV(650, 555, 570, 250, 525);    lbl(550, 560, 'Info Detail Produk');
    arrBentV(230, 525, 580, 850, 555);    lbl(750, 570, 'Pilih Produk');
    arrBentV(270, 525, 560, 450, 585);    lbl(350, 550, 'Data Pesanan');
    arrPath([[650, 695], [650, 720], [150, 720], [150, 500], [190, 500]]); lbl(400, 710, 'Konfirmasi Pesanan');

    // 2. Admin
    arrBent(190, 90, 100, 100, 165);      lbl(145, 80, 'Status Baru');
    arrStraight(250, 105, 250, 165);      lbl(200, 135, 'Login Admin');
    arrStraight(795, 80, 310, 80);        lbl(550, 70, 'Data Statistik');

    // 3. Data Stores
    arrStraight(470, 165, 470, 97.5);     lbl(520, 135, 'Simpan User Baru');
    arrBentV(430, 97.5, 120, 270, 165);   lbl(350, 110, 'Data User');
    
    arrBentV(585, 377.5, 390, 450, 445);  lbl(517, 380, 'Data Produk');
    arrStraight(650, 377.5, 650, 445);    lbl(700, 410, 'Detail Produk');
    arrBentV(715, 377.5, 390, 850, 445);  lbl(782, 380, 'Info Produk');
    
    arrBent(705, 640, 870, 870, 377.5);   lbl(787, 630, 'Data Pesanan');
    arrStraight(870, 342.5, 870, 135);    lbl(920, 238, 'Seluruh Pesanan');
    arrBentV(830, 342.5, 310, 100, 275);  lbl(650, 300, 'Baca Data Pesanan');
    arrPath([[80, 165], [80, 140], [750, 140], [750, 360], [785, 360]]); lbl(650, 130, 'Update Status');

    // 4. Internal Processes
    arrStraight(505, 640, 595, 640);      lbl(550, 630, 'Data Valid');
    arrStraight(505, 510, 595, 510);      lbl(550, 500, 'Pilih Produk');

    return wrap('DFD_Level_1', c);
}

// Generate all three files
fs.writeFileSync(p.join(dir, 'Context_Diagram.drawio'), genContext(), 'utf8');
console.log('✅ Context Diagram generated!');

id = 2; // reset
fs.writeFileSync(p.join(dir, 'DFD_Level_0.drawio'), genDFD0(), 'utf8');
console.log('✅ DFD Level 0 generated!');

id = 2; // reset
fs.writeFileSync(p.join(dir, 'DFD_Level_1.drawio'), genDFD1(), 'utf8');
console.log('✅ DFD Level 1 generated!');
