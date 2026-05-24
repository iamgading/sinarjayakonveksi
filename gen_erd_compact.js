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
    label: 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontStyle=1;fontSize=11;'
};

function generateCompactERD() {
    let c = '';
    const ids = {};

    function addNode(key, label, style, cx, cy, w, h) {
        ids[key] = n();
        const x = cx - w/2;
        const y = cy - h/2;
        c += `<mxCell id="${ids[key]}" value="${label}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
    }

    function addEdge(k1, k2) {
        const i = n();
        c += `<mxCell id="${i}" style="${S.edge}" edge="1" source="${ids[k1]}" target="${ids[k2]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    }
    
    function addText(x, y, text) {
        c += `<mxCell id="${n()}" value="${text}" style="${S.label}" vertex="1" parent="1"><mxGeometry x="${x-10}" y="${y-10}" width="20" height="20" as="geometry"/></mxCell>`;
    }

    // --- ENTITIES ---
    const entities = {
        USERS: { x: 150, y: 350 },
        ORDERS: { x: 350, y: 200 },
        CART: { x: 350, y: 500 },
        ORDER_ITEMS: { x: 600, y: 200 },
        PRODUCTS: { x: 600, y: 500 },
        CATEGORIES: { x: 850, y: 500 },
        MATERIALS: { x: 850, y: 350 },
        COLORS: { x: 850, y: 650 }
    };

    for (let key in entities) {
        addNode(key, key, S.entity, entities[key].x, entities[key].y, 100, 40);
    }

    // --- RELATIONSHIPS ---
    const rels = [
        { key: 'r1', label: 'Membuat', e1: 'USERS', e2: 'ORDERS', x: 250, y: 275, c1: '1', c2: 'N', t1x: 180, t1y: 310, t2x: 310, t2y: 240 },
        { key: 'r2', label: 'Mempunyai', e1: 'USERS', e2: 'CART', x: 250, y: 425, c1: '1', c2: '1', t1x: 180, t1y: 390, t2x: 310, t2y: 460 },
        { key: 'r3', label: 'Memiliki', e1: 'ORDERS', e2: 'ORDER_ITEMS', x: 475, y: 200, c1: '1', c2: 'N', t1x: 410, t1y: 185, t2x: 540, t2y: 185 },
        { key: 'r4', label: 'Merujuk', e1: 'ORDER_ITEMS', e2: 'PRODUCTS', x: 600, y: 350, c1: 'N', c2: '1', t1x: 585, t1y: 250, t2x: 585, t2y: 450 },
        { key: 'r5', label: 'Berisi', e1: 'CART', e2: 'PRODUCTS', x: 475, y: 500, c1: 'N', c2: '1', t1x: 410, t1y: 485, t2x: 540, t2y: 485 },
        { key: 'r6', label: 'Termasuk', e1: 'PRODUCTS', e2: 'CATEGORIES', x: 725, y: 500, c1: 'N', c2: '1', t1x: 660, t1y: 485, t2x: 790, t2y: 485 },
        { key: 'r7', label: 'Menggunakan', e1: 'PRODUCTS', e2: 'MATERIALS', x: 725, y: 425, c1: 'N', c2: 'M', t1x: 660, t1y: 450, t2x: 790, t2y: 390 },
        { key: 'r8', label: 'Tersedia', e1: 'PRODUCTS', e2: 'COLORS', x: 725, y: 575, c1: 'N', c2: 'M', t1x: 660, t1y: 540, t2x: 790, t2y: 610 }
    ];

    rels.forEach(r => {
        addNode(r.key, r.label, S.rel, r.x, r.y, 80, 45);
        addEdge(r.e1, r.key);
        addEdge(r.key, r.e2);
        addText(r.t1x, r.t1y, r.c1);
        addText(r.t2x, r.t2y, r.c2);
    });

    // --- ATTRIBUTES ---
    const attrs = {
        USERS: [
            ['id', true, -75, -55], ['name', false, -90, 0], ['email', false, -75, 55],
            ['password', false, 0, -75], ['role', false, 0, 75],
            ['phone', false, -40, -85], ['created_at', false, -40, 85]
        ],
        ORDERS: [
            ['order_number', true, -75, -55], ['user_id', false, -90, 0], ['customer_name', false, -40, -85],
            ['customer_phone', false, 40, -85], ['total_price', false, 90, -40],
            ['status', false, 0, 75], ['created_at', false, -40, 75], ['order_json', false, 50, 75]
        ],
        CART: [
            ['user_id', true, -75, -55], ['product_id', false, -90, 0], ['quantity', false, -75, 55],
            ['material', false, 0, -75], ['color', false, 0, 75], ['size', false, 50, 75]
        ],
        ORDER_ITEMS: [
            ['id', true, 0, -75], ['product_id', false, 75, -55], ['quantity', false, 90, 0],
            ['price', false, 75, 55], ['material', false, -40, -85],
            ['color', false, 40, -85], ['size', false, 50, 75]
        ],
        PRODUCTS: [
            ['id', true, -80, -60], ['name', false, -60, -80], ['category', false, -90, -20],
            ['unitPrice', false, -90, 20], ['bulkPrice', false, -80, 60],
            ['description', false, -60, 80], ['sizeRange', false, 0, 90],
            ['minOrder', false, -30, 95], ['image', false, 30, 95]
        ],
        CATEGORIES: [
            ['id', true, 0, -75], ['name', false, 75, -55], ['icon', false, 90, 0],
            ['description', false, 75, 55], ['image', false, 0, 75], ['features', false, 50, 85]
        ],
        MATERIALS: [
            ['id', true, 0, -75], ['name', false, 90, 0], ['priceMultiplier', false, 0, 75]
        ],
        COLORS: [
            ['id', true, 0, -75], ['name', false, 90, 0], ['hex', false, 0, 75]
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
            const w = label.length > 10 ? 95 : 70;
            
            addNode(aKey, label, style, cx, cy, w, 35);
            addEdge(ent, aKey);
        });
    }

    return wrap('ERD_Database', c);
}

const filepath = p.join(dir, 'ERD_Database.drawio');
fs.writeFileSync(filepath, generateCompactERD(), 'utf8');
console.log('✅ ERD Compact Layout successfully generated!');
