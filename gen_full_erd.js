const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;
function wrap(name, cells) { return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`; }

const S = {
    entity: 'whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=1;',
    attr: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    pk: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=4;',
    fk: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=2;',
    rel: 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    edge: 'edgeStyle=none;html=1;endArrow=none;strokeColor=#000000;',
    edgeOrtho: 'edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=none;strokeColor=#000000;',
    label: 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontStyle=1;fontSize=12;'
};

function generateFullERD() {
    let c = '';
    const ids = {};

    function addNode(key, label, style, cx, cy, w, h) {
        ids[key] = n();
        const x = cx - w/2;
        const y = cy - h/2;
        c += `<mxCell id="${ids[key]}" value="${label}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
    }

    function addEdge(k1, k2, ortho=false) {
        const i = n();
        const style = ortho ? S.edgeOrtho : S.edge;
        c += `<mxCell id="${i}" style="${style}" edge="1" source="${ids[k1]}" target="${ids[k2]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    }
    
    function addText(x, y, text) {
        c += `<mxCell id="${n()}" value="${text}" style="${S.label}" vertex="1" parent="1"><mxGeometry x="${x-10}" y="${y-10}" width="20" height="20" as="geometry"/></mxCell>`;
    }

    // --- ENTITIES ---
    const entities = {
        USERS: { x: 250, y: 250 },
        CATEGORIES: { x: 800, y: 150 },
        PRODUCTS: { x: 1350, y: 300 },
        ORDERS: { x: 350, y: 650 },
        ORDER_ITEMS: { x: 950, y: 650 },
        MATERIALS: { x: 1700, y: 500 },
        CART: { x: 550, y: 950 },
        COLORS: { x: 1700, y: 800 }
    };

    for (let key in entities) {
        addNode(key, key, S.entity, entities[key].x, entities[key].y, 120, 50);
    }

    // --- RELATIONSHIPS ---
    const rels = [
        { key: 'r1', label: 'Membuat', e1: 'USERS', e2: 'ORDERS', x: 300, y: 450, c1: '1', c2: 'N', t1x: 280, t1y: 350, t2x: 340, t2y: 550 },
        { key: 'r2', label: 'Mempunyai', e1: 'USERS', e2: 'CART', x: 250, y: 950, c1: '1', c2: '1', ortho: true, t1x: 230, t1y: 550, t2x: 400, t2y: 930 },
        { key: 'r3', label: 'Memiliki', e1: 'ORDERS', e2: 'ORDER_ITEMS', x: 650, y: 650, c1: '1', c2: 'N', t1x: 450, t1y: 630, t2x: 850, t2y: 630 },
        { key: 'r4', label: 'Merujuk', e1: 'ORDER_ITEMS', e2: 'PRODUCTS', x: 1150, y: 475, c1: 'N', c2: '1', t1x: 1050, t1y: 580, t2x: 1250, t2y: 380 },
        { key: 'r5', label: 'Berisi', e1: 'CART', e2: 'PRODUCTS', x: 1350, y: 950, c1: 'N', c2: '1', ortho: true, t1x: 950, t1y: 930, t2x: 1330, t2y: 650 },
        { key: 'r6', label: 'Termasuk', e1: 'CATEGORIES', e2: 'PRODUCTS', x: 1075, y: 225, c1: '1', c2: 'N', t1x: 900, t1y: 170, t2x: 1250, t2y: 250 },
        { key: 'r7', label: 'Menggunakan', e1: 'PRODUCTS', e2: 'MATERIALS', x: 1525, y: 400, c1: 'N', c2: 'M', t1x: 1420, t1y: 340, t2x: 1620, t2y: 450 },
        { key: 'r8', label: 'Tersedia', e1: 'PRODUCTS', e2: 'COLORS', x: 1525, y: 550, c1: 'N', c2: 'M', t1x: 1400, t1y: 430, t2x: 1620, t2y: 700 }
    ];

    rels.forEach(r => {
        addNode(r.key, r.label, S.rel, r.x, r.y, 100, 60);
        addEdge(r.e1, r.key, r.ortho);
        addEdge(r.key, r.e2, r.ortho);
        addText(r.t1x, r.t1y, r.c1);
        addText(r.t2x, r.t2y, r.c2);
    });

    // --- ATTRIBUTES ---
    const attrs = {
        USERS: [
            ['id', true, -100, -80], ['name', false, 0, -100], ['email', false, 100, -80],
            ['password', false, -130, 0], ['role', false, 130, 0],
            ['phone', false, -100, 80], ['created_at', false, 100, 80]
        ],
        CATEGORIES: [
            ['id', true, -100, -80], ['name', false, 0, -100], ['icon', false, 100, -80],
            ['description', false, -130, 0], ['image', false, 130, 0], ['features', false, 0, 100]
        ],
        PRODUCTS: [
            ['id', true, -100, -120], ['name', false, -20, -140], ['category', false, 60, -140],
            ['unitPrice', false, 140, -120], ['bulkPrice', false, 180, -60],
            ['description', false, -160, -60], ['sizeRange', false, 180, 20],
            ['minOrder', false, 180, 90], ['image', false, 150, 150]
        ],
        ORDERS: [
            ['order_number', true, -140, 0], ['user_id', false, -100, -80], ['customer_name', false, 0, -100],
            ['customer_phone', false, 100, -80], ['total_price', false, 130, -30],
            ['status', false, -100, 80], ['created_at', false, 100, 80], ['order_json', false, 0, 100]
        ],
        ORDER_ITEMS: [
            ['id', true, 0, -100], ['product_id', false, -100, -80], ['quantity', false, 100, -80],
            ['price', false, -130, 0], ['material', false, 130, 0],
            ['color', false, -100, 80], ['size', false, 100, 80]
        ],
        MATERIALS: [
            ['id', true, -30, -100], ['name', false, 50, -100], ['priceMultiplier', false, 150, 0]
        ],
        CART: [
            ['user_id', true, -100, -80], ['product_id', false, 0, -100], ['quantity', false, 100, -80],
            ['material', false, -100, 80], ['color', false, 0, 100], ['size', false, 100, 80]
        ],
        COLORS: [
            ['id', true, -30, -100], ['name', false, 50, -100], ['hex', false, 130, 0]
        ]
    };

    for (let ent in attrs) {
        let list = attrs[ent];
        list.forEach((a, index) => {
            const isPk = a[1] === true;
            const style = isPk ? S.pk : S.attr;
            const aKey = `a_${ent}_${index}`;
            const label = a[0];
            const cx = entities[ent].x + a[2];
            const cy = entities[ent].y + a[3];
            const w = label.length > 10 ? 110 : 80;
            
            addNode(aKey, label, style, cx, cy, w, 40);
            addEdge(ent, aKey);
        });
    }

    return wrap('ERD_Database', c);
}

const filepath = p.join(dir, 'ERD_Database.drawio');
fs.writeFileSync(filepath, generateFullERD(), 'utf8');
console.log('✅ ERD Full Conceptual Model successfully generated!');
