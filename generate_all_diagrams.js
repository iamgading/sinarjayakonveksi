const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'diagrams_drawio');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function wrap(cells, name, w=1400, h=1000) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" type="device">
  <diagram id="d1" name="${esc(name)}">
    <mxGraphModel dx="${w}" dy="${h}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${w}" pageHeight="${h}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cells}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;
}

// ========== 1. FLOWCHART ==========
function genFlowchart() {
    let c = '';
    let id = 10;
    const n = (i,v,s,x,y,w=160,h=60) => { c += `        <mxCell id="${i}" value="${esc(v)}" style="${s}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`; };
    const e = (i,s,t,v='') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=classic;strokeWidth=1.5;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    // Terminators (rounded)
    n('f1','Mulai','rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1;',320,20);
    n('f2','Buka Website Sinar Jaya','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,120);
    n('f3','Lihat Katalog Produk','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,220);
    n('f4','Pilih Produk &amp; Spesifikasi','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,320);
    n('f5','Sudah Login?','rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;',340,420,120,80);
    n('f6','Login / Registrasi','rounded=0;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',120,440);
    n('f7','Tambah ke Keranjang','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,540);
    n('f8','Isi Form Checkout','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,640);
    n('f9','Pilih Metode Pembayaran','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,740);
    n('f10','Konfirmasi Pesanan','rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',320,840);
    n('f11','Pesanan Tersimpan ke Database','rounded=0;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;',320,940);
    n('f12','Selesai','rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1;',320,1040);

    e('e1','f1','f2'); e('e2','f2','f3'); e('e3','f3','f4'); e('e4','f4','f5');
    e('e5','f5','f6','Tidak');
    e('e6','f5','f7','Ya');
    e('e7','f6','f7');
    e('e8','f7','f8'); e('e9','f8','f9'); e('e10','f9','f10'); e('e11','f10','f11'); e('e12','f11','f12');

    fs.writeFileSync(path.join(outDir,'3.2.1_Flowchart.drawio'), wrap(c,'Flowchart Pemesanan',800,1200));
    console.log('OK: Flowchart');
}

// ========== 2. USE CASE DIAGRAM ==========
function genUseCase() {
    let c = '';
    const n = (i,v,s,x,y,w=160,h=50) => { c += `        <mxCell id="${i}" value="${esc(v)}" style="${s}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`; };
    const e = (i,s,t,v='') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="html=1;rounded=0;endArrow=none;strokeWidth=1;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    // System boundary
    n('uc_box','Website Sinar Jaya Konveksi','rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#000000;strokeWidth=2;verticalAlign=top;fontStyle=1;fontSize=14;',200,20,600,850);

    // Actors
    n('a1','Pelanggan','shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;',80,380,40,60);
    n('a2','Admin','shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;',880,380,40,60);

    // Pelanggan Use Cases
    const ucP = [
        ['uc1','Melihat Katalog Produk',240,50],
        ['uc2','Melihat Detail Produk',240,120],
        ['uc3','Mencari Produk',240,190],
        ['uc4','Menambah ke Keranjang',240,260],
        ['uc5','Melakukan Checkout',240,330],
        ['uc6','Login / Registrasi',240,400],
        ['uc7','Melihat Cara Pemesanan',240,470],
        ['uc8','Mengirim Pesan Kontak',240,540],
        ['uc9','Melihat Profil',240,610],
    ];
    ucP.forEach(u => n(u[0],u[1],'ellipse;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;',u[2],u[3]));

    // Admin Use Cases
    const ucA = [
        ['uc10','Login Admin',540,50],
        ['uc11','Melihat Dashboard',540,120],
        ['uc12','Menambah Produk',540,190],
        ['uc13','Mengubah Produk',540,260],
        ['uc14','Menghapus Produk',540,330],
        ['uc15','Mengelola Pesanan',540,400],
        ['uc16','Mengubah Status Pesanan',540,470],
        ['uc17','Melihat Statistik Penjualan',540,540],
        ['uc18','Logout',540,680],
    ];
    ucA.forEach(u => n(u[0],u[1],'ellipse;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;',u[2],u[3]));

    // Edges Pelanggan
    ucP.forEach(u => e('e_'+u[0],'a1',u[0]));
    // Edges Admin
    ucA.forEach(u => e('e_'+u[0],'a2',u[0]));

    fs.writeFileSync(path.join(outDir,'3.2.2_UseCase.drawio'), wrap(c,'Use Case Diagram',1000,900));
    console.log('OK: Use Case');
}

// ========== 3. ACTIVITY DIAGRAM ==========
function genActivity() {
    let c = '';
    const n = (i,v,s,x,y,w=160,h=50) => { c += `        <mxCell id="${i}" value="${esc(v)}" style="${s}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`; };
    const e = (i,s,t,v='') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=open;endFill=0;strokeWidth=1.5;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    // Swimlane headers
    n('sw1','Pelanggan','swimlane;startSize=30;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;horizontal=0;',20,20,250,1100);
    n('sw2','Sistem','swimlane;startSize=30;fillColor=#e1d5e7;strokeColor=#9673a6;fontStyle=1;horizontal=0;',280,20,250,1100);
    n('sw3','Admin','swimlane;startSize=30;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;horizontal=0;',540,20,250,1100);

    // Start
    n('ac0','','ellipse;fillColor=#000000;strokeColor=#000000;',130,60,30,30);
    // Pelanggan activities
    n('ac1','Buka Website','rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',70,120);
    n('ac2','Pilih Produk','rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',70,210);
    n('ac3','Login/Registrasi','rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',70,300);
    n('ac4','Checkout Pesanan','rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',70,480);
    n('ac5','Pilih Pembayaran','rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;',70,570);

    // Sistem activities
    n('ac6','Validasi Akun','rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',330,300);
    n('ac7','Simpan Keranjang','rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',330,390);
    n('ac8','Catat Pesanan ke DB','rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',330,570);
    n('ac9','Tampilkan Konfirmasi','rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;',330,660);

    // Admin activities
    n('ac10','Lihat Pesanan Masuk','rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;',590,660);
    n('ac11','Update Status Pesanan','rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;',590,750);

    // End
    n('ac12','','ellipse;fillColor=#000000;strokeColor=#000000;double=1;',690,860,30,30);

    e('ea0','ac0','ac1'); e('ea1','ac1','ac2'); e('ea2','ac2','ac3');
    e('ea3','ac3','ac6'); e('ea4','ac6','ac7'); e('ea5','ac7','ac4');
    e('ea6','ac4','ac5'); e('ea7','ac5','ac8'); e('ea8','ac8','ac9');
    e('ea9','ac9','ac10'); e('ea10','ac10','ac11'); e('ea11','ac11','ac12');

    fs.writeFileSync(path.join(outDir,'3.2.3_ActivityDiagram.drawio'), wrap(c,'Activity Diagram',850,1200));
    console.log('OK: Activity Diagram');
}

// ========== 4. SEQUENCE DIAGRAM ==========
function genSequence() {
    let c = '';
    const n = (i,v,s,x,y,w=120,h=40) => { c += `        <mxCell id="${i}" value="${esc(v)}" style="${s}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`; };
    const e = (i,s,t,v,st='') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="html=1;verticalAlign=bottom;endArrow=block;rounded=0;strokeWidth=1.5;${st}" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    // Lifelines (actors/objects)
    n('sq1','Pelanggan','shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;',50,30,120,500);
    n('sq2','Browser','shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fillColor=#f5f5f5;strokeColor=#666666;fontStyle=1;',250,30,120,500);
    n('sq3','Server (Express)','shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fillColor=#e1d5e7;strokeColor=#9673a6;fontStyle=1;',450,30,120,500);
    n('sq4','Database (SQLite)','shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;',650,30,120,500);

    // Messages
    e('m1','sq1','sq2','1. Buka halaman Register');
    e('m2','sq2','sq3','2. POST /api/register');
    e('m3','sq3','sq4','3. INSERT INTO users');
    e('m4','sq4','sq3','4. Akun tersimpan','dashed=1;endArrow=open;');
    e('m5','sq3','sq2','5. Response: berhasil','dashed=1;endArrow=open;');
    e('m6','sq1','sq2','6. Login (email+pass)');
    e('m7','sq2','sq3','7. POST /api/login');
    e('m8','sq3','sq4','8. SELECT user WHERE email');
    e('m9','sq4','sq3','9. Data user valid','dashed=1;endArrow=open;');
    e('m10','sq3','sq2','10. Token + session','dashed=1;endArrow=open;');
    e('m11','sq1','sq2','11. Checkout pesanan');
    e('m12','sq2','sq3','12. POST /api/orders');
    e('m13','sq3','sq4','13. INSERT INTO orders');
    e('m14','sq4','sq3','14. Order tersimpan','dashed=1;endArrow=open;');
    e('m15','sq3','sq2','15. Invoice + konfirmasi','dashed=1;endArrow=open;');

    fs.writeFileSync(path.join(outDir,'3.2.4_SequenceDiagram.drawio'), wrap(c,'Sequence Diagram',900,600));
    console.log('OK: Sequence Diagram');
}

// ========== 5. CLASS DIAGRAM ==========
function genClass() {
    let c = '';
    const cls = (i,name,attrs,methods,x,y) => {
        const attrStr = attrs.map(a => '+ ' + a).join('\\n');
        const methStr = methods.map(m => '+ ' + m + '()').join('\\n');
        const val = `${esc(name)}`;
        c += `        <mxCell id="${i}" value="${val}" style="swimlane;fontStyle=1;align=center;startSize=26;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="200" height="${26 + (attrs.length + methods.length + 2) * 18}" as="geometry"/></mxCell>\n`;
        // Attributes
        c += `        <mxCell id="${i}_a" value="${esc(attrStr)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=4;spacingRight=4;overflow=hidden;rotatable=0;whiteSpace=wrap;" vertex="1" parent="${i}"><mxGeometry y="26" width="200" height="${attrs.length * 18}" as="geometry"/></mxCell>\n`;
        // Separator
        c += `        <mxCell id="${i}_sep" value="" style="line;strokeWidth=1;fillColor=none;align=left;verticalAlign=middle;spacingTop=-1;spacingLeft=3;spacingRight=3;rotatable=0;labelPosition=left;points=[];portConstraint=eastwest;" vertex="1" parent="${i}"><mxGeometry y="${26 + attrs.length * 18}" width="200" height="8" as="geometry"/></mxCell>\n`;
        // Methods
        c += `        <mxCell id="${i}_m" value="${esc(methStr)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=4;spacingRight=4;overflow=hidden;rotatable=0;whiteSpace=wrap;" vertex="1" parent="${i}"><mxGeometry y="${34 + attrs.length * 18}" width="200" height="${methods.length * 18}" as="geometry"/></mxCell>\n`;
    };
    const rel = (i,s,t,v='',st='endArrow=diamondThin;endFill=1;') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="html=1;rounded=0;${st}strokeWidth=1.5;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    cls('c1','User',['id: String','name: String','email: String','password: String','phone: String','role: String','created_at: Date'],['register','login','getProfile'],50,50);
    cls('c2','Product',['id: Integer','name: String','category: String','unitPrice: Float','bulkPrice: Float','description: String','materials: Array','image: String'],['getAll','getById','search'],350,50);
    cls('c3','Order',['order_number: String','user_id: String','customer_name: String','total_price: Float','status: String','order_json: Text','created_at: Date'],['create','updateStatus','getByUser'],650,50);
    cls('c4','Cart',['items: Array','userId: String'],['addItem','removeItem','getTotal','checkout'],50,400);
    cls('c5','Category',['id: String','name: String','description: String','image: String'],['getAll'],350,420);
    cls('c6','Admin',['email: String','password: String'],['login','manageProd','manageOrder','viewStats'],650,420);

    rel('r1','c1','c3','1..*','endArrow=open;endFill=0;');
    rel('r2','c1','c4','1..1','endArrow=open;endFill=0;');
    rel('r3','c2','c5','*..1','endArrow=open;endFill=0;');
    rel('r4','c3','c2','*..* ','endArrow=open;endFill=0;');
    rel('r5','c6','c2','manages','endArrow=open;endFill=0;dashed=1;');
    rel('r6','c6','c3','manages','endArrow=open;endFill=0;dashed=1;');

    fs.writeFileSync(path.join(outDir,'3.2.5_ClassDiagram.drawio'), wrap(c,'Class Diagram',1000,700));
    console.log('OK: Class Diagram');
}

// ========== 6. ERD ==========
function genERD() {
    let c = '';
    const n = (i,v,s,x,y,w=160,h=50) => { c += `        <mxCell id="${i}" value="${esc(v)}" style="${s}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>\n`; };
    const e = (i,s,t,v='') => { c += `        <mxCell id="${i}" value="${esc(v)}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=ERmany;startArrow=ERone;strokeWidth=1.5;" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"/></mxCell>\n`; };

    // Tables
    const tbl = (id,name,cols,x,y) => {
        const h = 30 + cols.length * 22;
        n(id,name,'shape=table;startSize=30;container=1;collapsible=0;childLayout=tableLayout;fixedRows=1;rowLines=1;fontStyle=1;align=center;resizeLast=1;fillColor=#dae8fc;strokeColor=#6c8ebf;html=1;',x,y,220,h);
        cols.forEach((col,i) => {
            const cid = `${id}_r${i}`;
            const pk = col.pk ? '🔑 ' : '    ';
            c += `        <mxCell id="${cid}" value="${pk}${esc(col.name)} : ${esc(col.type)}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=4;overflow=hidden;whiteSpace=wrap;html=1;fontSize=11;" vertex="1" parent="${id}"><mxGeometry y="${30 + i * 22}" width="220" height="22" as="geometry"/></mxCell>\n`;
        });
    };

    tbl('t1','USERS',[
        {name:'id',type:'TEXT',pk:true},{name:'name',type:'TEXT'},{name:'email',type:'TEXT (UNIQUE)'},{name:'password',type:'TEXT'},{name:'phone',type:'TEXT'},{name:'role',type:'TEXT'},{name:'created_at',type:'DATETIME'}
    ],50,50);

    tbl('t2','ORDERS',[
        {name:'order_number',type:'TEXT',pk:true},{name:'user_id',type:'TEXT (FK)'},{name:'customer_name',type:'TEXT'},{name:'customer_phone',type:'TEXT'},{name:'total_price',type:'REAL'},{name:'status',type:'TEXT'},{name:'order_json',type:'TEXT'},{name:'created_at',type:'DATETIME'}
    ],350,50);

    tbl('t3','PRODUCTS',[
        {name:'id',type:'INTEGER',pk:true},{name:'name',type:'TEXT'},{name:'category',type:'TEXT (FK)'},{name:'unitPrice',type:'REAL'},{name:'bulkPrice',type:'REAL'},{name:'description',type:'TEXT'},{name:'materials',type:'ARRAY'},{name:'minOrder',type:'INTEGER'},{name:'sizeRange',type:'TEXT'},{name:'image',type:'TEXT'}
    ],700,50);

    tbl('t4','CATEGORIES',[
        {name:'id',type:'TEXT',pk:true},{name:'name',type:'TEXT'},{name:'description',type:'TEXT'},{name:'image',type:'TEXT'}
    ],700,380);

    tbl('t5','CART',[
        {name:'user_id',type:'TEXT (FK)',pk:true},{name:'product_id',type:'INT (FK)',pk:true},{name:'quantity',type:'INTEGER'},{name:'color',type:'TEXT'},{name:'size',type:'TEXT'},{name:'material',type:'TEXT'}
    ],350,380);

    e('er1','t1','t2','1 : N');
    e('er2','t1','t5','1 : 1');
    e('er3','t3','t4','N : 1');
    e('er4','t2','t3','N : M');
    e('er5','t5','t3','N : 1');

    fs.writeFileSync(path.join(outDir,'3.2.7_ERD.drawio'), wrap(c,'ERD Database',1000,600));
    console.log('OK: ERD');
}

// ========== RUN ALL ==========
genFlowchart();
genUseCase();
genActivity();
genSequence();
genClass();
genERD();
console.log('\nSemua diagram berhasil dibuat di folder: diagrams_drawio/');
