const fs=require('fs'),p=require('path'),dir=p.join(__dirname,'diagrams_drawio');
if(!fs.existsSync(dir))fs.mkdirSync(dir,{recursive:true});
let id=1;const n=()=>id++;
function wrap(name,cells){return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;}
function box(x,y,w,h,label,style){const i=n();return `<mxCell id="${i}" value="${label}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;}
function edge(src,tgt,label=''){const i=n();return `<mxCell id="${i}" value="${label}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0f3d24;" edge="1" source="${src}" target="${tgt}" parent="1"><mxGeometry as="geometry"/></mxCell>`;}
const S={start:'ellipse;fillColor=#0f3d24;fontColor=#fff;strokeColor=#0f3d24;fontSize=11;',proc:'rounded=1;fillColor=#E8F5E9;strokeColor=#0f3d24;fontSize=11;whiteSpace=wrap;',dec:'rhombus;fillColor=#FFF9C4;strokeColor=#F57F17;fontSize=10;whiteSpace=wrap;',end:'ellipse;fillColor=#B71C1C;fontColor=#fff;strokeColor=#B71C1C;fontSize=11;'};

// ===== 1. FLOWCHART PROSES BISNIS =====
function flowchart(){
const ids={};let c='';const W=220,H=45,X=200,G=70;
const steps=[
['start','Mulai',S.start,X,0],
['b1','Pelanggan Mengakses Website',S.proc,X,G],
['b2','Menelusuri Katalog Produk',S.proc,X,G*2],
['d1','Tertarik Produk?',S.dec,X,G*3],
['b3','Pilih Produk &amp; Tambah ke Keranjang',S.proc,X,G*4+10],
['d2','Sudah Login?',S.dec,X,G*5+20],
['b4','Registrasi / Login',S.proc,X+280,G*5+20],
['d3','Login Berhasil?',S.dec,X+280,G*6+30],
['b5','Isi Data Pengiriman &amp; Checkout',S.proc,X,G*7],
['b6','Sistem Buat Pesanan &amp; Simpan ke DB',S.proc,X,G*8],
['b7','Tampilkan Konfirmasi Pesanan',S.proc,X,G*9],
['b8','Admin Terima &amp; Update Status Pesanan',S.proc,X,G*10],
['b9','Pelanggan Pantau Status via Profil',S.proc,X,G*11],
['end','Selesai',S.end,X,G*12]
];
steps.forEach(s=>{ids[s[0]]=n();c+=`<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${s[3]}" y="${s[4]}" width="${s[0].startsWith('d')?160:W}" height="${s[0].startsWith('d')?60:H}" as="geometry"/></mxCell>`;});
const edges=[['start','b1'],['b1','b2'],['b2','d1'],['d1','b3','Ya'],['d1','b2','Tidak'],['b3','d2'],['d2','b4','Belum'],['d2','b5','Sudah'],['b4','d3'],['d3','b4','Tidak'],['d3','b5','Ya'],['b5','b6'],['b6','b7'],['b7','b8'],['b8','b9'],['b9','end']];
edges.forEach(e=>{const i=n();c+=`<mxCell id="${i}" value="${e[2]||''}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0f3d24;fontSize=10;" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;});
return wrap('Flowchart Proses Bisnis',c);
}

// ===== 2. ERD =====
function erd(){
let c='';
const tStyle='shape=table;startSize=30;container=1;collapsible=0;childLayout=tableLayout;fixedRows=1;rowLines=1;fontStyle=1;align=center;fillColor=#0f3d24;fontColor=#fff;strokeColor=#0f3d24;fontSize=13;';
const rStyle='shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;fillColor=#E8F5E9;collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fontSize=11;strokeColor=#C8E6C9;';
const cStyle='shape=partialRectangle;connectable=0;fillColor=#E8F5E9;top=0;left=0;bottom=0;right=0;fontStyle=0;overflow=hidden;fontSize=11;strokeColor=#C8E6C9;';

// Users table
const uT=n();c+=`<mxCell id="${uT}" value="USERS" style="${tStyle}" vertex="1" parent="1"><mxGeometry x="50" y="80" width="280" height="240" as="geometry"/></mxCell>`;
['🔑 id : TEXT (PK, UUID)','name : TEXT','email : TEXT (UNIQUE)','password : TEXT (Bcrypt)','phone : TEXT','role : TEXT (customer/admin)','created_at : DATETIME'].forEach(f=>{
const r=n(),c1=n(),c2=n();
c+=`<mxCell id="${r}" style="${rStyle}" vertex="1" parent="${uT}"><mxGeometry y="30" width="280" height="28" as="geometry"/></mxCell>`;
c+=`<mxCell id="${c1}" value="${f}" style="${cStyle}" vertex="1" parent="${r}"><mxGeometry width="280" height="28" as="geometry"/></mxCell>`;
});

// Orders table
const oT=n();c+=`<mxCell id="${oT}" value="ORDERS" style="${tStyle}" vertex="1" parent="1"><mxGeometry x="450" y="80" width="300" height="270" as="geometry"/></mxCell>`;
['🔑 order_number : TEXT (PK)','🔗 user_id : TEXT (FK → Users)','customer_name : TEXT','customer_phone : TEXT','total_price : REAL','status : TEXT','created_at : DATETIME','order_json : TEXT (JSON)'].forEach(f=>{
const r=n(),c1=n();
c+=`<mxCell id="${r}" style="${rStyle}" vertex="1" parent="${oT}"><mxGeometry y="30" width="300" height="28" as="geometry"/></mxCell>`;
c+=`<mxCell id="${c1}" value="${f}" style="${cStyle}" vertex="1" parent="${r}"><mxGeometry width="300" height="28" as="geometry"/></mxCell>`;
});

// Products table
const pT=n();c+=`<mxCell id="${pT}" value="PRODUCTS (Statis - data.js)" style="${tStyle}fillColor=#1565C0;strokeColor=#1565C0;" vertex="1" parent="1"><mxGeometry x="250" y="420" width="280" height="310" as="geometry"/></mxCell>`;
['🔑 id : INTEGER (PK)','name : STRING','category : STRING','materials : ARRAY','unitPrice : INTEGER','bulkPrice : INTEGER','description : STRING','sizeRange : STRING','minOrder : INTEGER','image : STRING'].forEach(f=>{
const r=n(),c1=n();
c+=`<mxCell id="${r}" style="${rStyle}fillColor=#E3F2FD;strokeColor=#BBDEFB;" vertex="1" parent="${pT}"><mxGeometry y="30" width="280" height="28" as="geometry"/></mxCell>`;
c+=`<mxCell id="${c1}" value="${f}" style="${cStyle}fillColor=#E3F2FD;strokeColor=#BBDEFB;" vertex="1" parent="${r}"><mxGeometry width="280" height="28" as="geometry"/></mxCell>`;
});

// Relationship edge
const re=n();c+=`<mxCell id="${re}" value="1 : N" style="edgeStyle=orthogonalEdgeStyle;endArrow=ERmany;startArrow=ERone;strokeColor=#0f3d24;fontSize=12;fontStyle=1;startSize=12;endSize=12;" edge="1" source="${uT}" target="${oT}" parent="1"><mxGeometry as="geometry"/></mxCell>`;

return wrap('ERD - Entity Relationship Diagram',c);
}

// ===== 3. ACTIVITY DIAGRAM PEMESANAN =====
function actPemesanan(){
const ids={};let c='';const X=180,G=60;
const steps=[
['s','Mulai',S.start,X,0,100,35],
['a1','Buka Katalog',S.proc,X,G,200,40],
['a2','Pilih Produk, Ukuran, Warna',S.proc,X,G*2,200,40],
['a3','Tambah ke Keranjang',S.proc,X,G*3,200,40],
['d1','Lanjut Belanja?',S.dec,X,G*4,150,55],
['a4','Buka Keranjang',S.proc,X,G*5+15,200,40],
['a5','Klik Checkout',S.proc,X,G*6+15,200,40],
['d2','Sudah Login?',S.dec,X,G*7+15,150,55],
['a6','Login dulu',S.proc,X+250,G*7+15,160,40],
['a7','Isi Data Penerima &amp; Alamat',S.proc,X,G*8+30,200,40],
['a8','Pilih Pengiriman &amp; Pembayaran',S.proc,X,G*9+30,200,40],
['a9','Centang S&amp;K, Klik Buat Pesanan',S.proc,X,G*10+30,200,40],
['d3','Data Valid?',S.dec,X,G*11+30,150,55],
['a10','Kirim ke Server &amp; Simpan ke DB',S.proc,X,G*12+50,200,40],
['a11','Tampilkan Konfirmasi',S.proc,X,G*13+50,200,40],
['e','Selesai',S.end,X,G*14+50,100,35]
];
steps.forEach(s=>{ids[s[0]]=n();c+=`<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;});
[['s','a1'],['a1','a2'],['a2','a3'],['a3','d1'],['d1','a1','Ya'],['d1','a4','Tidak'],['a4','a5'],['a5','d2'],['d2','a6','Belum'],['d2','a7','Sudah'],['a6','a7'],['a7','a8'],['a8','a9'],['a9','d3'],['d3','a7','Tidak'],['d3','a10','Ya'],['a10','a11'],['a11','e']].forEach(e=>{
const i=n();c+=`<mxCell id="${i}" value="${e[2]||''}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0f3d24;fontSize=10;" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;});
return wrap('Activity Diagram - Pemesanan',c);
}

// ===== 4. ACTIVITY DIAGRAM LOGIN =====
function actLogin(){
const ids={};let c='';const X=180,G=65;
const steps=[
['s','Mulai',S.start,X,0,100,35],
['a1','Buka Halaman Login',S.proc,X,G,200,40],
['a2','Input Email &amp; Password',S.proc,X,G*2,200,40],
['a3','Klik Masuk Akun',S.proc,X,G*3,200,40],
['a4','POST /api/auth/login',S.proc,X,G*4,200,40],
['d1','Email Ditemukan?',S.dec,X,G*5,160,60],
['er1','Error: Email Tidak Terdaftar',S.proc+'fillColor=#FFCDD2;strokeColor=#C62828;',X+270,G*5,200,40],
['a5','Verifikasi Password (Bcrypt)',S.proc,X,G*6+15,200,40],
['d2','Password Cocok?',S.dec,X,G*7+15,160,60],
['er2','Error: Password Salah',S.proc+'fillColor=#FFCDD2;strokeColor=#C62828;',X+270,G*7+15,200,40],
['a6','Generate Token Sesi (UUID)',S.proc,X,G*8+30,200,40],
['a7','Simpan Token di localStorage',S.proc,X,G*9+30,200,40],
['a8','Tampilkan Modal Berhasil',S.proc,X,G*10+30,200,40],
['a9','Redirect ke Halaman Tujuan',S.proc,X,G*11+30,200,40],
['e','Selesai',S.end,X,G*12+30,100,35]
];
steps.forEach(s=>{ids[s[0]]=n();c+=`<mxCell id="${ids[s[0]]}" value="${s[1]}" style="${s[2]}" vertex="1" parent="1"><mxGeometry x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" as="geometry"/></mxCell>`;});
[['s','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','d1'],['d1','er1','Tidak'],['er1','a2'],['d1','a5','Ya'],['a5','d2'],['d2','er2','Tidak'],['er2','a2'],['d2','a6','Ya'],['a6','a7'],['a7','a8'],['a8','a9'],['a9','e']].forEach(e=>{
const i=n();c+=`<mxCell id="${i}" value="${e[2]||''}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0f3d24;fontSize=10;" edge="1" source="${ids[e[0]]}" target="${ids[e[1]]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;});
return wrap('Activity Diagram - Login',c);
}

// ===== 5. CLASS DIAGRAM =====
function classDiag(){
let c='';
const clsStyle='swimlane;fontStyle=1;align=center;startSize=28;fillColor=#0f3d24;fontColor=#fff;strokeColor=#0f3d24;fontSize=12;collapsible=0;';
const attrStyle='text;align=left;verticalAlign=middle;spacingLeft=4;fontSize=11;fontFamily=Courier New;whiteSpace=wrap;';
function cls(x,y,w,h,name,attrs,methods){
const cid=n();
c+=`<mxCell id="${cid}" value="${name}" style="${clsStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
const sep=n();
c+=`<mxCell id="${sep}" value="" style="line;strokeColor=#0f3d24;strokeWidth=1;" vertex="1" parent="${cid}"><mxGeometry y="${28+attrs.length*18}" width="${w}" height="8" as="geometry"/></mxCell>`;
let ay=30;
attrs.forEach(a=>{const ai=n();c+=`<mxCell id="${ai}" value="${a}" style="${attrStyle}" vertex="1" parent="${cid}"><mxGeometry y="${ay}" width="${w}" height="18" as="geometry"/></mxCell>`;ay+=18;});
ay+=10;
methods.forEach(m=>{const mi=n();c+=`<mxCell id="${mi}" value="${m}" style="${attrStyle}" vertex="1" parent="${cid}"><mxGeometry y="${ay}" width="${w}" height="18" as="geometry"/></mxCell>`;ay+=18;});
return cid;
}
const u=cls(50,50,240,230,'User',
['- id: String','- name: String','- email: String','- password: String','- phone: String','- role: String'],
['+register()','+ login()','+ getProfile()']);
const o=cls(370,50,260,250,'Order',
['- order_number: String','- user_id: String','- customer_name: String','- total_price: Float','- status: String','- order_json: String'],
['+create()','+updateStatus()','+search()','+getByUser()']);
const pr=cls(50,340,240,230,'Product',
['- id: Integer','- name: String','- category: String','- unitPrice: Integer','- bulkPrice: Integer','- image: String'],
['+getAll()','+getByCategory()','+getById()','+calculatePrice()']);
const ca=cls(370,340,240,180,'Cart',
['- items: Array'],
['+addItem()','+removeItem()','+updateQty()','+getTotal()','+clear()']);
const au=cls(700,50,240,200,'AuthController',
['- sessions: Object'],
['+register()','+login()','+verifyToken()','+requireAdmin()']);
const ad=cls(700,300,260,220,'AdminController',
[],
['+getAllOrders()','+updateOrderStatus()','+getStatistics()','+getMonthlySales()','+uploadImages()','+resetTestData()']);
const db=cls(370,580,260,260,'Database',
['- db: SQLite'],
['+findUserByEmail()','+createUser()','+getAllOrders()','+getUserOrders()','+createOrder()','+updateStatus()','+getStatistics()','+getMonthlySales()']);

// Edges
[[u,o,'1..*'],[ca,pr,'contains'],[au,u,'manages'],[ad,o,'manages'],[au,db,'accesses'],[ad,db,'accesses']].forEach(e=>{
const i=n();c+=`<mxCell id="${i}" value="${e[2]}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0f3d24;fontSize=10;endArrow=open;" edge="1" source="${e[0]}" target="${e[1]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;});
return wrap('Class Diagram Sistem',c);
}

// ===== 6. SEQUENCE DIAGRAM CHECKOUT (simplified as interaction) =====
function seqCheckout(){
let c='';
// Actors/Lifelines
const actors=[
{name:'Pelanggan',x:80},{name:'Frontend\n(Browser)',x:280},{name:'Server\nExpress.js',x:480},{name:'Database\nSQLite',x:680}
];
const aStyle='shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fillColor=#0f3d24;fontColor=#fff;strokeColor=#0f3d24;fontSize=11;size=40;';
const aids=[];
actors.forEach((a,i)=>{const ai=n();aids.push(ai);c+=`<mxCell id="${ai}" value="${a.name}" style="${aStyle}" vertex="1" parent="1"><mxGeometry x="${a.x}" y="20" width="120" height="700" as="geometry"/></mxCell>`;});

const msgStyle='edgeStyle=none;strokeColor=#0f3d24;fontSize=10;';
const retStyle='edgeStyle=none;strokeColor=#999;dashed=1;fontSize=10;';
const msgs=[
[0,1,'1. Klik Checkout',60,msgStyle],
[1,1,'2. Cek token login',90,msgStyle],
[1,0,'3. Tampilkan form alamat',120,retStyle],
[0,1,'4. Isi data &amp; pilih pengiriman',150,msgStyle],
[0,1,'5. Klik Buat Pesanan',190,msgStyle],
[1,1,'6. Validasi field',220,msgStyle],
[1,1,'7. Generate nomor pesanan',250,msgStyle],
[1,2,'8. POST /api/orders',290,msgStyle],
[2,2,'9. Validasi data',320,msgStyle],
[2,3,'10. INSERT INTO orders',350,msgStyle],
[3,2,'11. OK',380,retStyle],
[2,1,'12. Response: success',410,retStyle],
[1,1,'13. Hapus cart localStorage',440,msgStyle],
[1,0,'14. Redirect ke konfirmasi',470,retStyle],
];
msgs.forEach(m=>{const i=n();c+=`<mxCell id="${i}" value="${m[2]}" style="${m[4]}" edge="1" source="${aids[m[0]]}" target="${aids[m[1]]}" parent="1"><mxGeometry y="${m[3]}" as="geometry"><Array as="points"><mxPoint x="${actors[m[0]].x+60}" y="${m[3]+40}"/><mxPoint x="${actors[m[1]].x+60}" y="${m[3]+40}"/></Array></mxGeometry></mxCell>`;});
return wrap('Sequence Diagram - Checkout',c);
}

// ===== 7. SEQUENCE DIAGRAM LOGIN =====
function seqLogin(){
let c='';
const actors=[
{name:'Pengguna',x:80},{name:'Frontend\n(Browser)',x:280},{name:'Server\nExpress.js',x:480},{name:'Database\nSQLite',x:680}
];
const aStyle='shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;container=0;collapsible=0;recursiveResize=0;fillColor=#0f3d24;fontColor=#fff;strokeColor=#0f3d24;fontSize=11;size=40;';
const aids=[];
actors.forEach(a=>{const ai=n();aids.push(ai);c+=`<mxCell id="${ai}" value="${a.name}" style="${aStyle}" vertex="1" parent="1"><mxGeometry x="${a.x}" y="20" width="120" height="650" as="geometry"/></mxCell>`;});

const msgStyle='edgeStyle=none;strokeColor=#0f3d24;fontSize=10;';
const retStyle='edgeStyle=none;strokeColor=#999;dashed=1;fontSize=10;';
const msgs=[
[0,1,'1. Buka halaman login',60,msgStyle],
[1,0,'2. Tampilkan form login',90,retStyle],
[0,1,'3. Input email &amp; password',120,msgStyle],
[0,1,'4. Klik Masuk Akun',150,msgStyle],
[1,1,'5. Tampilkan loading',180,msgStyle],
[1,2,'6. POST /api/auth/login',210,msgStyle],
[2,3,'7. SELECT * FROM users WHERE email=?',240,msgStyle],
[3,2,'8. Return user data',270,retStyle],
[2,2,'9. Bcrypt.compare(password)',300,msgStyle],
[2,2,'10. Generate token UUID',340,msgStyle],
[2,1,'11. Response: token + user data',370,retStyle],
[1,1,'12. Simpan ke localStorage',400,msgStyle],
[1,0,'13. Modal Login Berhasil',430,retStyle],
[1,1,'14. Redirect (1.5 detik)',460,msgStyle],
];
msgs.forEach(m=>{const i=n();c+=`<mxCell id="${i}" value="${m[2]}" style="${m[4]}" edge="1" source="${aids[m[0]]}" target="${aids[m[1]]}" parent="1"><mxGeometry y="${m[3]}" as="geometry"><Array as="points"><mxPoint x="${actors[m[0]].x+60}" y="${m[3]+40}"/><mxPoint x="${actors[m[1]].x+60}" y="${m[3]+40}"/></Array></mxGeometry></mxCell>`;});
return wrap('Sequence Diagram - Login',c);
}

// ===== GENERATE ALL =====
const files={
'Flowchart_Proses_Bisnis.drawio':flowchart(),
'ERD_Database.drawio':erd(),
'Activity_Diagram_Pemesanan.drawio':actPemesanan(),
'Activity_Diagram_Login.drawio':actLogin(),
'Class_Diagram_Sistem.drawio':classDiag(),
'Sequence_Diagram_Checkout.drawio':seqCheckout(),
'Sequence_Diagram_Login.drawio':seqLogin()
};

Object.entries(files).forEach(([name,content])=>{
const fp=p.join(dir,name);
fs.writeFileSync(fp,content,'utf8');
console.log('✅ '+name);
});
console.log('\n📁 Semua file tersimpan di: '+dir);
