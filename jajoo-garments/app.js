(function () {
  var D = window.JGData;
  var state = D.createInitialState();

  var ui = {
    mode: 'catalogue', // 'catalogue' | 'owner'
    ownerScreen: 'dashboard', // 'dashboard' | 'orders' | 'stock' | 'billing' | 'dispatch' | 'buyers' | 'reports'
    // Catalogue state
    catSearch: '',
    catFabric: 'All',
    catPrice: 'All',
    catSize: 'All',
    catOnlyNew: false,
    cardSelectedColor: {}, // designCode -> colour index
    cart: [], // { id, designCode, designName, colourName, colourHex, sizes: {S,M,L,XL,XXL}, rate, pieces, amount }
    checkoutSuccessOrderNo: null,
    // Owner state
    ownerSearch: '',
    orderFilter: 'All',
    billingOrderNo: 'JG-ORD-006', // default to a Packed unbilled order
    billDraft: {
      gstEnabled: true,
      transportCharges: '0',
      discount: '0',
      advancePaid: ''
    },
    lastSavedBillNo: null,
    dispatchSelectedOrderNo: 'JG-ORD-005',
    lastDispatchMessage: '',
    buyerSearch: '',
    reportPeriod: 'weekly'
  };

  var OWNER_NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'orders', label: 'Orders', icon: 'orders' },
    { id: 'stock', label: 'Stock', icon: 'stock' },
    { id: 'billing', label: 'Billing', icon: 'billing' },
    { id: 'dispatch', label: 'Dispatch', icon: 'dispatch' },
    { id: 'buyers', label: 'Buyers', icon: 'buyers' },
    { id: 'reports', label: 'Reports', icon: 'reports' }
  ];

  function getIconSVG(name) {
    var icons = {
      dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
      orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>',
      stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
      billing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>',
      dispatch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
      buyers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
    };
    return icons[name] || '';
  }

  function showToast(msg, type) {
    var box = document.getElementById('toast-container');
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    }, 3200);
  }

  function openModal(title, bodyHTML, footerHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML || '';
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function openDrawer(title, subtitle, bodyHTML) {
    document.getElementById('drawer-title').textContent = title;
    document.getElementById('drawer-subtitle').textContent = subtitle || '';
    document.getElementById('drawer-body').innerHTML = bodyHTML;
    document.getElementById('drawer-backdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  function statusPillHTML(status) {
    var map = {
      'New': 'pill-rose',
      'Packed': 'pill-amber',
      'Dispatched': 'pill-blue',
      'Delivered': 'pill-green'
    };
    return '<span class="pill ' + (map[status] || 'pill-slate') + '">' + D.escapeHTML(status) + '</span>';
  }

  function sizeBreakupString(sizesObj) {
    return D.SIZES.filter(function (s) { return (sizesObj[s] || 0) > 0; })
      .map(function (s) { return s + ':' + sizesObj[s]; })
      .join(' · ');
  }

  function designTotalStock(design) {
    return D.SIZES.reduce(function (sum, s) { return sum + (design.stock[s] || 0); }, 0);
  }

  function isDesignLowStock(design) {
    return D.SIZES.some(function (s) { return (design.stock[s] || 0) < 50; });
  }

  function getDispatchPendingOrders() {
    return state.orders.filter(function (o) {
      return o.status === 'New' || o.status === 'Packed';
    });
  }

  function findOrCreateBuyer(details) {
    var shop = (details.shopName || '').trim();
    var mob = (details.mobile || '').trim();
    var existing = state.buyers.find(function (b) {
      return b.shopName.toLowerCase() === shop.toLowerCase() || (mob && b.mobile === mob);
    });
    if (existing) {
      if (details.city) existing.city = details.city.trim();
      if (details.ownerName) existing.ownerName = details.ownerName.trim();
      if (details.gst) existing.gst = details.gst.trim();
      return existing;
    }
    var newBuyer = {
      id: 'BUY-' + String(state.nextBuyerSeq++).padStart(2, '0'),
      shopName: shop,
      ownerName: (details.ownerName || shop).trim(),
      mobile: mob,
      city: (details.city || '').trim(),
      gst: (details.gst || '').trim(),
      totalOrders: 0,
      totalValue: 0,
      totalPaid: 0,
      pendingBalance: 0,
      payments: []
    };
    state.buyers.unshift(newBuyer);
    return newBuyer;
  }

  function setMode(mode) {
    ui.mode = mode;
    closeDrawer();
    closeModal();
    document.getElementById('switch-catalogue').classList.toggle('active', mode === 'catalogue');
    document.getElementById('switch-owner').classList.toggle('active', mode === 'owner');
    document.getElementById('catalogue-root').classList.toggle('hidden', mode !== 'catalogue');
    document.getElementById('owner-root').classList.toggle('hidden', mode !== 'owner');
    renderModeBarRight();
    if (mode === 'catalogue') renderCatalogue();
    else renderOwnerPanel();
  }

  function renderModeBarRight() {
    var right = document.getElementById('mode-bar-right');
    if (ui.mode === 'catalogue') {
      var pcs = ui.cart.reduce(function (s, item) { return s + item.pieces; }, 0);
      var amt = ui.cart.reduce(function (s, item) { return s + item.amount; }, 0);
      right.innerHTML =
        '<button id="cat-cart-btn" class="btn btn-primary btn-sm" type="button">' +
        'Order List (' + ui.cart.length + ' · ' + pcs + ' pcs · ' + D.formatINR(amt) + ')' +
        '</button>';
      document.getElementById('cat-cart-btn').addEventListener('click', openOrderCartDrawer);
    } else {
      var newCount = state.orders.filter(function (o) { return o.status === 'New'; }).length;
      right.innerHTML =
        '<span class="pill pill-rose" style="background:rgba(225,29,99,0.2);color:#FDA4AF;">' + newCount + ' New Orders</span>';
    }
  }

  // ==================== PART A: BUYER CATALOGUE ====================
  function renderCatalogue() {
    renderModeBarRight();
    var root = document.getElementById('catalogue-root');
    var totalCartPcs = ui.cart.reduce(function (s, i) { return s + i.pieces; }, 0);
    var totalCartAmt = ui.cart.reduce(function (s, i) { return s + i.amount; }, 0);
    var totalReadyStock = state.designs.reduce(function (s, d) { return s + designTotalStock(d); }, 0);

    var q = ui.catSearch.trim().toLowerCase();
    var filtered = state.designs.filter(function (d) {
      if (q && !d.code.toLowerCase().includes(q) && !d.name.toLowerCase().includes(q)) return false;
      if (ui.catFabric !== 'All' && d.fabric !== ui.catFabric) return false;
      if (ui.catPrice === 'under160' && d.price >= 160) return false;
      if (ui.catPrice === '160to220' && (d.price < 160 || d.price > 220)) return false;
      if (ui.catPrice === 'above220' && d.price <= 220) return false;
      if (ui.catSize !== 'All' && (d.stock[ui.catSize] || 0) <= 0) return false;
      if (ui.catOnlyNew && d.tag !== 'New') return false;
      return true;
    });

    var successHTML = '';
    if (ui.checkoutSuccessOrderNo) {
      var ord = state.orders.find(function (o) { return o.orderNo === ui.checkoutSuccessOrderNo; });
      if (ord) {
        var waMsg = encodeURIComponent(
          'Namaste Jajoo Garments,\nMera Wholesale Order: ' + ord.orderNo +
          '\nShop: ' + ord.shopName + ', ' + ord.city +
          '\nTotal Pieces: ' + ord.totalPieces +
          '\nApprox Amount: ' + D.formatINR(ord.subtotal) +
          '\nDesigns:\n' + ord.lines.map(function (l) {
            return '- ' + l.designCode + ' (' + l.colour + '): ' + sizeBreakupString(l.sizes) + ' = ' + l.pieces + ' pcs';
          }).join('\n')
        );
        successHTML =
          '<div class="cat-container" style="margin-top:20px;">' +
          '<div class="card" style="border:2px solid var(--green);background:#F0FDF4;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">' +
          '<div>' +
          '<span class="pill pill-green" style="margin-bottom:8px;">Order Submitted: ' + D.escapeHTML(ord.orderNo) + '</span>' +
          '<h2 style="margin:4px 0;">Order mil gaya hai. Jajoo Garments jald call karke confirm karega.</h2>' +
          '<p style="margin:4px 0;color:#475569;">Shop: <strong>' + D.escapeHTML(ord.shopName + ', ' + ord.city) + '</strong> · ' + ord.totalPieces + ' pieces · Est. ' + D.formatINR(ord.subtotal) + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<a class="btn btn-whatsapp" href="https://wa.me/919811012345?text=' + waMsg + '" target="_blank" rel="noopener">WhatsApp par bhejo</a>' +
          '<button class="btn btn-primary" id="btn-goto-owner-ord" type="button">Owner Panel mein dekho</button>' +
          '<button class="btn btn-outline" id="btn-dismiss-ord-ok" type="button">Aur Designs Dekho</button>' +
          '</div></div></div></div>';
      }
    }

    var showcaseDesigns = [
      state.designs[0],
      state.designs[2],
      state.designs[3]
    ];

    root.innerHTML =
      '<div class="cat-hero">' +
      '<div class="hero-grid-bg"></div>' +
      '<div class="hero-orb-1"></div>' +
      '<div class="hero-orb-2"></div>' +
      '<div class="cat-container cat-hero-grid">' +
      '<div>' +
      '<span class="hero-eyebrow"><span class="live-dot"></span> 2026–27 Factory Lookbook · Live Stock</span>' +
      '<h1 class="hero-title">Girls\' T-Shirts, Direct Factory Rate</h1>' +
      '<p class="hero-desc">Gandhi Nagar wholesale hub · Size-wise bulk ordering (S to XXL) with instant GST billing &amp; same-day pan-India transport dispatch.</p>' +
      '<div class="hero-stats-strip">' +
      '<div class="hero-stat-pill"><div class="hero-stat-val">' + state.designs.length + ' Designs</div><div class="hero-stat-lbl">Active Collection</div></div>' +
      '<div class="hero-stat-pill"><div class="hero-stat-val">' + totalReadyStock.toLocaleString('en-IN') + '+</div><div class="hero-stat-lbl">Ready Pieces</div></div>' +
      '<div class="hero-stat-pill"><div class="hero-stat-val">₹120–₹280</div><div class="hero-stat-lbl">MOQ 50 pcs</div></div>' +
      '<div class="hero-stat-pill"><div class="hero-stat-val" style="color:#34D399;">24h</div><div class="hero-stat-lbl">Bilty Dispatch</div></div>' +
      '</div>' +
      '</div>' +
      '<div class="hero-showcase" aria-hidden="true">' +
      '<div class="showcase-stage">' +
      '<div class="showcase-tee-left">' + D.renderTShirtSVG(showcaseDesigns[1], '#3B82F6', 132) + '</div>' +
      '<div class="showcase-tee-main">' + D.renderTShirtSVG(showcaseDesigns[0], '#E11D63', 164) + '</div>' +
      '<div class="showcase-tee-right">' + D.renderTShirtSVG(showcaseDesigns[2], '#C69249', 132) + '</div>' +
      '<div class="showcase-chip">100% Cotton 180 GSM &amp; Hosiery</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      successHTML +

      '<div class="cat-container">' +
      '<div class="cat-filters-card">' +
      '<div class="search-input-wrap">' +
      '<span class="search-input-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></span>' +
      '<input id="cat-search-inp" class="form-control" type="text" placeholder="Design code (JG-101) ya naam khojein…" value="' + D.escapeHTML(ui.catSearch) + '">' +
      '</div>' +
      '<div class="filter-controls-row">' +
      '<select id="cat-fabric-sel" class="form-control" style="width:auto;">' +
      ['All', 'Cotton 180 GSM', 'Hosiery', 'Cotton Blend'].map(function (f) {
        return '<option value="' + f + '" ' + (ui.catFabric === f ? 'selected' : '') + '>Fabric: ' + f + '</option>';
      }).join('') +
      '</select>' +
      '<select id="cat-price-sel" class="form-control" style="width:auto;">' +
      '<option value="All" ' + (ui.catPrice === 'All' ? 'selected' : '') + '>Price: All</option>' +
      '<option value="under160" ' + (ui.catPrice === 'under160' ? 'selected' : '') + '>Under ₹160</option>' +
      '<option value="160to220" ' + (ui.catPrice === '160to220' ? 'selected' : '') + '>₹160 – ₹220</option>' +
      '<option value="above220" ' + (ui.catPrice === 'above220' ? 'selected' : '') + '>₹220+</option>' +
      '</select>' +
      '<select id="cat-size-sel" class="form-control" style="width:auto;">' +
      ['All', 'S', 'M', 'L', 'XL', 'XXL'].map(function (s) {
        return '<option value="' + s + '" ' + (ui.catSize === s ? 'selected' : '') + '>Size: ' + s + '</option>';
      }).join('') +
      '</select>' +
      '<button id="cat-new-toggle" class="chip-btn ' + (ui.catOnlyNew ? 'active' : '') + '" type="button">Sirf New designs</button>' +
      '<span class="field-hint" style="font-weight:600;margin-left:4px;">' + filtered.length + ' designs</span>' +
      '</div></div>' +

      (filtered.length ? (
        '<div class="design-grid">' +
        filtered.map(function (d, cardIdx) {
          var selIdx = ui.cardSelectedColor[d.code] || 0;
          var activeCol = d.colours[selIdx] || d.colours[0];
          var totalStk = designTotalStock(d);
          var low = isDesignLowStock(d);
          var tagHTML = '';
          if (d.tag === 'New') tagHTML = '<span class="design-tag-badge tag-new">New Arrival</span>';
          else if (d.tag === 'Bestseller') tagHTML = '<span class="design-tag-badge tag-bestseller">Bestseller</span>';
          else if (d.tag === 'Low Stock' || low) tagHTML = '<span class="design-tag-badge tag-low">Low Stock</span>';

          return (
            '<article class="design-card" style="animation-delay:' + (cardIdx * 35) + 'ms;">' +
            '<div class="design-visual">' +
            '<span class="design-code-badge">' + D.escapeHTML(d.code) + '</span>' +
            tagHTML +
            '<div id="svg-wrap-' + d.code + '" class="design-visual-svg">' + D.renderTShirtSVG(d, activeCol.hex, 158) + '</div>' +
            '</div>' +
            '<div class="design-card-body">' +
            '<div>' +
            '<div class="design-title">' + D.escapeHTML(d.name) + '</div>' +
            '<div class="design-meta">' + D.escapeHTML(d.fabric) + '</div>' +
            '</div>' +
            '<div class="swatch-row">' +
            d.colours.map(function (c, idx) {
              return '<button class="swatch-dot ' + (idx === selIdx ? 'active' : '') + '" style="background:' + c.hex + ';" title="' + D.escapeHTML(c.name) + '" data-card-swatch="' + d.code + ':' + idx + '" type="button"></button>';
            }).join('') +
            '<span style="font-size:11.5px;color:#64748B;margin-left:2px;font-weight:500;">' + D.escapeHTML(activeCol.name) + '</span>' +
            '</div>' +
            '<div class="size-strip">' +
            D.SIZES.map(function (sz) {
              var qSz = d.stock[sz] || 0;
              return '<span class="size-chip ' + (qSz < 50 ? 'low' : '') + '">' + sz + ' ' + qSz + '</span>';
            }).join('') +
            '</div>' +
            (low ? '<div style="font-size:12px;color:var(--red);font-weight:600;">Sirf ' + totalStk + ' piece bache</div>' : '<div style="font-size:12px;color:var(--green);font-weight:600;">Ready Stock: ' + totalStk + ' pcs</div>') +
            '<div class="design-card-foot">' +
            '<div><div style="font-size:19px;font-weight:800;color:var(--accent);line-height:1.1;">' + D.formatINR(d.price) + '<span style="font-size:11.5px;font-weight:500;color:#64748B;">/pc</span></div><div style="font-size:11px;color:#64748B;">MOQ ' + d.moq + ' pcs</div></div>' +
            '<button class="btn btn-primary btn-sm" data-order-design="' + d.code + '" type="button">Order karo</button>' +
            '</div>' +
            '</div>' +
            '</article>'
          );
        }).join('') +
        '</div>'
      ) : (
        '<div class="card" style="text-align:center;padding:42px;">' +
        '<h3>Koi design match nahi hua</h3>' +
        '<p class="field-hint">Filters clear karke dubara dekhein.</p>' +
        '</div>'
      )) +
      '</div>';

    if (document.getElementById('btn-goto-owner-ord')) {
      document.getElementById('btn-goto-owner-ord').addEventListener('click', function () {
        ui.ownerScreen = 'orders';
        setMode('owner');
      });
    }
    if (document.getElementById('btn-dismiss-ord-ok')) {
      document.getElementById('btn-dismiss-ord-ok').addEventListener('click', function () {
        ui.checkoutSuccessOrderNo = null;
        renderCatalogue();
      });
    }

    var sInp = document.getElementById('cat-search-inp');
    sInp.addEventListener('input', function () {
      ui.catSearch = sInp.value;
      renderCatalogue();
      var el = document.getElementById('cat-search-inp');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    document.getElementById('cat-fabric-sel').addEventListener('change', function (e) { ui.catFabric = e.target.value; renderCatalogue(); });
    document.getElementById('cat-price-sel').addEventListener('change', function (e) { ui.catPrice = e.target.value; renderCatalogue(); });
    document.getElementById('cat-size-sel').addEventListener('change', function (e) { ui.catSize = e.target.value; renderCatalogue(); });
    document.getElementById('cat-new-toggle').addEventListener('click', function () { ui.catOnlyNew = !ui.catOnlyNew; renderCatalogue(); });

    root.querySelectorAll('[data-card-swatch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-card-swatch').split(':');
        ui.cardSelectedColor[parts[0]] = Number(parts[1]);
        renderCatalogue();
      });
    });

    root.querySelectorAll('[data-order-design]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDesignDetailModal(btn.getAttribute('data-order-design'));
      });
    });
  }

  function openDesignDetailModal(code) {
    var d = state.designs.find(function (x) { return x.code === code; });
    if (!d) return;
    var colorIdx = ui.cardSelectedColor[d.code] || 0;
    var qty = { S: 0, M: 0, L: 0, XL: 0, XXL: 0 };

    function computeTotals() {
      var pcs = D.SIZES.reduce(function (s, sz) { return s + (Number(qty[sz]) || 0); }, 0);
      return { pcs: pcs, amt: pcs * d.price };
    }

    var activeCol = d.colours[colorIdx] || d.colours[0];

    var body =
      '<div style="display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:start;">' +
      '<div style="background:#FFF1F2;border-radius:14px;padding:16px;text-align:center;">' +
      '<div id="modal-tshirt-svg">' + D.renderTShirtSVG(d, activeCol.hex, 150) + '</div>' +
      '<div style="font-weight:700;margin-top:6px;">' + D.escapeHTML(d.code) + '</div>' +
      '<div style="font-size:12.5px;color:#64748B;">' + D.escapeHTML(d.fabric) + '</div>' +
      '<div style="font-size:18px;font-weight:800;color:var(--accent);margin-top:4px;">' + D.formatINR(d.price) + '/pc</div>' +
      '</div>' +

      '<div>' +
      '<div style="font-weight:700;margin-bottom:6px;">Colour Chunein: <span id="modal-color-name">' + D.escapeHTML(activeCol.name) + '</span></div>' +
      '<div class="swatch-row" style="margin-bottom:14px;">' +
      d.colours.map(function (c, idx) {
        return '<button class="swatch-dot lg ' + (idx === colorIdx ? 'active' : '') + '" style="background:' + c.hex + ';" data-m-swatch="' + idx + '" type="button" title="' + D.escapeHTML(c.name) + '"></button>';
      }).join('') +
      '</div>' +

      '<div style="font-weight:700;margin-bottom:6px;">Size-wise Quantity (MOQ ' + d.moq + ' pcs)</div>' +
      '<table><thead><tr><th>Size</th><th>Stock</th><th>Order Qty</th></tr></thead><tbody>' +
      D.SIZES.map(function (sz) {
        var stk = d.stock[sz] || 0;
        return (
          '<tr>' +
          '<td><strong>' + sz + '</strong></td>' +
          '<td><span class="' + (stk < 50 ? 'stock-low-cell' : '') + '">' + stk + ' pcs</span></td>' +
          '<td>' +
          '<div class="stepper">' +
          '<button class="stepper-btn" data-step-dec="' + sz + '" type="button">−</button>' +
          '<input class="stepper-input" id="qty-inp-' + sz + '" data-qty-sz="' + sz + '" type="number" min="0" max="' + stk + '" value="0">' +
          '<button class="stepper-btn" data-step-inc="' + sz + '" type="button">+</button>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table>' +
      '</div>' +
      '</div>' +

      '<div id="modal-moq-warn" class="alert alert-amber hidden" style="margin-top:14px;"></div>' +
      '<div style="margin-top:14px;padding:12px 14px;background:#F8FAFC;border-radius:12px;display:flex;justify-content:space-between;align-items:center;">' +
      '<div>Total Pieces: <strong id="modal-total-pcs">0</strong></div>' +
      '<div>Total Amount: <strong id="modal-total-amt" style="color:var(--accent);font-size:16px;">₹0</strong></div>' +
      '</div>';

    var footer =
      '<button class="btn btn-outline" id="m-design-cancel" type="button">Cancel</button>' +
      '<button class="btn btn-primary" id="btn-add-to-cart" type="button">Order list mein add karo</button>';

    openModal(d.code + ' — ' + d.name, body, footer);

    function refreshLiveTotals() {
      var t = computeTotals();
      document.getElementById('modal-total-pcs').textContent = String(t.pcs);
      document.getElementById('modal-total-amt').textContent = D.formatINR(t.amt);
      var warn = document.getElementById('modal-moq-warn');
      if (t.pcs > 0 && t.pcs < d.moq) {
        warn.textContent = 'Minimum order ' + d.moq + ' piece hai, abhi ' + t.pcs + ' hai';
        warn.classList.remove('hidden');
      } else {
        warn.classList.add('hidden');
      }
    }

    document.querySelectorAll('[data-m-swatch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        colorIdx = Number(btn.getAttribute('data-m-swatch'));
        activeCol = d.colours[colorIdx];
        document.querySelectorAll('[data-m-swatch]').forEach(function (b, i) {
          b.classList.toggle('active', i === colorIdx);
        });
        document.getElementById('modal-color-name').textContent = activeCol.name;
        document.getElementById('modal-tshirt-svg').innerHTML = D.renderTShirtSVG(d, activeCol.hex, 150);
      });
    });

    D.SIZES.forEach(function (sz) {
      var inp = document.getElementById('qty-inp-' + sz);
      inp.addEventListener('input', function () {
        var val = Math.max(0, Math.min(d.stock[sz] || 0, Math.floor(Number(inp.value) || 0)));
        qty[sz] = val;
        refreshLiveTotals();
      });
    });

    document.querySelectorAll('[data-step-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sz = btn.getAttribute('data-step-inc');
        var next = Math.min(d.stock[sz] || 0, (qty[sz] || 0) + 10);
        qty[sz] = next;
        document.getElementById('qty-inp-' + sz).value = String(next);
        refreshLiveTotals();
      });
    });

    document.querySelectorAll('[data-step-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sz = btn.getAttribute('data-step-dec');
        var next = Math.max(0, (qty[sz] || 0) - 10);
        qty[sz] = next;
        document.getElementById('qty-inp-' + sz).value = String(next);
        refreshLiveTotals();
      });
    });

    document.getElementById('m-design-cancel').addEventListener('click', closeModal);
    document.getElementById('btn-add-to-cart').addEventListener('click', function () {
      var t = computeTotals();
      if (t.pcs === 0) {
        showToast('Kam se kam ek size mein quantity daalein', 'error');
        return;
      }
      if (t.pcs < d.moq) {
        showToast('Minimum order ' + d.moq + ' piece hai, abhi ' + t.pcs + ' hai', 'error');
        return;
      }
      ui.cart.push({
        id: 'CART-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        designCode: d.code,
        designName: d.name,
        colourName: activeCol.name,
        colourHex: activeCol.hex,
        sizes: Object.assign({}, qty),
        rate: d.price,
        pieces: t.pcs,
        amount: t.amt
      });
      closeModal();
      showToast(d.code + ' (' + t.pcs + ' pcs) order list mein add ho gaya', 'success');
      renderCatalogue();
    });
  }

  function openOrderCartDrawer() {
    var totalPcs = ui.cart.reduce(function (s, i) { return s + i.pieces; }, 0);
    var totalAmt = ui.cart.reduce(function (s, i) { return s + i.amount; }, 0);

    var itemsHTML = ui.cart.length ? ui.cart.map(function (item) {
      return (
        '<div class="card" style="padding:12px 14px;margin-bottom:10px;box-shadow:none;">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
        '<div><strong>' + D.escapeHTML(item.designCode + ' — ' + item.designName) + '</strong>' +
        '<div style="font-size:12px;color:#64748B;">Colour: ' + D.escapeHTML(item.colourName) + ' · Rate: ' + D.formatINR(item.rate) + '/pc</div>' +
        '<div style="font-size:12.5px;margin-top:4px;font-weight:600;">Sizes: ' + D.escapeHTML(sizeBreakupString(item.sizes)) + '</div>' +
        '</div>' +
        '<div style="text-align:right;">' +
        '<div style="font-weight:800;color:var(--accent);">' + D.formatINR(item.amount) + '</div>' +
        '<div style="font-size:12px;color:#64748B;">' + item.pieces + ' pcs</div>' +
        '<button class="btn btn-sm btn-danger-soft" style="margin-top:6px;" data-cart-rem="' + item.id + '" type="button">Remove</button>' +
        '</div></div></div>'
      );
    }).join('') : '<div class="card" style="text-align:center;padding:30px;box-shadow:none;color:#64748B;">Order list khali hai. Catalogue se designs add karein.</div>';

    var body =
      itemsHTML +
      (ui.cart.length ? (
        '<div class="card" style="background:#FFF1F2;border-color:#FECDD3;box-shadow:none;margin:14px 0;">' +
        '<div style="display:flex;justify-content:space-between;font-weight:700;"><span>Grand Total Pieces:</span><span>' + totalPcs + ' pcs</span></div>' +
        '<div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px;margin-top:4px;"><span>Estimated Total:</span><span style="color:var(--accent);">' + D.formatINR(totalAmt) + '</span></div>' +
        '</div>' +
        '<form id="checkout-enquiry-form" novalidate>' +
        '<div class="form-section-title">Buyer Enquiry Form</div>' +
        '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label" for="chk-shop">Shop Name *</label><input id="chk-shop" class="form-control" type="text" placeholder="e.g. Sharma Garments"><div id="chk-shop-err" class="field-error"></div></div>' +
        '<div class="form-group"><label class="form-label" for="chk-owner">Owner Name *</label><input id="chk-owner" class="form-control" type="text" placeholder="e.g. Rajesh Sharma"><div id="chk-owner-err" class="field-error"></div></div>' +
        '<div class="form-group"><label class="form-label" for="chk-mobile">Mobile (10 Digits) *</label><input id="chk-mobile" class="form-control" type="tel" maxlength="10" placeholder="98XXXXXXXX"><div id="chk-mobile-err" class="field-error"></div></div>' +
        '<div class="form-group"><label class="form-label" for="chk-city">Delivery City *</label><input id="chk-city" class="form-control" type="text" placeholder="e.g. Lucknow"><div id="chk-city-err" class="field-error"></div></div>' +
        '<div class="form-group"><label class="form-label" for="chk-gst">GST Number (Optional)</label><input id="chk-gst" class="form-control" type="text" placeholder="Optional"></div>' +
        '<div class="form-group full"><label class="form-label" for="chk-note">Note / Transport Preference</label><textarea id="chk-note" class="form-control" rows="2" placeholder="Koi special instruction..."></textarea></div>' +
        '</div>' +
        '<button class="btn btn-primary" style="width:100%;margin-top:14px;" type="submit">Wholesale Order Submit Karo</button>' +
        '</form>'
      ) : '');

    openDrawer('Wholesale Order List', ui.cart.length + ' designs selected', body);

    document.querySelectorAll('[data-cart-rem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-cart-rem');
        ui.cart = ui.cart.filter(function (c) { return c.id !== cid; });
        openOrderCartDrawer();
        renderCatalogue();
      });
    });

    var form = document.getElementById('checkout-enquiry-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var shop = document.getElementById('chk-shop').value.trim();
        var owner = document.getElementById('chk-owner').value.trim();
        var mob = document.getElementById('chk-mobile').value.trim();
        var city = document.getElementById('chk-city').value.trim();
        var gst = document.getElementById('chk-gst').value.trim();
        var note = document.getElementById('chk-note').value.trim();

        var ok = true;
        function err(id, msg) {
          var el = document.getElementById(id);
          var er = document.getElementById(id + '-err');
          if (el) el.classList.toggle('invalid', !!msg);
          if (er) er.textContent = msg || '';
        }
        if (!shop) { err('chk-shop', 'Shop ka naam likhein'); ok = false; } else err('chk-shop', '');
        if (!owner) { err('chk-owner', 'Owner ka naam likhein'); ok = false; } else err('chk-owner', '');
        if (!/^\d{10}$/.test(mob)) { err('chk-mobile', 'Mobile number 10 digit ka hona chahiye'); ok = false; } else err('chk-mobile', '');
        if (!city) { err('chk-city', 'Delivery city likhein'); ok = false; } else err('chk-city', '');

        if (!ok) {
          showToast('Form details check karein', 'error');
          return;
        }

        var buyer = findOrCreateBuyer({ shopName: shop, ownerName: owner, mobile: mob, city: city, gst: gst });
        buyer.totalOrders += 1;

        var subtotal = ui.cart.reduce(function (s, i) { return s + i.amount; }, 0);
        var pcs = ui.cart.reduce(function (s, i) { return s + i.pieces; }, 0);
        var orderNo = 'JG-ORD-' + String(state.nextOrderSeq++).padStart(3, '0');

        var newOrder = {
          orderNo: orderNo,
          buyerId: buyer.id,
          shopName: buyer.shopName,
          ownerName: buyer.ownerName,
          city: buyer.city,
          mobile: buyer.mobile,
          gst: buyer.gst,
          orderDate: D.TODAY_ISO,
          status: 'New',
          billed: false,
          billNo: '',
          gstEnabled: true,
          transportCharges: 0,
          discount: 0,
          lines: ui.cart.map(function (c) {
            return {
              designCode: c.designCode,
              designName: c.designName,
              colour: c.colourName,
              sizes: Object.assign({}, c.sizes),
              rate: c.rate,
              pieces: c.pieces,
              amount: c.amount
            };
          }),
          totalPieces: pcs,
          subtotal: subtotal,
          gstAmount: Math.round(subtotal * 0.05),
          totalAmount: subtotal + Math.round(subtotal * 0.05),
          advancePaid: 0,
          balance: subtotal + Math.round(subtotal * 0.05),
          note: note
        };

        state.orders.unshift(newOrder);
        ui.cart = [];
        ui.checkoutSuccessOrderNo = orderNo;
        closeDrawer();
        showToast('Order ' + orderNo + ' submit ho gaya!', 'success');
        renderCatalogue();
      });
    }
  }

  // ==================== PART B: OWNER PANEL ====================
  function renderOwnerNavigation() {
    document.getElementById('owner-date-label').textContent = D.formatDate(D.TODAY_ISO);
    var newOrders = state.orders.filter(function (o) { return o.status === 'New'; }).length;
    var pendingDispatch = getDispatchPendingOrders().length;

    var nav = document.getElementById('owner-nav');
    nav.innerHTML = OWNER_NAV.map(function (item) {
      var badge = '';
      if (item.id === 'orders' && newOrders > 0) badge = '<span class="nav-badge">' + newOrders + ' New</span>';
      if (item.id === 'dispatch' && pendingDispatch > 0) badge = '<span class="nav-badge">' + pendingDispatch + '</span>';
      return (
        '<button class="nav-item ' + (ui.ownerScreen === item.id ? 'active' : '') + '" data-onav="' + item.id + '" type="button">' +
        getIconSVG(item.icon) +
        '<span>' + item.label + '</span>' +
        badge +
        '</button>'
      );
    }).join('');

    nav.querySelectorAll('[data-onav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.ownerScreen = btn.getAttribute('data-onav');
        renderOwnerPanel();
      });
    });

    var mNav = document.getElementById('owner-mobile-nav');
    mNav.innerHTML = OWNER_NAV.map(function (item) {
      return (
        '<button class="owner-mnav-btn ' + (ui.ownerScreen === item.id ? 'active' : '') + '" data-omnav="' + item.id + '" type="button">' +
        getIconSVG(item.icon) +
        '<span>' + item.label + '</span>' +
        '</button>'
      );
    }).join('');
    mNav.querySelectorAll('[data-omnav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.ownerScreen = btn.getAttribute('data-omnav');
        renderOwnerPanel();
      });
    });
  }

  function renderOwnerPanel() {
    renderModeBarRight();
    renderOwnerNavigation();
    var container = document.getElementById('owner-screen-container');
    var s = ui.ownerScreen;
    if (s === 'dashboard') renderOwnerDashboard(container);
    else if (s === 'orders') renderOwnerOrders(container);
    else if (s === 'stock') renderOwnerStock(container);
    else if (s === 'billing') renderOwnerBilling(container);
    else if (s === 'dispatch') renderOwnerDispatch(container);
    else if (s === 'buyers') renderOwnerBuyers(container);
    else if (s === 'reports') renderOwnerReports(container);
  }

  // 5. OWNER DASHBOARD
  function renderOwnerDashboard(container) {
    var todayOrders = state.orders.filter(function (o) { return o.orderDate === D.TODAY_ISO; });
    var todaySale = todayOrders.reduce(function (s, o) { return s + o.totalAmount; }, 0);
    var todayPcs = todayOrders.reduce(function (s, o) { return s + o.totalPieces; }, 0);

    var pendingOrders = getDispatchPendingOrders();
    var pendingAmt = pendingOrders.reduce(function (s, o) { return s + o.totalAmount; }, 0);

    var totalUdhaar = state.buyers.reduce(function (s, b) { return s + b.pendingBalance; }, 0);
    var lowStockCount = state.designs.filter(isDesignLowStock).length;

    // 7-day chart
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var iso = D.daysAgoISO(i);
      var amt = state.orders.filter(function (o) { return o.orderDate === iso; })
        .reduce(function (s, o) { return s + o.totalAmount; }, 0);
      days.push({ label: i === 0 ? 'Aaj' : D.formatDate(iso).slice(0, 6), amt: amt });
    }
    var maxBar = Math.max.apply(null, days.map(function (d) { return d.amt; }).concat([1]));

    // Top 5 designs by pieces sold
    var designSoldMap = {};
    state.orders.forEach(function (o) {
      o.lines.forEach(function (l) {
        if (!designSoldMap[l.designCode]) {
          designSoldMap[l.designCode] = { code: l.designCode, name: l.designName, pcs: 0, amt: 0 };
        }
        designSoldMap[l.designCode].pcs += l.pieces;
        designSoldMap[l.designCode].amt += l.amount;
      });
    });
    var topDesigns = Object.keys(designSoldMap).map(function (k) { return designSoldMap[k]; })
      .sort(function (a, b) { return b.pcs - a.pcs; }).slice(0, 5);

    var recentOrders = state.orders.slice(0, 6);

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Owner Dashboard</h1><p class="page-subtitle">Jajoo Garments — Live orders, stock, dispatch &amp; udhaar</p></div>' +
      '</div>' +

      '<div class="kpi-grid-5">' +
      '<div class="kpi-card"><div class="kpi-label">Aaj ke Orders</div><div class="kpi-value">' + todayOrders.length + '</div><div class="kpi-sub">' + todayPcs + ' total pieces</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Aaj ki Sale</div><div class="kpi-value" style="color:var(--accent);">' + D.formatINR(todaySale) + '</div><div class="kpi-sub">Today\'s order value</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Dispatch Pending</div><div class="kpi-value" id="kpi-dispatch-pending" style="color:var(--amber);">' + pendingOrders.length + '</div><div class="kpi-sub">' + D.formatINR(pendingAmt) + ' value</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Total Udhaar</div><div class="kpi-value" style="color:var(--red);">' + D.formatINR(totalUdhaar) + '</div><div class="kpi-sub">Across ' + state.buyers.length + ' buyers</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Low Stock Designs</div><div class="kpi-value">' + lowStockCount + '</div><div class="kpi-sub">Sizes below 50 pcs</div></div>' +
      '</div>' +

      '<div class="grid-dash">' +
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Last 7 din sale</h3><span class="field-hint">Order value (₹)</span></div>' +
      '<div class="bar-chart">' +
      days.map(function (d) {
        var h = Math.round((d.amt / maxBar) * 100);
        return (
          '<div class="bar-col">' +
          '<div class="bar-val">' + (d.amt > 0 ? D.formatINR(d.amt) : '₹0') + '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="height:' + Math.max(4, h) + '%"></div></div>' +
          '<div class="bar-label">' + d.label + '</div>' +
          '</div>'
        );
      }).join('') +
      '</div></div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Sabse zyada bikne wale designs</h3></div>' +
      topDesigns.map(function (td, idx) {
        return (
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #F1F5F9;">' +
          '<div><strong>#' + (idx + 1) + ' ' + D.escapeHTML(td.code) + '</strong> · ' + D.escapeHTML(td.name) + '</div>' +
          '<div style="text-align:right;"><strong>' + td.pcs + ' pcs</strong><div style="font-size:11.5px;color:#64748B;">' + D.formatINR(td.amt) + '</div></div>' +
          '</div>'
        );
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Recent Orders</h3><button class="btn btn-sm btn-outline" id="dash-all-orders" type="button">Sabhi Orders dekho</button></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Order No</th><th>Buyer &amp; City</th><th>Pieces</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>' +
      recentOrders.map(function (o) {
        return (
          '<tr class="clickable-row" data-open-order="' + o.orderNo + '">' +
          '<td><strong>' + D.escapeHTML(o.orderNo) + '</strong></td>' +
          '<td>' + D.escapeHTML(o.shopName) + ' <span style="color:#64748B;">(' + D.escapeHTML(o.city) + ')</span></td>' +
          '<td>' + o.totalPieces + ' pcs</td>' +
          '<td><strong>' + D.formatINR(o.totalAmount) + '</strong></td>' +
          '<td>' + statusPillHTML(o.status) + '</td>' +
          '<td>' + D.formatDate(o.orderDate) + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    document.getElementById('dash-all-orders').addEventListener('click', function () {
      ui.ownerScreen = 'orders';
      renderOwnerPanel();
    });

    container.querySelectorAll('[data-open-order]').forEach(function (r) {
      r.addEventListener('click', function () {
        openOrderDetailDrawer(r.getAttribute('data-open-order'));
      });
    });
  }

  // 6. ORDERS
  function renderOwnerOrders(container) {
    var tabs = ['All', 'New', 'Packed', 'Dispatched', 'Delivered'];
    var q = ui.ownerSearch.trim().toLowerCase();

    var list = state.orders.filter(function (o) {
      if (ui.orderFilter !== 'All' && o.status !== ui.orderFilter) return false;
      if (q) {
        return (
          o.orderNo.toLowerCase().includes(q) ||
          o.shopName.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q) ||
          o.lines.some(function (l) { return l.designCode.toLowerCase().includes(q); })
        );
      }
      return true;
    });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Orders Management</h1><p class="page-subtitle">Order par click karke Pack, Bill aur Dispatch karein</p></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
      '<div class="chips-row">' +
      tabs.map(function (t) {
        var cnt = t === 'All' ? state.orders.length : state.orders.filter(function (o) { return o.status === t; }).length;
        return '<button class="chip-btn ' + (ui.orderFilter === t ? 'active' : '') + '" data-ord-tab="' + t + '" type="button">' + t + ' (' + cnt + ')</button>';
      }).join('') +
      '</div></div>' +

      '<div class="card"><div class="table-wrap">' +
      '<table><thead><tr><th>Order No</th><th>Buyer + City</th><th>Designs</th><th>Pieces</th><th>Amount</th><th>Advance</th><th>Balance</th><th>Date</th><th>Status</th></tr></thead><tbody>' +
      (list.length ? list.map(function (o) {
        return (
          '<tr class="clickable-row" data-ord-row="' + o.orderNo + '">' +
          '<td><strong>' + D.escapeHTML(o.orderNo) + '</strong>' + (o.billed ? '<div style="font-size:11px;color:var(--green);font-weight:700;">Billed</div>' : '') + '</td>' +
          '<td><strong>' + D.escapeHTML(o.shopName) + '</strong><div style="font-size:12px;color:#64748B;">' + D.escapeHTML(o.city) + '</div></td>' +
          '<td>' + o.lines.length + ' (' + D.escapeHTML(o.lines.map(function (l) { return l.designCode; }).join(', ')) + ')</td>' +
          '<td>' + o.totalPieces + '</td>' +
          '<td><strong>' + D.formatINR(o.totalAmount) + '</strong></td>' +
          '<td>' + D.formatINR(o.advancePaid) + '</td>' +
          '<td style="color:' + (o.balance > 0 ? 'var(--red)' : 'var(--green)') + ';font-weight:700;">' + D.formatINR(o.balance) + '</td>' +
          '<td>' + D.formatDate(o.orderDate) + '</td>' +
          '<td>' + statusPillHTML(o.status) + '</td>' +
          '</tr>'
        );
      }).join('') : '<tr><td colspan="9" style="text-align:center;color:#64748B;">Koi order nahi mila.</td></tr>') +
      '</tbody></table></div></div>';

    container.querySelectorAll('[data-ord-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        ui.orderFilter = b.getAttribute('data-ord-tab');
        renderOwnerOrders(container);
      });
    });

    container.querySelectorAll('[data-ord-row]').forEach(function (row) {
      row.addEventListener('click', function () {
        openOrderDetailDrawer(row.getAttribute('data-ord-row'));
      });
    });
  }

  function openOrderDetailDrawer(orderNo) {
    var o = state.orders.find(function (x) { return x.orderNo === orderNo; });
    if (!o) return;

    var waText = encodeURIComponent(
      'Namaste ' + o.ownerName + ' ji (' + o.shopName + '),\nAapka order ' + o.orderNo + ' (' + o.totalPieces + ' pcs, ' + D.formatINR(o.totalAmount) + ') abhi "' + o.status + '" status mein hai.\n— Jajoo Garments, Gandhi Nagar'
    );

    var body =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      statusPillHTML(o.status) +
      '<span class="field-hint">Date: ' + D.formatDate(o.orderDate) + '</span>' +
      '</div>' +

      '<div class="card" style="background:#F8FAFC;box-shadow:none;padding:14px;margin-bottom:14px;">' +
      '<div><strong>' + D.escapeHTML(o.shopName) + '</strong> (' + D.escapeHTML(o.city) + ')</div>' +
      '<div style="font-size:12.5px;color:#64748B;">Owner: ' + D.escapeHTML(o.ownerName) + ' · Mob: ' + D.escapeHTML(o.mobile) + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;">' +
      '<a class="btn btn-sm btn-outline" href="tel:' + D.escapeHTML(o.mobile) + '">Call Buyer</a>' +
      '<a class="btn btn-sm btn-whatsapp" href="https://wa.me/91' + D.escapeHTML(o.mobile) + '?text=' + waText + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '</div></div>' +

      '<div class="form-section-title">Size-wise Order Lines</div>' +
      o.lines.map(function (l) {
        return (
          '<div style="padding:10px 0;border-bottom:1px solid #F1F5F9;">' +
          '<div style="display:flex;justify-content:space-between;"><strong>' + D.escapeHTML(l.designCode + ' — ' + l.designName) + '</strong><strong>' + D.formatINR(l.amount) + '</strong></div>' +
          '<div style="font-size:12px;color:#64748B;">Colour: ' + D.escapeHTML(l.colour) + ' · Rate: ' + D.formatINR(l.rate) + ' · ' + l.pieces + ' pcs</div>' +
          '<div style="font-size:12.5px;font-weight:600;margin-top:3px;">' + D.escapeHTML(sizeBreakupString(l.sizes)) + '</div>' +
          '</div>'
        );
      }).join('') +

      '<div style="margin:14px 0;display:flex;justify-content:space-between;font-weight:700;">' +
      '<span>Total: ' + D.formatINR(o.totalAmount) + '</span>' +
      '<span style="color:var(--green);">Adv: ' + D.formatINR(o.advancePaid) + '</span>' +
      '<span style="color:var(--red);">Bal: ' + D.formatINR(o.balance) + '</span>' +
      '</div>' +

      '<div class="form-section-title">Order Actions</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">' +
      (o.status === 'New' ? '<button class="btn btn-primary btn-sm" id="ord-act-pack" type="button">Packed karo</button>' : '') +
      (!o.billed ? '<button class="btn btn-primary btn-sm" id="ord-act-bill" type="button">Bill banao</button>' : '<span class="pill pill-green">Billed: ' + D.escapeHTML(o.billNo) + '</span>') +
      (o.status === 'Packed' ? '<button class="btn btn-outline btn-sm" id="ord-act-dispatch" type="button">Dispatch karo</button>' : '') +
      (o.status === 'Dispatched' ? '<button class="btn btn-success btn-sm" id="ord-act-deliver" type="button">Delivered mark karo</button>' : '') +
      '</div>' +

      '<div class="form-section-title">Advance Payment Entry</div>' +
      '<div style="display:flex;gap:8px;align-items:center;">' +
      '<input id="ord-adv-inp" class="form-control" style="max-width:160px;" type="number" min="1" placeholder="Amount ₹">' +
      '<button class="btn btn-success btn-sm" id="ord-adv-save" type="button">Advance Jama Karo</button>' +
      '</div>';

    openDrawer('Order ' + o.orderNo, o.totalPieces + ' total pieces', body);

    var packBtn = document.getElementById('ord-act-pack');
    if (packBtn) {
      packBtn.addEventListener('click', function () {
        o.status = 'Packed';
        showToast('Order ' + o.orderNo + ' Packed mark ho gaya!', 'success');
        openOrderDetailDrawer(o.orderNo);
        renderOwnerPanel();
      });
    }

    var billBtn = document.getElementById('ord-act-bill');
    if (billBtn) {
      billBtn.addEventListener('click', function () {
        if (o.status === 'New') o.status = 'Packed';
        ui.billingOrderNo = o.orderNo;
        ui.billDraft = { gstEnabled: true, transportCharges: '0', discount: '0', advancePaid: String(o.advancePaid || 0) };
        ui.lastSavedBillNo = null;
        closeDrawer();
        ui.ownerScreen = 'billing';
        renderOwnerPanel();
      });
    }

    var dispBtn = document.getElementById('ord-act-dispatch');
    if (dispBtn) {
      dispBtn.addEventListener('click', function () {
        ui.dispatchSelectedOrderNo = o.orderNo;
        closeDrawer();
        ui.ownerScreen = 'dispatch';
        renderOwnerPanel();
      });
    }

    var delivBtn = document.getElementById('ord-act-deliver');
    if (delivBtn) {
      delivBtn.addEventListener('click', function () {
        o.status = 'Delivered';
        var dsp = state.dispatches.find(function (d) { return d.orderNo === o.orderNo; });
        if (dsp) dsp.status = 'Delivered';
        showToast('Order ' + o.orderNo + ' Delivered mark ho gaya!', 'success');
        openOrderDetailDrawer(o.orderNo);
        renderOwnerPanel();
      });
    }

    document.getElementById('ord-adv-save').addEventListener('click', function () {
      var amt = Number(document.getElementById('ord-adv-inp').value);
      if (!amt || amt <= 0) {
        showToast('Sahi advance amount daalein', 'error');
        return;
      }
      o.advancePaid += amt;
      o.balance = Math.max(0, o.totalAmount - o.advancePaid);
      var buyer = state.buyers.find(function (b) { return b.id === o.buyerId; });
      if (buyer) {
        buyer.totalPaid += amt;
        buyer.pendingBalance = Math.max(0, buyer.totalValue - buyer.totalPaid);
        buyer.payments.unshift({ date: D.TODAY_ISO, amount: amt, mode: 'UPI', note: 'Advance for ' + o.orderNo });
      }
      showToast(D.formatINR(amt) + ' advance jama ho gaya!', 'success');
      openOrderDetailDrawer(o.orderNo);
      renderOwnerPanel();
    });
  }

  // 7. STOCK
  function renderOwnerStock(container) {
    var totalStockVal = state.designs.reduce(function (sum, d) {
      return sum + designTotalStock(d) * d.price;
    }, 0);
    var totalPcs = state.designs.reduce(function (sum, d) {
      return sum + designTotalStock(d);
    }, 0);

    var q = ui.ownerSearch.trim().toLowerCase();
    var filtered = state.designs.filter(function (d) {
      if (!q) return true;
      return d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q);
    });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Size-wise Stock</h1><p class="page-subtitle">Red cells (&lt; 50 pcs) low stock dikhate hain</p></div>' +
      '<div style="display:flex;align-items:center;gap:12px;">' +
      '<div class="pill pill-rose" style="font-size:13px;padding:7px 14px;">Stock Value: <strong>' + D.formatINR(totalStockVal) + '</strong> (' + totalPcs + ' pcs)</div>' +
      '<button class="btn btn-primary" id="btn-open-add-stock" type="button">+ Stock add karo</button>' +
      '</div>' +
      '</div>' +

      '<div class="card"><div class="table-wrap">' +
      '<table><thead><tr><th>Design</th><th>Rate</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>XXL</th><th>Total Pcs</th><th>Value</th></tr></thead><tbody>' +
      filtered.map(function (d) {
        var tot = designTotalStock(d);
        return (
          '<tr>' +
          '<td><strong>' + D.escapeHTML(d.code) + '</strong> — ' + D.escapeHTML(d.name) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(d.fabric) + '</div></td>' +
          '<td>' + D.formatINR(d.price) + '</td>' +
          D.SIZES.map(function (sz) {
            var v = d.stock[sz] || 0;
            return '<td><span class="' + (v < 50 ? 'stock-low-cell' : '') + '">' + v + '</span></td>';
          }).join('') +
          '<td><strong>' + tot + '</strong></td>' +
          '<td><strong>' + D.formatINR(tot * d.price) + '</strong></td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    document.getElementById('btn-open-add-stock').addEventListener('click', openAddStockModal);
  }

  function openAddStockModal() {
    var body =
      '<div class="form-group" style="margin-bottom:12px;">' +
      '<label class="form-label" for="stk-design-sel">Design Select Karein</label>' +
      '<select id="stk-design-sel" class="form-control">' +
      state.designs.map(function (d) {
        return '<option value="' + d.code + '">' + D.escapeHTML(d.code + ' — ' + d.name) + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-grid">' +
      D.SIZES.map(function (sz) {
        return '<div class="form-group"><label class="form-label" for="stk-add-' + sz + '">Size ' + sz + ' Add Qty</label><input id="stk-add-' + sz + '" class="form-control" type="number" min="0" value="0"></div>';
      }).join('') +
      '</div>';

    openModal(
      'Stock Add Karo (Production Entry)',
      body,
      '<button class="btn btn-outline" id="stk-cancel" type="button">Cancel</button><button class="btn btn-primary" id="stk-save" type="button">Add to Stock</button>'
    );

    document.getElementById('stk-cancel').addEventListener('click', closeModal);
    document.getElementById('stk-save').addEventListener('click', function () {
      var code = document.getElementById('stk-design-sel').value;
      var design = state.designs.find(function (d) { return d.code === code; });
      if (!design) return;
      var added = 0;
      D.SIZES.forEach(function (sz) {
        var val = Math.max(0, Math.floor(Number(document.getElementById('stk-add-' + sz).value) || 0));
        design.stock[sz] += val;
        added += val;
      });
      if (added === 0) {
        showToast('Kam se kam ek size mein quantity daalein', 'error');
        return;
      }
      closeModal();
      showToast(code + ' mein ' + added + ' pieces add ho gaye!', 'success');
      renderOwnerPanel();
    });
  }

  // 8. BILLING
  function renderOwnerBilling(container) {
    var billableOrders = state.orders.filter(function (o) {
      return !o.billed && (o.status === 'Packed' || o.status === 'New');
    });

    var activeOrd = state.orders.find(function (o) { return o.orderNo === ui.billingOrderNo; })
      || billableOrders[0] || null;
    if (activeOrd && ui.billingOrderNo !== activeOrd.orderNo) {
      ui.billingOrderNo = activeOrd.orderNo;
      ui.billDraft.advancePaid = String(activeOrd.advancePaid || 0);
    }

    var bd = ui.billDraft;
    var subtotal = activeOrd ? activeOrd.subtotal : 0;
    var transport = Math.max(0, Number(bd.transportCharges) || 0);
    var discount = Math.max(0, Number(bd.discount) || 0);
    var taxable = Math.max(0, subtotal - discount);
    var gstTotal = bd.gstEnabled ? Math.round(taxable * 0.05) : 0;
    var cgst = Math.round(gstTotal / 2);
    var sgst = gstTotal - cgst;
    var grandTotal = taxable + gstTotal + transport;
    var adv = Math.max(0, Number(bd.advancePaid) || 0);
    var balancePayable = Math.max(0, grandTotal - adv);
    var billNo = activeOrd && activeOrd.billed ? activeOrd.billNo : ('JG-INV-2026-' + String(state.nextBillSeq).padStart(3, '0'));

    function buildInvoiceHTML() {
      if (!activeOrd) return '<div style="color:#64748B;text-align:center;padding:30px;">Koi unbilled order select karein.</div>';
      return (
        '<div class="bill-paper">' +
        '<div class="bill-header">' +
        '<div style="font-size:20px;font-weight:800;">Jajoo Garments</div>' +
        '<div style="font-size:12px;color:#475569;">Main Road, Gandhi Nagar, Delhi - 110031</div>' +
        '<div style="font-size:12px;color:#475569;">GSTIN: 07AAACJ1234F1Z5 · Ph: 98110 12345</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:12px;">' +
        '<div><strong>Bill No:</strong> ' + D.escapeHTML(billNo) + '<br><strong>Order:</strong> ' + D.escapeHTML(activeOrd.orderNo) + '<br><strong>Date:</strong> ' + D.formatDate(D.TODAY_ISO) + '</div>' +
        '<div style="text-align:right;"><strong>Billed To:</strong> ' + D.escapeHTML(activeOrd.shopName) + '<br>' + D.escapeHTML(activeOrd.city) + ' · Mob: ' + D.escapeHTML(activeOrd.mobile) +
        (activeOrd.gst ? '<br>GSTIN: ' + D.escapeHTML(activeOrd.gst) : '') + '</div>' +
        '</div>' +
        '<table><thead><tr><th>Design &amp; Sizes</th><th>Pcs</th><th>Rate</th><th style="text-align:right;">Amount</th></tr></thead><tbody>' +
        activeOrd.lines.map(function (l) {
          return (
            '<tr>' +
            '<td><strong>' + D.escapeHTML(l.designCode + ' — ' + l.designName) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(l.colour + ' | ' + sizeBreakupString(l.sizes)) + '</div></td>' +
            '<td>' + l.pieces + '</td>' +
            '<td>' + D.formatINR(l.rate) + '</td>' +
            '<td style="text-align:right;font-weight:700;">' + D.formatINR(l.amount) + '</td>' +
            '</tr>'
          );
        }).join('') +
        '</tbody></table>' +
        '<div class="bill-totals" style="margin-top:12px;">' +
        '<div class="bill-total-row"><span>Subtotal</span><span>' + D.formatINR(subtotal) + '</span></div>' +
        (discount > 0 ? '<div class="bill-total-row"><span>Discount</span><span>-' + D.formatINR(discount) + '</span></div>' : '') +
        (bd.gstEnabled ? (
          '<div class="bill-total-row"><span>CGST (2.5%)</span><span>' + D.formatINR(cgst) + '</span></div>' +
          '<div class="bill-total-row"><span>SGST (2.5%)</span><span>' + D.formatINR(sgst) + '</span></div>'
        ) : '') +
        (transport > 0 ? '<div class="bill-total-row"><span>Transport Charges</span><span>' + D.formatINR(transport) + '</span></div>' : '') +
        '<div class="bill-total-row grand"><span>Grand Total</span><span>' + D.formatINR(grandTotal) + '</span></div>' +
        '<div class="bill-total-row"><span>Advance Paid</span><span>' + D.formatINR(adv) + '</span></div>' +
        '<div class="bill-total-row" style="color:var(--red);font-weight:700;"><span>Balance Payable</span><span>' + D.formatINR(balancePayable) + '</span></div>' +
        '</div>' +
        '<div style="margin-top:12px;font-size:12px;background:#F8FAFC;padding:8px 10px;border-radius:8px;"><strong>Amount in words:</strong> ' + D.escapeHTML(D.numberToWordsINR(grandTotal)) + '</div>' +
        '<div style="margin-top:10px;font-size:11.5px;color:#475569;text-align:center;border-top:1px dashed #CBD5E1;padding-top:10px;">UPI / Bank: jajoogarments@icici · HDFC A/c 50200012345678 (IFSC HDFC0000412)</div>' +
        '</div>'
      );
    }

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">GST Billing</h1><p class="page-subtitle">Bill save karne par size-wise stock automatically kam hoga aur buyer ledger update hoga</p></div>' +
      '</div>' +

      (ui.lastSavedBillNo ? (
        '<div class="alert alert-green" style="margin-bottom:16px;">' +
        '<div><strong>Bill ' + D.escapeHTML(ui.lastSavedBillNo) + ' save ho gaya!</strong> Stock reduce ho chuka hai aur buyer ledger update ho gaya.</div>' +
        '<button class="btn btn-sm btn-primary" id="btn-go-dispatch" type="button">Ab Dispatch karo →</button>' +
        '</div>'
      ) : '') +

      '<div class="grid-bill">' +
      '<div class="card">' +
      '<div class="form-section-title">1. Packed / Pending Order Chunein</div>' +
      '<div class="form-group" style="margin-bottom:14px;">' +
      '<select id="bill-order-sel" class="form-control">' +
      (billableOrders.length ? billableOrders.map(function (o) {
        return '<option value="' + o.orderNo + '" ' + (activeOrd && activeOrd.orderNo === o.orderNo ? 'selected' : '') + '>' +
          D.escapeHTML(o.orderNo + ' — ' + o.shopName + ' (' + o.city + ') · ' + o.totalPieces + ' pcs · ' + o.status) +
          '</option>';
      }).join('') : '<option value="">Sabhi orders billed hain</option>') +
      '</select>' +
      '</div>' +

      (activeOrd ? (
        '<div class="form-section-title">2. Charges, GST &amp; Advance</div>' +
        '<div class="form-grid">' +
        '<div class="form-group full">' +
        '<label style="display:inline-flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;">' +
        '<input id="bill-gst-chk" type="checkbox" ' + (bd.gstEnabled ? 'checked' : '') + ' style="width:16px;height:16px;accent-color:var(--accent);"> Apply GST 5% (CGST 2.5% + SGST 2.5%)' +
        '</label>' +
        '</div>' +
        '<div class="form-group"><label class="form-label" for="bill-transport">Transport Charges (₹)</label><input id="bill-transport" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.transportCharges) + '"></div>' +
        '<div class="form-group"><label class="form-label" for="bill-discount">Discount (₹)</label><input id="bill-discount" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.discount) + '"></div>' +
        '<div class="form-group"><label class="form-label" for="bill-advance">Advance Paid (₹)</label><input id="bill-advance" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.advancePaid) + '"></div>' +
        '<div class="form-group"><label class="form-label">Balance Payable</label><div id="bill-bal-live" class="form-control" style="background:#FEF3C7;font-weight:800;">' + D.formatINR(balancePayable) + '</div></div>' +
        '</div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">' +
        (!activeOrd.billed ? '<button class="btn btn-primary" id="btn-save-bill" type="button">Save Bill &amp; Update Stock</button>' : '') +
        '<button class="btn btn-outline" id="btn-print-bill" type="button">Print bill</button>' +
        '</div>'
      ) : '') +
      '</div>' +

      '<div>' +
      '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;margin-bottom:8px;">Printable GST Bill Preview</div>' +
      '<div id="jg-bill-preview">' + buildInvoiceHTML() + '</div>' +
      '</div>' +
      '</div>';

    if (document.getElementById('btn-go-dispatch')) {
      document.getElementById('btn-go-dispatch').addEventListener('click', function () {
        ui.ownerScreen = 'dispatch';
        renderOwnerPanel();
      });
    }

    var ordSel = document.getElementById('bill-order-sel');
    ordSel.addEventListener('change', function () {
      ui.billingOrderNo = ordSel.value;
      var o = state.orders.find(function (x) { return x.orderNo === ui.billingOrderNo; });
      ui.billDraft.advancePaid = o ? String(o.advancePaid || 0) : '0';
      ui.lastSavedBillNo = null;
      renderOwnerBilling(container);
    });

    if (activeOrd) {
      function refreshBillPreview() {
        bd.gstEnabled = document.getElementById('bill-gst-chk').checked;
        bd.transportCharges = document.getElementById('bill-transport').value;
        bd.discount = document.getElementById('bill-discount').value;
        bd.advancePaid = document.getElementById('bill-advance').value;

        var tr = Math.max(0, Number(bd.transportCharges) || 0);
        var dc = Math.max(0, Number(bd.discount) || 0);
        var tx = Math.max(0, activeOrd.subtotal - dc);
        var gs = bd.gstEnabled ? Math.round(tx * 0.05) : 0;
        var gt = tx + gs + tr;
        var ad = Math.max(0, Number(bd.advancePaid) || 0);
        var bl = Math.max(0, gt - ad);
        document.getElementById('bill-bal-live').textContent = D.formatINR(bl);

        subtotal = activeOrd.subtotal;
        transport = tr;
        discount = dc;
        gstTotal = gs;
        cgst = Math.round(gs / 2);
        sgst = gs - cgst;
        grandTotal = gt;
        adv = ad;
        balancePayable = bl;
        document.getElementById('jg-bill-preview').innerHTML = buildInvoiceHTML();
      }

      document.getElementById('bill-gst-chk').addEventListener('change', refreshBillPreview);
      document.getElementById('bill-transport').addEventListener('input', refreshBillPreview);
      document.getElementById('bill-discount').addEventListener('input', refreshBillPreview);
      document.getElementById('bill-advance').addEventListener('input', refreshBillPreview);

      var saveBtn = document.getElementById('btn-save-bill');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          if (activeOrd.billed) return;
          var tr = Math.max(0, Number(bd.transportCharges) || 0);
          var dc = Math.max(0, Number(bd.discount) || 0);
          var tx = Math.max(0, activeOrd.subtotal - dc);
          var gs = bd.gstEnabled ? Math.round(tx * 0.05) : 0;
          var gt = tx + gs + tr;
          var ad = Math.max(0, Number(bd.advancePaid) || 0);
          var bl = Math.max(0, gt - ad);

          var invNo = 'JG-INV-2026-' + String(state.nextBillSeq++).padStart(3, '0');
          activeOrd.billed = true;
          activeOrd.billNo = invNo;
          if (activeOrd.status === 'New') activeOrd.status = 'Packed';
          activeOrd.gstEnabled = bd.gstEnabled;
          activeOrd.transportCharges = tr;
          activeOrd.discount = dc;
          activeOrd.gstAmount = gs;
          activeOrd.totalAmount = gt;
          activeOrd.advancePaid = ad;
          activeOrd.balance = bl;

          // Reduce size-wise stock
          activeOrd.lines.forEach(function (line) {
            var des = state.designs.find(function (d) { return d.code === line.designCode; });
            if (des) {
              D.SIZES.forEach(function (sz) {
                var q = line.sizes[sz] || 0;
                des.stock[sz] = Math.max(0, (des.stock[sz] || 0) - q);
              });
            }
          });

          // Update buyer ledger
          var buyer = state.buyers.find(function (b) { return b.id === activeOrd.buyerId; });
          if (buyer) {
            buyer.totalValue += gt;
            if (ad > 0) {
              buyer.totalPaid += ad;
              buyer.payments.unshift({ date: D.TODAY_ISO, amount: ad, mode: 'UPI/Bank', note: 'Advance on Bill ' + invNo });
            }
            buyer.pendingBalance = Math.max(0, buyer.totalValue - buyer.totalPaid);
          }

          ui.lastSavedBillNo = invNo;
          ui.dispatchSelectedOrderNo = activeOrd.orderNo;
          showToast('Bill ' + invNo + ' save ho gaya & stock update hua!', 'success');
          renderOwnerPanel();
        });
      }

      document.getElementById('btn-print-bill').addEventListener('click', function () {
        var printArea = document.getElementById('print-area');
        printArea.innerHTML = buildInvoiceHTML();
        setTimeout(function () {
          try { window.print(); } catch (e) {}
        }, 80);
      });
    }
  }

  // 9. DISPATCH
  function renderOwnerDispatch(container) {
    var pending = state.orders.filter(function (o) {
      return o.status === 'Packed' || (o.billed && o.status !== 'Dispatched' && o.status !== 'Delivered');
    });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Dispatch &amp; Bilty</h1><p class="page-subtitle">Packed / Billed orders ko transport bilty ke saath dispatch karein</p></div>' +
      '</div>' +

      (ui.lastDispatchMessage ? (
        '<div class="alert alert-green" style="margin-bottom:16px;flex-wrap:wrap;">' +
        '<div style="flex:1;"><div style="margin-bottom:4px;"><strong>Dispatch WhatsApp Message Ready:</strong></div><div style="font-size:12.5px;white-space:pre-wrap;">' + D.escapeHTML(ui.lastDispatchMessage) + '</div></div>' +
        '<button class="btn btn-sm btn-primary" id="btn-copy-wa-bilty" type="button">Copy WhatsApp Message</button>' +
        '</div>'
      ) : '') +

      '<div class="card" style="margin-bottom:20px;">' +
      '<div class="card-header"><h3 class="card-title">Pending Dispatch (' + pending.length + ')</h3></div>' +
      (pending.length ? pending.map(function (o) {
        return (
          '<div class="card" style="background:#F8FAFC;box-shadow:none;margin-bottom:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div><strong>' + D.escapeHTML(o.orderNo) + '</strong> — ' + D.escapeHTML(o.shopName + ' (' + o.city + ')') +
          ' <span class="pill ' + (o.billed ? 'pill-green' : 'pill-amber') + '">' + (o.billed ? 'Billed: ' + o.billNo : 'Not Billed Yet') + '</span></div>' +
          '<div><strong>' + o.totalPieces + ' pcs · ' + D.formatINR(o.totalAmount) + '</strong></div>' +
          '</div>' +
          '<div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">' +
          '<div class="form-group"><label class="form-label">Transporter Name *</label><input class="form-control" id="dsp-trans-' + o.orderNo + '" type="text" placeholder="e.g. Delhi-UP Roadways"></div>' +
          '<div class="form-group"><label class="form-label">Bilty / LR Number *</label><input class="form-control" id="dsp-bilty-' + o.orderNo + '" type="text" placeholder="e.g. LR-90812"></div>' +
          '<div class="form-group"><label class="form-label">Dispatch Date</label><input class="form-control" id="dsp-date-' + o.orderNo + '" type="date" value="' + D.TODAY_ISO + '"></div>' +
          '<div class="form-group"><label class="form-label">Freight</label><select class="form-control" id="dsp-freight-' + o.orderNo + '"><option value="To-Pay">To-Pay</option><option value="Paid">Paid</option></select></div>' +
          '</div>' +
          '<div style="margin-top:10px;text-align:right;">' +
          '<button class="btn btn-primary btn-sm" data-mark-dispatch="' + o.orderNo + '" type="button">Mark Dispatched</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') : '<div class="field-hint">Abhi koi order dispatch pending nahi hai.</div>') +
      '</div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Dispatched Records</h3></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Order No</th><th>Buyer</th><th>Transporter</th><th>Bilty / LR No</th><th>Date</th><th>Freight</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      state.dispatches.map(function (dp) {
        return (
          '<tr>' +
          '<td><strong>' + D.escapeHTML(dp.orderNo) + '</strong></td>' +
          '<td>' + D.escapeHTML(dp.shopName) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(dp.city) + '</div></td>' +
          '<td>' + D.escapeHTML(dp.transporter) + '</td>' +
          '<td><strong>' + D.escapeHTML(dp.biltyNo) + '</strong></td>' +
          '<td>' + D.formatDate(dp.dispatchDate) + '</td>' +
          '<td>' + D.escapeHTML(dp.freight) + '</td>' +
          '<td>' + statusPillHTML(dp.status) + '</td>' +
          '<td>' + (dp.status === 'Dispatched' ? '<button class="btn btn-sm btn-outline" data-dsp-deliver="' + dp.id + '" type="button">Delivered</button>' : '<span class="field-hint">Done</span>') + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    if (document.getElementById('btn-copy-wa-bilty')) {
      document.getElementById('btn-copy-wa-bilty').addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(ui.lastDispatchMessage);
        showToast('WhatsApp message copy ho gaya!', 'success');
      });
    }

    container.querySelectorAll('[data-mark-dispatch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ono = btn.getAttribute('data-mark-dispatch');
        var ord = state.orders.find(function (x) { return x.orderNo === ono; });
        if (!ord) return;
        var trans = document.getElementById('dsp-trans-' + ono).value.trim();
        var bilty = document.getElementById('dsp-bilty-' + ono).value.trim();
        var ddate = document.getElementById('dsp-date-' + ono).value || D.TODAY_ISO;
        var freight = document.getElementById('dsp-freight-' + ono).value;

        if (!trans || !bilty) {
          showToast('Transporter aur Bilty number dono likhein', 'error');
          return;
        }
        ord.status = 'Dispatched';
        state.dispatches.unshift({
          id: 'DSP-' + String(state.nextDispatchSeq++).padStart(2, '0'),
          orderNo: ord.orderNo,
          shopName: ord.shopName,
          city: ord.city,
          transporter: trans,
          biltyNo: bilty,
          dispatchDate: ddate,
          freight: freight,
          status: 'Dispatched'
        });

        ui.lastDispatchMessage =
          'Namaste ' + ord.ownerName + ' ji (' + ord.shopName + '),\n' +
          'Aapka order ' + ord.orderNo + ' (' + ord.totalPieces + ' pcs) dispatch ho gaya hai!\n' +
          'Transporter: ' + trans + '\nBilty/LR No: ' + bilty + '\nFreight: ' + freight + '\n— Jajoo Garments, Gandhi Nagar';

        showToast('Order ' + ord.orderNo + ' Dispatched mark ho gaya!', 'success');
        renderOwnerPanel();
      });
    });

    container.querySelectorAll('[data-dsp-deliver]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var did = btn.getAttribute('data-dsp-deliver');
        var dp = state.dispatches.find(function (x) { return x.id === did; });
        if (!dp) return;
        dp.status = 'Delivered';
        var ord = state.orders.find(function (o) { return o.orderNo === dp.orderNo; });
        if (ord) ord.status = 'Delivered';
        showToast('Order Delivered mark ho gaya!', 'success');
        renderOwnerPanel();
      });
    });
  }

  // 10. BUYERS
  function renderOwnerBuyers(container) {
    var q = (ui.buyerSearch || ui.ownerSearch).trim().toLowerCase();
    var list = state.buyers.filter(function (b) {
      if (!q) return true;
      return b.shopName.toLowerCase().includes(q) || b.city.toLowerCase().includes(q) || b.mobile.includes(q);
    });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Buyers &amp; Udhaar Ledger</h1><p class="page-subtitle">Buyer par click karke poora hisaab aur payment entry dekhein</p></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
      '<input id="buyer-search-inp" class="form-control" style="max-width:340px;" type="text" placeholder="Shop naam, city ya mobile khojein…" value="' + D.escapeHTML(ui.buyerSearch) + '">' +
      '</div>' +

      '<div class="card"><div class="table-wrap">' +
      '<table><thead><tr><th>Shop Name</th><th>City</th><th>Mobile</th><th>Total Value</th><th>Total Paid</th><th>Pending Udhaar</th></tr></thead><tbody>' +
      list.map(function (b) {
        return (
          '<tr class="clickable-row" data-buyer-row="' + b.id + '">' +
          '<td><strong>' + D.escapeHTML(b.shopName) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(b.ownerName) + '</div></td>' +
          '<td>' + D.escapeHTML(b.city) + '</td>' +
          '<td>' + D.escapeHTML(b.mobile) + '</td>' +
          '<td><strong>' + D.formatINR(b.totalValue) + '</strong></td>' +
          '<td style="color:var(--green);">' + D.formatINR(b.totalPaid) + '</td>' +
          '<td>' + (b.pendingBalance > 0
            ? '<span class="pill pill-red">' + D.formatINR(b.pendingBalance) + '</span>'
            : '<span class="pill pill-green">Clear</span>') + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    var bInp = document.getElementById('buyer-search-inp');
    bInp.addEventListener('input', function () {
      ui.buyerSearch = bInp.value;
      renderOwnerBuyers(container);
      var el = document.getElementById('buyer-search-inp');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });

    container.querySelectorAll('[data-buyer-row]').forEach(function (r) {
      r.addEventListener('click', function () {
        openBuyerLedgerDrawer(r.getAttribute('data-buyer-row'));
      });
    });
  }

  function openBuyerLedgerDrawer(buyerId) {
    var b = state.buyers.find(function (x) { return x.id === buyerId; });
    if (!b) return;
    var bOrders = state.orders.filter(function (o) { return o.buyerId === b.id || o.shopName === b.shopName; });

    var body =
      '<div class="card" style="background:#F8FAFC;box-shadow:none;padding:14px;margin-bottom:16px;">' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">' +
      '<div><div class="field-hint">Total Billed</div><strong>' + D.formatINR(b.totalValue) + '</strong></div>' +
      '<div><div class="field-hint">Total Paid</div><strong style="color:var(--green);">' + D.formatINR(b.totalPaid) + '</strong></div>' +
      '<div><div class="field-hint">Balance</div><strong style="color:' + (b.pendingBalance > 0 ? 'var(--red)' : 'var(--green)') + ';">' + D.formatINR(b.pendingBalance) + '</strong></div>' +
      '</div></div>' +

      (b.pendingBalance > 0 ? (
        '<div class="card" style="border:1px solid #FECACA;box-shadow:none;margin-bottom:16px;">' +
        '<div class="form-section-title">Payment Jama Karo</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
        '<input id="buy-pay-amt" class="form-control" style="max-width:140px;" type="number" min="1" max="' + b.pendingBalance + '" value="' + b.pendingBalance + '">' +
        '<select id="buy-pay-mode" class="form-control" style="max-width:130px;"><option>UPI</option><option>NEFT</option><option>Cash</option></select>' +
        '<button class="btn btn-success btn-sm" id="btn-buy-pay-save" type="button">Payment Jama Karo</button>' +
        '</div></div>'
      ) : '') +

      '<div class="form-section-title">Orders (' + bOrders.length + ')</div>' +
      bOrders.map(function (o) {
        return (
          '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F1F5F9;">' +
          '<div><strong>' + D.escapeHTML(o.orderNo) + '</strong> (' + o.totalPieces + ' pcs)<div style="font-size:11.5px;color:#64748B;">' + D.formatDate(o.orderDate) + ' · ' + D.escapeHTML(o.status) + '</div></div>' +
          '<div style="text-align:right;"><strong>' + D.formatINR(o.totalAmount) + '</strong><div style="font-size:11.5px;color:#64748B;">Adv: ' + D.formatINR(o.advancePaid) + ' · Bal: ' + D.formatINR(o.balance) + '</div></div>' +
          '</div>'
        );
      }).join('') +

      '<div class="form-section-title" style="margin-top:16px;">Payments History</div>' +
      (b.payments.length ? b.payments.map(function (p) {
        return (
          '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #F1F5F9;font-size:13px;">' +
          '<div>' + D.formatDate(p.date) + ' · ' + D.escapeHTML(p.mode) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(p.note) + '</div></div>' +
          '<strong style="color:var(--green);">+' + D.formatINR(p.amount) + '</strong>' +
          '</div>'
        );
      }).join('') : '<div class="field-hint">Abhi koi payment entry nahi hai.</div>');

    openDrawer(b.shopName, b.city + ' · ' + b.mobile, body);

    var payBtn = document.getElementById('btn-buy-pay-save');
    if (payBtn) {
      payBtn.addEventListener('click', function () {
        var amt = Number(document.getElementById('buy-pay-amt').value);
        var mode = document.getElementById('buy-pay-mode').value;
        if (!amt || amt <= 0 || amt > b.pendingBalance) {
          showToast('Sahi payment amount daalein', 'error');
          return;
        }
        b.totalPaid += amt;
        b.pendingBalance = Math.max(0, b.totalValue - b.totalPaid);
        b.payments.unshift({ date: D.TODAY_ISO, amount: amt, mode: mode, note: 'Payment received' });
        showToast(D.formatINR(amt) + ' jama ho gaya!', 'success');
        openBuyerLedgerDrawer(b.id);
        renderOwnerPanel();
      });
    }
  }

  // 11. REPORTS
  function renderOwnerReports(container) {
    var cutoff = ui.reportPeriod === 'daily' ? 0 : (ui.reportPeriod === 'weekly' ? 6 : 29);
    var minDate = D.daysAgoISO(cutoff);
    var orders = state.orders.filter(function (o) { return o.orderDate >= minDate; });
    var totalSale = orders.reduce(function (s, o) { return s + o.totalAmount; }, 0);
    var totalPcs = orders.reduce(function (s, o) { return s + o.totalPieces; }, 0);
    var totalUdhaar = state.buyers.reduce(function (s, b) { return s + b.pendingBalance; }, 0);

    var desMap = {};
    var cityMap = {};
    orders.forEach(function (o) {
      cityMap[o.city] = (cityMap[o.city] || 0) + o.totalAmount;
      o.lines.forEach(function (l) {
        if (!desMap[l.designCode]) desMap[l.designCode] = { code: l.designCode, name: l.designName, pcs: 0, amt: 0 };
        desMap[l.designCode].pcs += l.pieces;
        desMap[l.designCode].amt += l.amount;
      });
    });

    var topDesigns = Object.keys(desMap).map(function (k) { return desMap[k]; }).sort(function (a, b) { return b.pcs - a.pcs; });
    var topBuyers = state.buyers.slice().sort(function (a, b) { return b.totalValue - a.totalValue; });
    var cities = Object.keys(cityMap).map(function (c) { return { city: c, amt: cityMap[c] }; }).sort(function (a, b) { return b.amt - a.amt; });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Sales &amp; Dispatch Reports</h1><p class="page-subtitle">Design-wise, buyer-wise aur city-wise performance</p></div>' +
      '<div class="chips-row">' +
      ['daily', 'weekly', 'monthly'].map(function (p) {
        return '<button class="chip-btn ' + (ui.reportPeriod === p ? 'active' : '') + '" data-jrep="' + p + '" type="button">' + p.charAt(0).toUpperCase() + p.slice(1) + '</button>';
      }).join('') +
      '</div></div>' +

      '<div class="kpi-grid-4">' +
      '<div class="kpi-card"><div class="kpi-label">Total Sale</div><div class="kpi-value" style="color:var(--accent);">' + D.formatINR(totalSale) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Pieces Sold</div><div class="kpi-value">' + totalPcs + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Orders Count</div><div class="kpi-value">' + orders.length + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Pending Udhaar Total</div><div class="kpi-value" style="color:var(--red);">' + D.formatINR(totalUdhaar) + '</div></div>' +
      '</div>' +

      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Top Designs</h3></div>' +
      '<table><thead><tr><th>Design</th><th>Pieces</th><th>Value</th></tr></thead><tbody>' +
      topDesigns.map(function (d) {
        return '<tr><td><strong>' + D.escapeHTML(d.code) + '</strong> ' + D.escapeHTML(d.name) + '</td><td>' + d.pcs + '</td><td><strong>' + D.formatINR(d.amt) + '</strong></td></tr>';
      }).join('') +
      '</tbody></table></div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">City-wise Sale &amp; Top Buyers</h3></div>' +
      '<div style="margin-bottom:14px;">' +
      cities.map(function (c) {
        return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #F1F5F9;"><span>' + D.escapeHTML(c.city) + '</span><strong>' + D.formatINR(c.amt) + '</strong></div>';
      }).join('') +
      '</div>' +
      '<div class="form-section-title">Top Buyers by Value</div>' +
      topBuyers.slice(0, 10).map(function (b) {
        return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #F1F5F9;"><span>' + D.escapeHTML(b.shopName + ' (' + b.city + ')') + '</span><strong>' + D.formatINR(b.totalValue) + '</strong></div>';
      }).join('') +
      '</div>' +
      '</div>';

    container.querySelectorAll('[data-jrep]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.reportPeriod = btn.getAttribute('data-jrep');
        renderOwnerReports(container);
      });
    });
  }

  function init() {
    document.getElementById('switch-catalogue').addEventListener('click', function () { setMode('catalogue'); });
    document.getElementById('switch-owner').addEventListener('click', function () { setMode('owner'); });
    document.getElementById('btn-owner-new-order').addEventListener('click', function () { setMode('catalogue'); });

    var gSearch = document.getElementById('owner-global-search');
    gSearch.addEventListener('input', function () {
      ui.ownerSearch = gSearch.value;
      renderOwnerPanel();
    });

    document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'drawer-backdrop') closeDrawer();
    });
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    setMode('catalogue');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
