const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;

function wrap(name, cells) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
}

function genSeqCheckout() {
    let c = '';

    // Lifeline center X positions
    const P = 70, F = 210, S = 370, D = 520;
    const boxW = 110, boxH = 35;
    const totalH = 1550;

    // === PARTICIPANT BOXES (TOP) ===
    // Pelanggan - stick figure
    c += `<mxCell id="${n()}" value="Pelanggan" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${P-15}" y="10" width="30" height="40" as="geometry"/></mxCell>`;
    [['Frontend/Browser', F], ['Server Express.js', S], ['Database SQLite', D]].forEach(([name, x]) => {
        c += `<mxCell id="${n()}" value="${name}" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${x - boxW/2}" y="15" width="${boxW}" height="${boxH}" as="geometry"/></mxCell>`;
    });

    // === LIFELINES (vertical dashed) ===
    const lifeStart = 65;
    [P, F, S, D].forEach(x => {
        c += `<mxCell id="${n()}" value="" style="endArrow=none;dashed=1;dashPattern=5 5;strokeColor=#000000;html=1;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x}" y="${lifeStart}" as="sourcePoint"/><mxPoint x="${x}" y="${totalH}" as="targetPoint"/></mxGeometry></mxCell>`;
    });

    // === PARTICIPANT BOXES (BOTTOM) ===
    c += `<mxCell id="${n()}" value="Pelanggan" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${P-15}" y="${totalH}" width="30" height="40" as="geometry"/></mxCell>`;
    [['Frontend/Browser', F], ['Server Express.js', S], ['Database SQLite', D]].forEach(([name, x]) => {
        c += `<mxCell id="${n()}" value="${name}" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${x - boxW/2}" y="${totalH + 5}" width="${boxW}" height="${boxH}" as="geometry"/></mxCell>`;
    });

    // === MESSAGE HELPERS ===
    function arrow(x1, x2, y, label) {
        c += `<mxCell id="${n()}" value="${label}" style="endArrow=open;endFill=1;html=1;strokeColor=#000000;fontSize=9;align=center;verticalAlign=bottom;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y}" as="sourcePoint"/><mxPoint x="${x2}" y="${y}" as="targetPoint"/></mxGeometry></mxCell>`;
    }
    function ret(x1, x2, y, label) {
        c += `<mxCell id="${n()}" value="${label}" style="endArrow=open;endFill=0;dashed=1;dashPattern=5 5;html=1;strokeColor=#000000;fontSize=9;align=center;verticalAlign=bottom;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y}" as="sourcePoint"/><mxPoint x="${x2}" y="${y}" as="targetPoint"/></mxGeometry></mxCell>`;
    }
    function self(x, y, label) {
        const loopW = 50;
        c += `<mxCell id="${n()}" value="${label}" style="endArrow=open;endFill=1;html=1;strokeColor=#000000;fontSize=9;align=left;verticalAlign=bottom;spacingLeft=5;exitX=1;exitY=0.5;entryX=1;entryY=0.5;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x}" y="${y}" as="sourcePoint"/><mxPoint x="${x}" y="${y+22}" as="targetPoint"/><Array as="points"><mxPoint x="${x+loopW}" y="${y}"/><mxPoint x="${x+loopW}" y="${y+22}"/></Array></mxGeometry></mxCell>`;
    }
    function altBox(x, y, w, h, label) {
        c += `<mxCell id="${n()}" value="" style="rounded=0;fillColor=none;strokeColor=#000000;dashed=1;dashPattern=5 5;html=1;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
        c += `<mxCell id="${n()}" value="${label}" style="rounded=0;fillColor=#ffffff;strokeColor=#000000;html=1;fontSize=8;fontStyle=1;align=center;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="90" height="18" as="geometry"/></mxCell>`;
    }

    // ======== MESSAGES (top to bottom) ========
    let y = 100;

    // 1
    arrow(P, F, y, 'Klik tombol Checkout'); y += 50;

    // 2
    self(F, y, 'Cek token login di localStorage'); y += 50;

    // ALT [Belum Login]
    altBox(P - 25, y - 8, F - P + 80, 90, 'alt   [Belum Login]');
    y += 22;

    // 3
    arrow(F, P, y, 'Tampilkan modal &quot;Wajib Login&quot;'); y += 40;

    // 4
    arrow(P, F, y, 'Login terlebih dahulu'); y += 45;

    // 5
    arrow(F, P, y, 'Tampilkan form alamat pengiriman'); y += 45;

    // 6
    arrow(P, F, y, 'Mengisi nama, telepon, alamat, provinsi, kota'); y += 45;

    // 7
    arrow(P, F, y, 'Memilih metode pengiriman'); y += 45;

    // 8
    arrow(P, F, y, 'Memilih metode pembayaran'); y += 45;

    // 9
    arrow(P, F, y, 'Mencentang Syarat dan Ketentuan'); y += 45;

    // 10
    arrow(P, F, y, 'Klik &quot;Buat Pesanan&quot;'); y += 50;

    // 11
    self(F, y, 'Validasi semua field wajib'); y += 50;

    // ALT [Data Tidak Valid]
    altBox(P - 25, y - 8, F - P + 80, 55, 'alt   [Data Tidak Valid]');
    y += 22;

    // 12
    arrow(F, P, y, 'Tampilkan pesan error'); y += 50;

    // 13
    self(F, y, 'Generate nomor pesanan SJ-YYYYMMDD-XXXX'); y += 50;

    // 14
    self(F, y, 'Hitung subtotal, biaya layanan, dan total'); y += 50;

    // 15
    arrow(F, S, y, 'POST /api/orders (JSON body)'); y += 50;

    // 16
    self(S, y, 'Validasi data pesanan'); y += 50;

    // 17
    arrow(S, D, y, 'INSERT INTO orders VALUES(...)'); y += 45;

    // 18
    ret(D, S, y, 'Konfirmasi berhasil'); y += 45;

    // 19
    ret(S, F, y, 'Response JSON status success'); y += 50;

    // 20
    self(F, y, 'Hapus data keranjang dari localStorage'); y += 50;

    // 21
    self(F, y, 'Simpan data pesanan terakhir'); y += 50;

    // 22
    arrow(F, P, y, 'Redirect ke halaman konfirmasi pesanan');

    return wrap('Sequence_Diagram_Checkout', c);
}

const filepath = p.join(dir, 'Sequence_Diagram_Checkout.drawio');
fs.writeFileSync(filepath, genSeqCheckout(), 'utf8');
console.log('✅ Sequence Diagram Checkout (matching reference style) generated!');
