const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;

function wrap(name, cells) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
}

function genSeqLogin() {
    let c = '';

    // Lifeline center X positions
    const P = 70, F = 210, S = 370, D = 530;
    const boxW = 110, boxH = 35;
    const totalH = 1350;

    // === PARTICIPANT BOXES (TOP) ===
    c += `<mxCell id="${n()}" value="Pengguna" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${P-15}" y="10" width="30" height="40" as="geometry"/></mxCell>`;
    [['Frontend/Browser', F], ['Server Express.js', S], ['Database SQLite', D]].forEach(([name, x]) => {
        c += `<mxCell id="${n()}" value="${name}" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${x - boxW/2}" y="15" width="${boxW}" height="${boxH}" as="geometry"/></mxCell>`;
    });

    // === LIFELINES ===
    const lifeStart = 65;
    [P, F, S, D].forEach(x => {
        c += `<mxCell id="${n()}" value="" style="endArrow=none;dashed=1;dashPattern=5 5;strokeColor=#000000;html=1;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x}" y="${lifeStart}" as="sourcePoint"/><mxPoint x="${x}" y="${totalH}" as="targetPoint"/></mxGeometry></mxCell>`;
    });

    // === PARTICIPANT BOXES (BOTTOM) ===
    c += `<mxCell id="${n()}" value="Pengguna" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;fontSize=10;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${P-15}" y="${totalH}" width="30" height="40" as="geometry"/></mxCell>`;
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
        c += `<mxCell id="${n()}" value="${label}" style="endArrow=open;endFill=1;html=1;strokeColor=#000000;fontSize=9;align=left;verticalAlign=bottom;spacingLeft=5;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x}" y="${y}" as="sourcePoint"/><mxPoint x="${x}" y="${y+22}" as="targetPoint"/><Array as="points"><mxPoint x="${x+loopW}" y="${y}"/><mxPoint x="${x+loopW}" y="${y+22}"/></Array></mxGeometry></mxCell>`;
    }
    function altBox(x, y, w, h, label) {
        c += `<mxCell id="${n()}" value="" style="rounded=0;fillColor=none;strokeColor=#000000;dashed=1;dashPattern=5 5;html=1;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
        c += `<mxCell id="${n()}" value="${label}" style="rounded=0;fillColor=#ffffff;strokeColor=#000000;html=1;fontSize=8;fontStyle=1;align=center;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="130" height="18" as="geometry"/></mxCell>`;
    }
    function dashLine(x, y, w) {
        // Horizontal dashed separator inside alt frame
        c += `<mxCell id="${n()}" value="" style="endArrow=none;dashed=1;dashPattern=8 4;strokeColor=#000000;html=1;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x}" y="${y}" as="sourcePoint"/><mxPoint x="${x+w}" y="${y}" as="targetPoint"/></mxGeometry></mxCell>`;
    }
    function altLabel(x, y, label) {
        // Small label inside alt fragment section
        c += `<mxCell id="${n()}" value="${label}" style="text;html=1;fontSize=8;fontStyle=2;align=left;verticalAlign=middle;fillColor=none;strokeColor=none;fontColor=#000000;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="160" height="16" as="geometry"/></mxCell>`;
    }

    // ======== MESSAGES ========
    let y = 90;
    const gap = 38; // Standard gap between messages
    const selfGap = 40; // Gap after self-messages

    // 1. Pengguna -> Frontend: Membuka halaman login
    arrow(P, F, y, 'Membuka halaman login'); y += gap;

    // 2. Frontend -> Pengguna: Menampilkan form login
    ret(F, P, y, 'Menampilkan form login'); y += gap;

    // 3. Pengguna -> Frontend: Mengisi email dan password
    arrow(P, F, y, 'Mengisi email dan password'); y += gap;

    // 4. Pengguna -> Frontend: Klik "Masuk Akun"
    arrow(P, F, y, 'Klik &quot;Masuk Akun&quot;'); y += gap;

    // 5. Frontend -> Frontend: Menampilkan loading state
    self(F, y, 'Menampilkan loading state'); y += selfGap;

    // 6. Frontend -> Server: POST /api/auth/login (email, password)
    arrow(F, S, y, 'POST /api/auth/login (email, password)'); y += gap;

    // 7. Server -> Database: SELECT * FROM users WHERE email = ?
    arrow(S, D, y, 'SELECT * FROM users WHERE email = ?'); y += 42;

    // === ALT [Email Tidak Ditemukan] ===
    const alt1Y = y - 8;
    const alt1H = 120;
    altBox(P - 25, alt1Y, D - P + 80, alt1H, 'alt   [Email Tidak Ditemukan]');
    y += 22;

    // 8. Database -> Server: Null
    ret(D, S, y, 'Null'); y += gap;

    // 9. Server -> Frontend: 401 - Email tidak terdaftar
    ret(S, F, y, '401 - Email tidak terdaftar'); y += gap;

    // 10. Frontend -> Pengguna: Tampilkan pesan error
    arrow(F, P, y, 'Tampilkan pesan error'); y += 20;

    // --- Dashed separator [Email Ditemukan] ---
    dashLine(P - 25, alt1Y + alt1H, D - P + 80);
    altLabel(P - 20, alt1Y + alt1H, '[Email Ditemukan]');
    y = alt1Y + alt1H + 22;

    // 11. Database -> Server: Data user
    ret(D, S, y, 'Data user'); y += selfGap;

    // 12. Server -> Server: Bcrypt.compare(password, hash)
    self(S, y, 'Bcrypt.compare(password, hash)'); y += selfGap;

    // === ALT [Password Tidak Cocok] ===
    const alt2Y = y - 8;
    const alt2H = 95;
    altBox(P - 25, alt2Y, S - P + 80, alt2H, 'alt   [Password Tidak Cocok]');
    y += 22;

    // 13. Server -> Frontend: 401 - Password salah
    ret(S, F, y, '401 - Password salah'); y += gap;

    // 14. Frontend -> Pengguna: Tampilkan pesan error + animasi shake
    arrow(F, P, y, 'Tampilkan pesan error + animasi shake'); y += 18;

    // --- Dashed separator [Password Cocok] ---
    dashLine(P - 25, alt2Y + alt2H, S - P + 80);
    altLabel(P - 20, alt2Y + alt2H, '[Password Cocok]');
    y = alt2Y + alt2H + 22;

    // 15. Server -> Server: Generate token sesi UUID
    self(S, y, 'Generate token sesi UUID'); y += selfGap;

    // 16. Server -> Server: Simpan sesi di memory server
    self(S, y, 'Simpan sesi di memory server'); y += selfGap;

    // 17. Server -> Frontend: 200 - token + data user
    ret(S, F, y, '200 - token + data user'); y += selfGap;

    // 18. Frontend -> Frontend: Simpan token ke localStorage
    self(F, y, 'Simpan token ke localStorage'); y += selfGap;

    // 19. Frontend -> Frontend: Simpan data user ke localStorage
    self(F, y, 'Simpan data user ke localStorage'); y += selfGap;

    // 20. Frontend -> Pengguna: Tampilkan modal "Login Berhasil"
    arrow(F, P, y, 'Tampilkan modal &quot;Login Berhasil&quot;'); y += selfGap;

    // 21. Frontend -> Frontend: Redirect ke halaman tujuan (1.5 detik)
    self(F, y, 'Redirect ke halaman tujuan (1.5 detik)');

    return wrap('Sequence_Diagram_Login', c);
}

const filepath = p.join(dir, 'Sequence_Diagram_Login.drawio');
fs.writeFileSync(filepath, genSeqLogin(), 'utf8');
console.log('✅ Sequence Diagram Login successfully generated!');
