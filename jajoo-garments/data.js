(function () {
  var SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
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
    var sign = n < 0 ? '-' : '';
    return sign + '₹' + Math.abs(n).toLocaleString('en-IN');
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function numberToWordsINR(num) {
    var n = Math.round(Number(num) || 0);
    if (n === 0) return 'Rupees Zero Only';
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigit(v) {
      if (v < 20) return ones[v];
      return tens[Math.floor(v / 10)] + (v % 10 ? ' ' + ones[v % 10] : '');
    }

    function threeDigit(v) {
      var h = Math.floor(v / 100);
      var rem = v % 100;
      return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigit(rem) : '');
    }

    var parts = [];
    var crore = Math.floor(n / 10000000);
    n %= 10000000;
    var lakh = Math.floor(n / 100000);
    n %= 100000;
    var thousand = Math.floor(n / 1000);
    n %= 1000;

    if (crore) parts.push(twoDigit(crore) + ' Crore');
    if (lakh) parts.push(twoDigit(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigit(thousand) + ' Thousand');
    if (n) parts.push(threeDigit(n));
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
    var w = sizePx || 156;
    var uid = design.code.replace(/[^a-zA-Z0-9]/g, '') + '-' + Math.floor(Math.random() * 100000);
    var p = design.pattern;

    var isPolo = p === 'stripes';
    var isHenley = design.code === 'JG-107';
    var isFullSleeve = design.code === 'JG-107';
    var isCropped = p === 'tiedye';
    var isPuff = p === 'polka';
    var bottomY = isCropped ? 150 : 170;

    // Garment silhouette path
    var bodyPath = '';
    if (isFullSleeve) {
      bodyPath =
        'M76 33 L88 29 Q100 41 112 29 L124 33 ' +
        'L172 64 L162 124 L147 121 L148 76 L138 74 L138 ' + bottomY + ' Q100 ' + (bottomY + 6) + ' 62 ' + bottomY + ' L62 74 L52 76 L53 121 L38 124 L28 64 Z';
    } else if (isPuff) {
      bodyPath =
        'M76 33 L88 29 Q100 41 112 29 L124 33 ' +
        'C146 36 168 48 164 78 Q151 86 138 78 L138 ' + bottomY + ' Q100 ' + (bottomY + 6) + ' 62 ' + bottomY + ' L62 78 Q49 86 36 78 C32 48 54 36 76 33 Z';
    } else {
      bodyPath =
        'M75 33 L88 29 Q100 41 112 29 L125 33 ' +
        'L167 59 L153 91 L138 83 L138 ' + bottomY + ' Q100 ' + (bottomY + 6) + ' 62 ' + bottomY + ' L62 83 L47 91 L33 59 Z';
    }

    // Pattern artwork clipped inside the garment
    var artwork = '';
    if (p === 'floral') {
      artwork =
        '<g opacity="0.95">' +
        '<g transform="translate(86,92)">' +
        '<circle cx="0" cy="-9" r="5.5" fill="#FFF1F2"/><circle cx="8.5" cy="-3" r="5.5" fill="#FFE4E6"/>' +
        '<circle cx="5.5" cy="7" r="5.5" fill="#FFF1F2"/><circle cx="-5.5" cy="7" r="5.5" fill="#FFE4E6"/>' +
        '<circle cx="-8.5" cy="-3" r="5.5" fill="#FFF1F2"/><circle cx="0" cy="0" r="4.2" fill="#FBBF24"/>' +
        '</g>' +
        '<g transform="translate(115,112) scale(0.8)">' +
        '<circle cx="0" cy="-9" r="5.5" fill="#FFF1F2"/><circle cx="8.5" cy="-3" r="5.5" fill="#FFE4E6"/>' +
        '<circle cx="5.5" cy="7" r="5.5" fill="#FFF1F2"/><circle cx="-5.5" cy="7" r="5.5" fill="#FFE4E6"/>' +
        '<circle cx="-8.5" cy="-3" r="5.5" fill="#FFF1F2"/><circle cx="0" cy="0" r="4.2" fill="#F59E0B"/>' +
        '</g>' +
        '<path d="M95 100 Q105 104 108 112" stroke="#86EFAC" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="101" cy="109" rx="5" ry="2.5" transform="rotate(-25 101 109)" fill="#86EFAC"/>' +
        '<circle cx="82" cy="122" r="2.2" fill="#FEF3C7"/><circle cx="122" cy="92" r="2" fill="#FEF3C7"/>' +
        '</g>';
    } else if (p === 'stripes') {
      artwork =
        '<g opacity="0.52">' +
        '<rect x="30" y="72" width="140" height="5" fill="#FFFFFF"/>' +
        '<rect x="30" y="88" width="140" height="3" fill="rgba(255,255,255,0.65)"/>' +
        '<rect x="55" y="102" width="90" height="6" fill="#FFFFFF"/>' +
        '<rect x="55" y="118" width="90" height="3" fill="rgba(255,255,255,0.65)"/>' +
        '<rect x="55" y="134" width="90" height="6" fill="#FFFFFF"/>' +
        '<rect x="55" y="150" width="90" height="3" fill="rgba(255,255,255,0.65)"/>' +
        '</g>';
    } else if (p === 'polka') {
      artwork =
        '<g fill="#FFFFFF" opacity="0.72">' +
        '<circle cx="76" cy="74" r="3.6"/><circle cx="100" cy="68" r="3.6"/><circle cx="124" cy="74" r="3.6"/>' +
        '<circle cx="88" cy="94" r="3.6"/><circle cx="114" cy="94" r="3.6"/>' +
        '<circle cx="75" cy="116" r="3.6"/><circle cx="100" cy="114" r="3.6"/><circle cx="125" cy="116" r="3.6"/>' +
        '<circle cx="88" cy="138" r="3.6"/><circle cx="114" cy="138" r="3.6"/>' +
        '<circle cx="48" cy="64" r="3"/><circle cx="152" cy="64" r="3"/>' +
        '</g>';
    } else if (p === 'varsity') {
      artwork =
        '<g>' +
        '<rect x="44" y="64" width="14" height="4" transform="rotate(-32 44 64)" fill="#FFFFFF" opacity="0.85"/>' +
        '<rect x="142" y="57" width="14" height="4" transform="rotate(32 142 57)" fill="#FFFFFF" opacity="0.85"/>' +
        '<rect x="62" y="92" width="76" height="18" fill="rgba(255,255,255,0.18)"/>' +
        '<text x="100" y="105" text-anchor="middle" font-size="11.5" font-weight="800" letter-spacing="1.5" fill="#FFFFFF" font-family="sans-serif">VARSITY</text>' +
        '<text x="100" y="124" text-anchor="middle" font-size="14" font-weight="900" fill="rgba(255,255,255,0.9)" font-family="sans-serif">98</text>' +
        '</g>';
    } else if (p === 'heart') {
      artwork =
        '<g>' +
        '<rect x="108" y="75" width="20" height="22" rx="3" fill="' + dark + '" opacity="0.55" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>' +
        '<path d="M100 118 C100 118 82 106 82 94 C82 87 87 82 93 82 C96.5 82 99 84.2 100 86.5 C101 84.2 103.5 82 107 82 C113 82 118 87 118 94 C118 106 100 118 100 118 Z" fill="#FFFFFF" opacity="0.92"/>' +
        '<path d="M100 113 C100 113 87 104 87 95 C87 90 90.5 87 94 87 C96.5 87 99 89 100 91 C101 89 103.5 87 106 87 C109.5 87 113 90 113 95 C113 104 100 113 100 113 Z" fill="' + light + '" opacity="0.45"/>' +
        '</g>';
    } else if (p === 'embroidery') {
      artwork =
        '<g fill="none" stroke="#FDE68A" stroke-linecap="round">' +
        '<path d="M77 50 Q100 69 123 50" stroke-width="2.2"/>' +
        '<path d="M84 55 Q100 76 116 55" stroke-width="1.3" opacity="0.8"/>' +
        '<circle cx="100" cy="64" r="3" fill="#FDE68A"/>' +
        '<circle cx="88" cy="59" r="2.2" fill="#FEF08A"/>' +
        '<circle cx="112" cy="59" r="2.2" fill="#FEF08A"/>' +
        '<circle cx="81" cy="53" r="1.8" fill="#FEF08A"/>' +
        '<circle cx="119" cy="53" r="1.8" fill="#FEF08A"/>' +
        '</g>';
    } else if (p === 'tiedye') {
      artwork =
        '<g opacity="0.72">' +
        '<circle cx="96" cy="94" r="38" fill="url(#td-' + uid + ')"/>' +
        '<circle cx="72" cy="128" r="24" fill="rgba(255,255,255,0.22)"/>' +
        '<circle cx="128" cy="70" r="22" fill="rgba(253,224,71,0.26)"/>' +
        '</g>';
    } else {
      artwork =
        '<g>' +
        '<rect x="76" y="78" width="48" height="44" rx="10" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>' +
        '<circle cx="100" cy="94" r="9" fill="#FFF1F2" opacity="0.92"/>' +
        '<circle cx="97" cy="92" r="1.4" fill="#0F172A"/><circle cx="103" cy="92" r="1.4" fill="#0F172A"/>' +
        '<path d="M97 97 Q100 100 103 97" stroke="#E11D63" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        '<text x="100" y="114" text-anchor="middle" font-size="8.5" font-weight="800" letter-spacing="0.8" fill="#FFFFFF" font-family="sans-serif">STUDIO</text>' +
        '</g>';
    }

    // Collar / Placket / Neckline detail
    var collar =
      '<path d="M84 31 Q100 47 116 31" fill="none" stroke="' + deeper + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M84 31 Q100 47 116 31" fill="none" stroke="' + light + '" stroke-width="2" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M87 30 Q100 37 113 30 L109 35 Q100 40 91 35 Z" fill="' + deeper + '" opacity="0.6"/>' +
      '<rect x="95" y="32" width="10" height="4" rx="1" fill="#FFFFFF" opacity="0.78"/>';

    if (isPolo) {
      collar =
        '<polygon points="84,30 100,45 90,50 78,34" fill="' + dark + '" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>' +
        '<polygon points="116,30 100,45 110,50 122,34" fill="' + dark + '" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>' +
        '<rect x="97" y="42" width="6" height="22" rx="2" fill="' + deeper + '" stroke="rgba(255,255,255,0.4)" stroke-width="0.8"/>' +
        '<circle cx="100" cy="48" r="1.5" fill="#FFFFFF"/><circle cx="100" cy="56" r="1.5" fill="#FFFFFF"/>';
    } else if (isHenley) {
      collar =
        '<path d="M84 31 Q100 46 116 31" fill="none" stroke="' + deeper + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<rect x="97.5" y="39" width="5" height="26" rx="2" fill="' + deeper + '" stroke="rgba(255,255,255,0.35)" stroke-width="0.8"/>' +
        '<circle cx="100" cy="46" r="1.4" fill="#FDE68A"/><circle cx="100" cy="53" r="1.4" fill="#FDE68A"/><circle cx="100" cy="60" r="1.4" fill="#FDE68A"/>';
    }

    // Subtle sleeve & bottom hem stitching + fabric drape shading
    var stitching =
      '<path d="M63 75 Q66 84 62 94" fill="none" stroke="' + deeper + '" stroke-width="1.2" opacity="0.35"/>' +
      '<path d="M137 75 Q134 84 138 94" fill="none" stroke="' + deeper + '" stroke-width="1.2" opacity="0.35"/>' +
      '<path d="M64 ' + (bottomY - 5) + ' Q100 ' + (bottomY + 1) + ' 136 ' + (bottomY - 5) + '" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1" stroke-dasharray="2.5 2"/>';

    return (
      '<svg width="' + w + '" height="' + w + '" viewBox="0 0 200 200" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="fab-' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="' + light + '"/>' +
      '<stop offset="48%" stop-color="' + color + '"/>' +
      '<stop offset="100%" stop-color="' + dark + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="td-' + uid + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#FEF08A" stop-opacity="0.9"/>' +
      '<stop offset="45%" stop-color="#F472B6" stop-opacity="0.7"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<clipPath id="clip-' + uid + '"><path d="' + bodyPath + '"/></clipPath>' +
      '<filter id="sh-' + uid + '" x="-15%" y="-10%" width="130%" height="130%">' +
      '<feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.18"/>' +
      '</filter>' +
      '</defs>' +
      '<ellipse cx="100" cy="182" rx="46" ry="6" fill="#0F172A" opacity="0.08"/>' +
      '<path d="' + bodyPath + '" fill="url(#fab-' + uid + ')" stroke="' + deeper + '" stroke-opacity="0.35" stroke-width="1.3" filter="url(#sh-' + uid + ')"/>' +
      '<g clip-path="url(#clip-' + uid + ')">' +
      artwork +
      '<path d="M62 34 L76 172 L62 172 Z" fill="#000000" opacity="0.05"/>' +
      '<path d="M138 34 L124 172 L138 172 Z" fill="#FFFFFF" opacity="0.07"/>' +
      '</g>' +
      stitching +
      collar +
      '</svg>'
    );
  }

  var TODAY_ISO = daysAgoISO(0);

  function createInitialState() {
    var designs = [
      {
        code: 'JG-101',
        name: 'Floral Print Round Neck',
        fabric: 'Cotton 180 GSM',
        price: 165,
        moq: 50,
        tag: 'Bestseller',
        pattern: 'floral',
        colours: [
          { name: 'Rose Pink', hex: '#E11D63' },
          { name: 'Sky Blue', hex: '#38BDF8' },
          { name: 'Mint', hex: '#34D399' },
          { name: 'Butter Yellow', hex: '#FBBF24' }
        ],
        stock: { S: 120, M: 240, L: 210, XL: 90, XXL: 60 }
      },
      {
        code: 'JG-102',
        name: 'Cartoon Graphic Tee',
        fabric: 'Cotton 180 GSM',
        price: 145,
        moq: 50,
        tag: 'New',
        pattern: 'graphic',
        colours: [
          { name: 'Coral', hex: '#FB7185' },
          { name: 'Lilac', hex: '#A78BFA' },
          { name: 'Peach', hex: '#FDBA74' },
          { name: 'White Pearl', hex: '#94A3B8' }
        ],
        stock: { S: 150, M: 190, L: 170, XL: 110, XXL: 75 }
      },
      {
        code: 'JG-103',
        name: 'Striped Polo Neck',
        fabric: 'Cotton Blend',
        price: 210,
        moq: 50,
        tag: 'Bestseller',
        pattern: 'stripes',
        colours: [
          { name: 'Navy', hex: '#1E3A8A' },
          { name: 'Maroon', hex: '#9F1239' },
          { name: 'Emerald', hex: '#059669' },
          { name: 'Mustard', hex: '#D97706' }
        ],
        stock: { S: 90, M: 140, L: 130, XL: 85, XXL: 55 }
      },
      {
        code: 'JG-104',
        name: 'Embroidered Festive Tee',
        fabric: 'Cotton 180 GSM',
        price: 260,
        moq: 50,
        tag: 'New',
        pattern: 'embroidery',
        colours: [
          { name: 'Rani Pink', hex: '#DB2777' },
          { name: 'Teal', hex: '#0D9488' },
          { name: 'Royal Purple', hex: '#7C3AED' },
          { name: 'Crimson', hex: '#DC2626' }
        ],
        stock: { S: 70, M: 120, L: 110, XL: 65, XXL: 35 }
      },
      {
        code: 'JG-105',
        name: 'Tie-Dye Cropped Tee',
        fabric: 'Hosiery',
        price: 155,
        moq: 50,
        tag: 'New',
        pattern: 'tiedye',
        colours: [
          { name: 'Berry', hex: '#C026D3' },
          { name: 'Aqua', hex: '#06B6D4' },
          { name: 'Sunset', hex: '#F97316' },
          { name: 'Lime', hex: '#65A30D' }
        ],
        stock: { S: 110, M: 160, L: 140, XL: 80, XXL: 50 }
      },
      {
        code: 'JG-106',
        name: 'Butterfly Sequins Top',
        fabric: 'Cotton Blend',
        price: 240,
        moq: 50,
        tag: null,
        pattern: 'heart',
        colours: [
          { name: 'Blush', hex: '#F472B6' },
          { name: 'Lavender', hex: '#8B5CF6' },
          { name: 'Mint', hex: '#10B981' },
          { name: 'Charcoal', hex: '#334155' }
        ],
        stock: { S: 35, M: 42, L: 65, XL: 40, XXL: 25 }
      },
      {
        code: 'JG-107',
        name: 'Ribbed Henley Full Sleeve',
        fabric: 'Cotton Blend',
        price: 225,
        moq: 50,
        tag: null,
        pattern: 'embroidery',
        colours: [
          { name: 'Wine', hex: '#881337' },
          { name: 'Olive', hex: '#4D7C0F' },
          { name: 'Mocha', hex: '#78350F' },
          { name: 'Slate', hex: '#475569' }
        ],
        stock: { S: 85, M: 130, L: 120, XL: 75, XXL: 55 }
      },
      {
        code: 'JG-108',
        name: 'Polka Dot Puff Sleeve',
        fabric: 'Hosiery',
        price: 135,
        moq: 50,
        tag: 'Bestseller',
        pattern: 'polka',
        colours: [
          { name: 'Cherry Red', hex: '#E11D48' },
          { name: 'Cobalt', hex: '#2563EB' },
          { name: 'Plum', hex: '#9333EA' },
          { name: 'Black', hex: '#1E293B' }
        ],
        stock: { S: 180, M: 230, L: 200, XL: 130, XXL: 80 }
      },
      {
        code: 'JG-109',
        name: 'Varsity Sports Tee',
        fabric: 'Cotton 180 GSM',
        price: 185,
        moq: 50,
        tag: 'New',
        pattern: 'varsity',
        colours: [
          { name: 'Royal Blue', hex: '#1D4ED8' },
          { name: 'Crimson', hex: '#B91C1C' },
          { name: 'Forest', hex: '#15803D' },
          { name: 'Tangerine', hex: '#EA580C' }
        ],
        stock: { S: 95, M: 150, L: 135, XL: 90, XXL: 60 }
      },
      {
        code: 'JG-110',
        name: 'Pastel Heart Pocket Tee',
        fabric: 'Hosiery',
        price: 120,
        moq: 50,
        tag: null,
        pattern: 'heart',
        colours: [
          { name: 'Baby Pink', hex: '#F472B6' },
          { name: 'Powder Blue', hex: '#60A5FA' },
          { name: 'Pistachio', hex: '#4ADE80' },
          { name: 'Lemon', hex: '#FACC15' }
        ],
        stock: { S: 200, M: 260, L: 220, XL: 140, XXL: 90 }
      },
      {
        code: 'JG-111',
        name: 'Denim-Wash Oversized Tee',
        fabric: 'Cotton 180 GSM',
        price: 280,
        moq: 50,
        tag: 'Low Stock',
        pattern: 'varsity',
        colours: [
          { name: 'Indigo', hex: '#3730A3' },
          { name: 'Ice Blue', hex: '#0284C7' },
          { name: 'Charcoal', hex: '#334155' },
          { name: 'Rosewood', hex: '#9D174D' }
        ],
        stock: { S: 28, M: 45, L: 38, XL: 24, XXL: 18 }
      },
      {
        code: 'JG-112',
        name: 'Glitter Unicorn Graphic Tee',
        fabric: 'Cotton Blend',
        price: 175,
        moq: 50,
        tag: 'New',
        pattern: 'graphic',
        colours: [
          { name: 'Magenta', hex: '#D946EF' },
          { name: 'Turquoise', hex: '#14B8A6' },
          { name: 'Coral', hex: '#F43F5E' },
          { name: 'Violet', hex: '#6366F1' }
        ],
        stock: { S: 130, M: 175, L: 165, XL: 100, XXL: 70 }
      }
    ];

    var buyers = [
      {
        id: 'BUY-01',
        shopName: 'Gupta Fashion Hub',
        ownerName: 'Rakesh Gupta',
        mobile: '9811223344',
        city: 'Delhi',
        gst: '07AABCG1234K1Z2',
        totalOrders: 2,
        totalValue: 48300,
        totalPaid: 48300,
        pendingBalance: 0,
        payments: [
          { date: daysAgoISO(5), amount: 26250, mode: 'UPI', note: 'Full bill settled' },
          { date: daysAgoISO(1), amount: 22050, mode: 'NEFT', note: 'Full bill settled' }
        ]
      },
      {
        id: 'BUY-02',
        shopName: 'Awadh Garments',
        ownerName: 'Imran Siddiqui',
        mobile: '9839112233',
        city: 'Lucknow',
        gst: '09AAACA4512L1Z8',
        totalOrders: 2,
        totalValue: 59062,
        totalPaid: 35000,
        pendingBalance: 24062,
        payments: [
          { date: daysAgoISO(4), amount: 20000, mode: 'Bank Transfer', note: 'Order JG-ORD-003 advance' },
          { date: daysAgoISO(0), amount: 15000, mode: 'UPI', note: 'Order JG-ORD-007 advance' }
        ]
      },
      {
        id: 'BUY-03',
        shopName: 'Pink City Apparels',
        ownerName: 'Mahesh Khandelwal',
        mobile: '9829001122',
        city: 'Jaipur',
        gst: '08AAACP9912J1Z5',
        totalOrders: 1,
        totalValue: 26512,
        totalPaid: 10000,
        pendingBalance: 16512,
        payments: [
          { date: daysAgoISO(2), amount: 10000, mode: 'UPI', note: 'Advance received' }
        ]
      },
      {
        id: 'BUY-04',
        shopName: 'Malwa Kids Wear',
        ownerName: 'Suresh Patidar',
        mobile: '9826778899',
        city: 'Indore',
        gst: '',
        totalOrders: 1,
        totalValue: 30240,
        totalPaid: 30240,
        pendingBalance: 0,
        payments: [
          { date: daysAgoISO(6), amount: 30240, mode: 'RTGS', note: 'Full payment received' }
        ]
      },
      {
        id: 'BUY-05',
        shopName: 'Patel Textiles',
        ownerName: 'Kiran Patel',
        mobile: '9825445566',
        city: 'Surat',
        gst: '24AAACP1122R1Z1',
        totalOrders: 1,
        totalValue: 21000,
        totalPaid: 5000,
        pendingBalance: 16000,
        payments: [
          { date: daysAgoISO(3), amount: 5000, mode: 'UPI', note: 'Booking token' }
        ]
      },
      {
        id: 'BUY-06',
        shopName: 'Khanna Hosiery',
        ownerName: 'Harish Khanna',
        mobile: '9814009988',
        city: 'Ludhiana',
        gst: '03AAACK7788Q1Z9',
        totalOrders: 1,
        totalValue: 35910,
        totalPaid: 25000,
        pendingBalance: 10910,
        payments: [
          { date: daysAgoISO(1), amount: 25000, mode: 'NEFT', note: 'Part payment' }
        ]
      }
    ];

    // 8 Orders: New (2), Packed (2), Dispatched (2), Delivered (2)
    var orders = [
      {
        orderNo: 'JG-ORD-001',
        buyerId: 'BUY-04',
        shopName: 'Malwa Kids Wear',
        ownerName: 'Suresh Patidar',
        city: 'Indore',
        mobile: '9826778899',
        gst: '',
        orderDate: daysAgoISO(6),
        status: 'Delivered',
        billed: true,
        billNo: 'JG-INV-2026-001',
        gstEnabled: true,
        transportCharges: 840,
        discount: 0,
        lines: [
          { designCode: 'JG-108', designName: 'Polka Dot Puff Sleeve', colour: 'Cherry Red', sizes: { S: 40, M: 60, L: 60, XL: 40, XXL: 0 }, rate: 135, pieces: 200, amount: 27000 }
        ],
        totalPieces: 200,
        subtotal: 27000,
        gstAmount: 1350,
        totalAmount: 29190,
        advancePaid: 29190,
        balance: 0,
        note: 'Urgent festival stock'
      },
      {
        orderNo: 'JG-ORD-002',
        buyerId: 'BUY-01',
        shopName: 'Gupta Fashion Hub',
        ownerName: 'Rakesh Gupta',
        city: 'Delhi',
        mobile: '9811223344',
        gst: '07AABCG1234K1Z2',
        orderDate: daysAgoISO(5),
        status: 'Delivered',
        billed: true,
        billNo: 'JG-INV-2026-002',
        gstEnabled: true,
        transportCharges: 0,
        discount: 0,
        lines: [
          { designCode: 'JG-101', designName: 'Floral Print Round Neck', colour: 'Rose Pink', sizes: { S: 25, M: 50, L: 50, XL: 25, XXL: 0 }, rate: 165, pieces: 150, amount: 24750 }
        ],
        totalPieces: 150,
        subtotal: 24750,
        gstAmount: 1238,
        totalAmount: 25988,
        advancePaid: 25988,
        balance: 0,
        note: 'Self pickup from Gandhi Nagar'
      },
      {
        orderNo: 'JG-ORD-003',
        buyerId: 'BUY-02',
        shopName: 'Awadh Garments',
        ownerName: 'Imran Siddiqui',
        city: 'Lucknow',
        mobile: '9839112233',
        gst: '09AAACA4512L1Z8',
        orderDate: daysAgoISO(4),
        status: 'Dispatched',
        billed: true,
        billNo: 'JG-INV-2026-003',
        gstEnabled: true,
        transportCharges: 700,
        discount: 0,
        lines: [
          { designCode: 'JG-103', designName: 'Striped Polo Neck', colour: 'Navy', sizes: { S: 20, M: 40, L: 40, XL: 20, XXL: 0 }, rate: 210, pieces: 120, amount: 25200 }
        ],
        totalPieces: 120,
        subtotal: 25200,
        gstAmount: 1260,
        totalAmount: 27160,
        advancePaid: 20000,
        balance: 7160,
        note: 'Send via safe transport'
      },
      {
        orderNo: 'JG-ORD-004',
        buyerId: 'BUY-05',
        shopName: 'Patel Textiles',
        ownerName: 'Kiran Patel',
        city: 'Surat',
        mobile: '9825445566',
        gst: '24AAACP1122R1Z1',
        orderDate: daysAgoISO(3),
        status: 'Dispatched',
        billed: true,
        billNo: 'JG-INV-2026-004',
        gstEnabled: true,
        transportCharges: 650,
        discount: 0,
        lines: [
          { designCode: 'JG-110', designName: 'Pastel Heart Pocket Tee', colour: 'Baby Pink', sizes: { S: 30, M: 50, L: 50, XL: 30, XXL: 0 }, rate: 120, pieces: 160, amount: 19200 }
        ],
        totalPieces: 160,
        subtotal: 19200,
        gstAmount: 960,
        totalAmount: 20810,
        advancePaid: 5000,
        balance: 15810,
        note: ''
      },
      {
        orderNo: 'JG-ORD-005',
        buyerId: 'BUY-03',
        shopName: 'Pink City Apparels',
        ownerName: 'Mahesh Khandelwal',
        city: 'Jaipur',
        mobile: '9829001122',
        gst: '08AAACP9912J1Z5',
        orderDate: daysAgoISO(2),
        status: 'Packed',
        billed: true,
        billNo: 'JG-INV-2026-005',
        gstEnabled: true,
        transportCharges: 500,
        discount: 0,
        lines: [
          { designCode: 'JG-104', designName: 'Embroidered Festive Tee', colour: 'Rani Pink', sizes: { S: 15, M: 30, L: 30, XL: 20, XXL: 0 }, rate: 260, pieces: 95, amount: 24700 }
        ],
        totalPieces: 95,
        subtotal: 24700,
        gstAmount: 1235,
        totalAmount: 26435,
        advancePaid: 10000,
        balance: 16435,
        note: 'Bilty ready rakhna'
      },
      {
        orderNo: 'JG-ORD-006',
        buyerId: 'BUY-06',
        shopName: 'Khanna Hosiery',
        ownerName: 'Harish Khanna',
        city: 'Ludhiana',
        mobile: '9814009988',
        gst: '03AAACK7788Q1Z9',
        orderDate: daysAgoISO(1),
        status: 'Packed',
        billed: false,
        billNo: '',
        gstEnabled: true,
        transportCharges: 0,
        discount: 0,
        lines: [
          { designCode: 'JG-107', designName: 'Ribbed Henley Full Sleeve', colour: 'Wine', sizes: { S: 25, M: 45, L: 45, XL: 25, XXL: 10 }, rate: 225, pieces: 150, amount: 33750 }
        ],
        totalPieces: 150,
        subtotal: 33750,
        gstAmount: 1688,
        totalAmount: 35438,
        advancePaid: 25000,
        balance: 10438,
        note: 'Winter demand order'
      },
      {
        orderNo: 'JG-ORD-007',
        buyerId: 'BUY-02',
        shopName: 'Awadh Garments',
        ownerName: 'Imran Siddiqui',
        city: 'Lucknow',
        mobile: '9839112233',
        gst: '09AAACA4512L1Z8',
        orderDate: TODAY_ISO,
        status: 'New',
        billed: false,
        billNo: '',
        gstEnabled: true,
        transportCharges: 0,
        discount: 0,
        lines: [
          { designCode: 'JG-109', designName: 'Varsity Sports Tee', colour: 'Royal Blue', sizes: { S: 30, M: 50, L: 50, XL: 30, XXL: 0 }, rate: 185, pieces: 160, amount: 29600 }
        ],
        totalPieces: 160,
        subtotal: 29600,
        gstAmount: 1480,
        totalAmount: 31080,
        advancePaid: 15000,
        balance: 16080,
        note: 'Call before packing'
      },
      {
        orderNo: 'JG-ORD-008',
        buyerId: 'BUY-01',
        shopName: 'Gupta Fashion Hub',
        ownerName: 'Rakesh Gupta',
        city: 'Delhi',
        mobile: '9811223344',
        gst: '07AABCG1234K1Z2',
        orderDate: TODAY_ISO,
        status: 'New',
        billed: false,
        billNo: '',
        gstEnabled: true,
        transportCharges: 0,
        discount: 0,
        lines: [
          { designCode: 'JG-102', designName: 'Cartoon Graphic Tee', colour: 'Coral', sizes: { S: 25, M: 50, L: 45, XL: 20, XXL: 0 }, rate: 145, pieces: 140, amount: 20300 }
        ],
        totalPieces: 140,
        subtotal: 20300,
        gstAmount: 1015,
        totalAmount: 21315,
        advancePaid: 0,
        balance: 21315,
        note: 'Repeat order'
      }
    ];

    var dispatches = [
      {
        id: 'DSP-01',
        orderNo: 'JG-ORD-001',
        shopName: 'Malwa Kids Wear',
        city: 'Indore',
        transporter: 'VRL Logistics',
        biltyNo: 'VRL-884120',
        dispatchDate: daysAgoISO(5),
        freight: 'Paid',
        status: 'Delivered'
      },
      {
        id: 'DSP-02',
        orderNo: 'JG-ORD-003',
        shopName: 'Awadh Garments',
        city: 'Lucknow',
        transporter: 'Delhi-UP Roadways',
        biltyNo: 'DUR-459012',
        dispatchDate: daysAgoISO(3),
        freight: 'To-Pay',
        status: 'Dispatched'
      },
      {
        id: 'DSP-03',
        orderNo: 'JG-ORD-004',
        shopName: 'Patel Textiles',
        city: 'Surat',
        transporter: 'Mahavir Transport',
        biltyNo: 'MVT-773210',
        dispatchDate: daysAgoISO(2),
        freight: 'To-Pay',
        status: 'Dispatched'
      }
    ];

    return {
      designs: designs,
      buyers: buyers,
      orders: orders,
      dispatches: dispatches,
      nextOrderSeq: 9,
      nextBillSeq: 6,
      nextBuyerSeq: 7,
      nextDispatchSeq: 4
    };
  }

  window.JGData = {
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
