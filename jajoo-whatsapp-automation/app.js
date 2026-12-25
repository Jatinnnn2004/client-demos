(function () {
  var D = window.JGWData;
  var state = D.createInitialState();

  var ui = {
    activeBuyerId: 'BUY-02', // Default chatting buyer: Awadh Garments, Lucknow
    ownerTab: 'dashboard', // 'dashboard' | 'orders' | 'stock' | 'billing' | 'dispatch' | 'buyers' | 'automation'
    orderFilter: 'All',
    stockSearch: '',
    billingOrderNo: 'JG-ORD-006',
    billDraft: { gstEnabled: true, transportCharges: '0', discount: '0', advancePaid: '0' },
    lastSavedBillNo: null,
    lastDispatchAlert: null,
    mobilePane: 'chat', // 'chat' | 'owner'
    chat: {
      messages: [],
      step: 'idle', // 'idle' | 'awaiting_qty' | 'awaiting_confirm'
      selectedDesignCode: null,
      pendingDraft: null
    }
  };

  var OWNER_TABS = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'orders', label: 'Orders' },
    { id: 'stock', label: 'Stock' },
    { id: 'billing', label: 'Billing' },
    { id: 'dispatch', label: 'Dispatch' },
    { id: 'buyers', label: 'Buyers' },
    { id: 'automation', label: 'Automation' }
  ];

  function currentTime() {
    var d = new Date();
    var h = d.getHours();
    var m = String(d.getMinutes()).padStart(2, '0');
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + m + ' ' + ap;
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

  function getActiveBuyer() {
    return state.buyers.find(function (b) { return b.id === ui.activeBuyerId; }) || state.buyers[0];
  }

  function sizeBreakupString(sizesObj) {
    return D.SIZES.filter(function (s) { return (sizesObj[s] || 0) > 0; })
      .map(function (s) { return s + ' ' + sizesObj[s]; })
      .join(', ');
  }

  function designTotalStock(d) {
    return D.SIZES.reduce(function (s, sz) { return s + (d.stock[sz] || 0); }, 0);
  }

  function getDispatchPendingOrders() {
    return state.orders.filter(function (o) {
      return o.status === 'New' || o.status === 'Packed';
    });
  }

  function statusPillHTML(o) {
    var map = {
      'New': 'pill-rose',
      'Packed': 'pill-amber',
      'Dispatched': 'pill-blue',
      'Delivered': 'pill-green'
    };
    var html = '<span class="pill ' + (map[o.status] || 'pill-blue') + '">' + D.escapeHTML(o.status) + '</span>';
    if (o.billed && (o.status === 'New' || o.status === 'Packed')) {
      html += ' <span class="pill pill-green">Billed</span>';
    }
    return html;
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

  function openModal(title, bodyHTML, footerHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML || '';
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  // ==================== LEFT: WHATSAPP CHAT BOT ====================
  function seedInitialChat() {
    var buyer = getActiveBuyer();
    ui.chat = {
      messages: [
        {
          id: 'm-init',
          sender: 'bot',
          time: currentTime(),
          text: 'WhatsApp Catalog Demo Ready (' + buyer.shopName + ', ' + buyer.city + '). Shuru karne ke liye "Hi" bhejein 👇',
          buttons: [
            { label: 'Hi', action: 'send_text', value: 'Hi' },
            { label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' }
          ]
        }
      ],
      step: 'idle',
      selectedDesignCode: null,
      pendingDraft: null
    };
  }

  function pushUserMessage(text) {
    ui.chat.messages.push({
      id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      sender: 'user',
      time: currentTime(),
      text: text
    });
    renderChat();
  }

  function pushBotMessage(msgObj, skipTyping) {
    var typingEl = document.getElementById('wa-typing');
    var presenceEl = document.getElementById('wa-presence');
    function commit() {
      if (typingEl) typingEl.classList.add('hidden');
      if (presenceEl) presenceEl.textContent = 'online';
      ui.chat.messages.push(Object.assign({
        id: 'b-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
        sender: 'bot',
        time: currentTime()
      }, msgObj));
      renderChat();
    }
    if (skipTyping) {
      commit();
      return;
    }
    if (typingEl) typingEl.classList.remove('hidden');
    if (presenceEl) presenceEl.textContent = 'typing…';
    setTimeout(commit, 220);
  }

  function parseSizeQuantities(text) {
    var result = { S: 0, M: 0, L: 0, XL: 0, XXL: 0 };
    var clean = String(text || '').toUpperCase();
    var matchedAny = false;
    // Match "M 50", "M:50", "M-50", "XXL 20"
    var re1 = /\b(XXL|XL|S|M|L)\s*[:=\-\s]\s*(\d+)\b/g;
    var m;
    while ((m = re1.exec(clean)) !== null) {
      result[m[1]] += Number(m[2]);
      matchedAny = true;
    }
    // Also support "50 M" if first regex didn't match
    if (!matchedAny) {
      var re2 = /\b(\d+)\s*(XXL|XL|S|M|L)\b/g;
      while ((m = re2.exec(clean)) !== null) {
        result[m[2]] += Number(m[1]);
        matchedAny = true;
      }
    }
    return matchedAny ? result : null;
  }

  function handleUserInput(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return;
    pushUserInputAndRespond(text);
  }

  function pushUserInputAndRespond(text) {
    pushUserMessage(text);
    var lower = text.toLowerCase();

    // 1. Check Confirm / Change buttons
    if (lower.indexOf('order confirm') !== -1 || (ui.chat.step === 'awaiting_confirm' && lower === 'confirm')) {
      confirmChatOrder();
      return;
    }
    if (lower.indexOf('change karo') !== -1 && ui.chat.selectedDesignCode) {
      sendDesignDetail(ui.chat.selectedDesignCode);
      return;
    }

    // 2. Quick-action exact commands
    if (lower === 'hi' || lower === 'hello' || lower === 'namaste' || lower === 'hii' || lower === 'hey') {
      ui.chat.step = 'idle';
      pushBotMessage({
        text: state.automation.welcomeMessage,
        buttons: [
          { label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' },
          { label: '🧾 Mera Order', action: 'send_text', value: 'Mera Order' },
          { label: '📞 Baat Karni Hai', action: 'send_text', value: 'Baat Karni Hai' }
        ]
      });
      return;
    }

    if (lower.indexOf('catalogue') !== -1 || lower === 'designs' || lower === 'catalog') {
      if (!state.automation.catalogueAutoReply) {
        pushBotMessage({
          text: 'Auto-catalogue reply abhi pause hai. Humari sales team aapko thodi der mein designs WhatsApp karegi 🙏',
          buttons: [
            { label: '🧾 Mera Order', action: 'send_text', value: 'Mera Order' },
            { label: '📞 Baat Karni Hai', action: 'send_text', value: 'Baat Karni Hai' }
          ]
        });
        return;
      }
      sendCatalogueCards();
      return;
    }

    if (lower.indexOf('saare designs') !== -1) {
      sendAllDesignsList();
      return;
    }

    if (lower.indexOf('mera order') !== -1 || (lower === 'order' && ui.chat.step === 'idle')) {
      sendMyOrderStatus();
      return;
    }

    if (lower.indexOf('baat karni') !== -1 || lower.indexOf('call') !== -1) {
      var buyer = getActiveBuyer();
      state.callbacks.unshift({
        id: 'CB-' + Date.now(),
        shopName: buyer.shopName,
        ownerName: buyer.ownerName,
        mobile: buyer.mobile,
        city: buyer.city,
        time: currentTime()
      });
      renderCallbacksArea();
      showToast('Callback Request: ' + buyer.shopName + ' (' + buyer.mobile + ')', 'info');
      pushBotMessage({
        text: 'Sir, abhi call karenge 📞 Humare Gandhi Nagar office se 2 minute mein phone aa raha hai.'
      });
      return;
    }

    if (lower.indexOf('khud likhunga') !== -1) {
      pushBotMessage({
        text: 'Bilkul sir! Niche message box mein size aur quantity type karein, jaise: M 50, L 50'
      });
      var inp = document.getElementById('wa-text-input');
      if (inp) inp.focus();
      return;
    }

    // 3. Check Design Code selection (e.g. "Design JG-101" or "JG-105")
    var codeMatch = text.toUpperCase().match(/\bJG-\d{3}\b/);
    if (codeMatch) {
      var foundDesign = state.designs.find(function (d) { return d.code === codeMatch[0]; });
      if (foundDesign) {
        sendDesignDetail(foundDesign.code);
        return;
      }
    }

    // 4. Size quantity parsing if awaiting qty OR looks like size quantities
    var parsedSizes = parseSizeQuantities(text);
    if (parsedSizes && (ui.chat.step === 'awaiting_qty' || ui.chat.selectedDesignCode)) {
      var desCode = ui.chat.selectedDesignCode || 'JG-101';
      handleSizeQuantityEntry(desCode, parsedSizes);
      return;
    }

    // 5. General keyword replies
    if (lower.indexOf('price') !== -1 || lower.indexOf('rate') !== -1) {
      pushBotMessage({
        text: 'Sir, humare girls\' T-shirts ₹120 se ₹280/piece factory rate par hain (MOQ 50 pcs). Kaunsa design dikhaun?',
        buttons: [
          { label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' },
          { label: 'Design JG-101', action: 'send_text', value: 'Design JG-101' }
        ]
      });
      return;
    }

    if (lower.indexOf('delivery') !== -1 || lower.indexOf('dispatch') !== -1 || lower.indexOf('transport') !== -1) {
      pushBotMessage({
        text: 'Gandhi Nagar se same-day dispatch hota hai 🚚 VRL, Delhi-UP Roadways, Mahavir Transport se bilty/LR number WhatsApp par mil jayega.',
        buttons: [{ label: '🧾 Mera Order', action: 'send_text', value: 'Mera Order' }]
      });
      return;
    }

    if (lower.indexOf('discount') !== -1 || lower.indexOf('bulk') !== -1) {
      pushBotMessage({
        text: 'Sir, 200+ pieces ke bulk order par special factory discount milta hai. Pehle design chunein, billing ke time discount lag jayega.',
        buttons: [{ label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' }]
      });
      return;
    }

    if (lower.indexOf('order') !== -1) {
      sendMyOrderStatus();
      return;
    }

    // Fallback sensible reply
    pushBotMessage({
      text: 'Samajh gaya sir! Aap niche buttons se Catalogue dekh sakte hain ya design code (jaise JG-101) likh sakte hain:',
      buttons: [
        { label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' },
        { label: '🧾 Mera Order', action: 'send_text', value: 'Mera Order' },
        { label: '📞 Baat Karni Hai', action: 'send_text', value: 'Baat Karni Hai' }
      ]
    });
  }

  function sendCatalogueCards() {
    var featured = [state.designs[0], state.designs[4], state.designs[2]]; // JG-101, JG-105, JG-103
    ui.chat.step = 'idle';
    pushBotMessage({
      text: 'Ye rahe humare top wholesale designs (Factory Rate · MOQ 50 pcs):',
      catalogueCards: featured,
      buttons: [
        { label: 'Design JG-101', action: 'send_text', value: 'Design JG-101' },
        { label: 'Design JG-105', action: 'send_text', value: 'Design JG-105' },
        { label: 'Saare Designs', action: 'send_text', value: 'Saare Designs' }
      ]
    });
  }

  function sendAllDesignsList() {
    var lines = state.designs.map(function (d) {
      return '• ' + d.code + ' — ' + d.name + ' (' + d.fabric + ') — ' + D.formatINR(d.price) + '/pc';
    }).join('\n');
    pushBotMessage({
      text: 'Saare 12 Designs (MOQ 50 pcs):\n' + lines + '\n\nKisi bhi code par click karein ya type karein:',
      buttons: [
        { label: 'Design JG-101', action: 'send_text', value: 'Design JG-101' },
        { label: 'Design JG-102', action: 'send_text', value: 'Design JG-102' },
        { label: 'Design JG-104', action: 'send_text', value: 'Design JG-104' },
        { label: 'Design JG-105', action: 'send_text', value: 'Design JG-105' }
      ]
    });
  }

  function sendDesignDetail(code) {
    var d = state.designs.find(function (x) { return x.code === code; });
    if (!d) return;
    ui.chat.selectedDesignCode = d.code;
    ui.chat.step = 'awaiting_qty';
    pushBotMessage({
      text: 'Size-wise quantity bhejo, jaise: M 50, L 50',
      detailDesign: d,
      buttons: [
        { label: 'M 50, L 50', action: 'send_text', value: 'M 50, L 50' },
        { label: 'S 25, M 50, L 25', action: 'send_text', value: 'S 25, M 50, L 25' },
        { label: 'Khud likhunga', action: 'send_text', value: 'Khud likhunga' }
      ]
    });
  }

  function handleSizeQuantityEntry(code, sizes) {
    var d = state.designs.find(function (x) { return x.code === code; });
    if (!d) return;
    var totalPcs = D.SIZES.reduce(function (s, sz) { return s + (sizes[sz] || 0); }, 0);
    if (totalPcs < d.moq) {
      pushBotMessage({
        text: 'Sir, minimum order 50 piece hai (abhi ' + totalPcs + ' piece hua hai). Kripya kam se kam 50 piece bhejein, jaise: M 50, L 50',
        buttons: [
          { label: 'M 50, L 50', action: 'send_text', value: 'M 50, L 50' },
          { label: 'S 25, M 50, L 25', action: 'send_text', value: 'S 25, M 50, L 25' }
        ]
      });
      return;
    }

    // Check stock availability per size
    var over = D.SIZES.filter(function (sz) { return (sizes[sz] || 0) > (d.stock[sz] || 0); });
    if (over.length) {
      pushBotMessage({
        text: 'Sir, ' + d.code + ' mein ' + over.map(function (sz) { return sz + ' sirf ' + d.stock[sz] + ' pcs'; }).join(', ') + ' available hai. Thodi kam quantity bhejein.'
      });
      return;
    }

    var amt = totalPcs * d.price;
    ui.chat.pendingDraft = {
      designCode: d.code,
      designName: d.name,
      colour: d.colours[0].name,
      sizes: sizes,
      rate: d.price,
      pieces: totalPcs,
      amount: amt
    };
    ui.chat.step = 'awaiting_confirm';

    pushBotMessage({
      text:
        'Order Summary Check Karein:\n' +
        'Design: ' + d.code + ' — ' + d.name + ' (' + d.colours[0].name + ')\n' +
        'Sizes: ' + sizeBreakupString(sizes) + '\n' +
        'Total Pieces: ' + totalPcs + ' pcs\n' +
        'Total Amount: ' + D.formatINR(amt) + ' (GST extra as applicable)',
      buttons: [
        { label: '✅ Order Confirm', action: 'send_text', value: '✅ Order Confirm' },
        { label: '✏️ Change Karo', action: 'send_text', value: '✏️ Change Karo' }
      ]
    });
  }

  function confirmChatOrder() {
    var draft = ui.chat.pendingDraft;
    if (!draft) {
      pushBotMessage({
        text: 'Koi design select nahi hai sir. Pehle Catalogue se design chunein:',
        buttons: [{ label: '📋 Catalogue Dekho', action: 'send_text', value: 'Catalogue Dekho' }]
      });
      return;
    }

    var buyer = getActiveBuyer();
    var orderNo = 'JG-ORD-' + String(state.nextOrderSeq++).padStart(3, '0');
    var gstEst = Math.round(draft.amount * 0.05);
    var totalEst = draft.amount + gstEst;

    var newOrder = {
      orderNo: orderNo,
      buyerId: buyer.id,
      shopName: buyer.shopName,
      ownerName: buyer.ownerName,
      city: buyer.city,
      mobile: buyer.mobile,
      orderDate: D.TODAY_ISO,
      status: 'New',
      billed: false,
      billNo: '',
      gstEnabled: true,
      transportCharges: 0,
      discount: 0,
      lines: [
        {
          designCode: draft.designCode,
          designName: draft.designName,
          colour: draft.colour,
          sizes: Object.assign({}, draft.sizes),
          rate: draft.rate,
          pieces: draft.pieces,
          amount: draft.amount
        }
      ],
      totalPieces: draft.pieces,
      subtotal: draft.amount,
      gstAmount: gstEst,
      totalAmount: totalEst,
      advancePaid: 0,
      balance: totalEst,
      isNewHighlight: true
    };

    state.orders.unshift(newOrder);
    ui.chat.pendingDraft = null;
    ui.chat.selectedDesignCode = null;
    ui.chat.step = 'idle';

    // Sync Right Owner Dashboard immediately
    renderOwnerDashboardPane();
    showToast('Naya WhatsApp Order aaya: ' + orderNo + ' (' + buyer.shopName + ')', 'success');

    if (state.automation.orderConfirmMsg) {
      pushBotMessage({
        text: 'Order mil gaya! Order No: ' + orderNo + '. Hum call karke confirm karenge.',
        orderSummary: newOrder
      });
    } else {
      pushBotMessage({
        text: 'Order ' + orderNo + ' save ho gaya hai (Auto-confirm message OFF hai).'
      });
    }
  }

  function sendMyOrderStatus() {
    var buyer = getActiveBuyer();
    var ord = state.orders.find(function (o) { return o.buyerId === buyer.id; }) || state.orders[0];
    if (!ord) {
      pushBotMessage({ text: 'Abhi aapka koi order nahi hai sir.' });
      return;
    }
    var extra = ord.biltyNo ? ('\nTransporter: ' + ord.transporter + '\nBilty/LR No: ' + ord.biltyNo) : '';
    pushBotMessage({
      text:
        'Aapka Latest Order Status:\n' +
        'Order No: ' + ord.orderNo + '\n' +
        'Pieces: ' + ord.totalPieces + ' pcs · Amount: ' + D.formatINR(ord.totalAmount) + '\n' +
        'Status: ' + ord.status + (ord.billed ? ' (Billed ' + ord.billNo + ')' : '') + extra
    });
  }

  function renderChat() {
    var box = document.getElementById('wa-messages');
    box.innerHTML = ui.chat.messages.map(function (m) {
      var cardsHTML = '';
      if (m.catalogueCards) {
        cardsHTML = '<div class="wa-cat-list">' + m.catalogueCards.map(function (d) {
          return (
            '<div class="wa-design-mini">' +
            D.renderTShirtSVG(d, d.colours[0].hex, 46) +
            '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:700;font-size:12.5px;">' + D.escapeHTML(d.code + ' · ' + d.name) + '</div>' +
            '<div style="font-size:11px;color:#64748B;">' + D.escapeHTML(d.fabric) + ' · MOQ ' + d.moq + ' pcs</div>' +
            '</div>' +
            '<div style="font-weight:800;color:#E11D63;font-size:13px;">' + D.formatINR(d.price) + '/pc</div>' +
            '</div>'
          );
        }).join('') + '</div>';
      }

      var detailHTML = '';
      if (m.detailDesign) {
        var dd = m.detailDesign;
        detailHTML =
          '<div class="wa-detail-card">' +
          '<div style="display:flex;gap:10px;align-items:center;margin-bottom:6px;">' +
          D.renderTShirtSVG(dd, dd.colours[0].hex, 58) +
          '<div><div style="font-weight:800;font-size:13px;">' + D.escapeHTML(dd.code + ' — ' + dd.name) + '</div>' +
          '<div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(dd.fabric) + ' · ' + D.formatINR(dd.price) + '/pc</div>' +
          '<div style="font-size:11px;color:#059669;font-weight:700;">Colours: ' + dd.colours.map(function (c) { return c.name; }).join(', ') + '</div></div>' +
          '</div>' +
          '<div style="font-size:11px;color:#475569;">Available Stock: ' + D.SIZES.map(function (s) { return s + ':' + dd.stock[s]; }).join(' · ') + '</div>' +
          '</div>';
      }

      var orderHTML = '';
      if (m.orderSummary) {
        var os = m.orderSummary;
        orderHTML =
          '<div class="wa-order-card">' +
          '<div><strong>' + D.escapeHTML(os.orderNo) + '</strong> · ' + D.escapeHTML(os.shopName) + '</div>' +
          '<div>' + os.lines.map(function (l) { return D.escapeHTML(l.designCode + ': ' + sizeBreakupString(l.sizes)); }).join('<br>') + '</div>' +
          '<div style="margin-top:4px;font-weight:700;">' + os.totalPieces + ' pcs · Est. ' + D.formatINR(os.totalAmount) + '</div>' +
          '</div>';
      }

      var btnsHTML = '';
      if (m.buttons && m.buttons.length) {
        btnsHTML = '<div class="wa-reply-btns">' + m.buttons.map(function (b) {
          return '<button class="wa-reply-btn" data-chat-btn="' + D.escapeHTML(b.value) + '" type="button">' + D.escapeHTML(b.label) + '</button>';
        }).join('') + '</div>';
      }

      return (
        '<div class="wa-msg-row ' + m.sender + '">' +
        '<div class="wa-bubble ' + m.sender + '">' +
        '<div style="white-space:pre-wrap;">' + D.escapeHTML(m.text) + '</div>' +
        cardsHTML + detailHTML + orderHTML +
        '<div class="wa-msg-meta"><span>' + D.escapeHTML(m.time) + '</span>' +
        (m.sender === 'user' ? '<span class="wa-ticks">✓✓</span>' : '') +
        '</div>' +
        '</div>' +
        btnsHTML +
        '</div>'
      );
    }).join('');

    box.querySelectorAll('[data-chat-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleUserInput(btn.getAttribute('data-chat-btn'));
      });
    });

    box.scrollTop = box.scrollHeight;
  }

  // ==================== RIGHT: OWNER DASHBOARD ====================
  function renderCallbacksArea() {
    var area = document.getElementById('callback-alerts-area');
    if (!state.callbacks.length) {
      area.innerHTML = '';
      return;
    }
    area.innerHTML = state.callbacks.map(function (cb) {
      return (
        '<div class="callback-banner">' +
        '<span>📞 <strong>Callback Alert:</strong> ' + D.escapeHTML(cb.shopName + ' (' + cb.city + ')') + ' · ' + D.escapeHTML(cb.mobile) + ' baat karna chahte hain (' + D.escapeHTML(cb.time) + ')</span>' +
        '<button class="btn btn-sm btn-outline" data-dismiss-cb="' + cb.id + '" type="button">Call Done</button>' +
        '</div>'
      );
    }).join('');
    area.querySelectorAll('[data-dismiss-cb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-dismiss-cb');
        state.callbacks = state.callbacks.filter(function (c) { return c.id !== id; });
        renderCallbacksArea();
      });
    });
  }

  function renderOwnerTabs() {
    var newCnt = state.orders.filter(function (o) { return o.status === 'New'; }).length;
    var pendDispCnt = getDispatchPendingOrders().length;
    var nav = document.getElementById('owner-tabs');
    nav.innerHTML = OWNER_TABS.map(function (t) {
      var badge = '';
      if (t.id === 'orders' && newCnt > 0) badge = '<span class="tab-badge">' + newCnt + '</span>';
      if (t.id === 'dispatch' && pendDispCnt > 0) badge = '<span class="tab-badge" style="background:#D97706;">' + pendDispCnt + '</span>';
      return '<button class="owner-tab-btn ' + (ui.ownerTab === t.id ? 'active' : '') + '" data-otab="' + t.id + '" type="button">' + t.label + badge + '</button>';
    }).join('');

    nav.querySelectorAll('[data-otab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.ownerTab = btn.getAttribute('data-otab');
        renderOwnerDashboardPane();
      });
    });
  }

  function renderOwnerDashboardPane() {
    renderOwnerTabs();
    renderCallbacksArea();
    var c = document.getElementById('owner-content');
    var t = ui.ownerTab;
    if (t === 'dashboard') renderDashboardTab(c);
    else if (t === 'orders') renderOrdersTab(c);
    else if (t === 'stock') renderStockTab(c);
    else if (t === 'billing') renderBillingTab(c);
    else if (t === 'dispatch') renderDispatchTab(c);
    else if (t === 'buyers') renderBuyersTab(c);
    else if (t === 'automation') renderAutomationTab(c);
  }

  // TAB 1: DASHBOARD
  function renderDashboardTab(c) {
    var todayOrders = state.orders.filter(function (o) { return o.orderDate === D.TODAY_ISO; });
    var todaySale = todayOrders.reduce(function (s, o) { return s + o.totalAmount; }, 0);
    var pendingDisp = getDispatchPendingOrders();
    var pendingAmt = pendingDisp.reduce(function (s, o) { return s + o.totalAmount; }, 0);
    var totalUdhaar = state.buyers.reduce(function (s, b) { return s + b.pendingBalance; }, 0);

    var days = [];
    for (var i = 6; i >= 0; i--) {
      var iso = D.daysAgoISO(i);
      var amt = state.orders.filter(function (o) { return o.orderDate === iso; }).reduce(function (s, o) { return s + o.totalAmount; }, 0);
      days.push({ label: i === 0 ? 'Aaj' : D.formatDate(iso).slice(0, 6), amt: amt });
    }
    var maxBar = Math.max.apply(null, days.map(function (d) { return d.amt; }).concat([1]));

    var desMap = {};
    state.orders.forEach(function (o) {
      o.lines.forEach(function (l) {
        if (!desMap[l.designCode]) desMap[l.designCode] = { code: l.designCode, name: l.designName, pcs: 0, amt: 0 };
        desMap[l.designCode].pcs += l.pieces;
        desMap[l.designCode].amt += l.amount;
      });
    });
    var top5 = Object.keys(desMap).map(function (k) { return desMap[k]; }).sort(function (a, b) { return b.pcs - a.pcs; }).slice(0, 5);

    c.innerHTML =
      '<div class="kpi-grid-4">' +
      '<div class="kpi-card"><div class="kpi-label">Aaj ke WhatsApp Orders</div><div class="kpi-value">' + todayOrders.length + '</div><div class="kpi-sub">Auto-received from chat</div></div>' +
      '<div class="kpi-card rose"><div class="kpi-label">Aaj ki Sale</div><div class="kpi-value" style="color:var(--accent-rose);">' + D.formatINR(todaySale) + '</div><div class="kpi-sub">Today\'s order total</div></div>' +
      '<div class="kpi-card amber"><div class="kpi-label">Dispatch Pending</div><div id="dash-dispatch-pending" class="kpi-value" style="color:var(--amber);">' + pendingDisp.length + '</div><div class="kpi-sub">' + D.formatINR(pendingAmt) + ' awaiting bilty</div></div>' +
      '<div class="kpi-card red"><div class="kpi-label">Total Udhaar</div><div class="kpi-value" style="color:var(--red);">' + D.formatINR(totalUdhaar) + '</div><div class="kpi-sub">Across ' + state.buyers.length + ' buyers</div></div>' +
      '</div>' +

      '<div class="grid-dash">' +
      '<div class="card"><div class="card-header"><h3 class="card-title">Last 7 din sale</h3><span class="field-hint">₹ Revenue</span></div>' +
      '<div class="bar-chart">' +
      days.map(function (d) {
        var h = Math.round((d.amt / maxBar) * 100);
        return '<div class="bar-col"><div class="bar-val">' + (d.amt > 0 ? D.formatINR(d.amt) : '₹0') + '</div><div class="bar-track"><div class="bar-fill" style="height:' + Math.max(4, h) + '%"></div></div><div class="bar-label">' + d.label + '</div></div>';
      }).join('') +
      '</div></div>' +

      '<div class="card"><div class="card-header"><h3 class="card-title">Top 5 Designs (Pieces Sold)</h3></div>' +
      top5.map(function (td, idx) {
        return '<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F1F5F9;"><div><strong>#' + (idx + 1) + ' ' + D.escapeHTML(td.code) + '</strong> · ' + D.escapeHTML(td.name) + '</div><div style="text-align:right;"><strong>' + td.pcs + ' pcs</strong><div style="font-size:11px;color:#64748B;">' + D.formatINR(td.amt) + '</div></div></div>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="card"><div class="card-header"><h3 class="card-title">Recent WhatsApp Orders</h3><button class="btn btn-sm btn-outline" id="dash-go-orders" type="button">Sabhi Orders</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Order No</th><th>Buyer</th><th>Pieces</th><th>Amount</th><th>Status</th></tr></thead><tbody>' +
      state.orders.slice(0, 6).map(function (o) {
        return (
          '<tr class="clickable-row ' + (o.isNewHighlight ? 'highlight-new' : '') + '" data-ord-open="' + o.orderNo + '">' +
          '<td><strong>' + D.escapeHTML(o.orderNo) + '</strong>' + (o.isNewHighlight ? ' <span class="pill pill-green">NEW</span>' : '') + '</td>' +
          '<td>' + D.escapeHTML(o.shopName) + ' <span style="color:#64748B;">(' + D.escapeHTML(o.city) + ')</span></td>' +
          '<td>' + o.totalPieces + ' pcs</td>' +
          '<td><strong>' + D.formatINR(o.totalAmount) + '</strong></td>' +
          '<td>' + statusPillHTML(o) + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    document.getElementById('dash-go-orders').addEventListener('click', function () {
      ui.ownerTab = 'orders';
      renderOwnerDashboardPane();
    });
    c.querySelectorAll('[data-ord-open]').forEach(function (r) {
      r.addEventListener('click', function () { openOrderDrawer(r.getAttribute('data-ord-open')); });
    });
  }

  // TAB 2: ORDERS
  function renderOrdersTab(c) {
    var tabs = ['All', 'New', 'Packed', 'Billed', 'Dispatched', 'Delivered'];
    var list = state.orders.filter(function (o) {
      if (ui.orderFilter === 'All') return true;
      if (ui.orderFilter === 'Billed') return o.billed === true;
      return o.status === ui.orderFilter;
    });

    c.innerHTML =
      '<div class="card" style="margin-bottom:14px;">' +
      '<div class="chips-row">' +
      tabs.map(function (t) {
        return '<button class="chip-btn ' + (ui.orderFilter === t ? 'active' : '') + '" data-ofilt="' + t + '" type="button">' + t + '</button>';
      }).join('') +
      '</div></div>' +
      '<div class="card"><div class="table-wrap"><table><thead><tr><th>Order No</th><th>Buyer + City</th><th>Pieces</th><th>Amount</th><th>Advance</th><th>Balance</th><th>Status</th></tr></thead><tbody>' +
      (list.length ? list.map(function (o) {
        return (
          '<tr class="clickable-row ' + (o.isNewHighlight ? 'highlight-new' : '') + '" data-ord-open="' + o.orderNo + '">' +
          '<td><strong>' + D.escapeHTML(o.orderNo) + '</strong></td>' +
          '<td><strong>' + D.escapeHTML(o.shopName) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(o.city) + '</div></td>' +
          '<td>' + o.totalPieces + '</td>' +
          '<td><strong>' + D.formatINR(o.totalAmount) + '</strong></td>' +
          '<td>' + D.formatINR(o.advancePaid) + '</td>' +
          '<td style="color:' + (o.balance > 0 ? 'var(--red)' : 'var(--green)') + ';font-weight:700;">' + D.formatINR(o.balance) + '</td>' +
          '<td>' + statusPillHTML(o) + '</td>' +
          '</tr>'
        );
      }).join('') : '<tr><td colspan="7" style="text-align:center;color:#64748B;">Is filter mein koi order nahi hai.</td></tr>') +
      '</tbody></table></div></div>';

    c.querySelectorAll('[data-ofilt]').forEach(function (b) {
      b.addEventListener('click', function () {
        ui.orderFilter = b.getAttribute('data-ofilt');
        renderOrdersTab(c);
      });
    });
    c.querySelectorAll('[data-ord-open]').forEach(function (r) {
      r.addEventListener('click', function () { openOrderDrawer(r.getAttribute('data-ord-open')); });
    });
  }

  function openOrderDrawer(orderNo) {
    var o = state.orders.find(function (x) { return x.orderNo === orderNo; });
    if (!o) return;
    o.isNewHighlight = false;

    var body =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '<div>' + statusPillHTML(o) + '</div>' +
      '<span class="field-hint">' + D.formatDate(o.orderDate) + '</span>' +
      '</div>' +
      '<div class="card" style="background:#F8FAFC;box-shadow:none;padding:12px;margin-bottom:14px;">' +
      '<strong>' + D.escapeHTML(o.shopName) + '</strong> (' + D.escapeHTML(o.city) + ')' +
      '<div style="font-size:12px;color:#64748B;">Owner: ' + D.escapeHTML(o.ownerName) + ' · Mob: ' + D.escapeHTML(o.mobile) + '</div>' +
      '</div>' +
      '<div class="form-section-title">Size-wise Items</div>' +
      o.lines.map(function (l) {
        return '<div style="padding:8px 0;border-bottom:1px solid #F1F5F9;"><div style="display:flex;justify-content:space-between;"><strong>' + D.escapeHTML(l.designCode + ' · ' + l.designName) + '</strong><strong>' + D.formatINR(l.amount) + '</strong></div><div style="font-size:12px;color:#64748B;">' + D.escapeHTML(sizeBreakupString(l.sizes)) + ' (' + l.pieces + ' pcs @ ' + D.formatINR(l.rate) + ')</div></div>';
      }).join('') +
      '<div style="display:flex;justify-content:space-between;font-weight:700;margin:12px 0;"><span>Total: ' + D.formatINR(o.totalAmount) + '</span><span>Adv: ' + D.formatINR(o.advancePaid) + '</span><span style="color:var(--red);">Bal: ' + D.formatINR(o.balance) + '</span></div>' +
      '<div class="form-section-title">Actions</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">' +
      (o.status === 'New' ? '<button class="btn btn-primary btn-sm" id="drw-pack" type="button">Packed karo</button>' : '') +
      (!o.billed ? '<button class="btn btn-rose btn-sm" id="drw-bill" type="button">Bill banao</button>' : '') +
      (o.status === 'Packed' ? '<button class="btn btn-outline btn-sm" id="drw-disp" type="button">Dispatch karo</button>' : '') +
      (o.status === 'Dispatched' ? '<button class="btn btn-primary btn-sm" id="drw-deliv" type="button">Delivered mark karo</button>' : '') +
      '</div>' +
      '<div class="form-section-title">Advance Payment Entry</div>' +
      '<div style="display:flex;gap:8px;">' +
      '<input id="drw-adv-inp" class="form-control" style="max-width:160px;" type="number" min="1" placeholder="Amount ₹">' +
      '<button class="btn btn-primary btn-sm" id="drw-adv-save" type="button">Advance Jama Karo</button>' +
      '</div>';

    openDrawer('Order ' + o.orderNo, o.totalPieces + ' pieces', body);

    if (document.getElementById('drw-pack')) {
      document.getElementById('drw-pack').addEventListener('click', function () {
        o.status = 'Packed';
        showToast(o.orderNo + ' Packed mark ho gaya', 'success');
        openOrderDrawer(o.orderNo);
        renderOwnerDashboardPane();
      });
    }
    if (document.getElementById('drw-bill')) {
      document.getElementById('drw-bill').addEventListener('click', function () {
        if (o.status === 'New') o.status = 'Packed';
        ui.billingOrderNo = o.orderNo;
        ui.billDraft = { gstEnabled: true, transportCharges: '0', discount: '0', advancePaid: String(o.advancePaid || 0) };
        ui.lastSavedBillNo = null;
        closeDrawer();
        ui.ownerTab = 'billing';
        renderOwnerDashboardPane();
      });
    }
    if (document.getElementById('drw-disp')) {
      document.getElementById('drw-disp').addEventListener('click', function () {
        closeDrawer();
        ui.ownerTab = 'dispatch';
        renderOwnerDashboardPane();
      });
    }
    if (document.getElementById('drw-deliv')) {
      document.getElementById('drw-deliv').addEventListener('click', function () {
        o.status = 'Delivered';
        showToast(o.orderNo + ' Delivered mark ho gaya', 'success');
        openOrderDrawer(o.orderNo);
        renderOwnerDashboardPane();
      });
    }
    document.getElementById('drw-adv-save').addEventListener('click', function () {
      var amt = Number(document.getElementById('drw-adv-inp').value);
      if (!amt || amt <= 0) { showToast('Sahi advance amount daalein', 'error'); return; }
      o.advancePaid += amt;
      o.balance = Math.max(0, o.totalAmount - o.advancePaid);
      var b = state.buyers.find(function (x) { return x.id === o.buyerId; });
      if (b) {
        b.totalPaid += amt;
        b.pendingBalance = Math.max(0, b.totalValue - b.totalPaid);
        b.payments.unshift({ date: D.TODAY_ISO, amount: amt, mode: 'UPI', note: 'Advance ' + o.orderNo });
      }
      showToast(D.formatINR(amt) + ' advance jama ho gaya', 'success');
      openOrderDrawer(o.orderNo);
      renderOwnerDashboardPane();
    });
  }

  // TAB 3: STOCK
  function renderStockTab(c) {
    var q = ui.stockSearch.trim().toLowerCase();
    var list = state.designs.filter(function (d) {
      return !q || d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q);
    });
    var totalVal = state.designs.reduce(function (s, d) { return s + designTotalStock(d) * d.price; }, 0);

    c.innerHTML =
      '<div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
      '<input id="stk-search" class="form-control" style="max-width:280px;" type="text" placeholder="Design code search karo (JG-101)…" value="' + D.escapeHTML(ui.stockSearch) + '">' +
      '<div style="display:flex;gap:10px;align-items:center;">' +
      '<span class="pill pill-green">Stock Value: ' + D.formatINR(totalVal) + '</span>' +
      '<button class="btn btn-primary btn-sm" id="btn-stk-add" type="button">+ Stock add karo</button>' +
      '</div></div>' +
      '<div class="card"><div class="table-wrap"><table><thead><tr><th>Design</th><th>Rate</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>XXL</th><th>Total</th><th>Value</th></tr></thead><tbody>' +
      list.map(function (d) {
        var tot = designTotalStock(d);
        return (
          '<tr><td><strong>' + D.escapeHTML(d.code) + '</strong> · ' + D.escapeHTML(d.name) + '</td>' +
          '<td>' + D.formatINR(d.price) + '</td>' +
          D.SIZES.map(function (sz) {
            var v = d.stock[sz] || 0;
            return '<td><span class="' + (v < 50 ? 'stock-low-cell' : '') + '">' + v + '</span></td>';
          }).join('') +
          '<td><strong>' + tot + '</strong></td><td><strong>' + D.formatINR(tot * d.price) + '</strong></td></tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    var sInp = document.getElementById('stk-search');
    sInp.addEventListener('input', function () {
      ui.stockSearch = sInp.value;
      renderStockTab(c);
      var el = document.getElementById('stk-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    document.getElementById('btn-stk-add').addEventListener('click', openAddStockModal);
  }

  function openAddStockModal() {
    openModal(
      'Stock add karo',
      '<div class="form-group" style="margin-bottom:10px;"><label class="form-label">Design</label><select id="m-stk-des" class="form-control">' +
      state.designs.map(function (d) { return '<option value="' + d.code + '">' + D.escapeHTML(d.code + ' — ' + d.name) + '</option>'; }).join('') +
      '</select></div><div class="form-grid">' +
      D.SIZES.map(function (sz) { return '<div class="form-group"><label class="form-label">Size ' + sz + '</label><input id="m-stk-' + sz + '" class="form-control" type="number" min="0" value="0"></div>'; }).join('') +
      '</div>',
      '<button class="btn btn-outline" id="m-stk-cancel" type="button">Cancel</button><button class="btn btn-primary" id="m-stk-save" type="button">Update Stock</button>'
    );
    document.getElementById('m-stk-cancel').addEventListener('click', closeModal);
    document.getElementById('m-stk-save').addEventListener('click', function () {
      var des = state.designs.find(function (d) { return d.code === document.getElementById('m-stk-des').value; });
      if (!des) return;
      var sum = 0;
      D.SIZES.forEach(function (sz) {
        var v = Math.max(0, Math.floor(Number(document.getElementById('m-stk-' + sz).value) || 0));
        des.stock[sz] += v;
        sum += v;
      });
      if (!sum) { showToast('Quantity daalein', 'error'); return; }
      closeModal();
      showToast(des.code + ' mein ' + sum + ' pieces add ho gaye', 'success');
      renderOwnerDashboardPane();
    });
  }

  // TAB 4: BILLING
  function renderBillingTab(c) {
    var unbilled = state.orders.filter(function (o) { return !o.billed && (o.status === 'Packed' || o.status === 'New'); });
    var active = state.orders.find(function (o) { return o.orderNo === ui.billingOrderNo; }) || unbilled[0] || null;
    if (active && ui.billingOrderNo !== active.orderNo) {
      ui.billingOrderNo = active.orderNo;
      ui.billDraft.advancePaid = String(active.advancePaid || 0);
    }

    var bd = ui.billDraft;
    var sub = active ? active.subtotal : 0;
    var tr = Math.max(0, Number(bd.transportCharges) || 0);
    var dc = Math.max(0, Number(bd.discount) || 0);
    var tx = Math.max(0, sub - dc);
    var gst = bd.gstEnabled ? Math.round(tx * 0.05) : 0;
    var cgst = Math.round(gst / 2);
    var sgst = gst - cgst;
    var grand = tx + gst + tr;
    var adv = Math.max(0, Number(bd.advancePaid) || 0);
    var bal = Math.max(0, grand - adv);
    var billNo = active && active.billed ? active.billNo : ('JG-INV-2026-' + String(state.nextBillSeq).padStart(3, '0'));

    function invoiceHTML() {
      if (!active) return '<div class="field-hint" style="text-align:center;padding:30px;">Koi unbilled order select karein.</div>';
      return (
        '<div class="bill-paper">' +
        '<div class="bill-header"><div style="font-size:19px;font-weight:800;">Jajoo Garments</div>' +
        '<div style="font-size:12px;color:#475569;">Gandhi Nagar, Delhi · GSTIN: 07AAACJ1234F1Z5</div></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;">' +
        '<div><strong>Bill:</strong> ' + D.escapeHTML(billNo) + '<br><strong>Date:</strong> ' + D.formatDate(D.TODAY_ISO) + '</div>' +
        '<div style="text-align:right;"><strong>Buyer:</strong> ' + D.escapeHTML(active.shopName) + '<br>' + D.escapeHTML(active.city) + ' · ' + D.escapeHTML(active.mobile) + '</div>' +
        '</div>' +
        '<table><thead><tr><th>Design &amp; Sizes</th><th>Pcs</th><th>Rate</th><th style="text-align:right;">Amt</th></tr></thead><tbody>' +
        active.lines.map(function (l) {
          return '<tr><td><strong>' + D.escapeHTML(l.designCode) + '</strong><div style="font-size:11px;color:#64748B;">' + D.escapeHTML(sizeBreakupString(l.sizes)) + '</div></td><td>' + l.pieces + '</td><td>' + D.formatINR(l.rate) + '</td><td style="text-align:right;font-weight:700;">' + D.formatINR(l.amount) + '</td></tr>';
        }).join('') +
        '</tbody></table>' +
        '<div class="bill-totals" style="margin-top:10px;">' +
        '<div class="bill-total-row"><span>Subtotal</span><span>' + D.formatINR(sub) + '</span></div>' +
        (dc > 0 ? '<div class="bill-total-row"><span>Discount</span><span>-' + D.formatINR(dc) + '</span></div>' : '') +
        (bd.gstEnabled ? '<div class="bill-total-row"><span>CGST (2.5%)</span><span>' + D.formatINR(cgst) + '</span></div><div class="bill-total-row"><span>SGST (2.5%)</span><span>' + D.formatINR(sgst) + '</span></div>' : '') +
        (tr > 0 ? '<div class="bill-total-row"><span>Transport</span><span>' + D.formatINR(tr) + '</span></div>' : '') +
        '<div class="bill-total-row grand"><span>Grand Total</span><span>' + D.formatINR(grand) + '</span></div>' +
        '<div class="bill-total-row"><span>Advance</span><span>' + D.formatINR(adv) + '</span></div>' +
        '<div class="bill-total-row" style="color:var(--red);font-weight:700;"><span>Balance</span><span>' + D.formatINR(bal) + '</span></div>' +
        '</div>' +
        '<div style="margin-top:10px;font-size:11.5px;background:#F8FAFC;padding:7px 9px;border-radius:7px;"><strong>In Words:</strong> ' + D.escapeHTML(D.numberToWordsINR(grand)) + '</div>' +
        '</div>'
      );
    }

    c.innerHTML =
      (ui.lastSavedBillNo ? '<div class="alert alert-green" style="margin-bottom:14px;"><span><strong>Bill ' + D.escapeHTML(ui.lastSavedBillNo) + ' save ho gaya!</strong> Stock kam ho gaya aur buyer ledger update hua.</span><button class="btn btn-sm btn-primary" id="bill-go-disp" type="button">Dispatch Tab →</button></div>' : '') +
      '<div class="grid-bill">' +
      '<div class="card">' +
      '<div class="form-section-title">1. Order Chunein</div>' +
      '<select id="bill-ord-sel" class="form-control" style="margin-bottom:12px;">' +
      (unbilled.length ? unbilled.map(function (o) {
        return '<option value="' + o.orderNo + '" ' + (active && active.orderNo === o.orderNo ? 'selected' : '') + '>' + D.escapeHTML(o.orderNo + ' — ' + o.shopName + ' (' + o.totalPieces + ' pcs · ' + o.status + ')') + '</option>';
      }).join('') : '<option value="">Sabhi orders billed hain</option>') +
      '</select>' +
      (active ? (
        '<div class="form-section-title">2. GST, Charges &amp; Advance</div>' +
        '<div class="form-grid">' +
        '<div class="form-group full"><label style="display:inline-flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;"><input id="bill-gst" type="checkbox" ' + (bd.gstEnabled ? 'checked' : '') + '> Apply GST 5% (CGST 2.5% + SGST 2.5%)</label></div>' +
        '<div class="form-group"><label class="form-label">Transport (₹)</label><input id="bill-tr" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.transportCharges) + '"></div>' +
        '<div class="form-group"><label class="form-label">Discount (₹)</label><input id="bill-dc" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.discount) + '"></div>' +
        '<div class="form-group"><label class="form-label">Advance (₹)</label><input id="bill-ad" class="form-control" type="number" min="0" value="' + D.escapeHTML(bd.advancePaid) + '"></div>' +
        '<div class="form-group"><label class="form-label">Balance</label><div id="bill-bal-txt" class="form-control" style="background:#FFFBEB;font-weight:800;">' + D.formatINR(bal) + '</div></div>' +
        '</div>' +
        '<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap;">' +
        (!active.billed ? '<button class="btn btn-primary" id="btn-save-bill" type="button">Save Bill &amp; Reduce Stock</button>' : '') +
        '<button class="btn btn-outline" id="btn-print-bill" type="button">Print Bill</button>' +
        '</div>'
      ) : '') +
      '</div>' +
      '<div id="bill-preview-wrap">' + invoiceHTML() + '</div>' +
      '</div>';

    if (document.getElementById('bill-go-disp')) {
      document.getElementById('bill-go-disp').addEventListener('click', function () {
        ui.ownerTab = 'dispatch';
        renderOwnerDashboardPane();
      });
    }

    document.getElementById('bill-ord-sel').addEventListener('change', function (e) {
      ui.billingOrderNo = e.target.value;
      var o = state.orders.find(function (x) { return x.orderNo === ui.billingOrderNo; });
      ui.billDraft.advancePaid = o ? String(o.advancePaid || 0) : '0';
      ui.lastSavedBillNo = null;
      renderBillingTab(c);
    });

    if (active) {
      function syncBill() {
        bd.gstEnabled = document.getElementById('bill-gst').checked;
        bd.transportCharges = document.getElementById('bill-tr').value;
        bd.discount = document.getElementById('bill-dc').value;
        bd.advancePaid = document.getElementById('bill-ad').value;
        sub = active.subtotal;
        tr = Math.max(0, Number(bd.transportCharges) || 0);
        dc = Math.max(0, Number(bd.discount) || 0);
        tx = Math.max(0, sub - dc);
        gst = bd.gstEnabled ? Math.round(tx * 0.05) : 0;
        cgst = Math.round(gst / 2);
        sgst = gst - cgst;
        grand = tx + gst + tr;
        adv = Math.max(0, Number(bd.advancePaid) || 0);
        bal = Math.max(0, grand - adv);
        document.getElementById('bill-bal-txt').textContent = D.formatINR(bal);
        document.getElementById('bill-preview-wrap').innerHTML = invoiceHTML();
      }
      document.getElementById('bill-gst').addEventListener('change', syncBill);
      document.getElementById('bill-tr').addEventListener('input', syncBill);
      document.getElementById('bill-dc').addEventListener('input', syncBill);
      document.getElementById('bill-ad').addEventListener('input', syncBill);

      var saveBtn = document.getElementById('btn-save-bill');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          if (active.billed) return;
          syncBill();
          var invNo = 'JG-INV-2026-' + String(state.nextBillSeq++).padStart(3, '0');
          active.billed = true;
          active.billNo = invNo;
          if (active.status === 'New') active.status = 'Packed';
          active.gstEnabled = bd.gstEnabled;
          active.transportCharges = tr;
          active.discount = dc;
          active.gstAmount = gst;
          active.totalAmount = grand;
          active.advancePaid = adv;
          active.balance = bal;

          // Reduce size-wise stock
          active.lines.forEach(function (l) {
            var des = state.designs.find(function (d) { return d.code === l.designCode; });
            if (des) {
              D.SIZES.forEach(function (sz) {
                des.stock[sz] = Math.max(0, (des.stock[sz] || 0) - (l.sizes[sz] || 0));
              });
            }
          });

          // Update buyer ledger
          var buyer = state.buyers.find(function (b) { return b.id === active.buyerId; });
          if (buyer) {
            buyer.totalValue += grand;
            if (adv > 0) {
              buyer.totalPaid += adv;
              buyer.payments.unshift({ date: D.TODAY_ISO, amount: adv, mode: 'UPI', note: 'Bill ' + invNo });
            }
            buyer.pendingBalance = Math.max(0, buyer.totalValue - buyer.totalPaid);
          }

          ui.lastSavedBillNo = invNo;
          showToast('Bill ' + invNo + ' save ho gaya & stock update hua!', 'success');
          renderOwnerDashboardPane();
        });
      }

      document.getElementById('btn-print-bill').addEventListener('click', function () {
        document.getElementById('print-area').innerHTML = invoiceHTML();
        setTimeout(function () { try { window.print(); } catch (e) {} }, 80);
      });
    }
  }

  // TAB 5: DISPATCH
  function renderDispatchTab(c) {
    var pending = state.orders.filter(function (o) {
      return o.status === 'Packed' || (o.billed && o.status !== 'Dispatched' && o.status !== 'Delivered');
    });
    var dispatched = state.orders.filter(function (o) { return o.status === 'Dispatched' || o.status === 'Delivered'; });

    c.innerHTML =
      (ui.lastDispatchAlert ? (
        '<div class="alert alert-green" style="margin-bottom:14px;flex-wrap:wrap;">' +
        '<div style="flex:1;"><strong>WhatsApp Dispatch Message Sent:</strong><div style="font-size:12px;white-space:pre-wrap;margin-top:3px;">' + D.escapeHTML(ui.lastDispatchAlert) + '</div></div>' +
        '<button class="btn btn-sm btn-outline" id="btn-copy-dsp" type="button">Copy Message</button>' +
        '</div>'
      ) : '') +

      '<div class="card" style="margin-bottom:16px;">' +
      '<div class="card-header"><h3 class="card-title">Pending Dispatch (' + pending.length + ')</h3></div>' +
      (pending.length ? pending.map(function (o) {
        return (
          '<div class="card" style="background:#F8FAFC;box-shadow:none;margin-bottom:10px;">' +
          '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div><strong>' + D.escapeHTML(o.orderNo) + '</strong> — ' + D.escapeHTML(o.shopName + ' (' + o.city + ')') + ' ' + statusPillHTML(o) + '</div>' +
          '<strong>' + o.totalPieces + ' pcs · ' + D.formatINR(o.totalAmount) + '</strong>' +
          '</div>' +
          '<div class="form-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">' +
          '<div class="form-group"><label class="form-label">Transporter Name *</label><input id="dsp-tr-' + o.orderNo + '" class="form-control" type="text" placeholder="Delhi-UP Roadways"></div>' +
          '<div class="form-group"><label class="form-label">Bilty / LR Number *</label><input id="dsp-lr-' + o.orderNo + '" class="form-control" type="text" placeholder="LR-90812"></div>' +
          '<div class="form-group"><label class="form-label">Freight</label><select id="dsp-fr-' + o.orderNo + '" class="form-control"><option value="To-Pay">To-Pay</option><option value="Paid">Paid</option></select></div>' +
          '</div>' +
          '<div style="margin-top:10px;text-align:right;"><button class="btn btn-primary btn-sm" data-mark-dsp="' + o.orderNo + '" type="button">Mark Dispatched &amp; Send WhatsApp</button></div>' +
          '</div>'
        );
      }).join('') : '<div class="field-hint">Koi order dispatch pending nahi hai.</div>') +
      '</div>' +

      '<div class="card"><div class="card-header"><h3 class="card-title">Dispatched History</h3></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Buyer</th><th>Transporter</th><th>Bilty/LR</th><th>Freight</th><th>Status</th></tr></thead><tbody>' +
      dispatched.map(function (o) {
        return '<tr><td><strong>' + D.escapeHTML(o.orderNo) + '</strong></td><td>' + D.escapeHTML(o.shopName) + '</td><td>' + D.escapeHTML(o.transporter || '-') + '</td><td><strong>' + D.escapeHTML(o.biltyNo || '-') + '</strong></td><td>' + D.escapeHTML(o.freight || '-') + '</td><td>' + statusPillHTML(o) + '</td></tr>';
      }).join('') +
      '</tbody></table></div></div>';

    if (document.getElementById('btn-copy-dsp')) {
      document.getElementById('btn-copy-dsp').addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(ui.lastDispatchAlert);
        showToast('Message copy ho gaya', 'success');
      });
    }

    c.querySelectorAll('[data-mark-dsp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ono = btn.getAttribute('data-mark-dsp');
        var ord = state.orders.find(function (x) { return x.orderNo === ono; });
        if (!ord) return;
        var tr = document.getElementById('dsp-tr-' + ono).value.trim();
        var lr = document.getElementById('dsp-lr-' + ono).value.trim();
        var fr = document.getElementById('dsp-fr-' + ono).value;
        if (!tr || !lr) { showToast('Transporter aur Bilty number dono likhein', 'error'); return; }

        ord.status = 'Dispatched';
        ord.transporter = tr;
        ord.biltyNo = lr;
        ord.freight = fr;

        var waMsg =
          'Namaste ' + ord.ownerName + ' ji (' + ord.shopName + ') 🙏\n' +
          'Aapka order ' + ord.orderNo + ' (' + ord.totalPieces + ' pcs) dispatch ho gaya hai! 🚚\n' +
          'Transporter: ' + tr + '\n' +
          'Bilty / LR Number: ' + lr + '\n' +
          'Freight: ' + fr + '\n— Jajoo Garments, Gandhi Nagar';

        ui.lastDispatchAlert = waMsg;

        // Push message directly into LEFT WhatsApp chat window!
        if (state.automation.dispatchMsg) {
          pushBotMessage({ text: waMsg }, true);
        }

        showToast(ord.orderNo + ' Dispatched! Bilty ' + lr + ' WhatsApp par bhej di gayi', 'success');
        renderOwnerDashboardPane();
      });
    });
  }

  // TAB 6: BUYERS
  function renderBuyersTab(c) {
    c.innerHTML =
      '<div class="card"><div class="card-header"><h3 class="card-title">Buyers &amp; Udhaar Ledger</h3></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Shop Name</th><th>City</th><th>Mobile</th><th>Total Value</th><th>Paid</th><th>Pending Udhaar</th></tr></thead><tbody>' +
      state.buyers.map(function (b) {
        return (
          '<tr class="clickable-row" data-buy-open="' + b.id + '">' +
          '<td><strong>' + D.escapeHTML(b.shopName) + '</strong><div style="font-size:11.5px;color:#64748B;">' + D.escapeHTML(b.ownerName) + '</div></td>' +
          '<td>' + D.escapeHTML(b.city) + '</td>' +
          '<td>' + D.escapeHTML(b.mobile) + '</td>' +
          '<td><strong>' + D.formatINR(b.totalValue) + '</strong></td>' +
          '<td style="color:var(--green);">' + D.formatINR(b.totalPaid) + '</td>' +
          '<td>' + (b.pendingBalance > 0 ? '<span class="pill pill-red">' + D.formatINR(b.pendingBalance) + '</span>' : '<span class="pill pill-green">Clear</span>') + '</td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    c.querySelectorAll('[data-buy-open]').forEach(function (r) {
      r.addEventListener('click', function () { openBuyerDrawer(r.getAttribute('data-buy-open')); });
    });
  }

  function openBuyerDrawer(buyerId) {
    var b = state.buyers.find(function (x) { return x.id === buyerId; });
    if (!b) return;
    var ords = state.orders.filter(function (o) { return o.buyerId === b.id; });

    var body =
      '<div class="card" style="background:#F8FAFC;box-shadow:none;padding:12px;margin-bottom:14px;">' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;gap:8px;">' +
      '<div><div class="field-hint">Billed</div><strong>' + D.formatINR(b.totalValue) + '</strong></div>' +
      '<div><div class="field-hint">Paid</div><strong style="color:var(--green);">' + D.formatINR(b.totalPaid) + '</strong></div>' +
      '<div><div class="field-hint">Udhaar</div><strong style="color:' + (b.pendingBalance > 0 ? 'var(--red)' : 'var(--green)') + ';">' + D.formatINR(b.pendingBalance) + '</strong></div>' +
      '</div></div>' +
      (b.pendingBalance > 0 ? (
        '<div class="card" style="border:1px solid #FECACA;box-shadow:none;margin-bottom:14px;">' +
        '<div class="form-section-title">Payment Jama Karo</div>' +
        '<div style="display:flex;gap:8px;">' +
        '<input id="buy-pay-inp" class="form-control" style="max-width:150px;" type="number" min="1" max="' + b.pendingBalance + '" value="' + b.pendingBalance + '">' +
        '<button class="btn btn-primary btn-sm" id="btn-buy-pay" type="button">Payment Jama Karo</button>' +
        '</div></div>'
      ) : '') +
      '<div class="form-section-title">Orders (' + ords.length + ')</div>' +
      ords.map(function (o) {
        return '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F1F5F9;"><div><strong>' + D.escapeHTML(o.orderNo) + '</strong> · ' + o.totalPieces + ' pcs<div style="font-size:11px;color:#64748B;">' + D.formatDate(o.orderDate) + ' · ' + D.escapeHTML(o.status) + '</div></div><strong>' + D.formatINR(o.totalAmount) + '</strong></div>';
      }).join('') +
      '<div class="form-section-title" style="margin-top:14px;">Payments</div>' +
      (b.payments.length ? b.payments.map(function (p) {
        return '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #F1F5F9;"><span>' + D.formatDate(p.date) + ' · ' + D.escapeHTML(p.note) + '</span><strong style="color:var(--green);">+' + D.formatINR(p.amount) + '</strong></div>';
      }).join('') : '<div class="field-hint">Abhi koi payment nahi hai.</div>');

    openDrawer(b.shopName, b.city + ' · ' + b.mobile, body);

    if (document.getElementById('btn-buy-pay')) {
      document.getElementById('btn-buy-pay').addEventListener('click', function () {
        var amt = Number(document.getElementById('buy-pay-inp').value);
        if (!amt || amt <= 0 || amt > b.pendingBalance) { showToast('Sahi payment amount daalein', 'error'); return; }
        b.totalPaid += amt;
        b.pendingBalance = Math.max(0, b.totalValue - b.totalPaid);
        b.payments.unshift({ date: D.TODAY_ISO, amount: amt, mode: 'UPI', note: 'Udhaar jama' });
        showToast(D.formatINR(amt) + ' jama ho gaya', 'success');
        openBuyerDrawer(b.id);
        renderOwnerDashboardPane();
      });
    }
  }

  // TAB 7: AUTOMATION SETTINGS
  function renderAutomationTab(c) {
    var a = state.automation;
    c.innerHTML =
      '<div class="card" style="max-width:660px;">' +
      '<div class="card-header"><h3 class="card-title">WhatsApp Bot Automation Settings</h3></div>' +
      '<div class="form-group" style="margin-bottom:14px;">' +
      '<label class="form-label" for="auto-welcome">Welcome Message ("Hi" bhejne par)</label>' +
      '<textarea id="auto-welcome" class="form-control" rows="3">' + D.escapeHTML(a.welcomeMessage) + '</textarea>' +
      '</div>' +
      '<div class="toggle-row"><div><strong>Catalogue Auto-Reply</strong><div class="field-hint">"Catalogue Dekho" par automatic design cards bheje</div></div>' +
      '<label class="toggle-switch"><input id="auto-cat-chk" type="checkbox" ' + (a.catalogueAutoReply ? 'checked' : '') + '><span class="toggle-slider"></span></label></div>' +
      '<div class="toggle-row"><div><strong>Order Confirmation Message</strong><div class="field-hint">Order confirm hone par Order No message chat mein bheje</div></div>' +
      '<label class="toggle-switch"><input id="auto-ord-chk" type="checkbox" ' + (a.orderConfirmMsg ? 'checked' : '') + '><span class="toggle-slider"></span></label></div>' +
      '<div class="toggle-row"><div><strong>Dispatch Bilty Message</strong><div class="field-hint">Dispatch mark karne par buyer chat mein bilty number bheje</div></div>' +
      '<label class="toggle-switch"><input id="auto-dsp-chk" type="checkbox" ' + (a.dispatchMsg ? 'checked' : '') + '><span class="toggle-slider"></span></label></div>' +
      '<div style="margin-top:16px;"><button class="btn btn-primary" id="btn-save-auto" type="button">Automation Settings Save Karo</button></div>' +
      '</div>';

    document.getElementById('btn-save-auto').addEventListener('click', function () {
      a.welcomeMessage = document.getElementById('auto-welcome').value.trim() || 'Namaste! Jajoo Garments mein swagat hai 🙏 Kya dekhna hai?';
      a.catalogueAutoReply = document.getElementById('auto-cat-chk').checked;
      a.orderConfirmMsg = document.getElementById('auto-ord-chk').checked;
      a.dispatchMsg = document.getElementById('auto-dsp-chk').checked;
      showToast('Automation settings save ho gayi! Chat mein test karein.', 'success');
    });
  }

  function populateBuyerSelector() {
    var sel = document.getElementById('active-buyer-select');
    sel.innerHTML = state.buyers.map(function (b) {
      return '<option value="' + b.id + '" ' + (b.id === ui.activeBuyerId ? 'selected' : '') + '>' + D.escapeHTML(b.shopName + ' (' + b.city + ')') + '</option>';
    }).join('');
  }

  function resetDemo() {
    state = D.createInitialState();
    ui.activeBuyerId = 'BUY-02';
    ui.ownerTab = 'dashboard';
    ui.orderFilter = 'All';
    ui.stockSearch = '';
    ui.billingOrderNo = 'JG-ORD-006';
    ui.billDraft = { gstEnabled: true, transportCharges: '0', discount: '0', advancePaid: '0' };
    ui.lastSavedBillNo = null;
    ui.lastDispatchAlert = null;
    populateBuyerSelector();
    seedInitialChat();
    renderChat();
    renderOwnerDashboardPane();
    showToast('Demo reset ho gaya! "Hi" bhej kar shuru karein', 'info');
  }

  function init() {
    populateBuyerSelector();
    seedInitialChat();
    renderChat();
    renderOwnerDashboardPane();

    document.getElementById('active-buyer-select').addEventListener('change', function (e) {
      ui.activeBuyerId = e.target.value;
      var b = getActiveBuyer();
      showToast('Ab ' + b.shopName + ' (' + b.city + ') chat kar rahe hain', 'info');
    });

    document.getElementById('wa-composer').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = document.getElementById('wa-text-input');
      var txt = inp.value;
      inp.value = '';
      handleUserInput(txt);
    });

    document.querySelectorAll('[data-wa-quick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleUserInput(btn.getAttribute('data-wa-quick'));
      });
    });

    document.getElementById('btn-reset-demo').addEventListener('click', function () {
      openModal(
        'Demo Dobara Chalao?',
        '<p>Saare naye orders, chat messages aur stock changes reset ho kar shuruati data par aa jayenge.</p>',
        '<button class="btn btn-outline" id="rst-no" type="button">Cancel</button><button class="btn btn-primary" id="rst-yes" type="button">Haan, Reset Karo</button>'
      );
      document.getElementById('rst-no').addEventListener('click', closeModal);
      document.getElementById('rst-yes').addEventListener('click', function () {
        closeModal();
        resetDemo();
      });
    });

    document.getElementById('mob-tab-chat').addEventListener('click', function () {
      ui.mobilePane = 'chat';
      document.getElementById('mob-tab-chat').classList.add('active');
      document.getElementById('mob-tab-owner').classList.remove('active');
      document.getElementById('left-chat-pane').classList.remove('mob-hidden');
      document.getElementById('right-owner-pane').classList.add('mob-hidden');
    });
    document.getElementById('mob-tab-owner').addEventListener('click', function () {
      ui.mobilePane = 'owner';
      document.getElementById('mob-tab-owner').classList.add('active');
      document.getElementById('mob-tab-chat').classList.remove('active');
      document.getElementById('right-owner-pane').classList.remove('mob-hidden');
      document.getElementById('left-chat-pane').classList.add('mob-hidden');
    });

    document.getElementById('drawer-close-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'drawer-backdrop') closeDrawer();
    });
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
