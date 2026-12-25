(function () {
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toISODate(dateObj) {
    return (
      dateObj.getFullYear() +
      '-' +
      pad2(dateObj.getMonth() + 1) +
      '-' +
      pad2(dateObj.getDate())
    );
  }

  function daysAgoISO(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return toISODate(d);
  }

  function addDaysISO(isoDate, days) {
    var parts = isoDate.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }

  function daysInStockFrom(isoDate) {
    var parts = isoDate.split('-').map(Number);
    var start = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    var now = new Date();
    now.setHours(12, 0, 0, 0);
    return Math.max(0, Math.round((now - start) / 86400000));
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatDate(isoDate) {
    if (!isoDate) return '-';
    var parts = isoDate.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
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

  var TODAY_ISO = daysAgoISO(0);

  function createInitialState() {
    var phones = [
      // 14 Inventory Phones: 10 In Stock, 2 In Repair, 2 Reserved
      {
        id: 'PH-101',
        brand: 'Apple',
        model: 'iPhone 13',
        storage: '128GB',
        colour: 'Midnight',
        imei: '358472910482611',
        condition: 'Excellent',
        batteryHealth: 91,
        purchasePrice: 31500,
        expectedSalePrice: 37500,
        purchaseDate: daysAgoISO(6),
        sellerName: 'Harpreet Singh',
        sellerMobile: '9811204511',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '4821',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(6), label: 'Phone khareeda gaya — Harpreet Singh (Aadhaar ****4821) se ₹31,500 mein' }
        ]
      },
      {
        id: 'PH-102',
        brand: 'Apple',
        model: 'iPhone 12',
        storage: '128GB',
        colour: 'Blue',
        imei: '354918273645102',
        condition: 'Good',
        batteryHealth: 86,
        purchasePrice: 21000,
        expectedSalePrice: 26500,
        purchaseDate: daysAgoISO(34),
        sellerName: 'Rohit Verma',
        sellerMobile: '9871432209',
        sellerIdType: 'PAN',
        sellerIdLast4: '892F',
        boxAvailable: true,
        chargerAvailable: false,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(34), label: 'Phone khareeda gaya — Rohit Verma (PAN ****892F) se ₹21,000 mein' }
        ]
      },
      {
        id: 'PH-103',
        brand: 'Apple',
        model: 'iPhone 11',
        storage: '64GB',
        colour: 'White',
        imei: '352910485712303',
        condition: 'Good',
        batteryHealth: 82,
        purchasePrice: 14500,
        expectedSalePrice: 18500,
        purchaseDate: daysAgoISO(39),
        sellerName: 'Nitin Arora',
        sellerMobile: '9910567812',
        sellerIdType: 'Driving Licence',
        sellerIdLast4: '3310',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(39), label: 'Phone khareeda gaya — Nitin Arora (DL ****3310) se ₹14,500 mein' }
        ]
      },
      {
        id: 'PH-104',
        brand: 'Samsung',
        model: 'Galaxy S22',
        storage: '128GB',
        colour: 'Phantom Black',
        imei: '356192837465104',
        condition: 'Excellent',
        batteryHealth: 93,
        purchasePrice: 22500,
        expectedSalePrice: 27900,
        purchaseDate: daysAgoISO(9),
        sellerName: 'Karan Kapoor',
        sellerMobile: '9899123401',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '7741',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(9), label: 'Phone khareeda gaya — Karan Kapoor (Aadhaar ****7741) se ₹22,500 mein' }
        ]
      },
      {
        id: 'PH-105',
        brand: 'Samsung',
        model: 'S21 FE',
        storage: '128GB',
        colour: 'Olive',
        imei: '357102938475105',
        condition: 'Good',
        batteryHealth: 88,
        purchasePrice: 14000,
        expectedSalePrice: 18000,
        purchaseDate: daysAgoISO(19),
        sellerName: 'Deepak Malhotra',
        sellerMobile: '9818334455',
        sellerIdType: 'Voter ID',
        sellerIdLast4: '5519',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: 'Charging port cleaned',
        status: 'In Repair',
        history: [
          { date: daysAgoISO(19), label: 'Phone khareeda gaya — Deepak Malhotra (Voter ID ****5519) se ₹14,000 mein' },
          { date: daysAgoISO(3), label: 'Repair mein bheja gaya: Charging port & mic check' }
        ]
      },
      {
        id: 'PH-106',
        brand: 'OnePlus',
        model: '11R',
        storage: '256GB',
        colour: 'Sonic Black',
        imei: '864209182736106',
        condition: 'Excellent',
        batteryHealth: 95,
        purchasePrice: 20500,
        expectedSalePrice: 25500,
        purchaseDate: daysAgoISO(4),
        sellerName: 'Sahil Sethi',
        sellerMobile: '9810998877',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '1190',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(4), label: 'Phone khareeda gaya — Sahil Sethi (Aadhaar ****1190) se ₹20,500 mein' }
        ]
      },
      {
        id: 'PH-107',
        brand: 'OnePlus',
        model: 'Nord CE 3',
        storage: '128GB',
        colour: 'Aqua Surge',
        imei: '865120394857107',
        condition: 'Good',
        batteryHealth: 90,
        purchasePrice: 12500,
        expectedSalePrice: 16200,
        purchaseDate: daysAgoISO(15),
        sellerName: 'Ankit Sharma',
        sellerMobile: '9711223344',
        sellerIdType: 'PAN',
        sellerIdLast4: '601K',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Reserved',
        history: [
          { date: daysAgoISO(15), label: 'Phone khareeda gaya — Ankit Sharma (PAN ****601K) se ₹12,500 mein' },
          { date: daysAgoISO(1), label: 'Reserved kiya gaya — Customer token ₹1,000 mila' }
        ]
      },
      {
        id: 'PH-108',
        brand: 'Xiaomi',
        model: 'Redmi Note 13 Pro',
        storage: '256GB',
        colour: 'Coral Purple',
        imei: '863019283746108',
        condition: 'Excellent',
        batteryHealth: 94,
        purchasePrice: 13800,
        expectedSalePrice: 17500,
        purchaseDate: daysAgoISO(11),
        sellerName: 'Vikram Yadav',
        sellerMobile: '9958112233',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '9042',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(11), label: 'Phone khareeda gaya — Vikram Yadav (Aadhaar ****9042) se ₹13,800 mein' }
        ]
      },
      {
        id: 'PH-109',
        brand: 'Vivo',
        model: 'V29',
        storage: '128GB',
        colour: 'Himalayan Blue',
        imei: '867291029384109',
        condition: 'Good',
        batteryHealth: 89,
        purchasePrice: 16500,
        expectedSalePrice: 21000,
        purchaseDate: daysAgoISO(24),
        sellerName: 'Manoj Gupta',
        sellerMobile: '9873665544',
        sellerIdType: 'Driving Licence',
        sellerIdLast4: '7218',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(24), label: 'Phone khareeda gaya — Manoj Gupta (DL ****7218) se ₹16,500 mein' }
        ]
      },
      {
        id: 'PH-110',
        brand: 'Oppo',
        model: 'Reno 10',
        storage: '256GB',
        colour: 'Silvery Grey',
        imei: '869012345678110',
        condition: 'Good',
        batteryHealth: 87,
        purchasePrice: 15500,
        expectedSalePrice: 19800,
        purchaseDate: daysAgoISO(31),
        sellerName: 'Tarun Jain',
        sellerMobile: '9811776655',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '3914',
        boxAvailable: true,
        chargerAvailable: false,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(31), label: 'Phone khareeda gaya — Tarun Jain (Aadhaar ****3914) se ₹15,500 mein' }
        ]
      },
      {
        id: 'PH-111',
        brand: 'Realme',
        model: '11 Pro',
        storage: '128GB',
        colour: 'Sunrise Beige',
        imei: '861928374650111',
        condition: 'Fair',
        batteryHealth: 84,
        purchasePrice: 10500,
        expectedSalePrice: 13800,
        purchaseDate: daysAgoISO(42),
        sellerName: 'Pankaj Negi',
        sellerMobile: '9818001122',
        sellerIdType: 'Voter ID',
        sellerIdLast4: '2041',
        boxAvailable: false,
        chargerAvailable: false,
        repairNotes: 'Back panel minor polish',
        status: 'In Repair',
        history: [
          { date: daysAgoISO(42), label: 'Phone khareeda gaya — Pankaj Negi (Voter ID ****2041) se ₹10,500 mein' },
          { date: daysAgoISO(2), label: 'Repair mein bheja gaya: Speaker mesh clean & back glass polish' }
        ]
      },
      {
        id: 'PH-112',
        brand: 'Apple',
        model: 'iPhone XR',
        storage: '64GB',
        colour: 'Coral',
        imei: '351092837465112',
        condition: 'Fair',
        batteryHealth: 79,
        purchasePrice: 10800,
        expectedSalePrice: 14200,
        purchaseDate: daysAgoISO(36),
        sellerName: 'Gaurav Bhatia',
        sellerMobile: '9810443322',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '6603',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(36), label: 'Phone khareeda gaya — Gaurav Bhatia (Aadhaar ****6603) se ₹10,800 mein' }
        ]
      },
      {
        id: 'PH-113',
        brand: 'Samsung',
        model: 'A54',
        storage: '128GB',
        colour: 'Awesome Lime',
        imei: '358877665544113',
        condition: 'Excellent',
        batteryHealth: 96,
        purchasePrice: 16200,
        expectedSalePrice: 20500,
        purchaseDate: daysAgoISO(8),
        sellerName: 'Pradeep Kumar',
        sellerMobile: '9971889900',
        sellerIdType: 'PAN',
        sellerIdLast4: '442P',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Reserved',
        history: [
          { date: daysAgoISO(8), label: 'Phone khareeda gaya — Pradeep Kumar (PAN ****442P) se ₹16,200 mein' },
          { date: daysAgoISO(0), label: 'Reserved kiya gaya — Gaffar regular buyer ne hold karwaya' }
        ]
      },
      {
        id: 'PH-114',
        brand: 'Xiaomi',
        model: 'Poco X6',
        storage: '256GB',
        colour: 'Mirror Black',
        imei: '864455667788114',
        condition: 'Good',
        batteryHealth: 91,
        purchasePrice: 11800,
        expectedSalePrice: 15200,
        purchaseDate: daysAgoISO(14),
        sellerName: 'Sandeep Chauhan',
        sellerMobile: '9891556677',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '1588',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: daysAgoISO(14), label: 'Phone khareeda gaya — Sandeep Chauhan (Aadhaar ****1588) se ₹11,800 mein' }
        ]
      },

      // 8 Sold phones from last 7 days (linked to bills & warranty)
      {
        id: 'PH-091',
        brand: 'Apple',
        model: 'iPhone 14',
        storage: '128GB',
        colour: 'Starlight',
        imei: '359001122334901',
        condition: 'Excellent',
        batteryHealth: 94,
        purchasePrice: 38000,
        expectedSalePrice: 44500,
        purchaseDate: daysAgoISO(16),
        sellerName: 'Nikhil Bajaj',
        sellerMobile: '9811009911',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '8120',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(16), label: 'Phone khareeda gaya — Nikhil Bajaj se ₹38,000 mein' },
          { date: daysAgoISO(0), label: 'Sold to Rajesh Khanna — Bill BM-2026-008 (₹44,000)' }
        ]
      },
      {
        id: 'PH-092',
        brand: 'OnePlus',
        model: '12R',
        storage: '128GB',
        colour: 'Iron Gray',
        imei: '868001122334902',
        condition: 'Excellent',
        batteryHealth: 96,
        purchasePrice: 24500,
        expectedSalePrice: 29500,
        purchaseDate: daysAgoISO(12),
        sellerName: 'Rakesh Tiwari',
        sellerMobile: '9818771122',
        sellerIdType: 'PAN',
        sellerIdLast4: '190D',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(12), label: 'Phone khareeda gaya — Rakesh Tiwari se ₹24,500 mein' },
          { date: daysAgoISO(0), label: 'Sold to Mohit Bansal — Bill BM-2026-007 (₹29,000)' }
        ]
      },
      {
        id: 'PH-093',
        brand: 'Samsung',
        model: 'Galaxy S23',
        storage: '128GB',
        colour: 'Green',
        imei: '357001122334903',
        condition: 'Good',
        batteryHealth: 90,
        purchasePrice: 28000,
        expectedSalePrice: 33500,
        purchaseDate: daysAgoISO(18),
        sellerName: 'Arjun Mehta',
        sellerMobile: '9810224466',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '5004',
        boxAvailable: true,
        chargerAvailable: false,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(18), label: 'Phone khareeda gaya — Arjun Mehta se ₹28,000 mein' },
          { date: daysAgoISO(1), label: 'Sold to Suresh Mittal — Bill BM-2026-006 (₹33,000)' }
        ]
      },
      {
        id: 'PH-094',
        brand: 'Apple',
        model: 'iPhone 13',
        storage: '128GB',
        colour: 'Pink',
        imei: '356001122334904',
        condition: 'Good',
        batteryHealth: 87,
        purchasePrice: 30000,
        expectedSalePrice: 35500,
        purchaseDate: daysAgoISO(22),
        sellerName: 'Kunal Goel',
        sellerMobile: '9899445566',
        sellerIdType: 'Driving Licence',
        sellerIdLast4: '6192',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(22), label: 'Phone khareeda gaya — Kunal Goel se ₹30,000 mein' },
          { date: daysAgoISO(2), label: 'Sold to Pooja Chawla — Bill BM-2026-005 (₹35,000)' }
        ]
      },
      {
        id: 'PH-095',
        brand: 'Vivo',
        model: 'V27 Pro',
        storage: '128GB',
        colour: 'Magic Blue',
        imei: '866001122334905',
        condition: 'Good',
        batteryHealth: 89,
        purchasePrice: 15000,
        expectedSalePrice: 19000,
        purchaseDate: daysAgoISO(25),
        sellerName: 'Imran Khan',
        sellerMobile: '9717882211',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '3371',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(25), label: 'Phone khareeda gaya — Imran Khan se ₹15,000 mein' },
          { date: daysAgoISO(3), label: 'Sold to Deepak Chauhan — Bill BM-2026-004 (₹18,500)' }
        ]
      },
      {
        id: 'PH-096',
        brand: 'Apple',
        model: 'iPhone 12 Mini',
        storage: '64GB',
        colour: 'Black',
        imei: '355001122334906',
        condition: 'Fair',
        batteryHealth: 81,
        purchasePrice: 15500,
        expectedSalePrice: 19500,
        purchaseDate: daysAgoISO(27),
        sellerName: 'Rishi Kapoor',
        sellerMobile: '9811660099',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '2284',
        boxAvailable: false,
        chargerAvailable: false,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(27), label: 'Phone khareeda gaya — Rishi Kapoor se ₹15,500 mein' },
          { date: daysAgoISO(4), label: 'Sold to Vikas Taneja — Bill BM-2026-003 (₹19,000)' }
        ]
      },
      {
        id: 'PH-097',
        brand: 'Samsung',
        model: 'A53',
        storage: '128GB',
        colour: 'Blue',
        imei: '354001122334907',
        condition: 'Good',
        batteryHealth: 88,
        purchasePrice: 12000,
        expectedSalePrice: 15500,
        purchaseDate: daysAgoISO(29),
        sellerName: 'Yashpal Rawat',
        sellerMobile: '9871993300',
        sellerIdType: 'Voter ID',
        sellerIdLast4: '7402',
        boxAvailable: true,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(29), label: 'Phone khareeda gaya — Yashpal Rawat se ₹12,000 mein' },
          { date: daysAgoISO(5), label: 'Sold to Rajesh Khanna — Bill BM-2026-002 (₹15,000)' }
        ]
      },
      {
        id: 'PH-098',
        brand: 'OnePlus',
        model: 'Nord 2T',
        storage: '128GB',
        colour: 'Jade Fog',
        imei: '864001122334908',
        condition: 'Good',
        batteryHealth: 85,
        purchasePrice: 11500,
        expectedSalePrice: 14800,
        purchaseDate: daysAgoISO(30),
        sellerName: 'Alok Mishra',
        sellerMobile: '9911447788',
        sellerIdType: 'Aadhaar',
        sellerIdLast4: '9105',
        boxAvailable: false,
        chargerAvailable: true,
        repairNotes: '',
        status: 'Sold',
        history: [
          { date: daysAgoISO(30), label: 'Phone khareeda gaya — Alok Mishra se ₹11,500 mein' },
          { date: daysAgoISO(6), label: 'Sold to Pooja Chawla — Bill BM-2026-001 (₹14,500)' }
        ]
      }
    ];

    var customers = [
      {
        id: 'CUST-01',
        name: 'Rajesh Khanna',
        mobile: '9811456701',
        pendingBalance: 0
      },
      {
        id: 'CUST-02',
        name: 'Mohit Bansal',
        mobile: '9899321450',
        pendingBalance: 4000
      },
      {
        id: 'CUST-03',
        name: 'Suresh Mittal',
        mobile: '9810778812',
        pendingBalance: 0
      },
      {
        id: 'CUST-04',
        name: 'Pooja Chawla',
        mobile: '9871234509',
        pendingBalance: 0
      },
      {
        id: 'CUST-05',
        name: 'Deepak Chauhan',
        mobile: '9958765432',
        pendingBalance: 3500
      },
      {
        id: 'CUST-06',
        name: 'Vikas Taneja',
        mobile: '9711889922',
        pendingBalance: 0
      }
    ];

    var bills = [
      {
        billNo: 'BM-2026-001',
        date: daysAgoISO(6),
        time: '01:15 PM',
        customerId: 'CUST-04',
        customerName: 'Pooja Chawla',
        customerMobile: '9871234509',
        phoneId: 'PH-098',
        brand: 'OnePlus',
        phoneLabel: 'OnePlus Nord 2T (128GB)',
        imei: '864001122334908',
        purchasePrice: 11500,
        salePrice: 14500,
        discount: 0,
        netAmount: 14500,
        profit: 3000,
        paymentMode: 'UPI',
        advancePaid: 14500,
        balance: 0,
        warrantyDays: 15,
        warrantyEndDate: addDaysISO(daysAgoISO(6), 15),
        accessories: ['Charger'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-002',
        date: daysAgoISO(5),
        time: '04:40 PM',
        customerId: 'CUST-01',
        customerName: 'Rajesh Khanna',
        customerMobile: '9811456701',
        phoneId: 'PH-097',
        brand: 'Samsung',
        phoneLabel: 'Samsung A53 (128GB)',
        imei: '354001122334907',
        purchasePrice: 12000,
        salePrice: 15500,
        discount: 500,
        netAmount: 15000,
        profit: 3000,
        paymentMode: 'Cash',
        advancePaid: 15000,
        balance: 0,
        warrantyDays: 7,
        warrantyEndDate: addDaysISO(daysAgoISO(5), 7),
        accessories: ['Box', 'Charger'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-003',
        date: daysAgoISO(4),
        time: '06:10 PM',
        customerId: 'CUST-06',
        customerName: 'Vikas Taneja',
        customerMobile: '9711889922',
        phoneId: 'PH-096',
        brand: 'Apple',
        phoneLabel: 'Apple iPhone 12 Mini (64GB)',
        imei: '355001122334906',
        purchasePrice: 15500,
        salePrice: 19000,
        discount: 0,
        netAmount: 19000,
        profit: 3500,
        paymentMode: 'Card',
        advancePaid: 19000,
        balance: 0,
        warrantyDays: 7,
        warrantyEndDate: addDaysISO(daysAgoISO(4), 7),
        accessories: [],
        isExchange: false
      },
      {
        billNo: 'BM-2026-004',
        date: daysAgoISO(3),
        time: '03:20 PM',
        customerId: 'CUST-05',
        customerName: 'Deepak Chauhan',
        customerMobile: '9958765432',
        phoneId: 'PH-095',
        brand: 'Vivo',
        phoneLabel: 'Vivo V27 Pro (128GB)',
        imei: '866001122334905',
        purchasePrice: 15000,
        salePrice: 18500,
        discount: 0,
        netAmount: 18500,
        profit: 3500,
        paymentMode: 'Udhaar',
        advancePaid: 15000,
        balance: 3500,
        warrantyDays: 15,
        warrantyEndDate: addDaysISO(daysAgoISO(3), 15),
        accessories: ['Box', 'Charger'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-005',
        date: daysAgoISO(2),
        time: '05:05 PM',
        customerId: 'CUST-04',
        customerName: 'Pooja Chawla',
        customerMobile: '9871234509',
        phoneId: 'PH-094',
        brand: 'Apple',
        phoneLabel: 'Apple iPhone 13 (128GB)',
        imei: '356001122334904',
        purchasePrice: 30000,
        salePrice: 35000,
        discount: 0,
        netAmount: 35000,
        profit: 5000,
        paymentMode: 'UPI',
        advancePaid: 35000,
        balance: 0,
        warrantyDays: 30,
        warrantyEndDate: addDaysISO(daysAgoISO(2), 30),
        accessories: ['Charger'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-006',
        date: daysAgoISO(1),
        time: '02:35 PM',
        customerId: 'CUST-03',
        customerName: 'Suresh Mittal',
        customerMobile: '9810778812',
        phoneId: 'PH-093',
        brand: 'Samsung',
        phoneLabel: 'Samsung Galaxy S23 (128GB)',
        imei: '357001122334903',
        purchasePrice: 28000,
        salePrice: 33500,
        discount: 500,
        netAmount: 33000,
        profit: 5000,
        paymentMode: 'Cash',
        advancePaid: 33000,
        balance: 0,
        warrantyDays: 15,
        warrantyEndDate: addDaysISO(daysAgoISO(1), 15),
        accessories: ['Box'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-007',
        date: TODAY_ISO,
        time: '11:45 AM',
        customerId: 'CUST-02',
        customerName: 'Mohit Bansal',
        customerMobile: '9899321450',
        phoneId: 'PH-092',
        brand: 'OnePlus',
        phoneLabel: 'OnePlus 12R (128GB)',
        imei: '868001122334902',
        purchasePrice: 24500,
        salePrice: 29000,
        discount: 0,
        netAmount: 29000,
        profit: 4500,
        paymentMode: 'Udhaar',
        advancePaid: 25000,
        balance: 4000,
        warrantyDays: 15,
        warrantyEndDate: addDaysISO(TODAY_ISO, 15),
        accessories: ['Box', 'Charger'],
        isExchange: false
      },
      {
        billNo: 'BM-2026-008',
        date: TODAY_ISO,
        time: '02:15 PM',
        customerId: 'CUST-01',
        customerName: 'Rajesh Khanna',
        customerMobile: '9811456701',
        phoneId: 'PH-091',
        brand: 'Apple',
        phoneLabel: 'Apple iPhone 14 (128GB)',
        imei: '359001122334901',
        purchasePrice: 38000,
        salePrice: 44500,
        discount: 500,
        netAmount: 44000,
        profit: 6000,
        paymentMode: 'UPI',
        advancePaid: 44000,
        balance: 0,
        warrantyDays: 30,
        warrantyEndDate: addDaysISO(TODAY_ISO, 30),
        accessories: ['Box', 'Charger'],
        isExchange: false
      }
    ];

    var warrantyClaims = [
      {
        id: 'WC-01',
        billNo: 'BM-2026-003',
        imei: '355001122334906',
        customerName: 'Vikas Taneja',
        customerMobile: '9711889922',
        phoneLabel: 'Apple iPhone 12 Mini (64GB)',
        problem: 'Ear speaker aawaz kam aa rahi hai',
        claimDate: daysAgoISO(1),
        status: 'Pending'
      },
      {
        id: 'WC-02',
        billNo: 'BM-2026-004',
        imei: '866001122334905',
        customerName: 'Deepak Chauhan',
        customerMobile: '9958765432',
        phoneLabel: 'Vivo V27 Pro (128GB)',
        problem: 'Fast charging kabhi-kabhi disconnect hoti hai',
        claimDate: daysAgoISO(2),
        status: 'Repair mein hai'
      },
      {
        id: 'WC-03',
        billNo: 'BM-2026-001',
        imei: '864001122334908',
        customerName: 'Pooja Chawla',
        customerMobile: '9871234509',
        phoneLabel: 'OnePlus Nord 2T (128GB)',
        problem: 'Network SIM slot detect nahi ho raha tha (resolved)',
        claimDate: daysAgoISO(4),
        status: 'Delivered'
      }
    ];

    var settings = {
      shopName: 'Bedi Mobile World',
      address: 'Gaffar Market, Karol Bagh, New Delhi',
      shortLocation: 'Gaffar Market, Karol Bagh',
      mobile: '98110 45200',
      defaultWarrantyDays: 7,
      billFooter: 'Dhanyavaad! Bill sambhal ke rakhein, warranty ke liye bill zaroor layein.'
    };

    return {
      phones: phones,
      customers: customers,
      bills: bills,
      warrantyClaims: warrantyClaims,
      settings: settings,
      nextBillSeq: 9,
      nextPhoneSeq: 115,
      nextCustomerSeq: 7,
      nextClaimSeq: 4
    };
  }

  window.BMWData = {
    TODAY_ISO: TODAY_ISO,
    daysAgoISO: daysAgoISO,
    addDaysISO: addDaysISO,
    daysInStockFrom: daysInStockFrom,
    formatDate: formatDate,
    formatINR: formatINR,
    escapeHTML: escapeHTML,
    createInitialState: createInitialState
  };
})();
