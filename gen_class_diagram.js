const fs = require('fs');
const p = require('path');
const dir = p.join(__dirname, 'diagrams_drawio');

let id = 2; const n = () => id++;

function wrap(name, cells) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<mxfile><diagram name="${name}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}</root></mxGraphModel></diagram></mxfile>`;
}

// Styles
const clsStyle = 'swimlane;fontStyle=5;align=center;startSize=22;fillColor=#ffffff;strokeColor=#000000;fontSize=11;collapsible=0;html=1;whiteSpace=wrap;';
const attrStyle = 'text;align=left;verticalAlign=top;spacingLeft=4;fontSize=10;whiteSpace=wrap;html=1;strokeColor=none;fillColor=none;';
const sepStyle = 'line;strokeColor=#000000;strokeWidth=1;fillColor=none;';
const edgeStyle = 'edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=open;endFill=0;strokeColor=#000000;fontSize=10;fontColor=#000000;';

function generateClassDiagram() {
    let c = '';
    const classIds = {};

    function addClass(key, x, y, w, name, attrs, methods) {
        const lineH = 15;
        const headerH = 22;
        const hasAttrs = attrs.length > 0;
        const attrH = hasAttrs ? (attrs.length * lineH + 4) : 0;
        const methH = methods.length * lineH + 4;
        const sepH = hasAttrs ? 6 : 0;
        const totalH = headerH + attrH + sepH + methH + 4;

        const cid = n();
        classIds[key] = cid;
        c += `<mxCell id="${cid}" value="${name}" style="${clsStyle}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${totalH}" as="geometry"/></mxCell>`;

        let nextY = headerH;

        if (hasAttrs) {
            // Attributes text
            const aid = n();
            const attrText = attrs.join('&#xa;');
            c += `<mxCell id="${aid}" value="${attrText}" style="${attrStyle}" vertex="1" parent="${cid}"><mxGeometry x="0" y="${nextY}" width="${w}" height="${attrH}" as="geometry"/></mxCell>`;
            nextY += attrH;

            // Separator
            const sid = n();
            c += `<mxCell id="${sid}" value="" style="${sepStyle}" vertex="1" parent="${cid}"><mxGeometry x="0" y="${nextY + 1}" width="${w}" height="4" as="geometry"/></mxCell>`;
            nextY += 6;
        }

        // Methods text
        const mid = n();
        const methText = methods.join('&#xa;');
        c += `<mxCell id="${mid}" value="${methText}" style="${attrStyle}" vertex="1" parent="${cid}"><mxGeometry x="0" y="${nextY}" width="${w}" height="${methH}" as="geometry"/></mxCell>`;

        return cid;
    }

    // ======== CLASSES ========

    // Top-left: Cart
    addClass('Cart', 20, 20, 155, 'Cart',
        ['-Array items'],
        ['+addItem()', '+removeItem()', '+updateQuantity()', '+getTotal()', '+clear()']
    );

    // Top-right: AuthController
    addClass('AuthController', 380, 20, 165, 'AuthController',
        ['-Object sessions'],
        ['+register()', '+login()', '+verifyToken()', '+requireAdmin()']
    );

    // Middle-left: Product
    addClass('Product', 20, 230, 155, 'Product',
        ['-Integer id', '-String name', '-String category', '-Array materials', '-Integer unitPrice', '-Integer bulkPrice', '-String description', '-String sizeRange', '-Integer minOrder', '-String image'],
        ['+getAll()', '+getByCategory()', '+getById()', '+calculatePrice()']
    );

    // Middle-center: User
    addClass('User', 230, 180, 155, 'User',
        ['-String id', '-String name', '-String email', '-String password', '-String phone', '-String role', '-DateTime created_at'],
        ['+register()', '+login()', '+getProfile()']
    );

    // Middle-right: AdminController
    addClass('AdminController', 440, 230, 175, 'AdminController',
        [],
        ['+getAllOrders()', '+updateOrderStatus()', '+getStatistics()', '+getMonthlySales()', '+uploadImages()', '+resetTestData()']
    );

    // Bottom-center: Order
    addClass('Order', 200, 500, 185, 'Order',
        ['-String order_number', '-String user_id', '-String customer_name', '-String customer_phone', '-Float total_price', '-String status', '-DateTime created_at', '-String order_json'],
        ['+create()', '+updateStatus()', '+search()', '+getByUser()']
    );

    // Very bottom: Database
    addClass('Database', 340, 750, 200, 'Database',
        ['-SQLite db'],
        ['+findUserByEmail()', '+findUserById()', '+createUser()', '+updateUserRole()', '+getAllOrders()', '+getUserOrders()', '+searchOrders()', '+createOrder()', '+updateStatus()', '+getStatistics()', '+getMonthlySales()']
    );

    // ======== RELATIONSHIPS ========
    const rels = [
        { src: 'Cart', tgt: 'Product', label: 'berisi' },
        { src: 'AuthController', tgt: 'User', label: 'mengelola' },
        { src: 'User', tgt: 'Order', label: 'membuat' },
        { src: 'AuthController', tgt: 'Order', label: 'mengelola' },
        { src: 'AdminController', tgt: 'Order', label: 'mengelola' },
        { src: 'Order', tgt: 'Database', label: 'disimpan di' },
        { src: 'User', tgt: 'Database', label: 'disimpan di' },
        { src: 'AdminController', tgt: 'Database', label: 'mengakses' },
    ];

    rels.forEach(r => {
        const eid = n();
        c += `<mxCell id="${eid}" value="${r.label}" style="${edgeStyle}" edge="1" source="${classIds[r.src]}" target="${classIds[r.tgt]}" parent="1"><mxGeometry as="geometry"/></mxCell>`;
    });

    return wrap('Class_Diagram_Sistem', c);
}

const filepath = p.join(dir, 'Class_Diagram_Sistem.drawio');
fs.writeFileSync(filepath, generateClassDiagram(), 'utf8');
console.log('✅ Class Diagram (Fixed XML) successfully generated!');
