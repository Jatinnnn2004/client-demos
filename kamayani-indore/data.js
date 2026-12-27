(function () {
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toISODate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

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
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPaletteForColour(colour) {
    var c = String(colour || '').toLowerCase();
    if (c === 'maroon') return { main: '#7B1E2B', light: '#A3293B', dark: '#4B0E17', zari: '#E7C465', zariDark: '#B58924', inkLight: true };
    if (c === 'green') return { main: '#165B3A', light: '#227C51', dark: '#0B3521', zari: '#E7C465', zariDark: '#B58924', inkLight: true };
    if (c === 'mustard') return { main: '#C98A1C', light: '#E3A73B', dark: '#8B5B0B', zari: '#7B1E2B', zariDark: '#4D1119', inkLight: true };
    if (c === 'pink') return { main: '#C43B6A', light: '#E15E8B', dark: '#871E43', zari: '#F2D57E', zariDark: '#C49A2E', inkLight: true };
    if (c === 'blue') return { main: '#1E3F91', light: '#2F5AC0', dark: '#102458', zari: '#E2E8F0', zariDark: '#94A3B8', inkLight: true };
    if (c === 'ivory') return { main: '#F4E7CE', light: '#FFFBF2', dark: '#DEC598', zari: '#B68621', zariDark: '#855E10', inkLight: false };
    if (c === 'teal') return { main: '#0F6B66', light: '#188C86', dark: '#07403D', zari: '#E7C465', zariDark: '#B58924', inkLight: true };
    return { main: '#7B1E2B', light: '#9E2B3B', dark: '#4B0E17', zari: '#E7C465', zariDark: '#B58924', inkLight: true };
  }

  function getGradientForColour(colour) {
    var p = getPaletteForColour(colour);
    return 'linear-gradient(135deg, ' + p.light + ' 0%, ' + p.main + ' 55%, ' + p.dark + ' 100%)';
  }

  function getFabricLine(category) {
    if (category === 'Maheshwari Sarees') return 'Pure Handloom Maheshwari Silk-Cotton';
    if (category === 'Chanderi Sarees') return 'Sheer Handloom Chanderi Silk';
    return 'Unstitched Handloom Suit Set';
  }

  function renderSareeArtSVG(design, widthPx) {
    var pal = getPaletteForColour(design.colour);
    var w = widthPx || 240;
    var h = Math.round(w * 0.68);
    var uid = design.code.replace(/[^a-zA-Z0-9]/g, '') + '-' + Math.floor(Math.random() * 100000);
    var isSuit = design.category === 'Suits';
    var isChecks = design.name.toLowerCase().indexOf('check') !== -1;

    var patternBody = '';
    if (isChecks) {
      patternBody =
        '<g stroke="' + pal.zari + '" stroke-opacity="0.32" stroke-width="1">' +
        '<line x1="35" y1="20" x2="35" y2="118"/><line x1="55" y1="20" x2="55" y2="118"/><line x1="75" y1="20" x2="75" y2="118"/><line x1="95" y1="20" x2="95" y2="118"/><line x1="115" y1="20" x2="115" y2="118"/><line x1="135" y1="20" x2="135" y2="118"/>' +
        '<line x1="20" y1="36" x2="165" y2="36"/><line x1="20" y1="56" x2="165" y2="56"/><line x1="20" y1="76" x2="165" y2="76"/><line x1="20" y1="96" x2="165" y2="96"/>' +
        '</g>';
    } else {
      // Woven gold/silver buti diamonds
      var pts = [[46, 40], [76, 40], [106, 40], [136, 40], [61, 62], [91, 62], [121, 62], [46, 84], [76, 84], [106, 84], [136, 84]];
      patternBody = pts.map(function (pt) {
        return '<polygon points="' + pt[0] + ',' + (pt[1] - 4.5) + ' ' + (pt[0] + 4.5) + ',' + pt[1] + ' ' + pt[0] + ',' + (pt[1] + 4.5) + ' ' + (pt[0] - 4.5) + ',' + pt[1] + '" fill="' + pal.zari + '" opacity="0.72"/>';
      }).join('');
    }

    if (isSuit) {
      return (
        '<svg width="' + w + '" height="' + h + '" viewBox="0 0 240 160" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="sg-' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="' + pal.light + '"/><stop offset="55%" stop-color="' + pal.main + '"/><stop offset="100%" stop-color="' + pal.dark + '"/>' +
        '</linearGradient>' +
        '<filter id="sf-' + uid + '" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#241719" flood-opacity="0.28"/></filter>' +
        '</defs>' +
        // Folded Kurta + Dupatta stack
        '<rect x="24" y="22" width="150" height="110" rx="12" fill="' + pal.dark + '" filter="url(#sf-' + uid + ')"/>' +
        '<rect x="20" y="16" width="150" height="110" rx="12" fill="url(#sg-' + uid + ')" stroke="' + pal.zari + '" stroke-width="1.5"/>' +
        // Placket embroidery
        '<rect x="85" y="16" width="20" height="54" rx="4" fill="' + pal.dark + '" stroke="' + pal.zari + '" stroke-width="1.2"/>' +
        '<circle cx="95" cy="30" r="2.2" fill="' + pal.zari + '"/><circle cx="95" cy="42" r="2.2" fill="' + pal.zari + '"/><circle cx="95" cy="54" r="2.2" fill="' + pal.zari + '"/>' +
        patternBody +
        // Draped Zari Dupatta ribbon across right
        '<path d="M138 14 L214 14 Q224 14 224 26 L224 126 Q224 138 210 138 L138 138 Z" fill="' + pal.light + '" stroke="' + pal.zari + '" stroke-width="1.5" opacity="0.96"/>' +
        '<rect x="148" y="16" width="8" height="120" fill="' + pal.zari + '" opacity="0.82"/>' +
        '<rect x="196" y="16" width="6" height="120" fill="' + pal.zari + '" opacity="0.55"/>' +
        // Tassels
        '<g stroke="' + pal.zari + '" stroke-width="2" stroke-linecap="round">' +
        '<line x1="150" y1="138" x2="150" y2="150"/><line x1="164" y1="138" x2="164" y2="150"/><line x1="178" y1="138" x2="178" y2="150"/><line x1="192" y1="138" x2="192" y2="150"/><line x1="206" y1="138" x2="206" y2="150"/>' +
        '</g>' +
        '</svg>'
      );
    }

    // Folded Handloom Saree with Pleats, Temple Zari Border & Pallu Tassels
    return (
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 240 160" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="sg-' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="' + pal.light + '"/><stop offset="52%" stop-color="' + pal.main + '"/><stop offset="100%" stop-color="' + pal.dark + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="zp-' + uid + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + pal.zari + '"/><stop offset="50%" stop-color="' + pal.zariDark + '"/><stop offset="100%" stop-color="' + pal.zari + '"/>' +
      '</linearGradient>' +
      '<filter id="sf-' + uid + '" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#241719" flood-opacity="0.3"/></filter>' +
      '</defs>' +
      // Bottom silk fold shadow
      '<rect x="24" y="28" width="190" height="106" rx="12" fill="' + pal.dark + '" filter="url(#sf-' + uid + ')"/>' +
      // Main folded saree body
      '<rect x="18" y="18" width="192" height="108" rx="12" fill="url(#sg-' + uid + ')" stroke="' + pal.zari + '" stroke-width="1.4"/>' +
      // Top & Bottom Zari Temple Borders
      '<rect x="18" y="18" width="192" height="13" rx="6" fill="url(#zp-' + uid + ')" opacity="0.9"/>' +
      '<rect x="18" y="110" width="192" height="16" rx="6" fill="url(#zp-' + uid + ')" opacity="0.94"/>' +
      '<path d="M22 110 L28 104 L34 110 L40 104 L46 110 L52 104 L58 110 L64 104 L70 110 L76 104 L82 110 L88 104 L94 110 L100 104 L106 110 L112 104 L118 110 L124 104 L130 110 L136 104 L142 110 L148 104 L154 110 L160 104 L166 110 L172 104 L178 110" fill="' + pal.zari + '" opacity="0.75"/>' +
      patternBody +
      // Rich Zari Pallu Strip on Right
      '<rect x="166" y="18" width="44" height="108" rx="8" fill="' + pal.dark + '" opacity="0.32"/>' +
      '<rect x="172" y="20" width="5" height="104" fill="' + pal.zari + '"/>' +
      '<rect x="182" y="20" width="10" height="104" fill="' + pal.zari + '" opacity="0.88"/>' +
      '<rect x="197" y="20" width="4" height="104" fill="' + pal.zari + '" opacity="0.7"/>' +
      // Silk Pleats on left edge
      '<path d="M28 32 Q32 72 28 108" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" fill="none"/>' +
      '<path d="M36 32 Q40 72 36 108" stroke="rgba(0,0,0,0.16)" stroke-width="1.5" fill="none"/>' +
      // Kuchu Tassels at Pallu edge
      '<g stroke="' + pal.zari + '" stroke-width="2" stroke-linecap="round">' +
      '<line x1="210" y1="30" x2="224" y2="30"/><line x1="210" y1="45" x2="224" y2="45"/><line x1="210" y1="60" x2="224" y2="60"/>' +
      '<line x1="210" y1="75" x2="224" y2="75"/><line x1="210" y1="90" x2="224" y2="90"/><line x1="210" y1="105" x2="224" y2="105"/>' +
      '</g>' +
      '</svg>'
    );
  }

  var TODAY_ISO = daysAgoISO(0);

  function createInitialState() {
    var designs = [
      {
        code: 'KAM-M01',
        name: 'Maheshwari Silk Saree — Maroon Gold Border',
        category: 'Maheshwari Sarees',
        colour: 'Maroon',
        fabric: 'Pure Handloom Maheshwari Silk-Cotton',
        price: 3499,
        stock: 12,
        description: 'Handloom Maheshwari silk-cotton with zari border and buti work.',
        featuredOrder: 1
      },
      {
        code: 'KAM-M02',
        name: 'Maheshwari Cotton Saree — Bottle Green',
        category: 'Maheshwari Sarees',
        colour: 'Green',
        fabric: 'Lightweight Handloom Maheshwari Cotton',
        price: 2799,
        stock: 8,
        description: 'Lightweight handloom cotton, daily and office wear.',
        featuredOrder: 2
      },
      {
        code: 'KAM-M03',
        name: 'Maheshwari Saree — Mustard Checks',
        category: 'Maheshwari Sarees',
        colour: 'Mustard',
        fabric: 'Handloom Maheshwari Checked Weave',
        price: 3199,
        stock: 2,
        description: 'Checked body with contrast pallu, festive wear.',
        featuredOrder: 3
      },
      {
        code: 'KAM-C01',
        name: 'Chanderi Silk Saree — Rose Pink',
        category: 'Chanderi Sarees',
        colour: 'Pink',
        fabric: 'Pure Sheer Chanderi Silk',
        price: 4299,
        stock: 6,
        description: 'Sheer Chanderi silk with gold motifs.',
        featuredOrder: 4
      },
      {
        code: 'KAM-C02',
        name: 'Chanderi Saree — Royal Blue',
        category: 'Chanderi Sarees',
        colour: 'Blue',
        fabric: 'Handloom Chanderi Silk-Cotton',
        price: 3899,
        stock: 0,
        description: 'Chanderi silk-cotton, silver zari border.',
        featuredOrder: 5
      },
      {
        code: 'KAM-C03',
        name: 'Chanderi Saree — Ivory Gold',
        category: 'Chanderi Sarees',
        colour: 'Ivory',
        fabric: 'Bridal Handloom Chanderi Tissue-Silk',
        price: 4799,
        stock: 5,
        description: 'Premium ivory Chanderi with gold butis, bridal trousseau pick.',
        featuredOrder: 6
      },
      {
        code: 'KAM-S01',
        name: 'Maheshwari Suit Set — Maroon',
        category: 'Suits',
        colour: 'Maroon',
        fabric: 'Unstitched Maheshwari Handloom Cotton-Silk',
        price: 2499,
        stock: 10,
        description: 'Unstitched handloom suit set with dupatta.',
        featuredOrder: 7
      },
      {
        code: 'KAM-S02',
        name: 'Chanderi Suit Set — Green',
        category: 'Suits',
        colour: 'Green',
        fabric: 'Unstitched Chanderi Handloom with Zari Dupatta',
        price: 2899,
        stock: 4,
        description: 'Unstitched Chanderi suit set with zari dupatta.',
        featuredOrder: 8
      }
    ];

    var orders = [
      {
        orderNo: 'KAM-ORD-100',
        date: TODAY_ISO,
        customerName: 'Anjali Gupta',
        mobile: '9811450091',
        city: 'Delhi',
        pin: '110001',
        address: '42 Connaught Place, New Delhi',
        customerType: 'Retail',
        paymentMode: 'UPI / Bank Transfer',
        paymentLabel: 'UPI',
        items: [
          { code: 'KAM-C03', name: 'Chanderi Saree — Ivory Gold', qty: 1, rate: 4799, amount: 4799 }
        ],
        subtotal: 4799,
        shipping: 0,
        total: 4799,
        status: 'New',
        courier: '',
        trackingId: '',
        isJustPlaced: false
      },
      {
        orderNo: 'KAM-ORD-099',
        date: daysAgoISO(1),
        customerName: 'Shree Vastra Bhandar',
        mobile: '9826100452',
        city: 'Ujjain',
        pin: '456001',
        address: '18 Freeganj Market, Ujjain',
        customerType: 'Wholesale',
        paymentMode: 'UPI / Bank Transfer',
        paymentLabel: 'Bank Transfer',
        items: [
          { code: 'KAM-M02', name: 'Maheshwari Cotton Saree — Bottle Green', qty: 10, rate: 2799, amount: 27990 }
        ],
        subtotal: 27990,
        shipping: 0,
        total: 27990,
        status: 'Confirmed',
        courier: '',
        trackingId: '',
        isJustPlaced: false
      },
      {
        orderNo: 'KAM-ORD-098',
        date: daysAgoISO(2),
        customerName: 'Kavita Verma',
        mobile: '9827331109',
        city: 'Bhopal',
        pin: '462001',
        address: '14 Arera Colony, Bhopal',
        customerType: 'Retail',
        paymentMode: 'Cash on Delivery',
        paymentLabel: 'COD',
        items: [
          { code: 'KAM-C01', name: 'Chanderi Silk Saree — Rose Pink', qty: 1, rate: 4299, amount: 4299 },
          { code: 'KAM-S01', name: 'Maheshwari Suit Set — Maroon', qty: 1, rate: 2499, amount: 2499 }
        ],
        subtotal: 6798,
        shipping: 0,
        total: 6798,
        status: 'Dispatched',
        courier: 'Blue Dart',
        trackingId: 'BD774821',
        isJustPlaced: false
      },
      {
        orderNo: 'KAM-ORD-097',
        date: daysAgoISO(4),
        customerName: 'Priya Sharma',
        mobile: '9826098112',
        city: 'Indore',
        pin: '452001',
        address: '9 Vijay Nagar, Indore',
        customerType: 'Retail',
        paymentMode: 'UPI / Bank Transfer',
        paymentLabel: 'UPI',
        items: [
          { code: 'KAM-M01', name: 'Maheshwari Silk Saree — Maroon Gold Border', qty: 1, rate: 3499, amount: 3499 }
        ],
        subtotal: 3499,
        shipping: 0,
        total: 3499,
        status: 'Delivered',
        courier: 'Delhivery',
        trackingId: 'DL552091',
        isJustPlaced: false
      }
    ];

    return {
      designs: designs,
      orders: orders,
      nextOrderSeq: 101
    };
  }

  window.KamayaniData = {
    TODAY_ISO: TODAY_ISO,
    formatDate: formatDate,
    formatINR: formatINR,
    escapeHTML: escapeHTML,
    getGradientForColour: getGradientForColour,
    getPaletteForColour: getPaletteForColour,
    getFabricLine: getFabricLine,
    renderSareeArtSVG: renderSareeArtSVG,
    createInitialState: createInitialState
  };
})();
