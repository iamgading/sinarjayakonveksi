const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;
function wrap(name, cells) { return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`; }

const S = {
    entity: 'whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=1;',
    attr: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    pk: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=4;', // underline for PK
    fk: 'ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontStyle=2;', // italic for FK
    rel: 'rhombus;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;',
    edge: 'edgeStyle=none;html=1;endArrow=none;strokeColor=#000000;',
    label: 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontStyle=1;fontSize=14;'
};

function generateERD() {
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
        c += `<mxCell id="${n()}" value="${text}" style="${S.label}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="20" height="20" as="geometry"/></mxCell>`;
    }

    // --- ENTITIES ---
    addNode('users', 'USERS', S.entity, 350, 350, 120, 60);
    addNode('orders', 'ORDERS', S.entity, 850, 350, 120, 60);

    // --- RELATIONSHIP ---
    addNode('rel1', 'Membuat', S.rel, 600, 350, 120, 80);
    addEdge('users', 'rel1');
    addEdge('rel1', 'orders');
    
    // Cardinality
    addText(430, 320, '1');
    addText(750, 320, 'N');

    // --- ATTRIBUTES USERS ---
    const uAttrs = [
        ['id_u', 'id', S.pk, 350, 150],
        ['name_u', 'name', S.attr, 200, 180],
        ['email_u', 'email', S.attr, 120, 280],
        ['pass_u', 'password', S.attr, 120, 420],
        ['phone_u', 'phone', S.attr, 200, 520],
        ['role_u', 'role', S.attr, 350, 550],
        ['created_u', 'created_at', S.attr, 500, 520]
    ];
    uAttrs.forEach(a => {
        addNode(a[0], a[1], a[2], a[3], a[4], 100, 40);
        addEdge('users', a[0]);
    });

    // --- ATTRIBUTES ORDERS ---
    const oAttrs = [
        ['id_o', 'order_number', S.pk, 850, 150],
        ['uid_o', 'user_id', S.fk, 700, 180],
        ['name_o', 'customer_name', S.attr, 1000, 180],
        ['phone_o', 'customer_phone', S.attr, 1080, 280],
        ['price_o', 'total_price', S.attr, 1080, 420],
        ['status_o', 'status', S.attr, 1000, 520],
        ['created_o', 'created_at', S.attr, 850, 550],
        ['json_o', 'order_json', S.attr, 700, 520]
    ];
    oAttrs.forEach(a => {
        // slightly wider for longer names
        const w = a[1].length > 10 ? 120 : 100;
        addNode(a[0], a[1], a[2], a[3], a[4], w, 40);
        addEdge('orders', a[0]);
    });

    return wrap('ERD_Database', c);
}

const filepath = p.join(dir, 'ERD_Database.drawio');
fs.writeFileSync(filepath, generateERD(), 'utf8');
console.log('✅ ERD Database successfully generated matching actual DB schema!');
