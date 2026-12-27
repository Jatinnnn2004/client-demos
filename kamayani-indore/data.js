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

  function getGradientForColour(colour) {
    var c = String(colour || '').toLowerCase();
    if (c === 'maroon') return 'linear-gradient(135deg, #9F1D35 0%, #7B1E2B 55%, #4A0D16 100%)';
    if (c === 'green') return 'linear-gradient(135deg, #1E6B4B 0%, #14532D 60%, #092E18 100%)';
    if (c === 'mustard') return 'linear-gradient(135deg, #DF9F28 0%, #B87B14 60%, #7C4F08 100%)';
    if (c === 'pink') return 'linear-gradient(135deg, #E35D88 0%, #BE3260 60%, #7E1B3D 100%)';
    if (c === 'blue') return 'linear-gradient(135deg, #2758B8 0%, #1E3A8A 60%, #11225A 100%)';
    if (c === 'ivory') return 'linear-gradient(135deg, #FFFDF7 0%, #F5E6C8 60%, #E7CE9F 100%)';
    if (c === 'teal') return 'linear-gradient(135deg, #148A84 0%, #0F5E5A 60%, #073836 100%)';
    return 'linear-gradient(135deg, #8B2635 0%, #5E1420 100%)';
  }

  function getFabricLine(category) {
    if (category === 'Maheshwari Sarees') return 'Pure Handloom Maheshwari Silk-Cotton';
    if (category === 'Chanderi Sarees') return 'Sheer Handloom Chanderi Silk';
    return 'Unstitched Handloom Suit Set';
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
    getFabricLine: getFabricLine,
    createInitialState: createInitialState
  };
})();
