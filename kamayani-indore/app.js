(function () {
  var D = window.KamayaniData;
  var state = D.createInitialState();

  var ui = {
    view: 'customer', // 'customer' | 'owner'
    search: '',
    category: 'All',
    colour: 'All Colours',
    sort: 'featured',
    inStockOnly: false,
    cardQty: {}, // designCode -> integer qty
    cart: [], // { code, name, category, colour, price, qty }
    drawerMode: 'cart', // 'cart' | 'checkout' | 'success'
    lastPlacedOrderNo: null,
    checkoutDraft: {
      fullName: '',
      mobile: '',
      city: '',
      pin: '',
      address: '',
      customerType: 'Retail',
      paymentMode: 'UPI / Bank Transfer'
    },
    stockSearch: '',
    dispatchDrafts: {}, // orderNo -> { courier, trackingId }
    addDesignDraft: {
      code: '',
      name: '',
      category: 'Maheshwari Sarees',
      colour: 'Maroon',
      price: '',
      stock: '',
      description: ''
    },
    addDesignSuccessMsg: ''
  };

  function getCardQty(code) {
    return ui.cardQty[code] !== undefined ? ui.cardQty[code] : 1;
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
    }, 3000);
  }

  function updateCartBadge() {
    var totalQty = ui.cart.reduce(function (s, item) { return s + item.qty; }, 0);
    document.getElementById('cart-badge').textContent = String(totalQty);
  }

  function stockBadgeHTML(stock) {
    if (stock <= 0) return '<span class="badge badge-grey">Out of Stock</span>';
    if (stock <= 3) return '<span class="badge badge-orange">Only ' + stock + ' left</span>';
    return '<span class="badge badge-green">In Stock: ' + stock + '</span>';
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

  function openCartDrawer(mode) {
    if (mode) ui.drawerMode = mode;
    renderCartDrawer();
    document.getElementById('drawer-backdrop').classList.remove('hidden');
  }

  function closeCartDrawer() {
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  function addToCart(code, qty) {
    var d = state.designs.find(function (x) { return x.code === code; });
    if (!d) return false;
    if (d.stock <= 0) {
      showToast(d.code + ' is currently out of stock', 'error');
      return false;
    }
    var existing = ui.cart.find(function (item) { return item.code === code; });
    var currentInCart = existing ? existing.qty : 0;
    if (qty <= 0 || qty + currentInCart > d.stock) {
      showToast('Only ' + d.stock + ' left in stock for ' + d.code, 'error');
      return false;
    }
    if (existing) {
      existing.qty += qty;
    } else {
      ui.cart.push({
        code: d.code,
        name: d.name,
        category: d.category,
        colour: d.colour,
        price: d.price,
        qty: qty
      });
    }
    ui.cardQty[code] = 1;
    updateCartBadge();
    showToast(d.name + ' (×' + qty + ') added to cart', 'success');
    if (ui.view === 'customer') renderProductGrid();
    return true;
  }

  function setView(viewName) {
    ui.view = viewName;
    document.getElementById('toggle-customer').classList.toggle('active', viewName === 'customer');
    document.getElementById('toggle-owner').classList.toggle('active', viewName === 'owner');
    document.getElementById('customer-view').classList.toggle('hidden', viewName !== 'customer');
    document.getElementById('owner-view').classList.toggle('hidden', viewName !== 'owner');
    if (viewName === 'customer') renderCustomerView();
    else renderOwnerView();
  }

  // ==================== CUSTOMER WEBSITE ====================
  function renderCustomerView() {
    var root = document.getElementById('customer-view');
    var categories = ['All', 'Maheshwari Sarees', 'Chanderi Sarees', 'Suits'];
    var colours = ['All Colours', 'Maroon', 'Green', 'Mustard', 'Pink', 'Blue', 'Ivory'];

    var showcase1 = state.designs[0]; // Maroon Maheshwari
    var showcase2 = state.designs[5]; // Ivory Gold Chanderi
    var showcase3 = state.designs[1]; // Bottle Green Maheshwari

    root.innerHTML =
      '<section class="hero-strip">' +
      '<svg class="hero-motif-bg" width="380" height="380" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="90" stroke="#C9A227" stroke-width="1.3" stroke-dasharray="4 4"/>' +
      '<circle cx="100" cy="100" r="68" stroke="#C9A227" stroke-width="1.1"/>' +
      '<polygon points="100,14 122,78 186,100 122,122 100,186 78,122 14,100 78,78" stroke="#FDE68A" stroke-width="1.2" fill="none"/>' +
      '<circle cx="100" cy="100" r="22" stroke="#C9A227" stroke-width="1.4"/>' +
      '</svg>' +
      '<div class="page-container hero-grid">' +
      '<div>' +
      '<span class="hero-kicker">Indore Handloom Heritage &bull; Direct Loom Collection</span>' +
      '<h1 class="hero-heading">Order handloom sarees online — no need to DM for every design</h1>' +
      '<p class="hero-subtext">Authentic Maheshwari &amp; Chanderi handloom weaves with live stock, transparent pricing, and instant order confirmation for retail &amp; wholesale buyers.</p>' +
      '<div class="hero-actions">' +
      '<button id="btn-browse-collection" class="btn btn-gold" type="button">Browse Collection</button>' +
      '<button id="btn-how-ordering-works" class="btn btn-outline-light" type="button">How Ordering Works</button>' +
      '</div>' +
      '<div class="hero-badges">' +
      '<div class="hero-seal"><div class="hero-seal-val">100% Pure</div><div class="hero-seal-lbl">Handloom Silk &amp; Cotton</div></div>' +
      '<div class="hero-seal"><div class="hero-seal-val">PAN India</div><div class="hero-seal-lbl">Free Shipping &gt; ₹2,999</div></div>' +
      '<div class="hero-seal"><div class="hero-seal-val">Retail + Bulk</div><div class="hero-seal-lbl">Direct Indore Looms</div></div>' +
      '</div>' +
      '</div>' +
      '<div class="hero-stage" aria-hidden="true">' +
      '<div class="stage-glow"></div>' +
      '<div class="stage-saree-left">' + D.renderSareeArtSVG(showcase3, 185) + '</div>' +
      '<div class="stage-saree-right">' + D.renderSareeArtSVG(showcase2, 185) + '</div>' +
      '<div class="stage-saree-center">' + D.renderSareeArtSVG(showcase1, 240) + '</div>' +
      '<div class="stage-caption">Pure Zari Temple Borders &bull; Indore</div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<div class="heritage-marquee" aria-hidden="true">' +
      '<div class="marquee-track">' +
      '<span>Maheshwari Silk-Cotton &bull; Narmada Zari Heritage &bull; Sheer Chanderi Tissue &bull; Direct from Indore Weavers &bull; Free PAN India Shipping above ₹2,999</span>' +
      '<span>Maheshwari Silk-Cotton &bull; Narmada Zari Heritage &bull; Sheer Chanderi Tissue &bull; Direct from Indore Weavers &bull; Free PAN India Shipping above ₹2,999</span>' +
      '</div>' +
      '</div>' +

      '<section id="catalogue-section" class="page-container">' +
      '<div class="section-head-center">' +
      '<div class="section-eyebrow">Curated Handloom Catalogue</div>' +
      '<h2 class="section-heading">Signature Sarees &amp; Unstitched Suit Sets</h2>' +
      '</div>' +

      '<div class="filter-bar-card">' +
      '<div class="filter-top-row">' +
      '<div class="search-wrap">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<input id="cust-search-inp" class="form-control" type="text" placeholder="Search name, code, or colour…" value="' + D.escapeHTML(ui.search) + '">' +
      '</div>' +
      '<div class="filter-selects">' +
      '<select id="cust-colour-sel" class="form-control" style="width:auto;">' +
      colours.map(function (c) {
        return '<option value="' + c + '" ' + (ui.colour === c ? 'selected' : '') + '>' + c + '</option>';
      }).join('') +
      '</select>' +
      '<select id="cust-sort-sel" class="form-control" style="width:auto;">' +
      '<option value="featured" ' + (ui.sort === 'featured' ? 'selected' : '') + '>Featured</option>' +
      '<option value="price-asc" ' + (ui.sort === 'price-asc' ? 'selected' : '') + '>Price: Low to High</option>' +
      '<option value="price-desc" ' + (ui.sort === 'price-desc' ? 'selected' : '') + '>Price: High to Low</option>' +
      '</select>' +
      '<label style="display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:13px;cursor:pointer;">' +
      '<input id="cust-instock-chk" type="checkbox" ' + (ui.inStockOnly ? 'checked' : '') + ' style="width:16px;height:16px;accent-color:var(--maroon);"> In stock only' +
      '</label>' +
      '</div>' +
      '</div>' +
      '<div class="filter-bottom-row">' +
      '<div class="chips-row" id="cust-cat-chips">' +
      categories.map(function (cat) {
        return '<button class="chip-btn ' + (ui.category === cat ? 'active' : '') + '" data-cat-chip="' + cat + '" type="button">' + cat + '</button>';
      }).join('') +
      '</div>' +
      '<div id="showing-count-label" style="font-weight:700;font-size:13px;color:var(--maroon-deep);"></div>' +
      '</div>' +
      '</div>' +

      '<div id="product-grid" class="product-grid"></div>' +
      '</section>' +

      '<section class="craft-section">' +
      '<div class="page-container">' +
      '<div class="section-head-center" style="margin-top:0;">' +
      '<div class="section-eyebrow">The Kamayani Promise</div>' +
      '<h2 class="section-heading">Crafted on Traditional Pit Looms</h2>' +
      '</div>' +
      '<div class="craft-grid">' +
      '<div class="craft-card"><div class="craft-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2L18.5 21 12 16.8 5.5 21l2-7.8L2 9h7z"/></svg></div><h3 style="margin:0 0 6px;font-size:20px;">Hand-Spun Zari</h3><p style="margin:0;font-size:13px;color:var(--ink-muted);">Authentic reversible bugdi and leher borders woven with fine zari threads.</p></div>' +
      '<div class="craft-card"><div class="craft-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg></div><h3 style="margin:0 0 6px;font-size:20px;">Featherlight Drape</h3><p style="margin:0;font-size:13px;color:var(--ink-muted);">Breathable Maheshwari silk-cotton and sheer Chanderi suitable for every season.</p></div>' +
      '<div class="craft-card"><div class="craft-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></div><h3 style="margin:0 0 6px;font-size:20px;">PAN India Express</h3><p style="margin:0;font-size:13px;color:var(--ink-muted);">Dispatched within 24 hours via Blue Dart &amp; Delhivery with live tracking ID.</p></div>' +
      '<div class="craft-card"><div class="craft-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div><h3 style="margin:0 0 6px;font-size:20px;">Instant Confirmation</h3><p style="margin:0;font-size:13px;color:var(--ink-muted);">Order directly online and receive WhatsApp confirmation within 2 working hours.</p></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="reviews-section">' +
      '<div class="page-container">' +
      '<div class="section-head-center" style="margin-top:0;">' +
      '<div class="section-eyebrow">Trusted Across India</div>' +
      '<h2 class="section-heading">Loved by Shoppers &amp; Boutiques</h2>' +
      '</div>' +
      '<div class="reviews-grid">' +
      '<div class="review-card"><p style="margin:0 0 10px;font-style:italic;">"The Maroon Gold Border Maheshwari saree arrived in crisp handloom finish. Zero DM confusion and fast dispatch."</p><strong style="color:var(--maroon);">Priya Sharma &bull; Indore</strong></div>' +
      '<div class="review-card"><p style="margin:0 0 10px;font-style:italic;">"Our boutique in Ujjain orders 10+ sarees together. Live stock visibility saves us hours every week."</p><strong style="color:var(--maroon);">Shree Vastra Bhandar &bull; Ujjain</strong></div>' +
      '<div class="review-card"><p style="margin:0 0 10px;font-style:italic;">"Picked the Ivory Gold Chanderi for a wedding trousseau. Delicate zari work and genuine GST billing."</p><strong style="color:var(--maroon);">Anjali Gupta &bull; New Delhi</strong></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<footer class="site-footer">' +
      '<div class="page-container footer-inner">' +
      '<div><div style="font-family:\'Cormorant Garamond\',serif;font-size:24px;font-weight:700;color:#FFF8EE;">Kamayani</div><div style="font-size:12px;">Pure Handloom Maheshwari &amp; Chanderi &bull; Indore, Madhya Pradesh</div></div>' +
      '<div style="font-size:12.5px;">PAN India Insured Shipping &bull; Retail &amp; Wholesale Orders &bull; GST Included in Price</div>' +
      '</div>' +
      '</footer>';

    document.getElementById('btn-browse-collection').addEventListener('click', function () {
      var el = document.getElementById('catalogue-section');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('btn-how-ordering-works').addEventListener('click', openHowItWorksModal);

    var searchEl = document.getElementById('cust-search-inp');
    searchEl.addEventListener('input', function () {
      ui.search = searchEl.value;
      renderProductGrid();
    });

    document.getElementById('cust-colour-sel').addEventListener('change', function (e) {
      ui.colour = e.target.value;
      renderProductGrid();
    });

    document.getElementById('cust-sort-sel').addEventListener('change', function (e) {
      ui.sort = e.target.value;
      renderProductGrid();
    });

    document.getElementById('cust-instock-chk').addEventListener('change', function (e) {
      ui.inStockOnly = e.target.checked;
      renderProductGrid();
    });

    root.querySelectorAll('[data-cat-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.category = btn.getAttribute('data-cat-chip');
        root.querySelectorAll('[data-cat-chip]').forEach(function (c) {
          c.classList.toggle('active', c.getAttribute('data-cat-chip') === ui.category);
        });
        renderProductGrid();
      });
    });

    renderProductGrid();
  }

  function getFilteredDesigns() {
    var q = ui.search.trim().toLowerCase();
    var list = state.designs.filter(function (d) {
      if (q) {
        var match =
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.colour.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (ui.category !== 'All' && d.category !== ui.category) return false;
      if (ui.colour !== 'All Colours' && d.colour.toLowerCase() !== ui.colour.toLowerCase()) return false;
      if (ui.inStockOnly && d.stock <= 0) return false;
      return true;
    });

    list.sort(function (a, b) {
      if (ui.sort === 'price-asc') return a.price - b.price;
      if (ui.sort === 'price-desc') return b.price - a.price;
      return (a.featuredOrder || 999) - (b.featuredOrder || 999);
    });
    return list;
  }

  function renderProductGrid() {
    var grid = document.getElementById('product-grid');
    var countEl = document.getElementById('showing-count-label');
    if (!grid) return;

    var list = getFilteredDesigns();
    if (countEl) countEl.textContent = 'Showing ' + list.length + ' design' + (list.length === 1 ? '' : 's');

    if (!list.length) {
      grid.innerHTML =
        '<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:42px;">' +
        '<h3 style="margin:0 0 6px;font-size:24px;">No designs match your filters</h3>' +
        '<p style="color:var(--ink-muted);margin:0;">Try clearing your search or selecting "All" categories.</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = list.map(function (d, idx) {
      var qty = getCardQty(d.code);
      var outOfStock = d.stock <= 0;
      var overStock = !outOfStock && qty > d.stock;
      var disableAdd = outOfStock || overStock;
      var isIvory = d.colour.toLowerCase() === 'ivory';
      var warnText = overStock ? ('Only ' + d.stock + ' available in stock') : '';

      return (
        '<article class="product-card" data-card-code="' + d.code + '" style="animation-delay:' + (idx * 45) + 'ms;">' +
        '<div class="swatch-panel ' + (isIvory ? 'ivory-theme' : '') + '" data-open-detail="' + d.code + '" style="background:' + D.getGradientForColour(d.colour) + ';">' +
        '<div class="swatch-sheen"></div>' +
        '<span class="swatch-code-tag">' + D.escapeHTML(d.code) + '</span>' +
        '<div class="stock-badge-float">' + stockBadgeHTML(d.stock) + '</div>' +
        '<div class="swatch-art-wrap">' + D.renderSareeArtSVG(d, 210) + '</div>' +
        '<div class="swatch-colour-pill">' + D.escapeHTML(d.colour) + '</div>' +
        '</div>' +

        '<div class="card-body">' +
        '<div class="card-cat-row"><span>' + D.escapeHTML(d.category) + '</span><span>Handloom</span></div>' +
        '<h3 class="card-title" data-open-detail="' + d.code + '">' + D.escapeHTML(d.name) + '</h3>' +
        '<div class="card-fabric">' + D.escapeHTML(d.fabric) + '</div>' +

        '<div class="card-price-row">' +
        '<span class="price-tag">' + D.formatINR(d.price) + '</span>' +
        '<span style="font-size:11.5px;color:var(--ink-muted);">Incl. GST</span>' +
        '</div>' +

        '<div class="card-actions">' +
        '<div class="stepper">' +
        '<button class="stepper-btn" data-qty-dec="' + d.code + '" type="button" ' + (outOfStock || qty <= 1 ? 'disabled' : '') + '>&minus;</button>' +
        '<span class="stepper-val" id="card-qty-val-' + d.code + '">' + (outOfStock ? 0 : qty) + '</span>' +
        '<button class="stepper-btn" data-qty-inc="' + d.code + '" type="button" ' + (outOfStock ? 'disabled' : '') + '>+</button>' +
        '</div>' +
        '<button class="btn btn-primary btn-sm" data-add-cart="' + d.code + '" type="button" ' + (disableAdd ? 'disabled' : '') + '>Add to Cart</button>' +
        '</div>' +
        '<div class="qty-warning" id="card-warn-' + d.code + '">' + D.escapeHTML(warnText) + '</div>' +
        '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-open-detail]').forEach(function (el) {
      el.addEventListener('click', function () {
        openProductDetailModal(el.getAttribute('data-open-detail'));
      });
    });

    grid.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var code = btn.getAttribute('data-qty-dec');
        ui.cardQty[code] = Math.max(1, getCardQty(code) - 1);
        renderProductGrid();
      });
    });

    grid.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var code = btn.getAttribute('data-qty-inc');
        ui.cardQty[code] = getCardQty(code) + 1;
        renderProductGrid();
      });
    });

    grid.querySelectorAll('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var code = btn.getAttribute('data-add-cart');
        addToCart(code, getCardQty(code));
      });
    });
  }

  function openHowItWorksModal() {
    var body =
      '<div style="display:grid;gap:12px;">' +
      [
        { n: '1', t: 'Choose design', d: 'Filter Maheshwari sarees, Chanderi sarees, or suit sets by colour, price, and live stock.' },
        { n: '2', t: 'Add to cart', d: 'Select quantity using the stepper and add items to your handloom cart.' },
        { n: '3', t: 'Fill name & address', d: 'Enter your name, 10-digit mobile, city, 6-digit PIN code, and payment preference.' },
        { n: '4', t: 'We confirm on WhatsApp & dispatch PAN India', d: 'Your order reaches Kamayani instantly. We confirm on WhatsApp and ship across India (free above ₹2,999).' }
      ].map(function (st) {
        return (
          '<div style="display:flex;gap:12px;align-items:flex-start;padding:12px;background:var(--bg-cream);border-radius:12px;border:1px solid var(--border);">' +
          '<div style="width:28px;height:28px;border-radius:50%;background:var(--maroon);color:#FFF8EE;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + st.n + '</div>' +
          '<div><strong style="font-size:15px;">' + st.t + '</strong><div style="font-size:13px;color:var(--ink-muted);">' + st.d + '</div></div>' +
          '</div>'
        );
      }).join('') +
      '</div>';

    openModal('How Ordering Works', body, '<button class="btn btn-primary" id="how-close" type="button">Got it</button>');
    document.getElementById('how-close').addEventListener('click', closeModal);
  }

  function openProductDetailModal(code) {
    var d = state.designs.find(function (x) { return x.code === code; });
    if (!d) return;
    var modalQty = d.stock > 0 ? 1 : 0;
    var isIvory = d.colour.toLowerCase() === 'ivory';
    var lengthText = d.category === 'Suits' ? 'Top 2.5 m, Dupatta 2.5 m, Bottom 2.5 m' : '6.3 m with blouse piece';

    var body =
      '<div class="swatch-panel ' + (isIvory ? 'ivory-theme' : '') + '" style="height:206px;border-radius:14px;margin-bottom:16px;cursor:default;background:' + D.getGradientForColour(d.colour) + ';">' +
      '<span class="swatch-code-tag">' + D.escapeHTML(d.code) + '</span>' +
      '<div class="stock-badge-float">' + stockBadgeHTML(d.stock) + '</div>' +
      '<div class="swatch-art-wrap">' + D.renderSareeArtSVG(d, 235) + '</div>' +
      '<div class="swatch-colour-pill">' + D.escapeHTML(d.colour) + ' &bull; ' + D.escapeHTML(d.category) + '</div>' +
      '</div>' +
      '<p style="margin:0 0 14px;font-size:14.5px;color:var(--ink);">' + D.escapeHTML(d.description) + '</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;background:var(--bg-cream);padding:14px;border-radius:12px;border:1px solid var(--border);font-size:13px;margin-bottom:14px;">' +
      '<div><div style="color:var(--ink-muted);font-size:11.5px;">Fabric</div><strong>' + D.escapeHTML(d.fabric) + '</strong></div>' +
      '<div><div style="color:var(--ink-muted);font-size:11.5px;">Length</div><strong>' + D.escapeHTML(lengthText) + '</strong></div>' +
      '<div><div style="color:var(--ink-muted);font-size:11.5px;">Wash Care</div><strong>Dry clean recommended</strong></div>' +
      '<div><div style="color:var(--ink-muted);font-size:11.5px;">Price (Incl. GST)</div><strong style="color:var(--maroon);font-size:16px;">' + D.formatINR(d.price) + '</strong></div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span style="font-weight:600;">Quantity:</span>' +
      '<div class="stepper">' +
      '<button class="stepper-btn" id="m-qty-dec" type="button" ' + (d.stock <= 0 ? 'disabled' : '') + '>&minus;</button>' +
      '<span class="stepper-val" id="m-qty-val">' + modalQty + '</span>' +
      '<button class="stepper-btn" id="m-qty-inc" type="button" ' + (d.stock <= 0 ? 'disabled' : '') + '>+</button>' +
      '</div>' +
      '</div>' +
      '<div id="m-qty-warn" class="qty-warning"></div>' +
      '</div>';

    var footer =
      '<button class="btn btn-outline" id="m-prod-close" type="button">Close</button>' +
      '<button class="btn btn-primary" id="m-prod-add" type="button" ' + (d.stock <= 0 ? 'disabled' : '') + '>Add to Cart</button>';

    openModal(d.name, body, footer);

    function syncModalQty() {
      document.getElementById('m-qty-val').textContent = String(modalQty);
      var over = d.stock > 0 && modalQty > d.stock;
      document.getElementById('m-qty-warn').textContent = over ? ('Only ' + d.stock + ' available in stock') : '';
      document.getElementById('m-prod-add').disabled = (d.stock <= 0 || over);
    }

    document.getElementById('m-qty-dec').addEventListener('click', function () {
      modalQty = Math.max(1, modalQty - 1);
      syncModalQty();
    });
    document.getElementById('m-qty-inc').addEventListener('click', function () {
      modalQty += 1;
      syncModalQty();
    });
    document.getElementById('m-prod-close').addEventListener('click', closeModal);
    document.getElementById('m-prod-add').addEventListener('click', function () {
      if (addToCart(d.code, modalQty)) closeModal();
    });
  }

  // ==================== CART & CHECKOUT DRAWER ====================
  function renderCartDrawer() {
    var titleEl = document.getElementById('drawer-title');
    var subEl = document.getElementById('drawer-subtitle');
    var bodyEl = document.getElementById('drawer-body');

    var totalQty = ui.cart.reduce(function (s, i) { return s + i.qty; }, 0);
    var subtotal = ui.cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var shipping = ui.cart.length === 0 ? 0 : (subtotal > 2999 ? 0 : 149);
    var grandTotal = subtotal + shipping;

    if (ui.drawerMode === 'success' && ui.lastPlacedOrderNo) {
      var ord = state.orders.find(function (o) { return o.orderNo === ui.lastPlacedOrderNo; });
      titleEl.textContent = 'Order Confirmed';
      subEl.textContent = ord ? ord.orderNo : '';
      bodyEl.innerHTML =
        '<div style="background:var(--green-soft);border:1px solid #86EFAC;border-radius:14px;padding:18px;margin-bottom:16px;">' +
        '<div style="font-size:12px;font-weight:700;color:var(--green);text-transform:uppercase;">Order Placed Successfully</div>' +
        '<h3 style="margin:6px 0;font-size:26px;color:var(--ink);">Order ID: ' + D.escapeHTML(ord.orderNo) + '</h3>' +
        '<p style="margin:4px 0 0;font-weight:600;color:var(--green);">We will confirm your order on WhatsApp within 2 working hours.</p>' +
        '</div>' +
        '<div class="panel-card" style="box-shadow:none;padding:14px;">' +
        '<div style="font-weight:700;margin-bottom:8px;">Order Summary</div>' +
        ord.items.map(function (it) {
          return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);"><span>' + D.escapeHTML(it.code) + ' &times; ' + it.qty + '</span><strong>' + D.formatINR(it.amount) + '</strong></div>';
        }).join('') +
        '<div style="display:flex;justify-content:space-between;padding:6px 0;"><span>Shipping</span><strong>' + (ord.shipping === 0 ? 'FREE' : D.formatINR(ord.shipping)) + '</strong></div>' +
        '<div style="display:flex;justify-content:space-between;padding:8px 0 0;border-top:2px solid var(--maroon);font-size:16px;font-weight:800;"><span>Grand Total</span><span>' + D.formatINR(ord.total) + '</span></div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;margin-top:16px;">' +
        '<button class="btn btn-outline" id="btn-succ-continue" type="button" style="flex:1;">Continue Shopping</button>' +
        '<button class="btn btn-primary" id="btn-succ-owner" type="button" style="flex:1;">View in Owner Dashboard</button>' +
        '</div>';

      document.getElementById('btn-succ-continue').addEventListener('click', function () {
        ui.drawerMode = 'cart';
        closeCartDrawer();
      });
      document.getElementById('btn-succ-owner').addEventListener('click', function () {
        ui.drawerMode = 'cart';
        closeCartDrawer();
        setView('owner');
      });
      return;
    }

    if (ui.drawerMode === 'checkout') {
      var cd = ui.checkoutDraft;
      titleEl.textContent = 'Checkout Details';
      subEl.textContent = totalQty + ' item' + (totalQty === 1 ? '' : 's') + ' • Total ' + D.formatINR(grandTotal);
      bodyEl.innerHTML =
        '<form id="checkout-form" novalidate>' +
        '<div class="form-grid">' +
        '<div class="form-group full">' +
        '<label class="form-label" for="co-name">Full Name *</label>' +
        '<input id="co-name" class="form-control" type="text" placeholder="Enter your full name" value="' + D.escapeHTML(cd.fullName) + '">' +
        '<div id="co-name-err" class="field-error"></div>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="co-mobile">Mobile Number (10 digits) *</label>' +
        '<input id="co-mobile" class="form-control" type="tel" maxlength="10" placeholder="98XXXXXXXX" value="' + D.escapeHTML(cd.mobile) + '">' +
        '<div id="co-mobile-err" class="field-error"></div>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="co-city">City *</label>' +
        '<input id="co-city" class="form-control" type="text" placeholder="e.g. Indore" value="' + D.escapeHTML(cd.city) + '">' +
        '<div id="co-city-err" class="field-error"></div>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="co-pin">PIN Code (6 digits) *</label>' +
        '<input id="co-pin" class="form-control" type="text" maxlength="6" placeholder="452001" value="' + D.escapeHTML(cd.pin) + '">' +
        '<div id="co-pin-err" class="field-error"></div>' +
        '</div>' +
        '<div class="form-group full">' +
        '<label class="form-label" for="co-address">Full Address *</label>' +
        '<textarea id="co-address" class="form-control" rows="2" placeholder="House/Shop no, Street, Area">' + D.escapeHTML(cd.address) + '</textarea>' +
        '<div id="co-address-err" class="field-error"></div>' +
        '</div>' +
        '<div class="form-group full">' +
        '<span class="form-label">Customer Type</span>' +
        '<div class="radio-row">' +
        '<label class="radio-label"><input type="radio" name="co-type" value="Retail" ' + (cd.customerType === 'Retail' ? 'checked' : '') + '> Retail</label>' +
        '<label class="radio-label"><input type="radio" name="co-type" value="Wholesale" ' + (cd.customerType === 'Wholesale' ? 'checked' : '') + '> Wholesale</label>' +
        '</div>' +
        '</div>' +
        '<div class="form-group full">' +
        '<span class="form-label">Payment Method</span>' +
        '<div class="radio-row">' +
        '<label class="radio-label"><input type="radio" name="co-pay" value="UPI / Bank Transfer" ' + (cd.paymentMode === 'UPI / Bank Transfer' ? 'checked' : '') + '> UPI / Bank Transfer</label>' +
        '<label class="radio-label"><input type="radio" name="co-pay" value="Cash on Delivery" ' + (cd.paymentMode === 'Cash on Delivery' ? 'checked' : '') + '> Cash on Delivery</label>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div style="margin-top:16px;padding:12px;background:var(--bg-cream);border-radius:10px;border:1px solid var(--border);display:flex;justify-content:space-between;font-weight:800;">' +
        '<span>Payable Amount</span><span>' + D.formatINR(grandTotal) + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:10px;margin-top:16px;">' +
        '<button class="btn btn-outline" id="btn-back-cart" type="button">Back to Cart</button>' +
        '<button class="btn btn-primary" id="btn-place-order" type="submit" style="flex:1;">Place Order</button>' +
        '</div>' +
        '</form>';

      document.getElementById('btn-back-cart').addEventListener('click', function () {
        ui.drawerMode = 'cart';
        renderCartDrawer();
      });

      document.getElementById('checkout-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var name = document.getElementById('co-name').value.trim();
        var mobile = document.getElementById('co-mobile').value.trim();
        var city = document.getElementById('co-city').value.trim();
        var pin = document.getElementById('co-pin').value.trim();
        var address = document.getElementById('co-address').value.trim();
        var typeEl = document.querySelector('input[name="co-type"]:checked');
        var payEl = document.querySelector('input[name="co-pay"]:checked');
        var custType = typeEl ? typeEl.value : 'Retail';
        var payMode = payEl ? payEl.value : 'UPI / Bank Transfer';

        cd.fullName = name;
        cd.mobile = mobile;
        cd.city = city;
        cd.pin = pin;
        cd.address = address;
        cd.customerType = custType;
        cd.paymentMode = payMode;

        function setErr(id, msg) {
          var inp = document.getElementById(id);
          var err = document.getElementById(id + '-err');
          if (inp) inp.classList.toggle('invalid', !!msg);
          if (err) err.textContent = msg || '';
        }

        var ok = true;
        if (!name) { setErr('co-name', 'Full name is required'); ok = false; } else setErr('co-name', '');
        if (!/^\d{10}$/.test(mobile)) { setErr('co-mobile', 'Enter a valid 10-digit mobile number'); ok = false; } else setErr('co-mobile', '');
        if (!city) { setErr('co-city', 'City is required'); ok = false; } else setErr('co-city', '');
        if (!/^\d{6}$/.test(pin)) { setErr('co-pin', 'Enter a valid 6-digit PIN code'); ok = false; } else setErr('co-pin', '');
        if (!address) { setErr('co-address', 'Full address is required'); ok = false; } else setErr('co-address', '');

        if (!ok) {
          showToast('Please fix the highlighted fields', 'error');
          return;
        }

        // Create order and reduce stock
        var orderNo = 'KAM-ORD-' + state.nextOrderSeq++;
        var orderItems = ui.cart.map(function (c) {
          var des = state.designs.find(function (d) { return d.code === c.code; });
          if (des) des.stock = Math.max(0, des.stock - c.qty);
          return {
            code: c.code,
            name: c.name,
            qty: c.qty,
            rate: c.price,
            amount: c.price * c.qty
          };
        });

        var newOrder = {
          orderNo: orderNo,
          date: D.TODAY_ISO,
          customerName: name,
          mobile: mobile,
          city: city,
          pin: pin,
          address: address,
          customerType: custType,
          paymentMode: payMode,
          paymentLabel: payMode === 'Cash on Delivery' ? 'COD' : 'UPI',
          items: orderItems,
          subtotal: subtotal,
          shipping: shipping,
          total: grandTotal,
          status: 'New',
          courier: '',
          trackingId: '',
          isJustPlaced: true
        };

        state.orders.unshift(newOrder);
        ui.cart = [];
        ui.lastPlacedOrderNo = orderNo;
        ui.drawerMode = 'success';
        ui.checkoutDraft = { fullName: '', mobile: '', city: '', pin: '', address: '', customerType: 'Retail', paymentMode: 'UPI / Bank Transfer' };
        updateCartBadge();
        showToast('Order ' + orderNo + ' placed!', 'success');
        if (ui.view === 'customer') renderProductGrid();
        else renderOwnerView();
        renderCartDrawer();
      });
      return;
    }

    // Default: Cart view
    titleEl.textContent = 'Your Handloom Cart';
    subEl.textContent = totalQty + ' item' + (totalQty === 1 ? '' : 's') + ' selected';

    bodyEl.innerHTML =
      (ui.cart.length ? ui.cart.map(function (item) {
        var des = state.designs.find(function (d) { return d.code === item.code; });
        var maxStk = des ? des.stock : item.qty;
        return (
          '<div style="padding:12px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;background:var(--bg-cream);">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;">' +
          '<div><strong>' + D.escapeHTML(item.code) + '</strong> &bull; ' + D.escapeHTML(item.name) +
          '<div style="font-size:12px;color:var(--ink-muted);">' + D.formatINR(item.price) + ' each</div></div>' +
          '<strong style="color:var(--maroon-deep);">' + D.formatINR(item.price * item.qty) + '</strong>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">' +
          '<div class="stepper">' +
          '<button class="stepper-btn" data-cart-dec="' + item.code + '" type="button">&minus;</button>' +
          '<span class="stepper-val">' + item.qty + '</span>' +
          '<button class="stepper-btn" data-cart-inc="' + item.code + '" type="button" ' + (item.qty >= maxStk ? 'disabled' : '') + '>+</button>' +
          '</div>' +
          '<button class="btn btn-sm btn-outline" data-cart-rem="' + item.code + '" type="button" style="color:var(--red);">Remove</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') : '<div style="text-align:center;padding:36px 12px;color:var(--ink-muted);">Your cart is empty. Add sarees or suit sets from the collection.</div>') +

      '<div style="border-top:1px solid var(--border);padding-top:14px;margin-top:14px;">' +
      '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Subtotal</span><strong>' + D.formatINR(subtotal) + '</strong></div>' +
      '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Shipping <span style="font-size:11.5px;color:var(--ink-muted);">(FREE above ₹2,999, else ₹149)</span></span><strong>' + (ui.cart.length === 0 ? '₹0' : (shipping === 0 ? '<span style="color:var(--green);">FREE</span>' : D.formatINR(shipping))) + '</strong></div>' +
      '<div style="display:flex;justify-content:space-between;padding-top:8px;border-top:2px solid var(--maroon);font-size:17px;font-weight:800;"><span>Grand Total</span><span>' + D.formatINR(grandTotal) + '</span></div>' +
      '<button class="btn btn-primary" id="btn-proceed-order" type="button" style="width:100%;margin-top:14px;" ' + (ui.cart.length === 0 ? 'disabled' : '') + '>Proceed to Order</button>' +
      '</div>';

    bodyEl.querySelectorAll('[data-cart-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-cart-dec');
        var it = ui.cart.find(function (x) { return x.code === code; });
        if (!it) return;
        it.qty -= 1;
        if (it.qty <= 0) ui.cart = ui.cart.filter(function (x) { return x.code !== code; });
        updateCartBadge();
        renderCartDrawer();
      });
    });

    bodyEl.querySelectorAll('[data-cart-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-cart-inc');
        var it = ui.cart.find(function (x) { return x.code === code; });
        var des = state.designs.find(function (d) { return d.code === code; });
        if (it && des && it.qty < des.stock) {
          it.qty += 1;
          updateCartBadge();
          renderCartDrawer();
        }
      });
    });

    bodyEl.querySelectorAll('[data-cart-rem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-cart-rem');
        ui.cart = ui.cart.filter(function (x) { return x.code !== code; });
        updateCartBadge();
        renderCartDrawer();
      });
    });

    document.getElementById('btn-proceed-order').addEventListener('click', function () {
      if (!ui.cart.length) return;
      ui.drawerMode = 'checkout';
      renderCartDrawer();
    });
  }

  // ==================== OWNER DASHBOARD ====================
  function renderOwnerView() {
    var root = document.getElementById('owner-view');
    var todayOrders = state.orders.filter(function (o) { return o.date === D.TODAY_ISO; });
    var todaySales = todayOrders.reduce(function (s, o) { return s + o.total; }, 0);
    var pendingCount = state.orders.filter(function (o) { return o.status === 'New' || o.status === 'Confirmed'; }).length;
    var lowStockDesigns = state.designs.filter(function (d) { return d.stock <= 3; });
    var lowCodes = lowStockDesigns.map(function (d) { return d.code; }).join(', ');

    var qStock = ui.stockSearch.trim().toLowerCase();
    var filteredStock = state.designs.filter(function (d) {
      return !qStock || d.code.toLowerCase().includes(qStock) || d.name.toLowerCase().includes(qStock);
    });

    var statuses = ['New', 'Confirmed', 'Packed', 'Dispatched', 'Delivered', 'Cancelled'];
    var ad = ui.addDesignDraft;

    // Category revenue breakdown for Owner Analytics widget
    var catSales = { 'Maheshwari Sarees': 0, 'Chanderi Sarees': 0, 'Suits': 0 };
    var typeSales = { Retail: 0, Wholesale: 0 };
    state.orders.forEach(function (o) {
      if (o.status === 'Cancelled') return;
      typeSales[o.customerType] = (typeSales[o.customerType] || 0) + o.total;
      o.items.forEach(function (it) {
        var des = state.designs.find(function (d) { return d.code === it.code; });
        var cat = des ? des.category : 'Maheshwari Sarees';
        catSales[cat] = (catSales[cat] || 0) + it.amount;
      });
    });
    var maxCatSale = Math.max(catSales['Maheshwari Sarees'], catSales['Chanderi Sarees'], catSales['Suits'], 1);

    root.innerHTML =
      '<div class="page-container">' +
      '<div class="owner-hero-bar">' +
      '<div>' +
      '<h1 style="margin:0;font-size:32px;color:var(--maroon-deep);">Kamayani Management Suite</h1>' +
      '<p style="margin:2px 0 0;color:var(--ink-muted);">Live customer orders, billing, handloom inventory &amp; PAN India dispatch</p>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<span class="badge badge-maroon" style="padding:6px 12px;">' + state.orders.length + ' Total Orders</span>' +
      '<span class="badge badge-gold" style="padding:6px 12px;">' + state.designs.length + ' Active Designs</span>' +
      '</div>' +
      '</div>' +

      '<div class="stats-grid">' +
      '<div class="stat-card"><div class="stat-label">Today\'s Orders</div><div id="stat-today-orders" class="stat-value">' + todayOrders.length + '</div><div class="stat-sub">Placed on ' + D.formatDate(D.TODAY_ISO) + '</div></div>' +
      '<div class="stat-card gold"><div class="stat-label">Today\'s Sales</div><div id="stat-today-sales" class="stat-value" style="color:var(--maroon);">' + D.formatINR(todaySales) + '</div><div class="stat-sub">Sum of today\'s orders</div></div>' +
      '<div class="stat-card amber"><div class="stat-label">Pending Orders</div><div id="stat-pending-orders" class="stat-value" style="color:var(--amber);">' + pendingCount + '</div><div class="stat-sub">New + Confirmed</div></div>' +
      '<div class="stat-card green"><div class="stat-label">Low Stock Designs (&le; 3)</div><div id="stat-low-stock" class="stat-value" style="color:var(--red);">' + lowStockDesigns.length + '</div><div id="stat-low-codes" class="stat-sub">' + (lowCodes || 'All designs stocked') + '</div></div>' +
      '</div>' +

      '<div class="analytics-grid">' +
      '<div class="panel-card" style="margin-bottom:0;">' +
      '<div class="panel-head"><h2 class="panel-title">Sales by Handloom Category</h2><span style="font-size:12px;color:var(--ink-muted);">All non-cancelled orders</span></div>' +
      [
        { label: 'Maheshwari Sarees', val: catSales['Maheshwari Sarees'], color: '#7B1E2B' },
        { label: 'Chanderi Sarees', val: catSales['Chanderi Sarees'], color: '#C9A227' },
        { label: 'Suit Sets', val: catSales['Suits'], color: '#166534' }
      ].map(function (row) {
        var pct = Math.round((row.val / maxCatSale) * 100);
        return '<div class="metric-bar-row"><div class="metric-bar-head"><span>' + row.label + '</span><strong>' + D.formatINR(row.val) + '</strong></div><div class="metric-bar-track"><div class="metric-bar-fill" style="width:' + pct + '%;background:' + row.color + ';"></div></div></div>';
      }).join('') +
      '</div>' +
      '<div class="panel-card" style="margin-bottom:0;">' +
      '<div class="panel-head"><h2 class="panel-title">Retail vs Wholesale</h2></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
      '<div style="padding:14px;background:var(--bg-cream);border-radius:12px;border:1px solid var(--border);"><div style="font-size:12px;color:var(--ink-muted);font-weight:600;">Retail Revenue</div><div style="font-family:\'Cormorant Garamond\',serif;font-size:26px;font-weight:700;color:var(--maroon-deep);">' + D.formatINR(typeSales.Retail) + '</div></div>' +
      '<div style="padding:14px;background:var(--gold-soft);border-radius:12px;border:1px solid rgba(201,162,39,0.4);"><div style="font-size:12px;color:#8A690E;font-weight:600;">Wholesale Revenue</div><div style="font-family:\'Cormorant Garamond\',serif;font-size:26px;font-weight:700;color:var(--maroon-deep);">' + D.formatINR(typeSales.Wholesale) + '</div></div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title">Orders (' + state.orders.length + ')</h2></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Order ID</th><th>Customer</th><th>Mobile</th><th>City</th><th>Type</th><th>Items</th><th>Total ₹</th><th>Payment</th><th>Status</th><th>Bill</th></tr></thead><tbody>' +
      state.orders.map(function (o) {
        var itemsTxt = o.items.map(function (it) { return it.code + ' ×' + it.qty; }).join(' + ');
        var dd = ui.dispatchDrafts[o.orderNo] || { courier: '', trackingId: '' };
        var packedHelper = o.status === 'Packed' ? (
          '<div class="dispatch-inline">' +
          '<input class="form-control" style="max-width:140px;padding:6px 8px;font-size:12px;" id="dsp-cour-' + o.orderNo + '" type="text" placeholder="Courier name" value="' + D.escapeHTML(dd.courier) + '">' +
          '<input class="form-control" style="max-width:130px;padding:6px 8px;font-size:12px;" id="dsp-trk-' + o.orderNo + '" type="text" placeholder="Tracking ID" value="' + D.escapeHTML(dd.trackingId) + '">' +
          '<button class="btn btn-primary btn-sm" data-mark-dispatched="' + o.orderNo + '" type="button">Mark Dispatched</button>' +
          '</div>'
        ) : '';
        var trackingNote = (o.status === 'Dispatched' && o.courier && o.trackingId)
          ? '<div style="font-size:11.5px;color:var(--green);font-weight:600;margin-top:4px;">Courier: ' + D.escapeHTML(o.courier) + ' • Tracking: ' + D.escapeHTML(o.trackingId) + '</div>'
          : '';

        return (
          '<tr class="' + (o.isJustPlaced ? 'new-order-row' : '') + '">' +
          '<td><strong>' + D.escapeHTML(o.orderNo) + '</strong><div style="font-size:11px;color:var(--ink-muted);">' + D.formatDate(o.date) + '</div></td>' +
          '<td><strong>' + D.escapeHTML(o.customerName) + '</strong></td>' +
          '<td>' + D.escapeHTML(o.mobile) + '</td>' +
          '<td>' + D.escapeHTML(o.city) + '</td>' +
          '<td><span class="badge ' + (o.customerType === 'Wholesale' ? 'badge-gold' : 'badge-maroon') + '">' + D.escapeHTML(o.customerType) + '</span></td>' +
          '<td>' + D.escapeHTML(itemsTxt) + trackingNote + packedHelper + '</td>' +
          '<td><strong>' + D.formatINR(o.total) + '</strong></td>' +
          '<td>' + D.escapeHTML(o.paymentLabel) + '</td>' +
          '<td><select class="form-control order-status-sel" data-ord-status="' + o.orderNo + '" style="min-width:130px;padding:6px 28px 6px 8px;font-size:12.5px;">' +
          statuses.map(function (st) { return '<option value="' + st + '" ' + (o.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') +
          '</select></td>' +
          '<td><button class="btn btn-outline btn-sm" data-open-bill="' + o.orderNo + '" type="button">Bill</button></td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>' +

      '<div class="panel-card">' +
      '<div class="panel-head">' +
      '<h2 class="panel-title">Stock Inventory</h2>' +
      '<input id="owner-stock-search" class="form-control" style="max-width:280px;" type="text" placeholder="Search stock by code or name…" value="' + D.escapeHTML(ui.stockSearch) + '">' +
      '</div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Code</th><th>Design</th><th>Category</th><th>Price ₹</th><th>Stock</th><th>Status</th></tr></thead><tbody>' +
      filteredStock.map(function (d) {
        return (
          '<tr>' +
          '<td><strong>' + D.escapeHTML(d.code) + '</strong></td>' +
          '<td>' + D.escapeHTML(d.name) + ' <span style="font-size:11.5px;color:var(--ink-muted);">(' + D.escapeHTML(d.colour) + ')</span></td>' +
          '<td>' + D.escapeHTML(d.category) + '</td>' +
          '<td><strong>' + D.formatINR(d.price) + '</strong></td>' +
          '<td><div style="display:flex;align-items:center;gap:6px;"><input id="stk-inp-' + d.code + '" class="form-control" type="number" min="0" value="' + d.stock + '" style="width:76px;padding:5px 8px;"><button class="btn btn-primary btn-sm" data-save-stock="' + d.code + '" type="button">Save</button></div></td>' +
          '<td>' + stockBadgeHTML(d.stock) + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>' +

      '<div class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title">Add New Design</h2></div>' +
      (ui.addDesignSuccessMsg ? '<div style="margin-bottom:14px;padding:10px 14px;background:var(--green-soft);color:var(--green);border-radius:10px;font-weight:600;">' + D.escapeHTML(ui.addDesignSuccessMsg) + '</div>' : '') +
      '<form id="add-design-form" novalidate>' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label" for="add-code">Design Code *</label><input id="add-code" class="form-control" type="text" placeholder="e.g. KAM-M04" value="' + D.escapeHTML(ad.code) + '"><div id="add-code-err" class="field-error"></div></div>' +
      '<div class="form-group"><label class="form-label" for="add-name">Design Name *</label><input id="add-name" class="form-control" type="text" placeholder="e.g. Maheshwari Saree — Teal" value="' + D.escapeHTML(ad.name) + '"><div id="add-name-err" class="field-error"></div></div>' +
      '<div class="form-group"><label class="form-label" for="add-cat">Category</label><select id="add-cat" class="form-control">' +
      ['Maheshwari Sarees', 'Chanderi Sarees', 'Suits'].map(function (c) { return '<option value="' + c + '" ' + (ad.category === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="form-group"><label class="form-label" for="add-colour">Colour *</label><input id="add-colour" class="form-control" type="text" placeholder="e.g. Teal, Maroon, Green" value="' + D.escapeHTML(ad.colour) + '"><div id="add-colour-err" class="field-error"></div></div>' +
      '<div class="form-group"><label class="form-label" for="add-price">Price ₹ *</label><input id="add-price" class="form-control" type="number" min="1" placeholder="e.g. 3099" value="' + D.escapeHTML(ad.price) + '"><div id="add-price-err" class="field-error"></div></div>' +
      '<div class="form-group"><label class="form-label" for="add-stock">Initial Stock *</label><input id="add-stock" class="form-control" type="number" min="0" placeholder="e.g. 7" value="' + D.escapeHTML(ad.stock) + '"><div id="add-stock-err" class="field-error"></div></div>' +
      '<div class="form-group full"><label class="form-label" for="add-desc">Description</label><input id="add-desc" class="form-control" type="text" placeholder="Handloom weave details..." value="' + D.escapeHTML(ad.description) + '"></div>' +
      '</div>' +
      '<div style="margin-top:14px;"><button class="btn btn-primary" type="submit">Add Design to Catalogue &amp; Stock</button></div>' +
      '</form>' +
      '</div>' +
      '</div>';

    // Order status changes
    root.querySelectorAll('.order-status-sel').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var ono = sel.getAttribute('data-ord-status');
        var ord = state.orders.find(function (x) { return x.orderNo === ono; });
        if (!ord) return;
        ord.status = sel.value;
        showToast(ono + ' status updated to ' + sel.value, 'success');
        renderOwnerView();
      });
    });

    // Inline Dispatch Helper
    root.querySelectorAll('[data-mark-dispatched]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ono = btn.getAttribute('data-mark-dispatched');
        var ord = state.orders.find(function (x) { return x.orderNo === ono; });
        if (!ord) return;
        var cour = document.getElementById('dsp-cour-' + ono).value.trim();
        var trk = document.getElementById('dsp-trk-' + ono).value.trim();
        if (!cour || !trk) {
          showToast('Enter both Courier name and Tracking ID', 'error');
          return;
        }
        ord.courier = cour;
        ord.trackingId = trk;
        ord.status = 'Dispatched';
        showToast(ono + ' marked Dispatched (' + cour + ')', 'success');
        renderOwnerView();
      });
    });

    // Bill Modal
    root.querySelectorAll('[data-open-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openBillModal(btn.getAttribute('data-open-bill'));
      });
    });

    // Stock search & save
    var stkSearchEl = document.getElementById('owner-stock-search');
    stkSearchEl.addEventListener('input', function () {
      ui.stockSearch = stkSearchEl.value;
      renderOwnerView();
      var el = document.getElementById('owner-stock-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });

    root.querySelectorAll('[data-save-stock]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-save-stock');
        var des = state.designs.find(function (d) { return d.code === code; });
        var inp = document.getElementById('stk-inp-' + code);
        var val = Math.floor(Number(inp.value));
        if (!des || isNaN(val) || val < 0) {
          showToast('Enter a valid non-negative stock number', 'error');
          return;
        }
        des.stock = val;
        showToast(code + ' stock updated to ' + val, 'success');
        renderOwnerView();
      });
    });

    // Add Design Form
    document.getElementById('add-design-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('add-code').value.trim().toUpperCase();
      var name = document.getElementById('add-name').value.trim();
      var cat = document.getElementById('add-cat').value;
      var colour = document.getElementById('add-colour').value.trim();
      var price = Number(document.getElementById('add-price').value);
      var stkRaw = document.getElementById('add-stock').value;
      var stk = stkRaw === '' ? -1 : Math.floor(Number(stkRaw));
      var desc = document.getElementById('add-desc').value.trim() || 'Pure handloom weave from Indore.';

      function setAddErr(id, msg) {
        var inp = document.getElementById(id);
        var err = document.getElementById(id + '-err');
        if (inp) inp.classList.toggle('invalid', !!msg);
        if (err) err.textContent = msg || '';
      }

      var ok = true;
      if (!code) {
        setAddErr('add-code', 'Design code is required'); ok = false;
      } else if (state.designs.some(function (d) { return d.code.toUpperCase() === code; })) {
        setAddErr('add-code', 'Design code ' + code + ' already exists'); ok = false;
      } else setAddErr('add-code', '');

      if (!name) { setAddErr('add-name', 'Design name is required'); ok = false; } else setAddErr('add-name', '');
      if (!colour) { setAddErr('add-colour', 'Colour is required'); ok = false; } else setAddErr('add-colour', '');
      if (!price || price <= 0) { setAddErr('add-price', 'Price must be greater than 0'); ok = false; } else setAddErr('add-price', '');
      if (isNaN(stk) || stk < 0) { setAddErr('add-stock', 'Stock must be 0 or more'); ok = false; } else setAddErr('add-stock', '');

      if (!ok) {
        showToast('Please fix the design form errors', 'error');
        return;
      }

      state.designs.push({
        code: code,
        name: name,
        category: cat,
        colour: colour,
        fabric: D.getFabricLine(cat),
        price: price,
        stock: stk,
        description: desc,
        featuredOrder: state.designs.length + 1
      });

      ui.addDesignDraft = { code: '', name: '', category: 'Maheshwari Sarees', colour: 'Maroon', price: '', stock: '', description: '' };
      ui.addDesignSuccessMsg = 'Design ' + code + ' (' + name + ') added to Stock and Customer Catalogue.';
      showToast(code + ' added successfully!', 'success');
      renderOwnerView();
    });
  }

  function openBillModal(orderNo) {
    var o = state.orders.find(function (x) { return x.orderNo === orderNo; });
    if (!o) return;
    var invNo = o.orderNo.replace('KAM-ORD-', 'INV-');

    var billHTML =
      '<div class="bill-paper">' +
      '<div class="bill-header">' +
      '<div style="font-family:\'Cormorant Garamond\',serif;font-size:26px;font-weight:700;color:var(--maroon-deep);">Kamayani, Indore</div>' +
      '<div style="font-size:12px;color:var(--ink-muted);">Pure Handloom Maheshwari &amp; Chanderi &bull; PAN India Shipping</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:12px;">' +
      '<div><strong>Invoice:</strong> ' + D.escapeHTML(invNo) + '<br><strong>Order ID:</strong> ' + D.escapeHTML(o.orderNo) + '<br><strong>Date:</strong> ' + D.formatDate(o.date) + '</div>' +
      '<div style="text-align:right;"><strong>Customer:</strong> ' + D.escapeHTML(o.customerName) + '<br><strong>Mobile:</strong> ' + D.escapeHTML(o.mobile) + '<br><strong>City:</strong> ' + D.escapeHTML(o.city) + '</div>' +
      '</div>' +
      '<table><thead><tr><th>Code</th><th>Design</th><th>Qty</th><th>Rate</th><th style="text-align:right;">Amount</th></tr></thead><tbody>' +
      o.items.map(function (it) {
        return '<tr><td><strong>' + D.escapeHTML(it.code) + '</strong></td><td>' + D.escapeHTML(it.name) + '</td><td>' + it.qty + '</td><td>' + D.formatINR(it.rate) + '</td><td style="text-align:right;font-weight:700;">' + D.formatINR(it.amount) + '</td></tr>';
      }).join('') +
      '</tbody></table>' +
      '<div style="margin-top:12px;margin-left:auto;max-width:260px;font-size:13px;">' +
      '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal</span><span>' + D.formatINR(o.subtotal) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Shipping</span><span>' + (o.shipping === 0 ? 'FREE' : D.formatINR(o.shipping)) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;padding:4px 0;color:var(--ink-muted);font-size:12px;"><span>GST</span><span>GST included in price</span></div>' +
      '<div style="display:flex;justify-content:space-between;padding:8px 0 0;border-top:2px solid var(--maroon);font-size:16px;font-weight:800;"><span>Grand Total</span><span>' + D.formatINR(o.total) + '</span></div>' +
      '</div>' +
      '<div style="margin-top:16px;padding-top:12px;border-top:2px dashed rgba(201,162,39,0.6);text-align:center;font-weight:600;color:var(--maroon-deep);">Thank you for shopping with Kamayani</div>' +
      '</div>';

    openModal(
      'Invoice ' + invNo,
      billHTML,
      '<button class="btn btn-outline" id="bill-close" type="button">Close</button><button class="btn btn-primary" id="bill-print" type="button">Print Bill</button>'
    );

    document.getElementById('bill-close').addEventListener('click', closeModal);
    document.getElementById('bill-print').addEventListener('click', function () {
      document.getElementById('print-area').innerHTML = billHTML;
      setTimeout(function () { try { window.print(); } catch (e) {} }, 80);
    });
  }

  function init() {
    updateCartBadge();
    renderCustomerView();

    document.getElementById('toggle-customer').addEventListener('click', function () { setView('customer'); });
    document.getElementById('toggle-owner').addEventListener('click', function () { setView('owner'); });
    document.getElementById('btn-open-cart').addEventListener('click', function () { openCartDrawer('cart'); });

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    document.getElementById('drawer-close-btn').addEventListener('click', closeCartDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'drawer-backdrop') closeCartDrawer();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
