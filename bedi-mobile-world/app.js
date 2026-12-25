(function () {
  var D = window.BMWData;
  var state = D.createInitialState();

  var ui = {
    screen: 'dashboard',
    stockSearch: '',
    stockFilter: 'All',
    stockSort: 'newest',
    buySuccessPhoneId: null,
    buyDraft: {
      brand: 'Apple',
      customBrand: '',
      model: '',
      storage: '128GB',
      colour: '',
      imei: '',
      condition: 'Good',
      batteryHealth: 88,
      boxAvailable: true,
      chargerAvailable: true,
      sellerName: '',
      sellerMobile: '',
      sellerIdType: 'Aadhaar',
      sellerIdLast4: '',
      purchasePrice: '',
      expectedSalePrice: ''
    },
    sellDraft: {
      phoneSearch: '',
      phoneId: '',
      customerName: '',
      customerMobile: '',
      salePrice: '',
      discount: '0',
      paymentMode: 'UPI',
      advancePaid: '',
      warrantyDays: String(state.settings.defaultWarrantyDays || 7),
      accessories: ['Charger']
    },
    lastSavedBillNo: null,
    exchangeDraft: {
      newPhoneId: '',
      newPhonePrice: '',
      oldBrand: 'Apple',
      oldModel: '',
      oldStorage: '128GB',
      oldColour: '',
      oldImei: '',
      oldCondition: 'Good',
      oldBattery: '85',
      oldValue: '',
      customerName: '',
      customerMobile: '',
      paymentMode: 'UPI',
      warrantyDays: String(state.settings.defaultWarrantyDays || 7)
    },
    lastExchangeBillNo: null,
    warrantySearch: '',
    warrantyClaimProblem: '',
    customerSearch: '',
    reportPeriod: 'weekly'
  };

  var NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'stock', label: 'Stock', icon: 'stock' },
    { id: 'buy', label: 'Buy Phone', icon: 'buy' },
    { id: 'sell', label: 'Sell / Bill', icon: 'sell' },
    { id: 'exchange', label: 'Exchange', icon: 'exchange' },
    { id: 'warranty', label: 'Warranty', icon: 'warranty' },
    { id: 'customers', label: 'Customers', icon: 'customers' },
    { id: 'reports', label: 'Reports', icon: 'reports' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  function getIconSVG(name) {
    var icons = {
      dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
      stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
      buy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
      sell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>',
      exchange: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
      warranty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
      customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
      settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>'
    };
    return icons[name] || '';
  }

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    var toast = document.createElement('div');
    toast.className = 'toast ' + (type || 'success');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    }, 3200);
  }

  function formatIMEIHTML(imei) {
    var clean = String(imei || '');
    if (clean.length < 7) return '<span class="imei-text">' + D.escapeHTML(clean) + '</span>';
    var head = clean.slice(0, clean.length - 6);
    var tail = clean.slice(-6);
    return '<span class="imei-text">' + D.escapeHTML(head) + '<strong>' + D.escapeHTML(tail) + '</strong></span>';
  }

  function statusPillHTML(status) {
    var map = {
      'In Stock': 'pill-green',
      'In Repair': 'pill-amber',
      'Reserved': 'pill-blue',
      'Sold': 'pill-slate',
      'Pending': 'pill-red',
      'Repair mein hai': 'pill-amber',
      'Ready': 'pill-blue',
      'Delivered': 'pill-green'
    };
    return '<span class="pill ' + (map[status] || 'pill-slate') + '">' + D.escapeHTML(status) + '</span>';
  }

  function getActiveInventory() {
    return state.phones.filter(function (p) { return p.status !== 'Sold'; });
  }

  function getInStockPhones() {
    return state.phones.filter(function (p) { return p.status === 'In Stock'; });
  }

  function getPendingClaimsCount() {
    return state.warrantyClaims.filter(function (c) { return c.status === 'Pending'; }).length;
  }

  function nextBillNumber() {
    return 'BM-2026-' + String(state.nextBillSeq).padStart(3, '0');
  }

  function currentTimeString() {
    var now = new Date();
    var h = now.getHours();
    var m = String(now.getMinutes()).padStart(2, '0');
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return String(h).padStart(2, '0') + ':' + m + ' ' + ampm;
  }

  function findOrCreateCustomer(name, mobile) {
    var cleanMob = String(mobile || '').trim();
    var existing = state.customers.find(function (c) { return c.mobile === cleanMob; });
    if (existing) {
      if (name && name.trim()) existing.name = name.trim();
      return existing;
    }
    var cust = {
      id: 'CUST-' + String(state.nextCustomerSeq++).padStart(2, '0'),
      name: (name || 'Walk-in Customer').trim(),
      mobile: cleanMob,
      pendingBalance: 0
    };
    state.customers.unshift(cust);
    return cust;
  }

  function getCustomerStats(cust) {
    var custBills = state.bills.filter(function (b) {
      return b.customerId === cust.id || b.customerMobile === cust.mobile;
    });
    var totalSpent = custBills.reduce(function (sum, b) { return sum + b.netAmount; }, 0);
    return {
      bills: custBills,
      count: custBills.length,
      totalSpent: totalSpent
    };
  }

  function setFieldError(inputId, msg) {
    var el = document.getElementById(inputId);
    var errEl = document.getElementById(inputId + '-err');
    if (el) el.classList.toggle('invalid', !!msg);
    if (errEl) errEl.textContent = msg || '';
  }

  function navigateTo(screen) {
    ui.screen = screen;
    closeDrawer();
    renderNavigation();
    renderScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Modal helpers
  function openModal(title, bodyHTML, footerHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML || '';
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  // Drawer helpers
  function openDrawer(title, subtitle, bodyHTML) {
    document.getElementById('drawer-title').textContent = title;
    document.getElementById('drawer-subtitle').textContent = subtitle || '';
    document.getElementById('drawer-body').innerHTML = bodyHTML;
    document.getElementById('drawer-backdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  function renderNavigation() {
    document.getElementById('sidebar-shop-name').textContent = state.settings.shopName;
    document.getElementById('sidebar-shop-loc').textContent = state.settings.shortLocation;
    document.getElementById('topbar-date').textContent = D.formatDate(D.TODAY_ISO);

    var stockCount = getActiveInventory().length;
    var pendingClaims = getPendingClaimsCount();

    var navEl = document.getElementById('sidebar-nav');
    navEl.innerHTML = NAV_ITEMS.map(function (item) {
      var badge = '';
      if (item.id === 'stock') badge = '<span class="nav-badge">' + stockCount + '</span>';
      if (item.id === 'warranty' && pendingClaims > 0) badge = '<span class="nav-badge">' + pendingClaims + '</span>';
      return (
        '<button class="nav-item ' + (ui.screen === item.id ? 'active' : '') + '" data-nav="' + item.id + '" type="button">' +
        getIconSVG(item.icon) +
        '<span>' + item.label + '</span>' +
        badge +
        '</button>'
      );
    }).join('');

    navEl.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigateTo(btn.getAttribute('data-nav'));
      });
    });

    // Mobile bottom nav (4 primary + More)
    var mobilePrimary = ['dashboard', 'stock', 'buy', 'sell'];
    var bottomEl = document.getElementById('mobile-bottom-nav');
    bottomEl.innerHTML = mobilePrimary.map(function (id) {
      var item = NAV_ITEMS.find(function (n) { return n.id === id; });
      return (
        '<button class="mobile-nav-btn ' + (ui.screen === id ? 'active' : '') + '" data-mnav="' + id + '" type="button">' +
        getIconSVG(item.icon) +
        '<span>' + item.label.replace(' / Bill', '') + '</span>' +
        '</button>'
      );
    }).join('') +
      '<button class="mobile-nav-btn ' + (!mobilePrimary.includes(ui.screen) ? 'active' : '') + '" id="btn-mobile-more" type="button">' +
      getIconSVG('more') +
      '<span>More</span>' +
      '</button>';

    bottomEl.querySelectorAll('[data-mnav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigateTo(btn.getAttribute('data-mnav'));
      });
    });
    document.getElementById('btn-mobile-more').addEventListener('click', function () {
      var moreLinks = document.getElementById('mobile-more-links');
      moreLinks.innerHTML = NAV_ITEMS.filter(function (n) {
        return !mobilePrimary.includes(n.id);
      }).map(function (n) {
        return '<button class="btn btn-outline" data-morenav="' + n.id + '" type="button">' + getIconSVG(n.icon) + ' ' + n.label + '</button>';
      }).join('');
      moreLinks.querySelectorAll('[data-morenav]').forEach(function (b) {
        b.addEventListener('click', function () {
          document.getElementById('mobile-more-sheet').classList.add('hidden');
          navigateTo(b.getAttribute('data-morenav'));
        });
      });
      document.getElementById('mobile-more-sheet').classList.remove('hidden');
    });
  }

  // Global Search
  function setupGlobalSearch() {
    var input = document.getElementById('global-search-input');
    var clearBtn = document.getElementById('global-search-clear');
    var dropdown = document.getElementById('global-search-results');

    function renderDropdown() {
      var q = input.value.trim().toLowerCase();
      clearBtn.classList.toggle('hidden', !q);
      if (!q) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        return;
      }
      var phoneMatches = state.phones.filter(function (p) {
        return (
          p.imei.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }).slice(0, 6);

      var customerMatches = state.customers.filter(function (c) {
        return c.name.toLowerCase().includes(q) || c.mobile.includes(q);
      }).slice(0, 4);

      if (!phoneMatches.length && !customerMatches.length) {
        dropdown.innerHTML = '<div style="padding:14px;color:#64748B;text-align:center;">Koi result nahi mila.</div>';
        dropdown.classList.remove('hidden');
        return;
      }

      var html = '';
      if (phoneMatches.length) {
        html += '<div class="search-group-label">Phones (IMEI / Model)</div>';
        html += phoneMatches.map(function (p) {
          return (
            '<button class="search-result-item" data-search-phone="' + p.id + '" type="button">' +
            '<div><strong>' + D.escapeHTML(p.brand + ' ' + p.model) + '</strong> <span style="color:#64748B;">(' + D.escapeHTML(p.storage) + ')</span><div class="imei-text">IMEI: ' + D.escapeHTML(p.imei) + '</div></div>' +
            statusPillHTML(p.status) +
            '</button>'
          );
        }).join('');
      }
      if (customerMatches.length) {
        html += '<div class="search-group-label">Customers</div>';
        html += customerMatches.map(function (c) {
          return (
            '<button class="search-result-item" data-search-cust="' + c.id + '" type="button">' +
            '<div><strong>' + D.escapeHTML(c.name) + '</strong><div style="font-size:12px;color:#64748B;">' + D.escapeHTML(c.mobile) + '</div></div>' +
            (c.pendingBalance > 0 ? '<span class="pill pill-red">Bal ' + D.formatINR(c.pendingBalance) + '</span>' : '<span class="pill pill-green">Clear</span>') +
            '</button>'
          );
        }).join('');
      }

      dropdown.innerHTML = html;
      dropdown.classList.remove('hidden');

      dropdown.querySelectorAll('[data-search-phone]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-search-phone');
          var phone = state.phones.find(function (x) { return x.id === pid; });
          dropdown.classList.add('hidden');
          if (!phone) return;
          if (phone.status === 'Sold') {
            ui.warrantySearch = phone.imei;
            navigateTo('warranty');
          } else {
            ui.stockSearch = phone.imei;
            navigateTo('stock');
            openPhoneDrawer(phone.id);
          }
        });
      });

      dropdown.querySelectorAll('[data-search-cust]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-search-cust');
          dropdown.classList.add('hidden');
          ui.customerSearch = '';
          navigateTo('customers');
          openCustomerDrawer(cid);
        });
      });
    }

    input.addEventListener('input', renderDropdown);
    input.addEventListener('focus', renderDropdown);
    clearBtn.addEventListener('click', function () {
      input.value = '';
      renderDropdown();
      input.focus();
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.global-search-wrap')) {
        dropdown.classList.add('hidden');
      }
    });
  }

  // Count-up animation for KPI numbers
  function animateCountUps() {
    document.querySelectorAll('[data-countup]').forEach(function (el) {
      var target = Number(el.getAttribute('data-countup')) || 0;
      var isMoney = el.getAttribute('data-format') === 'inr';
      var duration = 360;
      var start = performance.now();
      function frame(now) {
        var progress = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(target * eased);
        el.textContent = isMoney ? D.formatINR(current) : String(current);
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  function getSparklineSVG(color, points) {
    return (
      '<svg width="76" height="28" viewBox="0 0 76 28" fill="none" aria-hidden="true">' +
      '<polyline points="' + points + '" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function getPhoneDeviceSVG(colourName) {
    var c = (colourName || '').toLowerCase();
    var fill = '#334155';
    if (c.indexOf('blue') !== -1 || c.indexOf('aqua') !== -1) fill = '#2563EB';
    else if (c.indexOf('purple') !== -1) fill = '#7C3AED';
    else if (c.indexOf('olive') !== -1 || c.indexOf('lime') !== -1 || c.indexOf('green') !== -1) fill = '#059669';
    else if (c.indexOf('coral') !== -1 || c.indexOf('pink') !== -1) fill = '#E11D63';
    else if (c.indexOf('beige') !== -1 || c.indexOf('white') !== -1 || c.indexOf('starlight') !== -1) fill = '#CBD5E1';
    return (
      '<svg width="26" height="32" viewBox="0 0 26 32" aria-hidden="true">' +
      '<rect x="2" y="1" width="22" height="30" rx="5" fill="' + fill + '" stroke="#0F172A" stroke-opacity="0.2" stroke-width="1"/>' +
      '<rect x="4" y="3.5" width="18" height="25" rx="3" fill="#0F172A" opacity="0.82"/>' +
      '<rect x="9.5" y="4.5" width="7" height="1.6" rx="0.8" fill="#475569"/>' +
      '<circle cx="13" cy="26.5" r="1" fill="#64748B"/>' +
      '</svg>'
    );
  }

  // ==================== SCREEN 1: DASHBOARD ====================
  function renderDashboard(container) {
    var todayBills = state.bills.filter(function (b) { return b.date === D.TODAY_ISO; });
    var todaySale = todayBills.reduce(function (s, b) { return s + b.netAmount; }, 0);
    var todayProfit = todayBills.reduce(function (s, b) { return s + b.profit; }, 0);

    var activePhones = getActiveInventory();
    var inStockCount = activePhones.filter(function (p) { return p.status === 'In Stock'; }).length;
    var repairCount = activePhones.filter(function (p) { return p.status === 'In Repair'; }).length;
    var reservedCount = activePhones.filter(function (p) { return p.status === 'Reserved'; }).length;
    var stockPurchaseVal = activePhones.reduce(function (s, p) { return s + p.purchasePrice; }, 0);

    var pendingClaims = getPendingClaimsCount();
    var activeClaims = state.warrantyClaims.filter(function (c) { return c.status !== 'Delivered'; }).length;

    // Last 7 days bar chart data
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var iso = D.daysAgoISO(i);
      var dayBills = state.bills.filter(function (b) { return b.date === iso; });
      var amt = dayBills.reduce(function (s, b) { return s + b.netAmount; }, 0);
      var label = i === 0 ? 'Aaj' : D.formatDate(iso).slice(0, 6);
      days.push({ iso: iso, label: label, amount: amt, isToday: i === 0 });
    }
    var maxBar = Math.max.apply(null, days.map(function (d) { return d.amount; }).concat([1]));

    // Purana stock (30+ days)
    var agingPhones = activePhones.filter(function (p) {
      return D.daysInStockFrom(p.purchaseDate) >= 30;
    }).sort(function (a, b) {
      return D.daysInStockFrom(b.purchaseDate) - D.daysInStockFrom(a.purchaseDate);
    });

    var recentBills = state.bills.slice().reverse().slice(0, 6);

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Dashboard</h1><p class="page-subtitle">' + D.escapeHTML(state.settings.shopName) + ' — Aaj ka poora hisaab</p></div>' +
      '</div>' +

      '<div class="quick-actions">' +
      '<button class="btn btn-primary" id="qa-buy" type="button">+ Phone Khareedna</button>' +
      '<button class="btn btn-outline" id="qa-sell" type="button">Bill Banana</button>' +
      '<button class="btn btn-outline" id="qa-exchange" type="button">Exchange</button>' +
      '<button class="btn btn-outline" id="qa-imei" type="button">IMEI Search</button>' +
      '</div>' +

      '<div class="kpi-grid">' +
      '<div class="kpi-card">' +
      '<div class="kpi-top"><span class="kpi-icon-badge">' + getIconSVG('sell') + '</span><span class="pill pill-blue">' + todayBills.length + ' Bills</span></div>' +
      '<div class="kpi-label">Aaj ki Sale</div>' +
      '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;">' +
      '<div class="kpi-value" data-countup="' + todaySale + '" data-format="inr">' + D.formatINR(todaySale) + '</div>' +
      getSparklineSVG('#2563EB', '2,22 16,18 30,20 44,11 58,14 74,4') +
      '</div>' +
      '<div class="kpi-sub">Total billing amount today</div>' +
      '</div>' +

      '<div class="kpi-card kpi-green">' +
      '<div class="kpi-top"><span class="kpi-icon-badge green">' + getIconSVG('reports') + '</span><span class="owner-only-tag">' + getIconSVG('lock') + ' Owner only</span></div>' +
      '<div class="kpi-label">Aaj ka Profit</div>' +
      '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;">' +
      '<div class="kpi-value" style="color:var(--green);" data-countup="' + todayProfit + '" data-format="inr">' + D.formatINR(todayProfit) + '</div>' +
      getSparklineSVG('#059669', '2,24 16,20 30,14 44,16 58,8 74,3') +
      '</div>' +
      '<div class="kpi-sub">Net margin on today\'s bills</div>' +
      '</div>' +

      '<div class="kpi-card kpi-indigo">' +
      '<div class="kpi-top"><span class="kpi-icon-badge indigo">' + getIconSVG('stock') + '</span><span class="pill pill-green">' + inStockCount + ' Ready</span></div>' +
      '<div class="kpi-label">Stock mein Phones</div>' +
      '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;">' +
      '<div class="kpi-value" data-countup="' + activePhones.length + '">' + activePhones.length + '</div>' +
      getSparklineSVG('#4F46E5', '2,16 16,14 30,18 44,10 58,12 74,9') +
      '</div>' +
      '<div class="kpi-sub">Value: ' + D.formatINR(stockPurchaseVal) + ' (' + repairCount + ' repair, ' + reservedCount + ' reserved)</div>' +
      '</div>' +

      '<div class="kpi-card kpi-amber">' +
      '<div class="kpi-top"><span class="kpi-icon-badge amber">' + getIconSVG('warranty') + '</span><span class="pill ' + (pendingClaims > 0 ? 'pill-red' : 'pill-green') + '">' + activeClaims + ' Active</span></div>' +
      '<div class="kpi-label">Warranty Claims Pending</div>' +
      '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;">' +
      '<div class="kpi-value" style="color:' + (pendingClaims > 0 ? 'var(--amber)' : 'var(--green)') + ';" data-countup="' + pendingClaims + '">' + pendingClaims + '</div>' +
      getSparklineSVG('#D97706', '2,12 16,18 30,10 44,15 58,11 74,14') +
      '</div>' +
      '<div class="kpi-sub">Pending review / action</div>' +
      '</div>' +
      '</div>' +

      '<div class="grid-dash">' +
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Last 7 din ki sale</h3><span class="field-hint">Daily revenue (₹)</span></div>' +
      '<div class="bar-chart">' +
      days.map(function (d) {
        var pct = Math.round((d.amount / maxBar) * 100);
        return (
          '<div class="bar-col ' + (d.isToday ? 'today' : '') + '">' +
          '<div class="bar-val">' + (d.amount > 0 ? D.formatINR(d.amount) : '₹0') + '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="height:' + Math.max(4, pct) + '%"></div></div>' +
          '<div class="bar-label">' + d.label + '</div>' +
          '</div>'
        );
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Purana stock (30+ din)</h3><span class="pill pill-amber">' + agingPhones.length + ' Phones</span></div>' +
      (agingPhones.length ? agingPhones.map(function (p) {
        var daysOld = D.daysInStockFrom(p.purchaseDate);
        return (
          '<div class="aging-item">' +
          '<div>' +
          '<div style="font-weight:700;">' + D.escapeHTML(p.brand + ' ' + p.model) + ' <span style="color:#64748B;font-weight:500;">(' + D.escapeHTML(p.storage) + ')</span></div>' +
          '<div style="font-size:12px;color:#64748B;">' + daysOld + ' din se stock mein · Sale: ' + D.formatINR(p.expectedSalePrice) + '</div>' +
          '</div>' +
          '<button class="btn btn-sm btn-amber-soft" data-cut-price="' + p.id + '" type="button">Price kam karo</button>' +
          '</div>'
        );
      }).join('') : '<div style="color:#64748B;padding:12px 0;">Koi phone 30+ din se purana nahi hai.</div>') +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Recent Bills</h3><button class="btn btn-sm btn-outline" id="btn-view-reports" type="button">Full Reports dekho</button></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Bill No</th><th>Customer</th><th>Phone</th><th>Amount</th><th>Payment</th><th>Time</th></tr></thead><tbody>' +
      recentBills.map(function (b) {
        return (
          '<tr class="clickable-row" data-bill-view="' + b.billNo + '">' +
          '<td><strong>' + D.escapeHTML(b.billNo) + '</strong></td>' +
          '<td>' + D.escapeHTML(b.customerName) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(b.customerMobile) + '</div></td>' +
          '<td>' + D.escapeHTML(b.phoneLabel) + '</td>' +
          '<td><strong>' + D.formatINR(b.netAmount) + '</strong></td>' +
          '<td><span class="pill ' + (b.paymentMode === 'Udhaar' ? 'pill-amber' : 'pill-blue') + '">' + D.escapeHTML(b.paymentMode) + '</span></td>' +
          '<td>' + D.formatDate(b.date) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(b.time) + '</div></td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    animateCountUps();

    document.getElementById('qa-buy').addEventListener('click', function () { navigateTo('buy'); });
    document.getElementById('qa-sell').addEventListener('click', function () { navigateTo('sell'); });
    document.getElementById('qa-exchange').addEventListener('click', function () { navigateTo('exchange'); });
    document.getElementById('qa-imei').addEventListener('click', function () {
      var gInput = document.getElementById('global-search-input');
      gInput.focus();
      showToast('Upar search box mein IMEI ya model type karein', 'info');
    });
    document.getElementById('btn-view-reports').addEventListener('click', function () { navigateTo('reports'); });

    container.querySelectorAll('[data-cut-price]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openPriceEditModal(btn.getAttribute('data-cut-price'));
      });
    });

    container.querySelectorAll('[data-bill-view]').forEach(function (row) {
      row.addEventListener('click', function () {
        var bNo = row.getAttribute('data-bill-view');
        var bill = state.bills.find(function (x) { return x.billNo === bNo; });
        if (bill) openBillViewModal(bill);
      });
    });
  }

  function openBillViewModal(bill) {
    openModal(
      'Bill ' + bill.billNo,
      renderBillHTML(bill),
      '<button class="btn btn-outline" id="m-close-bill" type="button">Close</button>' +
      '<button class="btn btn-primary" id="m-print-bill" type="button">Print Bill</button>'
    );
    document.getElementById('m-close-bill').addEventListener('click', closeModal);
    document.getElementById('m-print-bill').addEventListener('click', function () {
      triggerPrintHTML(renderBillHTML(bill));
    });
  }

  // ==================== SCREEN 2: STOCK ====================
  function renderStock(container) {
    var filters = ['All', 'iPhone', 'Samsung', 'OnePlus', 'Others', 'In Repair', '30+ din purana'];

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Stock Inventory</h1><p class="page-subtitle">Har phone ka IMEI, condition, expected profit aur aging</p></div>' +
      '<button class="btn btn-primary" id="stock-add-btn" type="button">+ Naya Phone Khareedein</button>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
      '<div class="toolbar">' +
      '<input id="stock-search-input" type="text" class="form-control" style="max-width:340px;" placeholder="IMEI, model ya brand se khojein…" value="' + D.escapeHTML(ui.stockSearch) + '" />' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '<label for="stock-sort" class="field-hint" style="font-weight:600;">Sort:</label>' +
      '<select id="stock-sort" class="form-control" style="width:auto;">' +
      '<option value="newest" ' + (ui.stockSort === 'newest' ? 'selected' : '') + '>Newest</option>' +
      '<option value="price-desc" ' + (ui.stockSort === 'price-desc' ? 'selected' : '') + '>Price high-low</option>' +
      '<option value="days-desc" ' + (ui.stockSort === 'days-desc' ? 'selected' : '') + '>Days in stock</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="chips-row" id="stock-filter-chips">' +
      filters.map(function (f) {
        return '<button class="chip-btn ' + (ui.stockFilter === f ? 'active' : '') + '" data-filter="' + f + '" type="button">' + f + '</button>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div id="stock-list-area"></div>';

    document.getElementById('stock-add-btn').addEventListener('click', function () { navigateTo('buy'); });

    var searchEl = document.getElementById('stock-search-input');
    searchEl.addEventListener('input', function () {
      ui.stockSearch = searchEl.value;
      renderStockTable();
    });

    document.getElementById('stock-sort').addEventListener('change', function (e) {
      ui.stockSort = e.target.value;
      renderStockTable();
    });

    document.querySelectorAll('#stock-filter-chips .chip-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.stockFilter = btn.getAttribute('data-filter');
        document.querySelectorAll('#stock-filter-chips .chip-btn').forEach(function (c) {
          c.classList.toggle('active', c.getAttribute('data-filter') === ui.stockFilter);
        });
        renderStockTable();
      });
    });

    renderStockTable();
  }

  function renderStockTable() {
    var area = document.getElementById('stock-list-area');
    if (!area) return;
    var q = ui.stockSearch.trim().toLowerCase();

    var list = getActiveInventory().filter(function (p) {
      if (q) {
        var match = p.imei.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.colour.toLowerCase().includes(q);
        if (!match) return false;
      }
      var f = ui.stockFilter;
      if (f === 'iPhone') return p.brand === 'Apple' || p.model.toLowerCase().includes('iphone');
      if (f === 'Samsung') return p.brand === 'Samsung';
      if (f === 'OnePlus') return p.brand === 'OnePlus';
      if (f === 'Others') return p.brand !== 'Apple' && p.brand !== 'Samsung' && p.brand !== 'OnePlus';
      if (f === 'In Repair') return p.status === 'In Repair';
      if (f === '30+ din purana') return D.daysInStockFrom(p.purchaseDate) >= 30;
      return true;
    });

    list.sort(function (a, b) {
      if (ui.stockSort === 'price-desc') return b.expectedSalePrice - a.expectedSalePrice;
      if (ui.stockSort === 'days-desc') return D.daysInStockFrom(b.purchaseDate) - D.daysInStockFrom(a.purchaseDate);
      return b.purchaseDate.localeCompare(a.purchaseDate);
    });

    if (!list.length) {
      area.innerHTML =
        '<div class="card" style="text-align:center;padding:42px 20px;">' +
        '<div style="font-size:16px;font-weight:700;margin-bottom:6px;">Is IMEI ka koi phone nahi mila.</div>' +
        '<div class="field-hint">Search ya filter reset karke dubara dekhein.</div>' +
        '</div>';
      return;
    }

    var tableRows = list.map(function (p) {
      var days = D.daysInStockFrom(p.purchaseDate);
      var expProfit = p.expectedSalePrice - p.purchasePrice;
      return (
        '<tr class="clickable-row" data-phone-row="' + p.id + '">' +
        '<td><div style="display:flex;align-items:center;gap:10px;"><span class="phone-thumb" style="background:transparent;">' + getPhoneDeviceSVG(p.colour) + '</span><div><strong>' + D.escapeHTML(p.brand + ' ' + p.model) + '</strong><div style="font-size:12px;color:#64748B;">' + D.escapeHTML(p.storage + ' · ' + p.colour) + '</div></div></div></td>' +
        '<td>' + formatIMEIHTML(p.imei) + '</td>' +
        '<td><div>' + D.escapeHTML(p.condition) + '</div><div style="font-size:12px;color:#64748B;">' + p.batteryHealth + '%<span class="batt-bar"><span class="batt-fill ' + (p.batteryHealth < 85 ? 'warn' : '') + '" style="width:' + p.batteryHealth + '%"></span></span></div></td>' +
        '<td>' + D.formatINR(p.purchasePrice) + '</td>' +
        '<td><strong>' + D.formatINR(p.expectedSalePrice) + '</strong></td>' +
        '<td style="color:' + (expProfit >= 0 ? 'var(--green)' : 'var(--red)') + ';font-weight:700;">' + D.formatINR(expProfit) + '</td>' +
        '<td><span class="' + (days >= 30 ? 'pill pill-amber' : '') + '">' + days + ' din</span></td>' +
        '<td>' + statusPillHTML(p.status) + '</td>' +
        '</tr>'
      );
    }).join('');

    var mobileCards = list.map(function (p) {
      var days = D.daysInStockFrom(p.purchaseDate);
      var expProfit = p.expectedSalePrice - p.purchasePrice;
      return (
        '<div class="card clickable-row" data-phone-row="' + p.id + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
        '<div><strong>' + D.escapeHTML(p.brand + ' ' + p.model) + '</strong> (' + D.escapeHTML(p.storage) + ')<div style="font-size:12px;color:#64748B;">' + D.escapeHTML(p.colour) + ' · ' + p.condition + ' · ' + p.batteryHealth + '%</div></div>' +
        statusPillHTML(p.status) +
        '</div>' +
        '<div style="margin:8px 0;">IMEI: ' + formatIMEIHTML(p.imei) + '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:13px;">' +
        '<span>Buy: ' + D.formatINR(p.purchasePrice) + '</span>' +
        '<span>Sale: <strong>' + D.formatINR(p.expectedSalePrice) + '</strong></span>' +
        '<span style="color:var(--green);font-weight:700;">+' + D.formatINR(expProfit) + '</span>' +
        '</div>' +
        '<div style="font-size:12px;color:#64748B;margin-top:6px;">Stock mein: ' + days + ' din</div>' +
        '</div>'
      );
    }).join('');

    area.innerHTML =
      '<div class="card desktop-stock-table"><div class="table-wrap">' +
      '<table><thead><tr><th>Phone</th><th>IMEI</th><th>Condition &amp; Battery</th><th>Purchase</th><th>Expected Sale</th><th>Expected Profit</th><th>Days</th><th>Status</th></tr></thead>' +
      '<tbody>' + tableRows + '</tbody></table></div></div>' +
      '<div class="mobile-stock-cards">' + mobileCards + '</div>';

    area.querySelectorAll('[data-phone-row]').forEach(function (el) {
      el.addEventListener('click', function () {
        openPhoneDrawer(el.getAttribute('data-phone-row'));
      });
    });
  }

  function openPhoneDrawer(phoneId) {
    var p = state.phones.find(function (x) { return x.id === phoneId; });
    if (!p) return;

    var days = D.daysInStockFrom(p.purchaseDate);
    var expProfit = p.expectedSalePrice - p.purchasePrice;

    var body =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      statusPillHTML(p.status) +
      '<span class="field-hint">' + days + ' din in stock</span>' +
      '</div>' +

      '<div class="card" style="background:#F8FAFC;padding:14px;margin-bottom:16px;box-shadow:none;">' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">' +
      '<div><div class="field-hint">IMEI</div><div>' + formatIMEIHTML(p.imei) + '</div></div>' +
      '<div><div class="field-hint">Condition / Battery</div><div><strong>' + D.escapeHTML(p.condition) + '</strong> (' + p.batteryHealth + '%)</div></div>' +
      '<div><div class="field-hint">Purchase Price</div><div><strong>' + D.formatINR(p.purchasePrice) + '</strong></div></div>' +
      '<div><div class="field-hint">Expected Sale</div><div><strong>' + D.formatINR(p.expectedSalePrice) + '</strong> <span style="color:var(--green);">(+' + D.formatINR(expProfit) + ')</span></div></div>' +
      '<div><div class="field-hint">Seller</div><div>' + D.escapeHTML(p.sellerName) + ' (' + D.escapeHTML(p.sellerMobile || '-') + ')</div></div>' +
      '<div><div class="field-hint">ID Proof</div><div>' + D.escapeHTML(p.sellerIdType) + ' ****' + D.escapeHTML(p.sellerIdLast4) + '</div></div>' +
      '<div><div class="field-hint">Accessories</div><div>' + (p.boxAvailable ? 'Box ' : '') + (p.chargerAvailable ? 'Charger' : (!p.boxAvailable ? 'Only Phone' : '')) + '</div></div>' +
      '<div><div class="field-hint">Repair Notes</div><div>' + D.escapeHTML(p.repairNotes || 'Koi note nahi') + '</div></div>' +
      '</div></div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px;">' +
      (p.status !== 'Sold' ? '<button class="btn btn-primary btn-sm" id="drw-sell" type="button">Becho / Bill banao</button>' : '') +
      (p.status !== 'Sold' ? '<button class="btn btn-outline btn-sm" id="drw-repair" type="button">' + (p.status === 'In Repair' ? 'Stock mein wapas lao' : 'Repair mein bhejo') + '</button>' : '') +
      (p.status !== 'Sold' ? '<button class="btn btn-outline btn-sm" id="drw-price" type="button">Price edit karo</button>' : '') +
      (p.status !== 'Sold' ? '<button class="btn btn-danger-soft btn-sm" id="drw-remove" type="button">Delete / Sold without bill</button>' : '') +
      '</div>' +

      '<div class="form-section-title">Phone History Timeline</div>' +
      '<div class="timeline">' +
      (p.history || []).map(function (h) {
        return '<div class="timeline-item"><div style="font-size:11.5px;color:#64748B;font-weight:600;">' + D.formatDate(h.date) + '</div><div style="font-size:13px;">' + D.escapeHTML(h.label) + '</div></div>';
      }).join('') +
      '</div>';

    openDrawer(p.brand + ' ' + p.model + ' (' + p.storage + ')', p.colour + ' · ID: ' + p.id, body);

    var sellBtn = document.getElementById('drw-sell');
    if (sellBtn) {
      sellBtn.addEventListener('click', function () {
        if (p.status !== 'In Stock') {
          p.status = 'In Stock';
          p.history.push({ date: D.TODAY_ISO, label: 'Ready for sale mark kiya gaya' });
        }
        ui.sellDraft.phoneId = p.id;
        ui.sellDraft.salePrice = String(p.expectedSalePrice);
        ui.lastSavedBillNo = null;
        navigateTo('sell');
      });
    }

    var repairBtn = document.getElementById('drw-repair');
    if (repairBtn) {
      repairBtn.addEventListener('click', function () {
        if (p.status === 'In Repair') {
          p.status = 'In Stock';
          p.history.push({ date: D.TODAY_ISO, label: 'Repair complete — wapas In Stock kiya gaya' });
          showToast('Phone wapas In Stock ho gaya', 'success');
          openPhoneDrawer(p.id);
          if (ui.screen === 'stock') renderStockTable();
          renderNavigation();
        } else {
          openModal(
            'Repair mein bhejo',
            '<div class="form-group"><label class="form-label">Repair Note</label><input id="repair-note-inp" class="form-control" type="text" placeholder="e.g. Battery replacement / mic check" value="' + D.escapeHTML(p.repairNotes || '') + '"></div>',
            '<button class="btn btn-outline" id="rep-cancel" type="button">Cancel</button><button class="btn btn-primary" id="rep-save" type="button">Confirm Repair</button>'
          );
          document.getElementById('rep-cancel').addEventListener('click', closeModal);
          document.getElementById('rep-save').addEventListener('click', function () {
            var note = document.getElementById('repair-note-inp').value.trim() || 'General service';
            p.status = 'In Repair';
            p.repairNotes = note;
            p.history.push({ date: D.TODAY_ISO, label: 'Repair mein bheja gaya: ' + note });
            closeModal();
            showToast('Phone repair mein shift ho gaya', 'info');
            openPhoneDrawer(p.id);
            if (ui.screen === 'stock') renderStockTable();
            renderNavigation();
          });
        }
      });
    }

    var priceBtn = document.getElementById('drw-price');
    if (priceBtn) {
      priceBtn.addEventListener('click', function () {
        openPriceEditModal(p.id);
      });
    }

    var remBtn = document.getElementById('drw-remove');
    if (remBtn) {
      remBtn.addEventListener('click', function () {
        openModal(
          'Confirm Action',
          '<p><strong>' + D.escapeHTML(p.brand + ' ' + p.model) + '</strong> ko stock se hatana hai? Ye action undo nahi hoga.</p>',
          '<button class="btn btn-outline" id="rm-cancel" type="button">Cancel</button>' +
          '<button class="btn btn-amber-soft" id="rm-sold" type="button">Mark Sold (No Bill)</button>' +
          '<button class="btn btn-danger-soft" id="rm-del" type="button">Delete Entry</button>'
        );
        document.getElementById('rm-cancel').addEventListener('click', closeModal);
        document.getElementById('rm-sold').addEventListener('click', function () {
          p.status = 'Sold';
          p.history.push({ date: D.TODAY_ISO, label: 'Marked sold without bill' });
          closeModal();
          closeDrawer();
          showToast('Phone Sold mark ho gaya', 'info');
          renderScreen();
          renderNavigation();
        });
        document.getElementById('rm-del').addEventListener('click', function () {
          state.phones = state.phones.filter(function (x) { return x.id !== p.id; });
          closeModal();
          closeDrawer();
          showToast('Phone entry delete ho gayi', 'info');
          renderScreen();
          renderNavigation();
        });
      });
    }
  }

  function openPriceEditModal(phoneId) {
    var p = state.phones.find(function (x) { return x.id === phoneId; });
    if (!p) return;
    openModal(
      'Price Edit Karo — ' + p.brand + ' ' + p.model,
      '<div class="form-group" style="margin-bottom:10px;"><label class="form-label">Purchase Price: ' + D.formatINR(p.purchasePrice) + '</label></div>' +
      '<div class="form-group"><label class="form-label">Naya Expected Sale Price (₹)</label><input id="edit-sale-price" class="form-control" type="number" value="' + p.expectedSalePrice + '"></div>',
      '<button class="btn btn-outline" id="pe-cancel" type="button">Cancel</button><button class="btn btn-primary" id="pe-save" type="button">Price Update Karo</button>'
    );
    document.getElementById('pe-cancel').addEventListener('click', closeModal);
    document.getElementById('pe-save').addEventListener('click', function () {
      var val = Number(document.getElementById('edit-sale-price').value);
      if (!val || val <= 0) {
        showToast('Sahi sale price daalein', 'error');
        return;
      }
      var old = p.expectedSalePrice;
      p.expectedSalePrice = val;
      p.history.push({ date: D.TODAY_ISO, label: 'Expected sale price update: ' + D.formatINR(old) + ' → ' + D.formatINR(val) });
      closeModal();
      showToast('Price update ho gaya', 'success');
      if (ui.screen === 'dashboard') renderScreen();
      if (ui.screen === 'stock') {
        renderStockTable();
        if (!document.getElementById('drawer-backdrop').classList.contains('hidden')) openPhoneDrawer(p.id);
      }
    });
  }

  // ==================== SCREEN 3: BUY PHONE ====================
  function renderBuyPhone(container) {
    var d = ui.buyDraft;
    var brands = ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'Other'];
    var expProfit = (Number(d.expectedSalePrice) || 0) - (Number(d.purchasePrice) || 0);

    var successBanner = '';
    if (ui.buySuccessPhoneId) {
      var added = state.phones.find(function (x) { return x.id === ui.buySuccessPhoneId; });
      if (added) {
        successBanner =
          '<div class="alert alert-green" style="margin-bottom:18px;flex-wrap:wrap;">' +
          '<div><strong>Phone stock mein add ho gaya!</strong> (' + D.escapeHTML(added.brand + ' ' + added.model + ' · IMEI ' + added.imei) + ')</div>' +
          '<div style="display:flex;gap:8px;">' +
          '<button class="btn btn-sm btn-outline" id="buy-add-another" type="button">Ek aur add karo</button>' +
          '<button class="btn btn-sm btn-primary" id="buy-view-stock" type="button">Stock dekho</button>' +
          '</div>' +
          '</div>';
      }
    }

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Phone Khareedna (Buy Phone)</h1><p class="page-subtitle">Customer / seller se used phone khareed kar stock mein jodein</p></div>' +
      '</div>' +
      successBanner +
      '<form id="buy-phone-form" class="card" novalidate>' +
      '<div class="form-section-title">1. Phone Details</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-brand">Brand</label>' +
      '<select id="buy-brand" class="form-control">' +
      brands.map(function (b) { return '<option value="' + b + '" ' + (d.brand === b ? 'selected' : '') + '>' + b + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group ' + (d.brand === 'Other' ? '' : 'hidden') + '" id="buy-custom-brand-wrap">' +
      '<label class="form-label" for="buy-custom-brand">Brand Name Likhein</label>' +
      '<input id="buy-custom-brand" class="form-control" type="text" placeholder="e.g. Motorola / Nothing" value="' + D.escapeHTML(d.customBrand) + '">' +
      '<div id="buy-custom-brand-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-model">Model *</label>' +
      '<input id="buy-model" class="form-control" type="text" placeholder="e.g. iPhone 12 / Galaxy S23" value="' + D.escapeHTML(d.model) + '">' +
      '<div id="buy-model-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-storage">Storage</label>' +
      '<select id="buy-storage" class="form-control">' +
      ['64GB', '128GB', '256GB', '512GB'].map(function (s) { return '<option value="' + s + '" ' + (d.storage === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-colour">Colour *</label>' +
      '<input id="buy-colour" class="form-control" type="text" placeholder="e.g. Black, Blue, Starlight" value="' + D.escapeHTML(d.colour) + '">' +
      '<div id="buy-colour-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-imei">IMEI (15 Digits) *</label>' +
      '<input id="buy-imei" class="form-control" type="text" maxlength="15" placeholder="15 digit IMEI number" value="' + D.escapeHTML(d.imei) + '">' +
      '<div id="buy-imei-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-condition">Condition</label>' +
      '<select id="buy-condition" class="form-control">' +
      ['Excellent', 'Good', 'Fair'].map(function (c) { return '<option value="' + c + '" ' + (d.condition === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-battery">Battery Health: <span id="buy-battery-val">' + d.batteryHealth + '%</span></label>' +
      '<input id="buy-battery" type="range" min="60" max="100" value="' + d.batteryHealth + '" style="accent-color:var(--accent);">' +
      '</div>' +
      '<div class="form-group full">' +
      '<span class="form-label">Accessories Available</span>' +
      '<div class="checkbox-row">' +
      '<label class="checkbox-label"><input id="buy-box" type="checkbox" ' + (d.boxAvailable ? 'checked' : '') + '> Original Box Available</label>' +
      '<label class="checkbox-label"><input id="buy-charger" type="checkbox" ' + (d.chargerAvailable ? 'checked' : '') + '> Original Charger Available</label>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="form-section-title">2. Seller Details (Kisse Khareeda)</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-seller-name">Seller Name *</label>' +
      '<input id="buy-seller-name" class="form-control" type="text" placeholder="e.g. Ramesh" value="' + D.escapeHTML(d.sellerName) + '">' +
      '<div id="buy-seller-name-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-seller-mobile">Seller Mobile (10 Digits) *</label>' +
      '<input id="buy-seller-mobile" class="form-control" type="tel" maxlength="10" placeholder="98XXXXXXXX" value="' + D.escapeHTML(d.sellerMobile) + '">' +
      '<div id="buy-seller-mobile-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-id-type">ID Type</label>' +
      '<select id="buy-id-type" class="form-control">' +
      ['Aadhaar', 'Driving Licence', 'Voter ID', 'PAN'].map(function (t) { return '<option value="' + t + '" ' + (d.sellerIdType === t ? 'selected' : '') + '>' + t + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-id-last4">ID Last 4 Digits *</label>' +
      '<input id="buy-id-last4" class="form-control" type="text" maxlength="4" placeholder="e.g. 4821" value="' + D.escapeHTML(d.sellerIdLast4) + '">' +
      '<div id="buy-id-last4-err" class="field-error"></div>' +
      '</div>' +
      '</div>' +

      '<div class="form-section-title">3. Price &amp; Expected Profit</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-purchase-price">Purchase Price (₹) *</label>' +
      '<input id="buy-purchase-price" class="form-control" type="number" min="1" placeholder="e.g. 18500" value="' + D.escapeHTML(d.purchasePrice) + '">' +
      '<div id="buy-purchase-price-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-expected-price">Expected Sale Price (₹) *</label>' +
      '<input id="buy-expected-price" class="form-control" type="number" min="1" placeholder="e.g. 23500" value="' + D.escapeHTML(d.expectedSalePrice) + '">' +
      '<div id="buy-expected-price-err" class="field-error"></div>' +
      '</div>' +
      '</div>' +

      '<div id="buy-profit-box" class="alert ' + (expProfit >= 0 ? 'alert-blue' : 'alert-red') + '" style="margin-top:14px;">' +
      '<span>Expected Profit:</span>' +
      '<strong id="buy-profit-val">' + D.formatINR(expProfit) + '</strong>' +
      '</div>' +

      '<div style="margin-top:18px;display:flex;gap:12px;justify-content:flex-end;">' +
      '<button class="btn btn-outline" id="buy-reset-btn" type="button">Reset Form</button>' +
      '<button class="btn btn-primary" type="submit">Stock mein Add Karo</button>' +
      '</div>' +
      '</form>';

    if (document.getElementById('buy-add-another')) {
      document.getElementById('buy-add-another').addEventListener('click', function () {
        ui.buySuccessPhoneId = null;
        renderBuyPhone(container);
      });
    }
    if (document.getElementById('buy-view-stock')) {
      document.getElementById('buy-view-stock').addEventListener('click', function () {
        navigateTo('stock');
      });
    }

    var brandSel = document.getElementById('buy-brand');
    brandSel.addEventListener('change', function () {
      d.brand = brandSel.value;
      document.getElementById('buy-custom-brand-wrap').classList.toggle('hidden', d.brand !== 'Other');
    });

    var battSlider = document.getElementById('buy-battery');
    battSlider.addEventListener('input', function () {
      d.batteryHealth = Number(battSlider.value);
      document.getElementById('buy-battery-val').textContent = d.batteryHealth + '%';
    });

    function updateLiveProfit() {
      var pp = Number(document.getElementById('buy-purchase-price').value) || 0;
      var sp = Number(document.getElementById('buy-expected-price').value) || 0;
      var diff = sp - pp;
      var box = document.getElementById('buy-profit-box');
      box.className = 'alert ' + (diff >= 0 ? 'alert-blue' : 'alert-red');
      document.getElementById('buy-profit-val').textContent = D.formatINR(diff);
    }

    document.getElementById('buy-purchase-price').addEventListener('input', updateLiveProfit);
    document.getElementById('buy-expected-price').addEventListener('input', updateLiveProfit);

    document.getElementById('buy-reset-btn').addEventListener('click', function () {
      resetBuyDraft();
      ui.buySuccessPhoneId = null;
      renderBuyPhone(container);
    });

    document.getElementById('buy-phone-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var brand = brandSel.value === 'Other' ? document.getElementById('buy-custom-brand').value.trim() : brandSel.value;
      var model = document.getElementById('buy-model').value.trim();
      var storage = document.getElementById('buy-storage').value;
      var colour = document.getElementById('buy-colour').value.trim();
      var imei = document.getElementById('buy-imei').value.trim();
      var condition = document.getElementById('buy-condition').value;
      var batteryHealth = Number(document.getElementById('buy-battery').value);
      var boxAvailable = document.getElementById('buy-box').checked;
      var chargerAvailable = document.getElementById('buy-charger').checked;
      var sellerName = document.getElementById('buy-seller-name').value.trim();
      var sellerMobile = document.getElementById('buy-seller-mobile').value.trim();
      var sellerIdType = document.getElementById('buy-id-type').value;
      var sellerIdLast4 = document.getElementById('buy-id-last4').value.trim();
      var purchasePrice = Number(document.getElementById('buy-purchase-price').value);
      var expectedSalePrice = Number(document.getElementById('buy-expected-price').value);

      var valid = true;
      if (brandSel.value === 'Other' && !brand) {
        setFieldError('buy-custom-brand', 'Brand ka naam likhein');
        valid = false;
      } else setFieldError('buy-custom-brand', '');

      if (!model) {
        setFieldError('buy-model', 'Model naam zaroori hai');
        valid = false;
      } else setFieldError('buy-model', '');

      if (!colour) {
        setFieldError('buy-colour', 'Colour likhein');
        valid = false;
      } else setFieldError('buy-colour', '');

      if (!/^\d{15}$/.test(imei)) {
        setFieldError('buy-imei', 'IMEI 15 digit ka hona chahiye');
        valid = false;
      } else if (state.phones.some(function (p) { return p.imei === imei && p.status !== 'Sold'; })) {
        setFieldError('buy-imei', 'Ye IMEI pehle se stock mein hai');
        valid = false;
      } else setFieldError('buy-imei', '');

      if (!sellerName) {
        setFieldError('buy-seller-name', 'Seller ka naam likhein');
        valid = false;
      } else setFieldError('buy-seller-name', '');

      if (!/^\d{10}$/.test(sellerMobile)) {
        setFieldError('buy-seller-mobile', 'Mobile number 10 digit ka hona chahiye');
        valid = false;
      } else setFieldError('buy-seller-mobile', '');

      if (sellerIdLast4.length < 4) {
        setFieldError('buy-id-last4', 'ID ke aakhri 4 digit likhein');
        valid = false;
      } else setFieldError('buy-id-last4', '');

      if (!purchasePrice || purchasePrice <= 0) {
        setFieldError('buy-purchase-price', 'Sahi purchase price daalein');
        valid = false;
      } else setFieldError('buy-purchase-price', '');

      if (!expectedSalePrice || expectedSalePrice <= 0) {
        setFieldError('buy-expected-price', 'Sahi expected sale price daalein');
        valid = false;
      } else setFieldError('buy-expected-price', '');

      if (!valid) {
        showToast('Form mein red errors theek karein', 'error');
        return;
      }

      // Auto-infer Apple brand if model starts with iPhone and brand was left default
      if (model.toLowerCase().indexOf('iphone') === 0 && brandSel.value === 'Apple') {
        brand = 'Apple';
      }

      var newPhone = {
        id: 'PH-' + state.nextPhoneSeq++,
        brand: brand,
        model: model,
        storage: storage,
        colour: colour,
        imei: imei,
        condition: condition,
        batteryHealth: batteryHealth,
        purchasePrice: purchasePrice,
        expectedSalePrice: expectedSalePrice,
        purchaseDate: D.TODAY_ISO,
        sellerName: sellerName,
        sellerMobile: sellerMobile,
        sellerIdType: sellerIdType,
        sellerIdLast4: sellerIdLast4.toUpperCase(),
        boxAvailable: boxAvailable,
        chargerAvailable: chargerAvailable,
        repairNotes: '',
        status: 'In Stock',
        history: [
          {
            date: D.TODAY_ISO,
            label: 'Phone khareeda gaya — ' + sellerName + ' (' + sellerIdType + ' ****' + sellerIdLast4.toUpperCase() + ') se ' + D.formatINR(purchasePrice) + ' mein'
          }
        ]
      };

      state.phones.unshift(newPhone);
      ui.buySuccessPhoneId = newPhone.id;
      resetBuyDraft();
      renderNavigation();
      showToast('Phone stock mein add ho gaya', 'success');
      renderBuyPhone(container);
    });
  }

  function resetBuyDraft() {
    ui.buyDraft = {
      brand: 'Apple',
      customBrand: '',
      model: '',
      storage: '128GB',
      colour: '',
      imei: '',
      condition: 'Good',
      batteryHealth: 88,
      boxAvailable: true,
      chargerAvailable: true,
      sellerName: '',
      sellerMobile: '',
      sellerIdType: 'Aadhaar',
      sellerIdLast4: '',
      purchasePrice: '',
      expectedSalePrice: ''
    };
  }

  // ==================== SCREEN 4: SELL / BILL BANANA ====================
  function renderSell(container) {
    var inStock = getInStockPhones();
    var sd = ui.sellDraft;

    // Ensure valid phoneId or pick first if empty? Better let user pick or keep selected
    var selectedPhone = inStock.find(function (p) { return p.id === sd.phoneId; }) || null;
    if (selectedPhone && !sd.salePrice) {
      sd.salePrice = String(selectedPhone.expectedSalePrice);
    }

    var savedBill = ui.lastSavedBillNo
      ? state.bills.find(function (b) { return b.billNo === ui.lastSavedBillNo; })
      : null;

    var q = sd.phoneSearch.trim().toLowerCase();
    var filteredPhones = inStock.filter(function (p) {
      if (!q) return true;
      return (
        p.brand.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.imei.includes(q)
      );
    });

    var salePriceNum = Number(sd.salePrice) || 0;
    var discountNum = Math.max(0, Number(sd.discount) || 0);
    var netTotal = Math.max(0, salePriceNum - discountNum);
    var isUdhaar = sd.paymentMode === 'Udhaar';
    var advNum = isUdhaar ? Math.min(netTotal, Math.max(0, Number(sd.advancePaid) || 0)) : netTotal;
    var balNum = isUdhaar ? Math.max(0, netTotal - advNum) : 0;
    var lossWarning = selectedPhone && salePriceNum > 0 && netTotal < selectedPhone.purchasePrice;
    var warrantyDaysNum = Number(sd.warrantyDays) || state.settings.defaultWarrantyDays || 7;

    var previewBill = savedBill || {
      billNo: nextBillNumber(),
      date: D.TODAY_ISO,
      time: currentTimeString(),
      customerName: sd.customerName || 'Customer Name',
      customerMobile: sd.customerMobile || '98XXXXXXXX',
      phoneLabel: selectedPhone ? (selectedPhone.brand + ' ' + selectedPhone.model + ' (' + selectedPhone.storage + ')') : 'Select Phone from Step 1',
      imei: selectedPhone ? selectedPhone.imei : '---------------',
      salePrice: salePriceNum,
      discount: discountNum,
      netAmount: netTotal,
      paymentMode: sd.paymentMode,
      advancePaid: advNum,
      balance: balNum,
      warrantyDays: warrantyDaysNum,
      warrantyEndDate: D.addDaysISO(D.TODAY_ISO, warrantyDaysNum),
      accessories: sd.accessories,
      isExchange: false
    };

    var waText = encodeURIComponent(
      state.settings.shopName + '\n' +
      'Bill No: ' + previewBill.billNo + '\n' +
      'Date: ' + D.formatDate(previewBill.date) + '\n' +
      'Customer: ' + previewBill.customerName + '\n' +
      'Phone: ' + previewBill.phoneLabel + '\n' +
      'IMEI: ' + previewBill.imei + '\n' +
      'Net Amount: ' + D.formatINR(previewBill.netAmount) + ' (' + previewBill.paymentMode + ')\n' +
      (previewBill.balance > 0 ? 'Balance Udhaar: ' + D.formatINR(previewBill.balance) + '\n' : '') +
      'Warranty: ' + previewBill.warrantyDays + ' din (till ' + D.formatDate(previewBill.warrantyEndDate) + ')\n' +
      state.settings.billFooter
    );

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Sell / Bill Banana</h1><p class="page-subtitle">Phone select karein, customer details bharein aur live bill print karein</p></div>' +
      '</div>' +

      (savedBill ? (
        '<div class="alert alert-green" style="margin-bottom:16px;flex-wrap:wrap;">' +
        '<div><strong>Bill ' + D.escapeHTML(savedBill.billNo) + ' save ho gaya!</strong> Phone stock se Sold mark ho chuka hai.</div>' +
        '<button class="btn btn-sm btn-primary" id="sell-start-new" type="button">+ Ek aur Bill banao</button>' +
        '</div>'
      ) : '') +

      '<div class="grid-sell">' +
      '<div class="card">' +
      '<div class="form-section-title">Step 1: Phone Pick Karein (In Stock: ' + inStock.length + ')</div>' +
      '<div class="form-group" style="margin-bottom:10px;">' +
      '<input id="sell-phone-search" class="form-control" type="text" placeholder="Stock mein se model ya IMEI khojein…" value="' + D.escapeHTML(sd.phoneSearch) + '">' +
      '</div>' +
      '<div class="form-group" style="margin-bottom:12px;">' +
      '<select id="sell-phone-select" class="form-control">' +
      '<option value="">-- Phone chunein (' + filteredPhones.length + ' available) --</option>' +
      filteredPhones.map(function (p) {
        return '<option value="' + p.id + '" ' + (sd.phoneId === p.id ? 'selected' : '') + '>' +
          D.escapeHTML(p.brand + ' ' + p.model + ' ' + p.storage + ' (' + p.colour + ') — IMEI ' + p.imei.slice(-6) + ' — ' + D.formatINR(p.expectedSalePrice)) +
          '</option>';
      }).join('') +
      '</select>' +
      '<div id="sell-phone-select-err" class="field-error"></div>' +
      '</div>' +

      (selectedPhone ? (
        '<div class="alert alert-blue" style="margin-bottom:14px;font-size:12.5px;">' +
        '<span>Purchase: <strong>' + D.formatINR(selectedPhone.purchasePrice) + '</strong> · Expected: <strong>' + D.formatINR(selectedPhone.expectedSalePrice) + '</strong></span>' +
        '<span>Battery: ' + selectedPhone.batteryHealth + '%</span>' +
        '</div>'
      ) : '') +

      '<div class="form-section-title">Step 2: Customer &amp; Billing Details</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-cust-name">Customer Name *</label>' +
      '<input id="sell-cust-name" class="form-control" type="text" placeholder="e.g. Amit" value="' + D.escapeHTML(sd.customerName) + '">' +
      '<div id="sell-cust-name-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-cust-mobile">Mobile (10 Digits) *</label>' +
      '<input id="sell-cust-mobile" class="form-control" type="tel" maxlength="10" placeholder="98XXXXXXXX" value="' + D.escapeHTML(sd.customerMobile) + '">' +
      '<div id="sell-cust-mobile-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-price">Sale Price (₹) *</label>' +
      '<input id="sell-price" class="form-control" type="number" min="1" value="' + D.escapeHTML(sd.salePrice) + '">' +
      '<div id="sell-price-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-discount">Discount (₹)</label>' +
      '<input id="sell-discount" class="form-control" type="number" min="0" value="' + D.escapeHTML(sd.discount) + '">' +
      '</div>' +
      '</div>' +

      '<div id="sell-loss-warning" class="alert alert-red ' + (lossWarning ? '' : 'hidden') + '" style="margin-top:10px;">' +
      'Purchase price se kam hai — loss hoga!' +
      '</div>' +

      '<div class="form-grid" style="margin-top:14px;">' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-payment-mode">Payment Mode</label>' +
      '<select id="sell-payment-mode" class="form-control">' +
      ['Cash', 'UPI', 'Card', 'Udhaar'].map(function (m) {
        return '<option value="' + m + '" ' + (sd.paymentMode === m ? 'selected' : '') + '>' + m + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-warranty-days">Warranty Days</label>' +
      '<select id="sell-warranty-days" class="form-control">' +
      [7, 15, 30].map(function (w) {
        return '<option value="' + w + '" ' + (String(w) === String(sd.warrantyDays) ? 'selected' : '') + '>' + w + ' din</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '</div>' +

      '<div id="sell-udhaar-wrap" class="form-grid ' + (isUdhaar ? '' : 'hidden') + '" style="margin-top:12px;">' +
      '<div class="form-group">' +
      '<label class="form-label" for="sell-advance">Advance Amount (₹)</label>' +
      '<input id="sell-advance" class="form-control" type="number" min="0" value="' + D.escapeHTML(sd.advancePaid) + '">' +
      '<div id="sell-advance-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label">Balance Udhaar</label>' +
      '<div id="sell-balance-display" class="form-control" style="background:#FEF3C7;font-weight:700;">' + D.formatINR(balNum) + '</div>' +
      '</div>' +
      '</div>' +

      '<div class="form-group" style="margin-top:14px;">' +
      '<span class="form-label">Accessories Given</span>' +
      '<div class="checkbox-row">' +
      ['Box', 'Charger', 'Back Cover', 'Tempered Glass'].map(function (acc) {
        return '<label class="checkbox-label"><input type="checkbox" class="sell-acc-chk" value="' + acc + '" ' + (sd.accessories.includes(acc) ? 'checked' : '') + '> ' + acc + '</label>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;">' +
      (!savedBill ? '<button class="btn btn-primary" id="btn-save-print-bill" type="button">Bill Save + Print</button>' : '<button class="btn btn-primary" id="btn-reprint-bill" type="button">Print Bill Again</button>') +
      '<a class="btn btn-whatsapp" id="btn-wa-bill" href="https://wa.me/' + (previewBill.customerMobile.length === 10 ? '91' + previewBill.customerMobile : '') + '?text=' + waText + '" target="_blank" rel="noopener">WhatsApp par bhejo</a>' +
      '</div>' +
      '</div>' +

      '<div>' +
      '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;margin-bottom:8px;">Live Bill Preview</div>' +
      '<div id="live-bill-preview">' + renderBillHTML(previewBill) + '</div>' +
      '</div>' +
      '</div>';

    if (document.getElementById('sell-start-new')) {
      document.getElementById('sell-start-new').addEventListener('click', function () {
        resetSellDraft();
        ui.lastSavedBillNo = null;
        renderSell(container);
      });
    }

    document.getElementById('sell-phone-search').addEventListener('input', function (e) {
      sd.phoneSearch = e.target.value;
      renderSell(container);
      var inp = document.getElementById('sell-phone-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    document.getElementById('sell-phone-select').addEventListener('change', function (e) {
      sd.phoneId = e.target.value;
      var ph = inStock.find(function (p) { return p.id === sd.phoneId; });
      sd.salePrice = ph ? String(ph.expectedSalePrice) : '';
      ui.lastSavedBillNo = null;
      renderSell(container);
    });

    function syncPreviewOnly() {
      sd.customerName = document.getElementById('sell-cust-name').value;
      sd.customerMobile = document.getElementById('sell-cust-mobile').value;
      sd.salePrice = document.getElementById('sell-price').value;
      sd.discount = document.getElementById('sell-discount').value;
      sd.paymentMode = document.getElementById('sell-payment-mode').value;
      sd.warrantyDays = document.getElementById('sell-warranty-days').value;
      if (document.getElementById('sell-advance')) {
        sd.advancePaid = document.getElementById('sell-advance').value;
      }

      var sp = Number(sd.salePrice) || 0;
      var disc = Math.max(0, Number(sd.discount) || 0);
      var net = Math.max(0, sp - disc);
      var udh = sd.paymentMode === 'Udhaar';
      document.getElementById('sell-udhaar-wrap').classList.toggle('hidden', !udh);
      var adv = udh ? Math.min(net, Math.max(0, Number(sd.advancePaid) || 0)) : net;
      var bal = udh ? Math.max(0, net - adv) : 0;
      var balDisp = document.getElementById('sell-balance-display');
      if (balDisp) balDisp.textContent = D.formatINR(bal);

      var loss = selectedPhone && sp > 0 && net < selectedPhone.purchasePrice;
      document.getElementById('sell-loss-warning').classList.toggle('hidden', !loss);

      var wDays = Number(sd.warrantyDays) || 7;
      var liveBill = {
        billNo: savedBill ? savedBill.billNo : nextBillNumber(),
        date: savedBill ? savedBill.date : D.TODAY_ISO,
        time: savedBill ? savedBill.time : currentTimeString(),
        customerName: sd.customerName || 'Customer Name',
        customerMobile: sd.customerMobile || '98XXXXXXXX',
        phoneLabel: selectedPhone ? (selectedPhone.brand + ' ' + selectedPhone.model + ' (' + selectedPhone.storage + ')') : 'Select Phone from Step 1',
        imei: selectedPhone ? selectedPhone.imei : '---------------',
        salePrice: sp,
        discount: disc,
        netAmount: net,
        paymentMode: sd.paymentMode,
        advancePaid: adv,
        balance: bal,
        warrantyDays: wDays,
        warrantyEndDate: D.addDaysISO(D.TODAY_ISO, wDays),
        accessories: sd.accessories,
        isExchange: false
      };
      document.getElementById('live-bill-preview').innerHTML = renderBillHTML(liveBill);
    }

    ['sell-cust-name', 'sell-cust-mobile', 'sell-price', 'sell-discount', 'sell-advance'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', syncPreviewOnly);
    });
    ['sell-payment-mode', 'sell-warranty-days'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', syncPreviewOnly);
    });

    container.querySelectorAll('.sell-acc-chk').forEach(function (chk) {
      chk.addEventListener('change', function () {
        sd.accessories = Array.from(container.querySelectorAll('.sell-acc-chk:checked')).map(function (c) { return c.value; });
        syncPreviewOnly();
      });
    });

    var saveBtn = document.getElementById('btn-save-print-bill');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        var phone = getInStockPhones().find(function (p) { return p.id === sd.phoneId; });
        var cname = document.getElementById('sell-cust-name').value.trim();
        var cmob = document.getElementById('sell-cust-mobile').value.trim();
        var sp = Number(document.getElementById('sell-price').value);
        var disc = Math.max(0, Number(document.getElementById('sell-discount').value) || 0);
        var mode = document.getElementById('sell-payment-mode').value;
        var wDays = Number(document.getElementById('sell-warranty-days').value) || 7;
        var adv = mode === 'Udhaar' ? Math.max(0, Number(document.getElementById('sell-advance').value) || 0) : Math.max(0, sp - disc);

        var ok = true;
        if (!phone) {
          setFieldError('sell-phone-select', 'Pehle stock se ek phone chunein');
          ok = false;
        } else setFieldError('sell-phone-select', '');

        if (!cname) {
          setFieldError('sell-cust-name', 'Customer ka naam likhein');
          ok = false;
        } else setFieldError('sell-cust-name', '');

        if (!/^\d{10}$/.test(cmob)) {
          setFieldError('sell-cust-mobile', 'Mobile number 10 digit ka hona chahiye');
          ok = false;
        } else setFieldError('sell-cust-mobile', '');

        if (!sp || sp <= 0) {
          setFieldError('sell-price', 'Sahi sale price daalein');
          ok = false;
        } else setFieldError('sell-price', '');

        var net = Math.max(0, sp - disc);
        if (mode === 'Udhaar' && adv > net) {
          setFieldError('sell-advance', 'Advance total bill se zyada nahi ho sakta');
          ok = false;
        } else if (document.getElementById('sell-advance-err')) {
          setFieldError('sell-advance', '');
        }

        if (!ok) {
          showToast('Bill details check karein', 'error');
          return;
        }

        var bal = mode === 'Udhaar' ? Math.max(0, net - adv) : 0;
        var cust = findOrCreateCustomer(cname, cmob);
        if (bal > 0) cust.pendingBalance += bal;

        var billNo = 'BM-2026-' + String(state.nextBillSeq++).padStart(3, '0');
        var warrantyEnd = D.addDaysISO(D.TODAY_ISO, wDays);

        var newBill = {
          billNo: billNo,
          date: D.TODAY_ISO,
          time: currentTimeString(),
          customerId: cust.id,
          customerName: cust.name,
          customerMobile: cust.mobile,
          phoneId: phone.id,
          brand: phone.brand,
          phoneLabel: phone.brand + ' ' + phone.model + ' (' + phone.storage + ')',
          imei: phone.imei,
          purchasePrice: phone.purchasePrice,
          salePrice: sp,
          discount: disc,
          netAmount: net,
          profit: net - phone.purchasePrice,
          paymentMode: mode,
          advancePaid: adv,
          balance: bal,
          warrantyDays: wDays,
          warrantyEndDate: warrantyEnd,
          accessories: sd.accessories.slice(),
          isExchange: false
        };

        state.bills.push(newBill);
        phone.status = 'Sold';
        phone.history.push({
          date: D.TODAY_ISO,
          label: 'Sold to ' + cust.name + ' (' + cust.mobile + ') — Bill ' + billNo + ' (' + D.formatINR(net) + ')'
        });

        ui.lastSavedBillNo = billNo;
        renderNavigation();
        showToast('Bill ' + billNo + ' save ho gaya!', 'success');
        renderSell(container);
        triggerPrintHTML(renderBillHTML(newBill));
      });
    }

    var reprintBtn = document.getElementById('btn-reprint-bill');
    if (reprintBtn && savedBill) {
      reprintBtn.addEventListener('click', function () {
        triggerPrintHTML(renderBillHTML(savedBill));
      });
    }
  }

  function resetSellDraft() {
    ui.sellDraft = {
      phoneSearch: '',
      phoneId: '',
      customerName: '',
      customerMobile: '',
      salePrice: '',
      discount: '0',
      paymentMode: 'UPI',
      advancePaid: '',
      warrantyDays: String(state.settings.defaultWarrantyDays || 7),
      accessories: ['Charger']
    };
  }

  function renderBillHTML(b) {
    return (
      '<div class="bill-paper">' +
      '<div class="bill-header">' +
      '<div class="bill-shop-name">' + D.escapeHTML(state.settings.shopName) + '</div>' +
      '<div class="bill-shop-meta">' + D.escapeHTML(state.settings.address) + '</div>' +
      '<div class="bill-shop-meta">Ph: ' + D.escapeHTML(state.settings.mobile) + '</div>' +
      '</div>' +

      '<div class="bill-meta-grid">' +
      '<div><div><strong>Bill No:</strong> ' + D.escapeHTML(b.billNo) + '</div><div><strong>Date:</strong> ' + D.formatDate(b.date) + ' · ' + D.escapeHTML(b.time) + '</div></div>' +
      '<div style="text-align:right;"><div><strong>Customer:</strong> ' + D.escapeHTML(b.customerName) + '</div><div><strong>Mob:</strong> ' + D.escapeHTML(b.customerMobile) + '</div></div>' +
      '</div>' +

      '<table class="bill-table"><thead><tr><th>Item / Details</th><th style="text-align:right;">Amount</th></tr></thead><tbody>' +
      '<tr><td><strong>' + D.escapeHTML(b.phoneLabel) + '</strong><div class="imei-text">IMEI: ' + D.escapeHTML(b.imei) + '</div>' +
      (b.accessories && b.accessories.length ? '<div style="font-size:11.5px;color:#64748B;">Accessories: ' + D.escapeHTML(b.accessories.join(', ')) + '</div>' : '') +
      '</td><td style="text-align:right;font-weight:700;">' + D.formatINR(b.salePrice) + '</td></tr>' +
      (b.isExchange && b.exchangePhoneLabel ? (
        '<tr><td><strong>Exchange Old Phone Credit:</strong> ' + D.escapeHTML(b.exchangePhoneLabel) + '<div class="imei-text">IMEI: ' + D.escapeHTML(b.exchangeImei) + '</div></td>' +
        '<td style="text-align:right;color:var(--green);font-weight:700;">-' + D.formatINR(b.exchangeCredit) + '</td></tr>'
      ) : '') +
      '</tbody></table>' +

      '<div class="bill-warranty-box">Warranty: ' + b.warrantyDays + ' din (till ' + D.formatDate(b.warrantyEndDate) + ')</div>' +

      '<div class="bill-totals">' +
      '<div class="bill-total-row"><span>Subtotal</span><span>' + D.formatINR(b.salePrice) + '</span></div>' +
      (b.discount > 0 ? '<div class="bill-total-row"><span>Discount</span><span>-' + D.formatINR(b.discount) + '</span></div>' : '') +
      (b.isExchange ? '<div class="bill-total-row"><span>Old Phone Value</span><span>-' + D.formatINR(b.exchangeCredit) + '</span></div>' : '') +
      '<div class="bill-total-row grand"><span>Net Payable</span><span>' + D.formatINR(b.netAmount) + '</span></div>' +
      '<div class="bill-total-row"><span>Payment Mode</span><span><strong>' + D.escapeHTML(b.paymentMode) + '</strong></span></div>' +
      (b.balance > 0 ? (
        '<div class="bill-total-row"><span>Advance Paid</span><span>' + D.formatINR(b.advancePaid) + '</span></div>' +
        '<div class="bill-total-row" style="color:var(--red);font-weight:700;"><span>Balance Udhaar</span><span>' + D.formatINR(b.balance) + '</span></div>'
      ) : '') +
      '</div>' +

      '<div class="bill-footer-note">' + D.escapeHTML(state.settings.billFooter) + '</div>' +
      '</div>'
    );
  }

  function triggerPrintHTML(html) {
    var printArea = document.getElementById('print-area');
    printArea.innerHTML = html;
    setTimeout(function () {
      try {
        window.print();
      } catch (e) {
        // Ignore if print is blocked by automated browser environment
      }
    }, 80);
  }

  // ==================== SCREEN 5: EXCHANGE ====================
  function renderExchange(container) {
    var inStock = getInStockPhones();
    var ed = ui.exchangeDraft;
    var newPhone = inStock.find(function (p) { return p.id === ed.newPhoneId; }) || null;
    if (newPhone && !ed.newPhonePrice) {
      ed.newPhonePrice = String(newPhone.expectedSalePrice);
    }

    var newPrice = Number(ed.newPhonePrice) || 0;
    var oldVal = Number(ed.oldValue) || 0;
    var netPayable = newPrice - oldVal;

    var savedExBill = ui.lastExchangeBillNo
      ? state.bills.find(function (b) { return b.billNo === ui.lastExchangeBillNo; })
      : null;

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Phone Exchange</h1><p class="page-subtitle">Purana phone le kar naya phone bechein — stock &amp; bill dono ek saath update honge</p></div>' +
      '</div>' +

      (savedExBill ? (
        '<div class="alert alert-green" style="margin-bottom:16px;flex-wrap:wrap;">' +
        '<div><strong>Exchange complete!</strong> Combined Bill ' + D.escapeHTML(savedExBill.billNo) + ' save ho gaya aur purana phone stock mein add ho gaya.</div>' +
        '<div style="display:flex;gap:8px;"><button class="btn btn-sm btn-primary" id="ex-print-last" type="button">Print Bill</button><button class="btn btn-sm btn-outline" id="ex-reset-new" type="button">Naya Exchange</button></div>' +
        '</div>'
      ) : '') +

      '<div class="grid-2" style="margin-bottom:18px;">' +
      '<div class="card">' +
      '<div class="form-section-title">Naya Phone (Stock se)</div>' +
      '<div class="form-group" style="margin-bottom:12px;">' +
      '<label class="form-label" for="ex-new-phone">Select Phone *</label>' +
      '<select id="ex-new-phone" class="form-control">' +
      '<option value="">-- Stock se phone chunein --</option>' +
      inStock.map(function (p) {
        return '<option value="' + p.id + '" ' + (ed.newPhoneId === p.id ? 'selected' : '') + '>' +
          D.escapeHTML(p.brand + ' ' + p.model + ' ' + p.storage + ' (' + D.formatINR(p.expectedSalePrice) + ')') +
          '</option>';
      }).join('') +
      '</select>' +
      '<div id="ex-new-phone-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group" style="margin-bottom:12px;">' +
      '<label class="form-label" for="ex-new-price">Naya Phone Price (₹) *</label>' +
      '<input id="ex-new-price" class="form-control" type="number" min="1" value="' + D.escapeHTML(ed.newPhonePrice) + '">' +
      '<div id="ex-new-price-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-cust-name">Customer Name *</label>' +
      '<input id="ex-cust-name" class="form-control" type="text" placeholder="Customer naam" value="' + D.escapeHTML(ed.customerName) + '">' +
      '<div id="ex-cust-name-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-cust-mob">Customer Mobile *</label>' +
      '<input id="ex-cust-mob" class="form-control" type="tel" maxlength="10" placeholder="10 digit mobile" value="' + D.escapeHTML(ed.customerMobile) + '">' +
      '<div id="ex-cust-mob-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-pay-mode">Payment Mode</label>' +
      '<select id="ex-pay-mode" class="form-control">' +
      ['Cash', 'UPI', 'Card'].map(function (m) { return '<option value="' + m + '" ' + (ed.paymentMode === m ? 'selected' : '') + '>' + m + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-warranty">Warranty</label>' +
      '<select id="ex-warranty" class="form-control">' +
      [7, 15, 30].map(function (w) { return '<option value="' + w + '" ' + (String(w) === String(ed.warrantyDays) ? 'selected' : '') + '>' + w + ' din</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="form-section-title">Customer ka Purana Phone</div>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-brand">Brand</label>' +
      '<select id="ex-old-brand" class="form-control">' +
      ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'Other'].map(function (b) {
        return '<option value="' + b + '" ' + (ed.oldBrand === b ? 'selected' : '') + '>' + b + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-model">Model *</label>' +
      '<input id="ex-old-model" class="form-control" type="text" placeholder="e.g. iPhone 11" value="' + D.escapeHTML(ed.oldModel) + '">' +
      '<div id="ex-old-model-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-storage">Storage</label>' +
      '<select id="ex-old-storage" class="form-control">' +
      ['64GB', '128GB', '256GB'].map(function (s) { return '<option value="' + s + '" ' + (ed.oldStorage === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-colour">Colour</label>' +
      '<input id="ex-old-colour" class="form-control" type="text" placeholder="Black / White" value="' + D.escapeHTML(ed.oldColour) + '">' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-imei">Old Phone IMEI (15 Digits) *</label>' +
      '<input id="ex-old-imei" class="form-control" type="text" maxlength="15" placeholder="15 digit IMEI" value="' + D.escapeHTML(ed.oldImei) + '">' +
      '<div id="ex-old-imei-err" class="field-error"></div>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-cond">Condition</label>' +
      '<select id="ex-old-cond" class="form-control">' +
      ['Excellent', 'Good', 'Fair'].map(function (c) { return '<option value="' + c + '" ' + (ed.oldCondition === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-batt">Battery %</label>' +
      '<input id="ex-old-batt" class="form-control" type="number" min="50" max="100" value="' + D.escapeHTML(ed.oldBattery) + '">' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="ex-old-val">Value Offered (₹) *</label>' +
      '<input id="ex-old-val" class="form-control" type="number" min="1" placeholder="e.g. 12000" value="' + D.escapeHTML(ed.oldValue) + '">' +
      '<div id="ex-old-val-err" class="field-error"></div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px;text-align:center;">' +
      '<div id="ex-live-formula" style="font-size:18px;font-weight:800;margin-bottom:14px;">' +
      'Naya phone ' + D.formatINR(newPrice) + ' − Purana phone ' + D.formatINR(oldVal) + ' = ' +
      (netPayable >= 0 ? 'Customer dega <span style="color:var(--accent);">' + D.formatINR(netPayable) + '</span>' : 'Shop degi <span style="color:var(--green);">' + D.formatINR(Math.abs(netPayable)) + '</span>') +
      '</div>' +
      '<button class="btn btn-primary" id="btn-confirm-exchange" type="button">Exchange Confirm Karo &amp; Combined Bill Banao</button>' +
      '</div>' +

      (savedExBill ? ('<div class="card"><div class="card-header"><h3 class="card-title">Combined Exchange Bill Preview</h3></div>' + renderBillHTML(savedExBill) + '</div>') : '');

    if (document.getElementById('ex-print-last') && savedExBill) {
      document.getElementById('ex-print-last').addEventListener('click', function () {
        triggerPrintHTML(renderBillHTML(savedExBill));
      });
    }
    if (document.getElementById('ex-reset-new')) {
      document.getElementById('ex-reset-new').addEventListener('click', function () {
        ui.lastExchangeBillNo = null;
        renderExchange(container);
      });
    }

    document.getElementById('ex-new-phone').addEventListener('change', function (e) {
      ed.newPhoneId = e.target.value;
      var ph = inStock.find(function (p) { return p.id === ed.newPhoneId; });
      ed.newPhonePrice = ph ? String(ph.expectedSalePrice) : '';
      renderExchange(container);
    });

    function updateFormula() {
      ed.newPhonePrice = document.getElementById('ex-new-price').value;
      ed.oldValue = document.getElementById('ex-old-val').value;
      var np = Number(ed.newPhonePrice) || 0;
      var ov = Number(ed.oldValue) || 0;
      var diff = np - ov;
      document.getElementById('ex-live-formula').innerHTML =
        'Naya phone ' + D.formatINR(np) + ' − Purana phone ' + D.formatINR(ov) + ' = ' +
        (diff >= 0 ? 'Customer dega <span style="color:var(--accent);">' + D.formatINR(diff) + '</span>' : 'Shop degi <span style="color:var(--green);">' + D.formatINR(Math.abs(diff)) + '</span>');
    }

    document.getElementById('ex-new-price').addEventListener('input', updateFormula);
    document.getElementById('ex-old-val').addEventListener('input', updateFormula);

    document.getElementById('btn-confirm-exchange').addEventListener('click', function () {
      var nPhone = getInStockPhones().find(function (p) { return p.id === document.getElementById('ex-new-phone').value; });
      var np = Number(document.getElementById('ex-new-price').value);
      var cname = document.getElementById('ex-cust-name').value.trim();
      var cmob = document.getElementById('ex-cust-mob').value.trim();
      var mode = document.getElementById('ex-pay-mode').value;
      var wDays = Number(document.getElementById('ex-warranty').value) || 7;

      var oBrand = document.getElementById('ex-old-brand').value;
      var oModel = document.getElementById('ex-old-model').value.trim();
      var oStorage = document.getElementById('ex-old-storage').value;
      var oColour = document.getElementById('ex-old-colour').value.trim() || 'Standard';
      var oImei = document.getElementById('ex-old-imei').value.trim();
      var oCond = document.getElementById('ex-old-cond').value;
      var oBatt = Number(document.getElementById('ex-old-batt').value) || 85;
      var oVal = Number(document.getElementById('ex-old-val').value);

      var ok = true;
      if (!nPhone) { setFieldError('ex-new-phone', 'Naya phone select karein'); ok = false; } else setFieldError('ex-new-phone', '');
      if (!np || np <= 0) { setFieldError('ex-new-price', 'Naya phone price daalein'); ok = false; } else setFieldError('ex-new-price', '');
      if (!cname) { setFieldError('ex-cust-name', 'Customer naam likhein'); ok = false; } else setFieldError('ex-cust-name', '');
      if (!/^\d{10}$/.test(cmob)) { setFieldError('ex-cust-mob', 'Mobile 10 digit ka hona chahiye'); ok = false; } else setFieldError('ex-cust-mob', '');
      if (!oModel) { setFieldError('ex-old-model', 'Purane phone ka model likhein'); ok = false; } else setFieldError('ex-old-model', '');
      if (!/^\d{15}$/.test(oImei)) {
        setFieldError('ex-old-imei', 'IMEI 15 digit ka hona chahiye'); ok = false;
      } else if (state.phones.some(function (p) { return p.imei === oImei && p.status !== 'Sold'; })) {
        setFieldError('ex-old-imei', 'Ye IMEI pehle se stock mein hai'); ok = false;
      } else setFieldError('ex-old-imei', '');
      if (!oVal || oVal <= 0) { setFieldError('ex-old-val', 'Purane phone ki value daalein'); ok = false; } else setFieldError('ex-old-val', '');

      if (!ok) {
        showToast('Exchange details check karein', 'error');
        return;
      }

      var cust = findOrCreateCustomer(cname, cmob);
      var netPay = Math.max(0, np - oVal);
      var billNo = 'BM-2026-' + String(state.nextBillSeq++).padStart(3, '0');
      var wEnd = D.addDaysISO(D.TODAY_ISO, wDays);

      // 1. Add old phone to stock
      var oldPhoneEntry = {
        id: 'PH-' + state.nextPhoneSeq++,
        brand: oBrand,
        model: oModel,
        storage: oStorage,
        colour: oColour,
        imei: oImei,
        condition: oCond,
        batteryHealth: oBatt,
        purchasePrice: oVal,
        expectedSalePrice: Math.round(oVal * 1.25),
        purchaseDate: D.TODAY_ISO,
        sellerName: cust.name + ' (Exchange)',
        sellerMobile: cust.mobile,
        sellerIdType: 'Aadhaar',
        sellerIdLast4: 'EXCH',
        boxAvailable: false,
        chargerAvailable: false,
        repairNotes: '',
        status: 'In Stock',
        history: [
          { date: D.TODAY_ISO, label: 'Exchange mein liya gaya (' + billNo + ') — Value ' + D.formatINR(oVal) }
        ]
      };
      state.phones.unshift(oldPhoneEntry);

      // 2. Mark new phone Sold
      nPhone.status = 'Sold';
      nPhone.history.push({
        date: D.TODAY_ISO,
        label: 'Exchange sale to ' + cust.name + ' — Bill ' + billNo
      });

      // 3. Save combined bill (Profit = np - nPhone.purchasePrice on sold phone)
      var exBill = {
        billNo: billNo,
        date: D.TODAY_ISO,
        time: currentTimeString(),
        customerId: cust.id,
        customerName: cust.name,
        customerMobile: cust.mobile,
        phoneId: nPhone.id,
        brand: nPhone.brand,
        phoneLabel: nPhone.brand + ' ' + nPhone.model + ' (' + nPhone.storage + ')',
        imei: nPhone.imei,
        purchasePrice: nPhone.purchasePrice,
        salePrice: np,
        discount: 0,
        netAmount: netPay,
        profit: np - nPhone.purchasePrice,
        paymentMode: mode,
        advancePaid: netPay,
        balance: 0,
        warrantyDays: wDays,
        warrantyEndDate: wEnd,
        accessories: [],
        isExchange: true,
        exchangePhoneLabel: oBrand + ' ' + oModel + ' (' + oStorage + ')',
        exchangeImei: oImei,
        exchangeCredit: oVal
      };
      state.bills.push(exBill);

      ui.lastExchangeBillNo = billNo;
      ui.exchangeDraft.newPhoneId = '';
      ui.exchangeDraft.newPhonePrice = '';
      ui.exchangeDraft.oldModel = '';
      ui.exchangeDraft.oldImei = '';
      ui.exchangeDraft.oldValue = '';

      renderNavigation();
      showToast('Exchange complete! Purana phone stock mein add ho gaya', 'success');
      renderExchange(container);
    });
  }

  // ==================== SCREEN 6: WARRANTY ====================
  function renderWarranty(container) {
    var q = ui.warrantySearch.trim();
    var matchedBill = q ? state.bills.slice().reverse().find(function (b) {
      return b.imei === q || b.imei.endsWith(q) || b.billNo.toLowerCase() === q.toLowerCase();
    }) : null;
    var matchedPhone = matchedBill
      ? state.phones.find(function (p) { return p.id === matchedBill.phoneId || p.imei === matchedBill.imei; })
      : (q ? state.phones.find(function (p) { return p.imei === q || p.imei.endsWith(q); }) : null);

    var recentSoldImeis = state.bills.slice().reverse().slice(0, 4);

    var warrantyCardHTML = '';
    if (q) {
      if (matchedBill) {
        var remaining = -D.daysInStockFrom(matchedBill.warrantyEndDate);
        // Accurate days remaining: warrantyEndDate - TODAY_ISO
        var partsEnd = matchedBill.warrantyEndDate.split('-').map(Number);
        var partsNow = D.TODAY_ISO.split('-').map(Number);
        var dEnd = new Date(partsEnd[0], partsEnd[1] - 1, partsEnd[2], 12, 0, 0);
        var dNow = new Date(partsNow[0], partsNow[1] - 1, partsNow[2], 12, 0, 0);
        remaining = Math.round((dEnd - dNow) / 86400000);
        var inWarranty = remaining >= 0;

        warrantyCardHTML =
          '<div class="card" style="margin-bottom:20px;border-left:4px solid ' + (inWarranty ? 'var(--green)' : 'var(--red)') + ';">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div><h3 style="margin:0;">' + D.escapeHTML(matchedBill.phoneLabel) + '</h3><div class="imei-text">IMEI: ' + D.escapeHTML(matchedBill.imei) + '</div></div>' +
          (inWarranty
            ? '<span class="pill pill-green">Under Warranty — ' + remaining + ' din baaki</span>'
            : '<span class="pill pill-red">Warranty khatm</span>') +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;font-size:13px;margin-bottom:14px;">' +
          '<div><div class="field-hint">Bought From (Seller)</div><div><strong>' + D.escapeHTML(matchedPhone ? matchedPhone.sellerName : '-') + '</strong></div></div>' +
          '<div><div class="field-hint">Sold To (Customer)</div><div><strong>' + D.escapeHTML(matchedBill.customerName) + '</strong> (' + D.escapeHTML(matchedBill.customerMobile) + ')</div></div>' +
          '<div><div class="field-hint">Bill No &amp; Sale Date</div><div><strong>' + D.escapeHTML(matchedBill.billNo) + '</strong> · ' + D.formatDate(matchedBill.date) + '</div></div>' +
          '<div><div class="field-hint">Warranty Period</div><div>' + D.formatDate(matchedBill.date) + ' se ' + D.formatDate(matchedBill.warrantyEndDate) + '</div></div>' +
          '</div>' +
          (inWarranty ? (
            '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
            '<input id="war-problem-inp" class="form-control" style="max-width:340px;" type="text" placeholder="Customer ki problem likhein (e.g. Mic issue)…" value="' + D.escapeHTML(ui.warrantyClaimProblem) + '">' +
            '<button class="btn btn-primary" id="btn-register-claim" type="button">Claim register karo</button>' +
            '</div>'
          ) : '<div class="field-hint">Is phone ki warranty expire ho chuki hai.</div>') +
          '</div>';
      } else {
        warrantyCardHTML =
          '<div class="card" style="margin-bottom:20px;color:#64748B;">Is IMEI par koi sold bill record nahi mila.</div>';
      }
    }

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Warranty &amp; Claims</h1><p class="page-subtitle">IMEI se warranty check karein aur repair claims track karein</p></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:20px;">' +
      '<div class="form-section-title">IMEI Warranty Check</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
      '<input id="warranty-imei-input" class="form-control" style="max-width:340px;" type="text" placeholder="15-digit IMEI ya Bill No daalein…" value="' + D.escapeHTML(ui.warrantySearch) + '">' +
      '<button class="btn btn-primary" id="btn-war-search" type="button">Check Warranty</button>' +
      '</div>' +
      '<div class="chips-row" style="margin-top:10px;">' +
      '<span class="field-hint" style="align-self:center;">Recent Sold:</span>' +
      recentSoldImeis.map(function (b) {
        return '<button class="chip-btn" data-quick-imei="' + b.imei + '" type="button">' + D.escapeHTML(b.customerName) + ' (' + b.imei.slice(-6) + ')</button>';
      }).join('') +
      '</div>' +
      '</div>' +

      warrantyCardHTML +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Warranty Claims Register</h3><span class="pill pill-amber">' + state.warrantyClaims.length + ' Claims</span></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Claim ID</th><th>Customer</th><th>Phone &amp; IMEI</th><th>Problem</th><th>Claim Date</th><th>Status</th></tr></thead><tbody>' +
      state.warrantyClaims.map(function (c) {
        return (
          '<tr>' +
          '<td><strong>' + D.escapeHTML(c.id) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(c.billNo) + '</div></td>' +
          '<td>' + D.escapeHTML(c.customerName) + '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(c.customerMobile) + '</div></td>' +
          '<td>' + D.escapeHTML(c.phoneLabel) + '<div>' + formatIMEIHTML(c.imei) + '</div></td>' +
          '<td>' + D.escapeHTML(c.problem) + '</td>' +
          '<td>' + D.formatDate(c.claimDate) + '</td>' +
          '<td>' +
          '<select class="form-control claim-status-sel" data-claim-id="' + c.id + '" style="min-width:145px;">' +
          ['Pending', 'Repair mein hai', 'Ready', 'Delivered'].map(function (st) {
            return '<option value="' + st + '" ' + (c.status === st ? 'selected' : '') + '>' + st + '</option>';
          }).join('') +
          '</select>' +
          '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    var wInput = document.getElementById('warranty-imei-input');
    document.getElementById('btn-war-search').addEventListener('click', function () {
      ui.warrantySearch = wInput.value.trim();
      renderWarranty(container);
    });
    wInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        ui.warrantySearch = wInput.value.trim();
        renderWarranty(container);
      }
    });

    container.querySelectorAll('[data-quick-imei]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.warrantySearch = btn.getAttribute('data-quick-imei');
        renderWarranty(container);
      });
    });

    var regBtn = document.getElementById('btn-register-claim');
    if (regBtn && matchedBill) {
      regBtn.addEventListener('click', function () {
        var prob = document.getElementById('war-problem-inp').value.trim();
        if (!prob) {
          showToast('Problem ka detail likhein', 'error');
          return;
        }
        state.warrantyClaims.unshift({
          id: 'WC-' + String(state.nextClaimSeq++).padStart(2, '0'),
          billNo: matchedBill.billNo,
          imei: matchedBill.imei,
          customerName: matchedBill.customerName,
          customerMobile: matchedBill.customerMobile,
          phoneLabel: matchedBill.phoneLabel,
          problem: prob,
          claimDate: D.TODAY_ISO,
          status: 'Pending'
        });
        ui.warrantyClaimProblem = '';
        renderNavigation();
        showToast('Warranty claim register ho gaya', 'success');
        renderWarranty(container);
      });
    }

    container.querySelectorAll('.claim-status-sel').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var cid = sel.getAttribute('data-claim-id');
        var claim = state.warrantyClaims.find(function (x) { return x.id === cid; });
        if (claim) {
          claim.status = sel.value;
          renderNavigation();
          showToast('Claim status "' + sel.value + '" update ho gaya', 'success');
        }
      });
    });
  }

  // ==================== SCREEN 7: CUSTOMERS ====================
  function renderCustomers(container) {
    var q = ui.customerSearch.trim().toLowerCase();
    var filtered = state.customers.filter(function (c) {
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.mobile.includes(q);
    });

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Customers &amp; Udhaar</h1><p class="page-subtitle">Purchase history aur pending balance jama karne ke liye customer par click karein</p></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
      '<input id="cust-search-inp" class="form-control" style="max-width:340px;" type="text" placeholder="Customer naam ya mobile search karein…" value="' + D.escapeHTML(ui.customerSearch) + '">' +
      '</div>' +

      '<div class="card"><div class="table-wrap">' +
      '<table><thead><tr><th>Customer</th><th>Mobile</th><th>Total Purchases</th><th>Total Spent</th><th>Pending Balance</th></tr></thead><tbody>' +
      filtered.map(function (c) {
        var st = getCustomerStats(c);
        return (
          '<tr class="clickable-row" data-cust-id="' + c.id + '">' +
          '<td><strong>' + D.escapeHTML(c.name) + '</strong></td>' +
          '<td>' + D.escapeHTML(c.mobile) + '</td>' +
          '<td>' + st.count + ' phones</td>' +
          '<td><strong>' + D.formatINR(st.totalSpent) + '</strong></td>' +
          '<td>' + (c.pendingBalance > 0
            ? '<span class="pill pill-red">' + D.formatINR(c.pendingBalance) + ' Udhaar</span>'
            : '<span class="pill pill-green">₹0 (Clear)</span>') + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    var cInp = document.getElementById('cust-search-inp');
    cInp.addEventListener('input', function () {
      ui.customerSearch = cInp.value;
      renderCustomers(container);
      var el = document.getElementById('cust-search-inp');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });

    container.querySelectorAll('[data-cust-id]').forEach(function (row) {
      row.addEventListener('click', function () {
        openCustomerDrawer(row.getAttribute('data-cust-id'));
      });
    });
  }

  function openCustomerDrawer(custId) {
    var cust = state.customers.find(function (c) { return c.id === custId; });
    if (!cust) return;
    var st = getCustomerStats(cust);

    var body =
      '<div class="card" style="background:#F8FAFC;box-shadow:none;padding:14px;margin-bottom:16px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '<div><div class="field-hint">Total Spent (' + st.count + ' bills)</div><div style="font-size:20px;font-weight:800;">' + D.formatINR(st.totalSpent) + '</div></div>' +
      '<div style="text-align:right;"><div class="field-hint">Pending Udhaar</div><div style="font-size:20px;font-weight:800;color:' + (cust.pendingBalance > 0 ? 'var(--red)' : 'var(--green)') + ';">' + D.formatINR(cust.pendingBalance) + '</div></div>' +
      '</div></div>' +

      (cust.pendingBalance > 0 ? (
        '<div class="card" style="border:1px solid #FECACA;margin-bottom:18px;box-shadow:none;">' +
        '<div class="form-section-title" style="color:var(--red);">Balance Jama Karo</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
        '<input id="cust-pay-amt" class="form-control" style="max-width:160px;" type="number" min="1" max="' + cust.pendingBalance + '" value="' + cust.pendingBalance + '">' +
        '<button class="btn btn-success btn-sm" id="btn-cust-pay" type="button">Balance Jama Karo</button>' +
        '</div>' +
        '</div>'
      ) : '') +

      '<div class="form-section-title">Purchase History</div>' +
      (st.bills.length ? st.bills.slice().reverse().map(function (b) {
        return (
          '<div class="aging-item">' +
          '<div><strong>' + D.escapeHTML(b.phoneLabel) + '</strong><div style="font-size:12px;color:#64748B;">' + D.escapeHTML(b.billNo) + ' · ' + D.formatDate(b.date) + ' · ' + D.escapeHTML(b.paymentMode) + '</div></div>' +
          '<div style="text-align:right;"><strong>' + D.formatINR(b.netAmount) + '</strong>' +
          (b.balance > 0 ? '<div style="font-size:11.5px;color:var(--red);">Bal: ' + D.formatINR(b.balance) + '</div>' : '') +
          '</div></div>'
        );
      }).join('') : '<div class="field-hint">Abhi koi bill nahi hai.</div>');

    openDrawer(cust.name, 'Mobile: ' + cust.mobile, body);

    var payBtn = document.getElementById('btn-cust-pay');
    if (payBtn) {
      payBtn.addEventListener('click', function () {
        var amt = Number(document.getElementById('cust-pay-amt').value);
        if (!amt || amt <= 0 || amt > cust.pendingBalance) {
          showToast('Sahi amount daalein (max ' + D.formatINR(cust.pendingBalance) + ')', 'error');
          return;
        }
        cust.pendingBalance -= amt;
        showToast(D.formatINR(amt) + ' jama ho gaya!', 'success');
        openCustomerDrawer(cust.id);
        if (ui.screen === 'customers') renderCustomers(document.getElementById('screen-container'));
      });
    }
  }

  // ==================== SCREEN 8: REPORTS ====================
  function renderReports(container) {
    var cutoffDays = ui.reportPeriod === 'daily' ? 0 : (ui.reportPeriod === 'weekly' ? 6 : 29);
    var minDate = D.daysAgoISO(cutoffDays);

    var bills = state.bills.filter(function (b) { return b.date >= minDate; });
    var totalSale = bills.reduce(function (s, b) { return s + b.netAmount; }, 0);
    var totalProfit = bills.reduce(function (s, b) { return s + b.profit; }, 0);
    var avgProfit = bills.length ? Math.round(totalProfit / bills.length) : 0;

    // Best selling brand
    var brandCounts = {};
    bills.forEach(function (b) {
      var br = b.brand || b.phoneLabel.split(' ')[0];
      brandCounts[br] = (brandCounts[br] || 0) + 1;
    });
    var bestBrand = Object.keys(brandCounts).sort(function (a, b) { return brandCounts[b] - brandCounts[a]; })[0] || '-';

    // Payment breakup
    var payTotals = { Cash: 0, UPI: 0, Card: 0, UdhaarPending: 0 };
    bills.forEach(function (b) {
      if (b.paymentMode === 'Cash') payTotals.Cash += b.advancePaid;
      else if (b.paymentMode === 'UPI') payTotals.UPI += b.advancePaid;
      else if (b.paymentMode === 'Card') payTotals.Card += b.advancePaid;
      else if (b.paymentMode === 'Udhaar') {
        payTotals.Cash += b.advancePaid;
        payTotals.UdhaarPending += b.balance;
      }
    });
    var maxPay = Math.max(payTotals.Cash, payTotals.UPI, payTotals.Card, payTotals.UdhaarPending, 1);

    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Owner Reports</h1><p class="page-subtitle">Sale, net profit margin aur payment mode analysis</p></div>' +
      '<div class="chips-row">' +
      ['daily', 'weekly', 'monthly'].map(function (p) {
        var lbl = p === 'daily' ? 'Daily' : (p === 'weekly' ? 'Weekly' : 'Monthly');
        return '<button class="chip-btn ' + (ui.reportPeriod === p ? 'active' : '') + '" data-rep-period="' + p + '" type="button">' + lbl + '</button>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="alert alert-blue" style="margin-bottom:18px;">' +
      '<span style="display:inline-flex;align-items:center;gap:8px;">' + getIconSVG('lock') + ' <strong>Ye report sirf owner ko dikhti hai</strong></span>' +
      '<span class="pill pill-blue">' + bills.length + ' Bills in range</span>' +
      '</div>' +

      '<div class="kpi-grid">' +
      '<div class="kpi-card"><div class="kpi-label">Total Sale</div><div class="kpi-value">' + D.formatINR(totalSale) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Total Profit</div><div class="kpi-value" style="color:var(--green);">' + D.formatINR(totalProfit) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Phones Sold</div><div class="kpi-value">' + bills.length + '</div><div class="kpi-sub">Best brand: ' + D.escapeHTML(bestBrand) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Avg Profit / Phone</div><div class="kpi-value">' + D.formatINR(avgProfit) + '</div></div>' +
      '</div>' +

      '<div class="grid-dash">' +
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Per-Phone Profit Table</h3></div>' +
      '<div class="table-wrap">' +
      '<table><thead><tr><th>Phone</th><th>Purchase</th><th>Sale</th><th>Profit</th><th>Margin %</th></tr></thead><tbody>' +
      (bills.length ? bills.slice().reverse().map(function (b) {
        var margin = b.netAmount > 0 ? ((b.profit / b.netAmount) * 100).toFixed(1) : '0.0';
        return (
          '<tr>' +
          '<td><strong>' + D.escapeHTML(b.phoneLabel) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(b.billNo) + ' · ' + D.formatDate(b.date) + '</div></td>' +
          '<td>' + D.formatINR(b.purchasePrice) + '</td>' +
          '<td>' + D.formatINR(b.netAmount) + '</td>' +
          '<td style="color:' + (b.profit >= 0 ? 'var(--green)' : 'var(--red)') + ';font-weight:700;">' + D.formatINR(b.profit) + '</td>' +
          '<td>' + margin + '%</td>' +
          '</tr>'
        );
      }).join('') : '<tr><td colspan="5" style="text-align:center;color:#64748B;">Is period mein koi sale nahi hai.</td></tr>') +
      '</tbody></table></div></div>' +

      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Payment Mode Breakup</h3></div>' +
      [
        { label: 'UPI', val: payTotals.UPI, color: '#2563EB' },
        { label: 'Cash', val: payTotals.Cash, color: '#16A34A' },
        { label: 'Card', val: payTotals.Card, color: '#0EA5E9' },
        { label: 'Udhaar Pending', val: payTotals.UdhaarPending, color: '#D97706' }
      ].map(function (row) {
        var w = Math.round((row.val / maxPay) * 100);
        return (
          '<div class="progress-row">' +
          '<div class="progress-head"><span>' + row.label + '</span><span>' + D.formatINR(row.val) + '</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + w + '%;background:' + row.color + ';"></div></div>' +
          '</div>'
        );
      }).join('') +
      '</div>' +
      '</div>';

    container.querySelectorAll('[data-rep-period]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.reportPeriod = btn.getAttribute('data-rep-period');
        renderReports(container);
      });
    });
  }

  // ==================== SCREEN 9: SETTINGS ====================
  function renderSettings(container) {
    var s = state.settings;
    container.innerHTML =
      '<div class="page-header">' +
      '<div><h1 class="page-title">Shop Settings</h1><p class="page-subtitle">Ye details bill preview aur sidebar mein dikhengi</p></div>' +
      '</div>' +
      '<form id="settings-form" class="card" style="max-width:680px;">' +
      '<div class="form-grid">' +
      '<div class="form-group full">' +
      '<label class="form-label" for="set-shop-name">Shop Name</label>' +
      '<input id="set-shop-name" class="form-control" type="text" value="' + D.escapeHTML(s.shopName) + '">' +
      '</div>' +
      '<div class="form-group full">' +
      '<label class="form-label" for="set-address">Full Address (for Bill)</label>' +
      '<input id="set-address" class="form-control" type="text" value="' + D.escapeHTML(s.address) + '">' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="set-mobile">Shop Mobile</label>' +
      '<input id="set-mobile" class="form-control" type="text" value="' + D.escapeHTML(s.mobile) + '">' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="set-warranty">Default Warranty Days</label>' +
      '<select id="set-warranty" class="form-control">' +
      [7, 15, 30].map(function (w) {
        return '<option value="' + w + '" ' + (Number(s.defaultWarrantyDays) === w ? 'selected' : '') + '>' + w + ' din</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group full">' +
      '<label class="form-label" for="set-footer">Bill Footer Note</label>' +
      '<textarea id="set-footer" class="form-control" rows="2">' + D.escapeHTML(s.billFooter) + '</textarea>' +
      '</div>' +
      '</div>' +
      '<div style="margin-top:16px;">' +
      '<button class="btn btn-primary" type="submit">Settings Save Karo</button>' +
      '</div>' +
      '</form>';

    document.getElementById('settings-form').addEventListener('submit', function (e) {
      e.preventDefault();
      s.shopName = document.getElementById('set-shop-name').value.trim() || 'Bedi Mobile World';
      s.address = document.getElementById('set-address').value.trim() || 'Gaffar Market, Karol Bagh, New Delhi';
      s.mobile = document.getElementById('set-mobile').value.trim() || '98110 45200';
      s.defaultWarrantyDays = Number(document.getElementById('set-warranty').value) || 7;
      s.billFooter = document.getElementById('set-footer').value.trim();
      ui.sellDraft.warrantyDays = String(s.defaultWarrantyDays);
      renderNavigation();
      showToast('Settings save ho gayi!', 'success');
    });
  }

  function renderScreen() {
    var container = document.getElementById('screen-container');
    // Re-trigger subtle animation
    container.style.animation = 'none';
    container.offsetHeight;
    container.style.animation = '';

    if (ui.screen === 'dashboard') renderDashboard(container);
    else if (ui.screen === 'stock') renderStock(container);
    else if (ui.screen === 'buy') renderBuyPhone(container);
    else if (ui.screen === 'sell') renderSell(container);
    else if (ui.screen === 'exchange') renderExchange(container);
    else if (ui.screen === 'warranty') renderWarranty(container);
    else if (ui.screen === 'customers') renderCustomers(container);
    else if (ui.screen === 'reports') renderReports(container);
    else if (ui.screen === 'settings') renderSettings(container);
  }

  function init() {
    renderNavigation();
    setupGlobalSearch();
    renderScreen();

    document.getElementById('btn-top-new-bill').addEventListener('click', function () {
      ui.lastSavedBillNo = null;
      navigateTo('sell');
    });
    document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'drawer-backdrop') closeDrawer();
    });
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    document.getElementById('close-more-sheet').addEventListener('click', function () {
      document.getElementById('mobile-more-sheet').classList.add('hidden');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
