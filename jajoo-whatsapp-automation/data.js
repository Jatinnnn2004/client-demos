(function () {
  var SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) { return String(n).padStart(2, '0'); }
  function toISODate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function daysAgoISO(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return toISODate(d);
  }
  function formatDate(iso) {
    if (!iso) return '-';
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    return pad2(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function formatINR(amount) {
    var n = Math.round(Number(amount) || 0);
    return (n < 0 ? '-' : '') + '₹' + Math.abs(n).toLocaleString('en-IN');
  }
  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function numberToWordsINR(num) {
    var n = Math.round(Number(num) || 0);
    if (n === 0) return 'Rupees Zero Only';
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function two(v) { return v < 20 ? ones[v] : tens[Math.floor(v / 10)] + (v % 10 ? ' ' + ones[v % 10] : ''); }
    function three(v) { var h = Math.floor(v / 100), r = v % 100; return (h ? ones[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? two(r) : ''); }
    var parts = [];
    var cr = Math.floor(n / 10000000); n %= 10000000;
    var lk = Math.floor(n / 100000); n %= 100000;
    var th = Math.floor(n / 1000); n %= 1000;
    if (cr) parts.push(two(cr) + ' Crore');
    if (lk) parts.push(two(lk) + ' Lakh');
    if (th) parts.push(two(th) + ' Thousand');
    if (n) parts.push(three(n));
    return 'Rupees ' + parts.join(' ') + ' Only';
  }

  function shadeHex(hex, percent) {
    var num = parseInt(String(hex || '#E11D63').replace('#', ''), 16);
    if (isNaN(num)) return hex;
    var r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + Math.round(2.55 * percent)));
    var g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + Math.round(2.55 * percent)));
    var b = Math.min(255, Math.max(0, (num & 0xFF) + Math.round(2.55 * percent)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function renderTShirtSVG(design, hexColor, sizePx) {
    var color = hexColor || (design.colours[0] && design.colours[0].hex) || '#E11D63';
    var light = shadeHex(color, 16);
    var dark = shadeHex(color, -18);
    var deeper = shadeHex(color, -28);
    var w = sizePx || 52;
    var uid = design.code.replace(/[^a-zA-Z0-9]/g, '') + '-' + Math.floor(Math.random() * 100000);
    var p = design.pattern;
    var bodyPath = 'M75 33 L88 29 Q100 41 112 29 L125 33 L167 59 L153 91 L138 83 L138 170 Q100 176 62 170 L62 83 L47 91 L33 59 Z';
    var artwork = '';
    if (p === 'floral') {
      artwork = '<circle cx="88" cy="96" r="8" fill="#FFF1F2"/><circle cx="88" cy="96" r="3.5" fill="#FBBF24"/><circle cx="114" cy="114" r="6" fill="#FFE4E6"/><circle cx="114" cy="114" r="2.8" fill="#F59E0B"/>';
    } else if (p === 'stripes') {
      artwork = '<rect x="40" y="76" width="120" height="6" fill="rgba(255,255,255,0.55)"/><rect x="40" y="96" width="120" height="6" fill="rgba(255,255,255,0.55)"/><rect x="40" y="116" width="120" height="6" fill="rgba(255,255,255,0.55)"/>';
    } else if (p === 'tiedye') {
      artwork = '<circle cx="100" cy="100" r="30" fill="rgba(253,224,71,0.35)"/><circle cx="100" cy="100" r="15" fill="rgba(255,255,255,0.38)"/>';
    } else if (p === 'heart') {
      artwork = '<path d="M100 116 C100 116 83 104 83 93 C83 87 88 83 93 83 C97 83 99 85 100 87 C101 85 103 83 107 83 C112 83 117 87 117 93 C117 104 100 116 100 116 Z" fill="#FFFFFF" opacity="0.9"/>';
    } else {
      artwork = '<rect x="76" y="84" width="48" height="28" rx="6" fill="rgba(255,255,255,0.24)"/><text x="100" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF" font-family="sans-serif">' + escapeHTML(design.code) + '</text>';
    }

    return (
      '<svg width="' + w + '" height="' + w + '" viewBox="0 0 200 200" aria-hidden="true">' +
      '<defs><linearGradient id="f-' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + light + '"/><stop offset="50%" stop-color="' + color + '"/><stop offset="100%" stop-color="' + dark + '"/></linearGradient>' +
      '<clipPath id="c-' + uid + '"><path d="' + bodyPath + '"/></clipPath></defs>' +
      '<path d="' + bodyPath + '" fill="url(#f-' + uid + ')" stroke="' + deeper + '" stroke-opacity="0.35" stroke-width="2"/>' +
      '<g clip-path="url(#c-' + uid + ')">' + artwork + '</g>' +
      '<path d="M84 31 Q100 46 116 31" fill="none" stroke="' + deeper + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  var TODAY_ISO = daysAgoISO(0);

  function createInitialState() {
    var designs = [
      { code: 'JG-101', name: 'Floral Print Round Neck', fabric: 'Cotton 180 GSM', price: 165, moq: 50, pattern: 'floral',
        colours: [{ name: 'Rose Pink', hex: '#E11D63' }, { name: 'Sky Blue', hex: '#38BDF8' }, { name: 'Mint', hex: '#10B981' }, { name: 'Mustard', hex: '#F59E0B' }],
        stock: { S: 120, M: 240, L: 210, XL: 90, XXL: 40 } },
      { code: 'JG-102', name: 'Cartoon Graphic Tee', fabric: 'Cotton 180 GSM', price: 145, moq: 50, pattern: 'graphic',
        colours: [{ name: 'Coral', hex: '#FB7185' }, { name: 'Lilac', hex: '#8B5CF6' }, { name: 'Peach', hex: '#FB923C' }, { name: 'Slate', hex: '#64748B' }],
        stock: { S: 150, M: 190, L: 170, XL: 110, XXL: 75 } },
      { code: 'JG-103', name: 'Striped Polo Neck', fabric: 'Cotton Blend', price: 210, moq: 50, pattern: 'stripes',
        colours: [{ name: 'Navy', hex: '#1E3A8A' }, { name: 'Maroon', hex: '#9F1239' }, { name: 'Emerald', hex: '#059669' }, { name: 'Ochre', hex: '#D97706' }],
        stock: { S: 90, M: 140, L: 130, XL: 85, XXL: 55 } },
      { code: 'JG-104', name: 'Embroidered Festive Tee', fabric: 'Cotton 180 GSM', price: 260, moq: 50, pattern: 'floral',
        colours: [{ name: 'Rani Pink', hex: '#DB2777' }, { name: 'Teal', hex: '#0D9488' }, { name: 'Purple', hex: '#7C3AED' }, { name: 'Crimson', hex: '#DC2626' }],
        stock: { S: 70, M: 120, L: 110, XL: 65, XXL: 35 } },
      { code: 'JG-105', name: 'Tie-Dye Cropped Tee', fabric: 'Hosiery', price: 155, moq: 50, pattern: 'tiedye',
        colours: [{ name: 'Berry', hex: '#C026D3' }, { name: 'Aqua', hex: '#06B6D4' }, { name: 'Sunset', hex: '#F97316' }, { name: 'Lime', hex: '#65A30D' }],
        stock: { S: 110, M: 160, L: 140, XL: 80, XXL: 50 } },
      { code: 'JG-106', name: 'Butterfly Sequins Top', fabric: 'Cotton Blend', price: 240, moq: 50, pattern: 'heart',
        colours: [{ name: 'Blush', hex: '#F472B6' }, { name: 'Lavender', hex: '#8B5CF6' }, { name: 'Mint', hex: '#10B981' }, { name: 'Charcoal', hex: '#334155' }],
        stock: { S: 35, M: 42, L: 65, XL: 40, XXL: 25 } },
      { code: 'JG-107', name: 'Ribbed Henley Full Sleeve', fabric: 'Cotton Blend', price: 225, moq: 50, pattern: 'graphic',
        colours: [{ name: 'Wine', hex: '#881337' }, { name: 'Olive', hex: '#4D7C0F' }, { name: 'Mocha', hex: '#78350F' }, { name: 'Slate', hex: '#475569' }],
        stock: { S: 85, M: 130, L: 120, XL: 75, XXL: 55 } },
      { code: 'JG-108', name: 'Polka Dot Puff Sleeve', fabric: 'Hosiery', price: 135, moq: 50, pattern: 'floral',
        colours: [{ name: 'Cherry', hex: '#E11D48' }, { name: 'Cobalt', hex: '#2563EB' }, { name: 'Plum', hex: '#9333EA' }, { name: 'Black', hex: '#1E293B' }],
        stock: { S: 180, M: 230, L: 200, XL: 130, XXL: 80 } },
      { code: 'JG-109', name: 'Varsity Sports Tee', fabric: 'Cotton 180 GSM', price: 185, moq: 50, pattern: 'stripes',
        colours: [{ name: 'Royal', hex: '#1D4ED8' }, { name: 'Crimson', hex: '#B91C1C' }, { name: 'Forest', hex: '#15803D' }, { name: 'Orange', hex: '#EA580C' }],
        stock: { S: 95, M: 150, L: 135, XL: 90, XXL: 60 } },
      { code: 'JG-110', name: 'Pastel Heart Pocket Tee', fabric: 'Hosiery', price: 120, moq: 50, pattern: 'heart',
        colours: [{ name: 'Baby Pink', hex: '#F472B6' }, { name: 'Sky', hex: '#60A5FA' }, { name: 'Pistachio', hex: '#4ADE80' }, { name: 'Lemon', hex: '#FACC15' }],
        stock: { S: 200, M: 260, L: 220, XL: 140, XXL: 90 } },
      { code: 'JG-111', name: 'Denim-Wash Oversized Tee', fabric: 'Cotton 180 GSM', price: 280, moq: 50, pattern: 'graphic',
        colours: [{ name: 'Indigo', hex: '#3730A3' }, { name: 'Ice Blue', hex: '#0284C7' }, { name: 'Charcoal', hex: '#334155' }, { name: 'Rosewood', hex: '#9D174D' }],
        stock: { S: 28, M: 45, L: 38, XL: 24, XXL: 18 } },
      { code: 'JG-112', name: 'Glitter Unicorn Graphic Tee', fabric: 'Cotton Blend', price: 175, moq: 50, pattern: 'tiedye',
        colours: [{ name: 'Magenta', hex: '#D946EF' }, { name: 'Teal', hex: '#14B8A6' }, { name: 'Coral', hex: '#F43F5E' }, { name: 'Violet', hex: '#6366F1' }],
        stock: { S: 130, M: 175, L: 165, XL: 100, XXL: 70 } }
    ];

    var buyers = [
      { id: 'BUY-01', shopName: 'Gupta Fashion Hub', ownerName: 'Rakesh Gupta', mobile: '9811223344', city: 'Delhi',
        totalValue: 48038, totalPaid: 48038, pendingBalance: 0,
        payments: [{ date: daysAgoISO(5), amount: 25988, mode: 'UPI', note: 'JG-ORD-002 settled' }, { date: daysAgoISO(1), amount: 22050, mode: 'NEFT', note: 'Advance settled' }] },
      { id: 'BUY-02', shopName: 'Awadh Garments', ownerName: 'Imran Siddiqui', mobile: '9839112233', city: 'Lucknow',
        totalValue: 27160, totalPaid: 20000, pendingBalance: 7160,
        payments: [{ date: daysAgoISO(4), amount: 20000, mode: 'Bank Transfer', note: 'JG-ORD-003 advance' }] },
      { id: 'BUY-03', shopName: 'Pink City Apparels', ownerName: 'Mahesh Khandelwal', mobile: '9829001122', city: 'Jaipur',
        totalValue: 26435, totalPaid: 10000, pendingBalance: 16435,
        payments: [{ date: daysAgoISO(2), amount: 10000, mode: 'UPI', note: 'JG-ORD-005 token' }] },
      { id: 'BUY-04', shopName: 'Malwa Kids Wear', ownerName: 'Suresh Patidar', mobile: '9826778899', city: 'Indore',
        totalValue: 29190, totalPaid: 29190, pendingBalance: 0,
        payments: [{ date: daysAgoISO(6), amount: 29190, mode: 'RTGS', note: 'JG-ORD-001 full paid' }] },
      { id: 'BUY-05', shopName: 'Patel Textiles', ownerName: 'Kiran Patel', mobile: '9825445566', city: 'Surat',
        totalValue: 20810, totalPaid: 5000, pendingBalance: 15810,
        payments: [{ date: daysAgoISO(3), amount: 5000, mode: 'UPI', note: 'JG-ORD-004 token' }] },
      { id: 'BUY-06', shopName: 'Khanna Hosiery', ownerName: 'Harish Khanna', mobile: '9814009988', city: 'Ludhiana',
        totalValue: 0, totalPaid: 0, pendingBalance: 0, payments: [] }
    ];

    // 6 past orders so next WhatsApp order is JG-ORD-007!
    var orders = [
      {
        orderNo: 'JG-ORD-001', buyerId: 'BUY-04', shopName: 'Malwa Kids Wear', ownerName: 'Suresh Patidar',
        city: 'Indore', mobile: '9826778899', orderDate: daysAgoISO(6), status: 'Delivered', billed: true,
        billNo: 'JG-INV-2026-001', gstEnabled: true, transportCharges: 840, discount: 0,
        lines: [{ designCode: 'JG-108', designName: 'Polka Dot Puff Sleeve', colour: 'Cherry', sizes: { S: 40, M: 60, L: 60, XL: 40, XXL: 0 }, rate: 135, pieces: 200, amount: 27000 }],
        totalPieces: 200, subtotal: 27000, gstAmount: 1350, totalAmount: 29190, advancePaid: 29190, balance: 0, isNewHighlight: false
      },
      {
        orderNo: 'JG-ORD-002', buyerId: 'BUY-01', shopName: 'Gupta Fashion Hub', ownerName: 'Rakesh Gupta',
        city: 'Delhi', mobile: '9811223344', orderDate: daysAgoISO(5), status: 'Delivered', billed: true,
        billNo: 'JG-INV-2026-002', gstEnabled: true, transportCharges: 0, discount: 0,
        lines: [{ designCode: 'JG-101', designName: 'Floral Print Round Neck', colour: 'Rose Pink', sizes: { S: 25, M: 50, L: 50, XL: 25, XXL: 0 }, rate: 165, pieces: 150, amount: 24750 }],
        totalPieces: 150, subtotal: 24750, gstAmount: 1238, totalAmount: 25988, advancePaid: 25988, balance: 0, isNewHighlight: false
      },
      {
        orderNo: 'JG-ORD-003', buyerId: 'BUY-02', shopName: 'Awadh Garments', ownerName: 'Imran Siddiqui',
        city: 'Lucknow', mobile: '9839112233', orderDate: daysAgoISO(4), status: 'Dispatched', billed: true,
        billNo: 'JG-INV-2026-003', gstEnabled: true, transportCharges: 700, discount: 0,
        lines: [{ designCode: 'JG-103', designName: 'Striped Polo Neck', colour: 'Navy', sizes: { S: 20, M: 40, L: 40, XL: 20, XXL: 0 }, rate: 210, pieces: 120, amount: 25200 }],
        totalPieces: 120, subtotal: 25200, gstAmount: 1260, totalAmount: 27160, advancePaid: 20000, balance: 7160, isNewHighlight: false,
        transporter: 'Delhi-UP Roadways', biltyNo: 'DUR-459012', freight: 'To-Pay'
      },
      {
        orderNo: 'JG-ORD-004', buyerId: 'BUY-05', shopName: 'Patel Textiles', ownerName: 'Kiran Patel',
        city: 'Surat', mobile: '9825445566', orderDate: daysAgoISO(3), status: 'Dispatched', billed: true,
        billNo: 'JG-INV-2026-004', gstEnabled: true, transportCharges: 650, discount: 0,
        lines: [{ designCode: 'JG-110', designName: 'Pastel Heart Pocket Tee', colour: 'Baby Pink', sizes: { S: 30, M: 50, L: 50, XL: 30, XXL: 0 }, rate: 120, pieces: 160, amount: 19200 }],
        totalPieces: 160, subtotal: 19200, gstAmount: 960, totalAmount: 20810, advancePaid: 5000, balance: 15810, isNewHighlight: false,
        transporter: 'Mahavir Transport', biltyNo: 'MVT-773210', freight: 'To-Pay'
      },
      {
        orderNo: 'JG-ORD-005', buyerId: 'BUY-03', shopName: 'Pink City Apparels', ownerName: 'Mahesh Khandelwal',
        city: 'Jaipur', mobile: '9829001122', orderDate: daysAgoISO(2), status: 'Packed', billed: true,
        billNo: 'JG-INV-2026-005', gstEnabled: true, transportCharges: 500, discount: 0,
        lines: [{ designCode: 'JG-104', designName: 'Embroidered Festive Tee', colour: 'Rani Pink', sizes: { S: 15, M: 30, L: 30, XL: 20, XXL: 0 }, rate: 260, pieces: 95, amount: 24700 }],
        totalPieces: 95, subtotal: 24700, gstAmount: 1235, totalAmount: 26435, advancePaid: 10000, balance: 16435, isNewHighlight: false
      },
      {
        orderNo: 'JG-ORD-006', buyerId: 'BUY-06', shopName: 'Khanna Hosiery', ownerName: 'Harish Khanna',
        city: 'Ludhiana', mobile: '9814009988', orderDate: daysAgoISO(1), status: 'New', billed: false,
        billNo: '', gstEnabled: true, transportCharges: 0, discount: 0,
        lines: [{ designCode: 'JG-107', designName: 'Ribbed Henley Full Sleeve', colour: 'Wine', sizes: { S: 25, M: 45, L: 45, XL: 25, XXL: 10 }, rate: 225, pieces: 150, amount: 33750 }],
        totalPieces: 150, subtotal: 33750, gstAmount: 1688, totalAmount: 35438, advancePaid: 0, balance: 35438, isNewHighlight: false
      }
    ];

    var automation = {
      welcomeMessage: 'Namaste! Jajoo Garments mein swagat hai 🙏 Kya dekhna hai?',
      catalogueAutoReply: true,
      orderConfirmMsg: true,
      dispatchMsg: true
    };

    return {
      designs: designs,
      buyers: buyers,
      orders: orders,
      callbacks: [],
      automation: automation,
      nextOrderSeq: 7,
      nextBillSeq: 6
    };
  }

  window.JGWData = {
    SIZES: SIZES,
    TODAY_ISO: TODAY_ISO,
    daysAgoISO: daysAgoISO,
    formatDate: formatDate,
    formatINR: formatINR,
    escapeHTML: escapeHTML,
    numberToWordsINR: numberToWordsINR,
    renderTShirtSVG: renderTShirtSVG,
    createInitialState: createInitialState
  };
})();
