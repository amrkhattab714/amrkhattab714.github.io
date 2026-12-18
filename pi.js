/* ============================================================================
   pi.js — التعامل مع Pi SDK
   ============================================================================
   الخطوات زي ما هي في التوثيق الرسمي:
     https://pi-apps.github.io/pi-sdk-docs/pi-sdk/Core
     https://pi-apps.github.io/pi-sdk-docs/platform/Payments

   ١) Pi.init({ version: "2.0", sandbox })
   ٢) Pi.authenticate(["payments","username"], onIncompletePaymentFound)
   ٣) Pi.createPayment({ amount, memo, metadata }, callbacks)
        onReadyForServerApproval   → السيرفر يعمل /approve
        onReadyForServerCompletion → السيرفر يعمل /complete
   ٤) مفيش أي حاجة بتتسلّم للعميل غير بعد ما /complete يرد 200.

   ⚠️ الدوال اللي تحت عليها علامة  [سيرفر]  هي الأماكن الوحيدة اللي
      محتاجة سيرفر حقيقي. جواها نداء fetch لمسارات placeholder.
   ========================================================================== */

const PiBridge = (function () {
  'use strict';

  const S = {
    inPiBrowser: null, // null = لسه بنتحقق، true / false
    initDone: false,
    user: null, // { uid, username }
    accessToken: null,
    checking: null, // promise للتحقق الجاري
  };

  const listeners = new Set();
  function subscribe(fn) {
    listeners.add(fn);
    fn(snapshot());
    return () => listeners.delete(fn);
  }
  function snapshot() {
    return {
      inPiBrowser: S.inPiBrowser,
      user: S.user,
      loggedIn: !!S.user,
      backendConfigured: backendConfigured(),
    };
  }
  function emit() {
    const s = snapshot();
    listeners.forEach((fn) => {
      try {
        fn(s);
      } catch (e) {
        console.error(e);
      }
    });
  }

  /* ---------- أدوات ---------- */

  function withTimeout(promise, ms, label) {
    let t;
    const timeout = new Promise((_, reject) => {
      t = setTimeout(() => reject(new Error('TIMEOUT:' + label)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
  }

  function backendConfigured() {
    return typeof PI_CONFIG.backendBase === 'string' && PI_CONFIG.backendBase.trim() !== '';
  }

  function apiUrl(path) {
    return String(PI_CONFIG.backendBase).replace(/\/+$/, '') + path;
  }

  async function postJson(path, body) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), PI_CONFIG.requestTimeoutMs);
    try {
      const res = await fetch(apiUrl(path), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      let data = null;
      try {
        data = await res.json();
      } catch (e) {
        /* السيرفر مش بيرجع JSON */
      }
      return { ok: res.ok, status: res.status, data };
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------- ١) التحقق إننا جوه Pi Browser ---------- */
  /*
     Pi.init بيرد عادي في أي متصفح، فمش دليل.
     اللي بيفرق إن أدوات الـ SDK بتحتاج جسر (bridge) موجود
     جوه Pi Browser بس. لو مفيش جسر، النداء بيفضل معلّق من غير رد،
     فبنسيب له مهلة وبعدها نعتبر إننا بره Pi Browser.
  */
  async function detectPiBrowser() {
    if (S.checking) return S.checking;

    S.checking = (async () => {
      if (!window.Pi || typeof window.Pi.init !== 'function') {
        S.inPiBrowser = false;
        return { inPiBrowser: false, reason: 'no-sdk' };
      }

      try {
        await withTimeout(window.Pi.init({ version: PI_CONFIG.version, sandbox: !!PI_CONFIG.sandbox }), 8000, 'init');
        S.initDone = true;
      } catch (e) {
        S.inPiBrowser = false;
        return { inPiBrowser: false, reason: 'init-failed', error: e.message };
      }

      if (typeof window.Pi.checkUserHasPiBrowser === 'function') {
        try {
          const res = await withTimeout(window.Pi.checkUserHasPiBrowser(), 4000, 'check');
          if (res && typeof res.userHasPiBrowser === 'boolean') {
            S.inPiBrowser = res.userHasPiBrowser;
            return { inPiBrowser: res.userHasPiBrowser, reason: 'sdk' };
          }
        } catch (e) {
          // مفيش رد من Pi Browser → إحنا بره
          S.inPiBrowser = false;
          return { inPiBrowser: false, reason: 'no-bridge' };
        }
      }

      // الـ SDK مش بيوفر طريقة تحقق: منقدرش نأكد، فمنعرضش زر معطّل
      S.inPiBrowser = false;
      return { inPiBrowser: false, reason: 'unknown' };
    })();

    const out = await S.checking;
    emit();
    return out;
  }

  /* ---------- ٢) تسجيل الدخول ---------- */

  async function login() {
    if (!window.Pi || typeof window.Pi.authenticate !== 'function') {
      throw new Error('NO_SDK');
    }
    const auth = await withTimeout(
      window.Pi.authenticate(['payments', 'username'], onIncompletePaymentFound),
      PI_CONFIG.requestTimeoutMs,
      'authenticate'
    );
    if (!auth || !auth.user) throw new Error('AUTH_EMPTY');

    S.user = { uid: auth.user.uid, username: auth.user.username };
    S.accessToken = auth.accessToken || null;
    emit();

    /* [سيرفر] التحقق من التوكن
       الواجهة لوحدها مش مصدر ثقة للهوية.
       السيرفر لازم ينادي: GET https://api.minepi.com/v2/me
       بـ Authorization: Bearer <accessToken>  */
    if (backendConfigured()) {
      postJson(PI_CONFIG.endpoints.verify, { accessToken: S.accessToken })
        .then((r) => {
          if (!r.ok) console.warn('تحقق السيرفر من التوكن فشل:', r.status);
        })
        .catch((e) => console.warn('تحقق السيرفر من التوكن فشل:', e.message));
    }

    return S.user;
  }

  function logout() {
    S.user = null;
    S.accessToken = null;
    emit();
  }

  /* ---------- ٣) الدفع ---------- */

  /*
     onIncompletePaymentFound:
     بتتنادى لو فيه دفعة قديمة اتسجلت على البلوكشين والسيرفر
     لسه ما كمّلهاش. بنبعت الـ paymentId للسيرفر يكملها.
  */
  function onIncompletePaymentFound(payment) {
    console.warn('فيه دفعة قديمة مش مكتملة:', payment && payment.identifier);
    if (!backendConfigured()) return;
    postJson(PI_CONFIG.endpoints.incomplete, {
      paymentId: payment.identifier,
      txid: (payment.transaction && payment.transaction.txid) || null,
    }).catch((e) => console.warn('إرسال الدفعة الناقصة للسيرفر فشل:', e.message));
  }

  /* [سيرفر] الموافقة — POST /payments/{paymentId}/approve
     السيرفر بينادي:
       POST https://api.minepi.com/v2/payments/{paymentId}/approve
       Authorization: Key <PI_API_KEY>          ← المفتاح السري على السيرفر بس
     SDK بينادي الدالة دي كل ~١٠ ثواني لحد ما الموافقة تنجح. */
  async function serverApprove(paymentId) {
    if (!backendConfigured()) throw new Error('BACKEND_NOT_CONFIGURED');
    const r = await postJson(PI_CONFIG.endpoints.approve, { paymentId });
    if (!r.ok) throw new Error('APPROVE_FAILED:' + r.status);
    return true;
  }

  /* [سيرفر] الإتمام — POST /payments/{paymentId}/complete
     السيرفر بينادي:
       POST https://api.minepi.com/v2/payments/{paymentId}/complete
       Authorization: Key <PI_API_KEY>
       Body: { "txid": "<txid>" }
     لازم يرد 200. أي حاجة غير 200 = الدفعة مش مكتملة،
     ومفيش أي حاجة بتتسلّم للعميل. */
  async function serverComplete(paymentId, txid) {
    if (!backendConfigured()) throw new Error('BACKEND_NOT_CONFIGURED');
    const r = await postJson(PI_CONFIG.endpoints.complete, { paymentId, txid });
    if (!r.ok) throw new Error('COMPLETE_FAILED:' + r.status);
    return r.data || { ok: true };
  }

  /*
     الدفع نفسه. الـ promise بتحل (resolve) بس بعد ما السيرفر
     يأكد الإتمام. مفيش resolve عند الموافقة ولا عند قفل شاشة الدفع.
  */
  function pay({ amount, memo, metadata }) {
    return new Promise((resolve, reject) => {
      if (!window.Pi || typeof window.Pi.createPayment !== 'function') {
        return reject(new Error('NO_SDK'));
      }
      if (!backendConfigured()) return reject(new Error('BACKEND_NOT_CONFIGURED'));

      let settled = false;
      const done = (fn, v) => {
        if (settled) return;
        settled = true;
        fn(v);
      };

      window.Pi.createPayment(
        { amount: Number(amount), memo: String(memo), metadata: metadata || {} },
        {
          onReadyForServerApproval: (paymentId) => {
            // الموافقة. لو فشلت الـ SDK هيعيد المحاولة لوحده.
            serverApprove(paymentId).catch((e) => console.warn('موافقة السيرفر فشلت:', e.message));
          },
          onReadyForServerCompletion: async (paymentId, txid) => {
            try {
              await serverComplete(paymentId, txid);
              // ← هنا وبس نعتبر الدفعة تمت
              done(resolve, { paymentId, txid });
            } catch (e) {
              done(reject, e);
            }
          },
          onCancel: (paymentId) => done(reject, new Error('CANCELLED:' + (paymentId || ''))),
          onError: (error) => done(reject, error || new Error('PAYMENT_ERROR')),
        }
      );
    });
  }

  /* فتح لينك بره Pi Browser (زي واتساب) — لو الطريقة متاحة */
  async function openExternal(url) {
    if (S.inPiBrowser && window.Pi && typeof window.Pi.openUrlInSystemBrowser === 'function') {
      try {
        await window.Pi.openUrlInSystemBrowser(url);
        return true;
      } catch (e) {
        /* بنكمل بالطريقة العادية */
      }
    }
    window.location.href = url;
    return true;
  }

  return { subscribe, snapshot, detectPiBrowser, login, logout, pay, openExternal, backendConfigured };
})();
