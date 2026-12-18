/* ============================================================================
   app.js — بناء الصفحة وتشغيل الطلب
   ============================================================================
   بيقرأ المنتجات من data/products.js والإعدادات من config.js.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.KHATTAB_DATA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const GOVERNORATES = [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'المنوفية', 'القليوبية',
    'البحيرة', 'الغربية', 'بورسعيد', 'دمياط', 'الإسماعيلية', 'السويس', 'كفر الشيخ',
    'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
    'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
  ];

  /* ------------------------------------------------------------------ */
  /* أدوات صغيرة                                                        */
  /* ------------------------------------------------------------------ */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function onlyDigits(s) {
    return String(s || '').replace(/\D/g, '');
  }

  function fmtPi(n) {
    const v = Number(n);
    if (!isFinite(v)) return '';
    return String(v);
  }

  /* رقم واتساب جاهز للاستخدام في wa.me (بصيغة دولية) */
  function waNumber() {
    let d = onlyDigits(SITE_CONFIG.whatsappNumber);
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '20' + d.slice(1); // رقم مصري محلي
    return d;
  }

  function waConfigured() {
    return waNumber().length >= 8;
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 5200);
  }

  function productById(id) {
    return DATA.products.filter((p) => p.id === id)[0] || null;
  }

  /* ------------------------------------------------------------------ */
  /* رسم المنتجات                                                       */
  /* ------------------------------------------------------------------ */

  function priceChips(p) {
    let out = '<span class="card-price">' + esc(p.priceText) + '</span>';
    if (typeof p.pricePi === 'number' && p.pricePi > 0) {
      out += '<span class="card-price pi-price"><span class="pi-sign" aria-hidden="true">π</span>' +
        fmtPi(p.pricePi) + '</span>';
    }
    return out;
  }

  function cardHtml(p) {
    return '' +
      '<div class="card" role="button" tabindex="0" data-product="' + esc(p.id) + '"' +
      ' aria-label="اطلب ' + esc(p.title) + '">' +
        '<div class="thumb ' + esc(p.tone) + '" aria-hidden="true">' + p.icon + '</div>' +
        '<div class="card-body">' +
          '<p class="card-title">' + esc(p.title) + '</p>' +
          '<p class="card-note">' + esc(p.note) + '</p>' +
          priceChips(p) +
        '</div>' +
      '</div>';
  }

  function renderProducts() {
    DATA.categories.forEach((cat) => {
      const box = $('#cards-' + cat.id);
      if (!box) return;
      box.innerHTML = DATA.products
        .filter((p) => p.category === cat.id)
        .map(cardHtml)
        .join('');
    });
  }

  /* ------------------------------------------------------------------ */
  /* صفوف التواصل (واتساب / تليفون / مكان)                              */
  /* ------------------------------------------------------------------ */

  function prettyWaNumber(n) {
    const d = onlyDigits(n);
    // رقم مصري دولي: +20 1XX XXX XXXX
    if (d.length === 12 && d.indexOf('20') === 0) {
      return '+20 ' + d.slice(2, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8);
    }
    return d ? '+' + d : '';
  }

  function renderContactRows() {
    const rows = [
      { id: 'rowWhatsapp', value: SITE_CONFIG.whatsappDisplay || (waConfigured() ? prettyWaNumber(waNumber()) : '') },
      { id: 'rowPhone', value: SITE_CONFIG.phoneDisplay },
      { id: 'rowPlace', value: SITE_CONFIG.locationText },
    ];
    rows.forEach((r) => {
      const row = document.getElementById(r.id);
      if (!row) return;
      const v = row.querySelector('.v');
      if (!r.value) {
        row.hidden = true; // مش بنعرض خانة فاضية على العميل
        return;
      }
      v.textContent = r.value;
      if (r.id === 'rowWhatsapp') v.setAttribute('dir', 'ltr');
    });

    // أي خانة ظاهرة؟ لو كله مخفي نشيل الفاصل
    const rowsBox = $('#contactRows');
    if (rowsBox && !$$('.row', rowsBox).some((el) => !el.hidden)) rowsBox.hidden = true;
  }

  /* ------------------------------------------------------------------ */
  /* شريط حساب Pi                                                       */
  /* ------------------------------------------------------------------ */

  let piState = { inPiBrowser: null, user: null, loggedIn: false, backendConfigured: false };

  function renderPiStrip(s) {
    piState = s;
    const btn = $('#piBtn');
    const title = $('#piTitle');
    const msg = $('#piMsg');
    if (!btn || !title || !msg) return;

    if (s.inPiBrowser === null) {
      btn.hidden = false;
      title.textContent = 'سجّل الدخول بـ Pi';
      msg.textContent = 'بنتحقق إن الصفحة مفتوحة جوه Pi Browser…';
      btn.textContent = 'لحظة…';
      btn.disabled = true;
      return;
    }

    if (!s.inPiBrowser) {
      // بره Pi Browser: مفيش زر معطّل، فيه رسالة بتقول إيه اللي يحصل
      btn.hidden = true;
      title.textContent = 'الدخول بـ Pi غير متاح هنا';
      msg.innerHTML = 'التطبيق ده بيشتغل جوه <span class="ltr">Pi Browser</span>. ' +
        'افتحه من جوه <span class="ltr">Pi Browser</span> عشان تسجّل الدخول وتدفع بالـ Pi. ' +
        'الطلب على واتساب شغال من أي متصفح.';
      return;
    }

    btn.hidden = false;
    btn.disabled = false;

    if (s.loggedIn) {
      const uname = s.user && s.user.username ? s.user.username : '';
      title.innerHTML = 'مسجّل الدخول كـ <span class="ltr">@' + esc(uname) + '</span>';
      msg.textContent = 'تقدر تدفع بالـ Pi من غير ما تسجّل دخول تاني.';
      btn.textContent = 'خروج';
      return;
    }

    title.textContent = 'سجّل الدخول بـ Pi';
    msg.textContent = 'الدخول بـ Pi مطلوب لو حابب تدفع بالـ Pi. الطلب على واتساب مش محتاج دخول.';
    btn.textContent = 'سجّل الدخول بـ Pi';
  }

  async function doLogin() {
    const btn = $('#piBtn');
    const before = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'جاري الدخول…';
    try {
      await PiBridge.login();
    } catch (e) {
      toast('تسجيل الدخول بـ Pi لم يكتمل. جرّب تاني أو ابعت الطلب على واتساب.');
      btn.disabled = false;
      btn.textContent = before;
    }
  }

  function wirePiStrip() {
    const btn = $('#piBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (piState.loggedIn) {
        PiBridge.logout();
        return;
      }
      doLogin();
    });
    PiBridge.subscribe(renderPiStrip);
    PiBridge.detectPiBrowser();
  }

  /* ------------------------------------------------------------------ */
  /* شيت الطلب                                                          */
  /* ------------------------------------------------------------------ */

  const sheet = {
    el: null,
    lastFocus: null,
    currentProduct: null,
  };

  function fillProductSelect() {
    const sel = $('#fProduct');
    if (!sel) return;
    const groups = DATA.categories.map((cat) => {
      const opts = DATA.products
        .filter((p) => p.category === cat.id)
        .map((p) => '<option value="' + esc(p.id) + '">' + esc(p.title) + '</option>')
        .join('');
      return '<optgroup label="' + esc(cat.title) + '">' + opts + '</optgroup>';
    });
    sel.innerHTML = '<option value="">اختار المنتج</option>' + groups.join('');
  }

  function fillGovernorates() {
    const sel = $('#fGov');
    if (!sel) return;
    sel.innerHTML = '<option value="">اختار المحافظة</option>' +
      GOVERNORATES.map((g) => '<option value="' + esc(g) + '">' + esc(g) + '</option>').join('');
  }

  function openSheet(productId) {
    if (!sheet.el) return;
    if (productId) {
      const sel = $('#fProduct');
      if (sel) sel.value = productId;
    }
    sheet.lastFocus = document.activeElement;
    sheet.el.hidden = false;
    document.documentElement.classList.add('sheet-open');
    const body = $('.sheet-body', sheet.el);
    if (body) body.scrollTop = 0;
    const first = $('#fProduct', sheet.el);
    if (first) first.focus({ preventScroll: true });
    updatePiButtonLabel();
  }

  function closeSheet() {
    if (!sheet.el) return;
    sheet.el.hidden = true;
    document.documentElement.classList.remove('sheet-open');
    if (sheet.lastFocus && sheet.lastFocus.focus) sheet.lastFocus.focus({ preventScroll: true });
  }

  function setNote(text, kind) {
    const el = $('#sheetNote');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'sheet-note' + (kind ? ' ' + kind : '');
  }

  function clearErrors() {
    ['fProduct', 'fName', 'fPhone', 'fGov'].forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.removeAttribute('aria-invalid');
    });
    $$('.field-err').forEach((e) => { e.textContent = ''; e.classList.remove('on'); });
  }

  function setError(inputId, errId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errId);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (err) { err.textContent = message; err.classList.add('on'); }
  }

  function normalizePhone(raw) {
    let d = onlyDigits(raw);
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('20')) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    return d;
  }

  function readForm() {
    return {
      productId: $('#fProduct') ? $('#fProduct').value : '',
      name: ($('#fName') ? $('#fName').value : '').trim(),
      phoneRaw: ($('#fPhone') ? $('#fPhone').value : '').trim(),
      governorate: $('#fGov') ? $('#fGov').value : '',
      measurements: ($('#fMeas') ? $('#fMeas').value : '').trim(),
      notes: ($('#fNotes') ? $('#fNotes').value : '').trim(),
    };
  }

  function validate() {
    clearErrors();
    const f = readForm();
    let ok = true;

    if (!f.productId) {
      setError('fProduct', 'eProduct', 'اختار المنتج.');
      ok = false;
    }

    if (f.name.length < 2) {
      setError('fName', 'eName', 'اكتب اسمك.');
      ok = false;
    }

    const phone = normalizePhone(f.phoneRaw);
    if (!/^1[0125]\d{8}$/.test(phone)) {
      setError('fPhone', 'ePhone', 'اكتب رقم موبايل مصري صحيح، مثال: 01001234567');
      ok = false;
    }

    if (!f.governorate) {
      setError('fGov', 'eGov', 'اختار المحافظة.');
      ok = false;
    }

    if (!ok) {
      const firstBad = $('[aria-invalid="true"]');
      if (firstBad) firstBad.focus({ preventScroll: false });
      setNote('كمّل البيانات الناقصة بالأحمر.');
      return null;
    }

    const product = productById(f.productId);
    if (!product) {
      setNote('اختار المنتج الأول.');
      return null;
    }

    return {
      product: product,
      name: f.name,
      phone: '20' + phone,
      phoneLocal: '0' + phone,
      governorate: f.governorate,
      measurements: f.measurements,
      notes: f.notes,
    };
  }

  function orderText(o) {
    const lines = [
      'طلب من ' + SITE_CONFIG.brandName,
      'المنتج: ' + o.product.title,
      'الاسم: ' + o.name,
      'التليفون: ' + o.phoneLocal,
      'المحافظة: ' + o.governorate,
    ];
    if (o.measurements) lines.push('المقاسات والكمية: ' + o.measurements);
    if (o.notes) lines.push('ملاحظات: ' + o.notes);
    return lines.join('\n');
  }

  function submitWhatsApp() {
    const o = validate();
    if (!o) return;

    if (!waConfigured()) {
      setNote('رقم واتساب المحل لسه مش متظبط في إعدادات الموقع. ');
      toast('رقم واتساب المحل مش متظبط في الإعدادات لسه.');
      return;
    }

    const url = 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(orderText(o));
    setNote('بنتجهز رسالة واتساب…');
    PiBridge.openExternal(url);
  }

  function newOrderId() {
    const rnd = Math.random().toString(36).slice(2, 7);
    return 'KH-' + Date.now().toString(36).toUpperCase() + '-' + rnd.toUpperCase();
  }

  function piAmountFor(product) {
    if (typeof product.pricePi === 'number' && product.pricePi > 0) return product.pricePi;
    if (PI_CONFIG.sandbox) return PI_CONFIG.sandboxTestAmount;
    return null;
  }

  function updatePiButtonLabel() {
    const btn = $('#btnPi');
    if (!btn) return;
    const id = $('#fProduct') ? $('#fProduct').value : '';
    const p = productById(id);
    if (!p) {
      btn.innerHTML = '<span class="pi-sign" aria-hidden="true">π</span> ادفع بـ Pi';
      btn.disabled = true;
      return;
    }
    const amount = piAmountFor(p);
    const isTest = !(typeof p.pricePi === 'number' && p.pricePi > 0) && PI_CONFIG.sandbox;
    if (amount === null) {
      btn.textContent = 'الدفع بـ Pi غير متاح لهذا المنتج';
      btn.disabled = true;
      return;
    }
    btn.disabled = false;
    btn.innerHTML = '<span class="pi-sign" aria-hidden="true">π</span> ادفع ' + fmtPi(amount) +
      (isTest ? ' (تجربة)' : '');
  }

  function setBusy(on) {
    ['btnWa', 'btnPi'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.disabled = !!on;
    });
    const b = $('#btnPi');
    if (b && on) b.textContent = 'جاري الدفع…';
    if (b && !on) updatePiButtonLabel();
  }

  function showDone(orderId, amount) {
    const body = $('.sheet-body', sheet.el);
    const foot = $('.sheet-foot', sheet.el);
    const done = $('#sheetDone', sheet.el);
    if (body) body.hidden = true;
    if (foot) foot.hidden = true;
    if (done) {
      done.hidden = false;
      $('#doneOrderId').textContent = orderId;
      $('#doneAmount').textContent = 'π ' + fmtPi(amount);
    }
  }

  function resetSheet() {
    const body = $('.sheet-body', sheet.el);
    const foot = $('.sheet-foot', sheet.el);
    const done = $('#sheetDone', sheet.el);
    if (body) body.hidden = false;
    if (foot) foot.hidden = false;
    if (done) done.hidden = true;
    setNote('');
    clearErrors();
    setBusy(false);
  }

  async function submitPi() {
    const o = validate();
    if (!o) return;

    const amount = piAmountFor(o.product);
    if (amount === null) {
      setNote('الدفع بـ Pi لسه مش متاح للمنتج ده. ابعت الطلب على واتساب.');
      return;
    }

    if (!PiBridge.backendConfigured()) {
      setNote('الدفع بـ Pi محتاج سيرفر يوقّع الدفعة (approve / complete). السيرفر لسه مش متظبط، فمفيش دفعة هتتم. ابعت الطلب على واتساب.');
      return;
    }

    if (!piState.inPiBrowser) {
      setNote('الدفع بـ Pi بيشتغل جوه Pi Browser بس. افتح التطبيق من هناك.');
      return;
    }

    if (!piState.loggedIn) {
      try {
        await PiBridge.login();
      } catch (e) {
        setNote('الدخول بـ Pi لم يكتمل، فالدفع مش هيكمل. جرّب تاني أو ابعت الطلب على واتساب.');
        return;
      }
    }

    const orderId = newOrderId();
    const metadata = {
      order_id: orderId,
      app: 'khattab.pi',
      product_id: o.product.id,
      product_title: o.product.title,
      amount_pi: amount,
      customer_name: o.name,
      customer_phone: o.phone,
      governorate: o.governorate,
      measurements: o.measurements,
      notes: o.notes,
      created_at: new Date().toISOString(),
    };

    setBusy(true);
    setNote('اتمام الدفع… لو قفلت شاشة الدفع قبل ما تأكد، مفيش حاجة هتتسجل.');
    try {
      await PiBridge.pay({
        amount: amount,
        memo: 'طلب ' + o.product.title + ' — ' + SITE_CONFIG.brandName,
        metadata: metadata,
      });
      // ← بنوصل هنا بس بعد ما السيرفر يرد 200 على /complete
      setBusy(false);
      showDone(orderId, amount);
    } catch (e) {
      setBusy(false);
      const m = String((e && e.message) || '');
      if (m.indexOf('CANCELLED') === 0) {
        setNote('الدفع اتلغى. مفيش أي مبلغ اتخصم. تقدر تبعت الطلب على واتساب.');
      } else if (m.indexOf('COMPLETE_FAILED') === 0 || m.indexOf('APPROVE_FAILED') === 0) {
        setNote('الدفع ما اكتملش على السيرفر، فمفيش حاجة اتسجلت. جرّب تاني أو ابعت الطلب على واتساب.');
      } else if (m.indexOf('BACKEND_NOT_CONFIGURED') === 0) {
        setNote('السيرفر مش متظبط، فالدفع مش هيكمل. ابعت الطلب على واتساب.');
      } else {
        setNote('الدفع ما تمش. جرّب تاني أو ابعت الطلب على واتساب.');
      }
    }
  }

  function wireSheet() {
    sheet.el = $('#orderSheet');
    if (!sheet.el) return;

    fillProductSelect();
    fillGovernorates();

    $$('[data-sheet-close]', sheet.el).forEach((el) => el.addEventListener('click', closeSheet));

    $('#btnWa').addEventListener('click', submitWhatsApp);
    $('#btnPi').addEventListener('click', submitPi);
    $('#fProduct').addEventListener('change', updatePiButtonLabel);
    $('#doneClose').addEventListener('click', () => { resetSheet(); closeSheet(); });

    // فتح الشيت من أي زر طلب
    $$('[data-order-open]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.preventDefault();
        openSheet(el.getAttribute('data-order-open') || '');
      });
    });

    // كروت المنتجات
    document.addEventListener('click', (ev) => {
      const card = ev.target.closest && ev.target.closest('.card[data-product]');
      if (card) openSheet(card.getAttribute('data-product'));
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !sheet.el.hidden) { closeSheet(); return; }
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('card')) {
        ev.preventDefault();
        openSheet(ev.target.getAttribute('data-product'));
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* تشغيل                                                              */
  /* ------------------------------------------------------------------ */

  function init() {
    renderProducts();
    renderContactRows();
    wireSheet();
    wirePiStrip();
    updatePiButtonLabel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
