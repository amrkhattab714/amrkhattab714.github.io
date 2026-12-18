# khattab.pi — تطبيق مرايات ولوازم سيكوريت / Mirror & Glass Supplies App

موقع ستاتيك عربي (RTL) بمقاس موبايل، مبني على التصميم اللي اتوافق عليه، وفيه تسجيل دخول بـ Pi ودفع بـ Pi وطلب على واتساب.

A static Arabic RTL mobile-first storefront built on the approved design, with Pi sign-in, Pi payments and WhatsApp ordering.

**مفيش build step.** الملفات بتترفع زي ما هي.

---

# الجزء العربي

## ١) الملفات

```
index.html            الصفحة الوحيدة (التصميم المعتمد + شيت الطلب)
config.js             الإعدادات: رقم واتساب + إعدادات Pi + مسارات السيرفر
data/products.js      المنتجات (١٢ منتج) — الأسماء والأوصاف والأسعار كلها هنا
pi.js                 التعامل مع Pi SDK + أماكن نداءات السيرفر
app.js                رسم المنتجات وتشغيل الطلب والتحقق من البيانات
README.md             الملف ده
```

كل المسارات نسبية، فتقدر ترفع الفولدر زي ما هو على أي استضافة ستاتيك.

## ٢) اللي لازم يتظبط قبل النشر (بالترتيب)

### أ) رقم واتساب المحل — مطلوب

افتح `config.js` وغيّر:

```js
whatsappNumber: '',          // ← حط الرقم هنا
whatsappDisplay: '',         // اللي يظهر للعميل، مثال: '+20 100 123 4567'
```

الرقم بصيغة دولية: كود مصر `20` + الرقم بدون الصفر اللي في الأول، من غير `+` ومن غير مسافات.
مثال: الرقم `01001234567` يتكتب `'201001234567'`.

الرقم ده هو **المصدر الوحيد** لكل أزرار الواتساب في الموقع. لو سايبه فاضي، زر الواتساب هيقول للعميل إن الرقم لسه مش متظبط، ومش هيفتح لينك غلط.

اختياري: `phoneDisplay` و `locationText` بيظهروا في بلوك الطلب. أي خانة فاضية بتختفي بدل ما تظهر فاضية.

### ب) أسعار المنتجات بالـ Pi

دلوقتي كل المنتجات `pricePi: null`، يعني مفيش سعر، والدفع بالـ Pi مقفول عليهم والعميل بيطلب عرض سعر على واتساب. لما تحدد سعر منتج:

```js
// data/products.js
pricePi: 3.5,     // بدل null
```

ساعتها بيظهر سعر بالـ Pi جنب سعر المنتج، وزر الدفع بالـ Pi بيتفتح للمنتج ده.

### ج) السيرفر (Backend) — مطلوب للدفع بالـ Pi

الدفع بالـ Pi **مستحيل يشتغل من غير سيرفر**. الموقع ستاتيك ومفيهوش مكان آمن لمفتاح الـ API السري، وأي حد يفتح الصفحة يشوف الكود.

الموقع فيه أماكن نداءات السيرفر متحددة بوضوح في `pi.js`، كل واحدة عليها تعليق `[سيرفر]`:

| المسار (في `config.js`)                | السيرفر لازم يعمل إيه |
| -------------------------------------- | --------------------- |
| `POST /api/pi/payments/approve`        | ينادي `POST https://api.minepi.com/v2/payments/{paymentId}/approve` بـ `Authorization: Key <PI_API_KEY>` |
| `POST /api/pi/payments/complete`       | ينادي `POST https://api.minepi.com/v2/payments/{paymentId}/complete` بـ `Authorization: Key <PI_API_KEY>` وجسم `{ "txid": "..." }` |
| `POST /api/pi/payments/incomplete`     | يستقبل دفعة قديمة مش مكتملة (`onIncompletePaymentFound`) ويكمّلها |
| `POST /api/pi/auth/verify`             | يتأكد من `accessToken` بـ `GET https://api.minepi.com/v2/me` بـ `Authorization: Bearer <accessToken>` |

بعد ما تجهّز السيرفر، حط دومينه في `config.js`:

```js
backendBase: 'https://api.your-domain.com',
```

طالما `backendBase` فاضي، زر الدفع بالـ Pi هيقول للعميل إن السيرفر مش متظبط، ومش هيفتح شاشة دفع هتعلّق.

**قاعدتين أمنيتين الكود بيمشي عليهم:**

1. مفيش أي حاجة بتتسلّم للعميل (ولا شاشة "تم الدفع") غير بعد ما مسار `/complete` يرد بنجاح. الـ `resolve` بيحصل بعد الرد بس، مش عند الموافقة ولا عند قفل شاشة الدفع.
2. لو `/complete` رجّع أي حاجة غير 200، الموقع بيقول للعميل إن الدفعة ما اكتملتش. مستخدم بيعمل نسخة معدّلة من الـ SDK ممكن يدّعي إنه دفع، والرد 200 من Pi هو الدليل الوحيد.

سيرفرك لازم يسمح بـ CORS لدومين الموقع، لأن النداءات جاية من صفحة في المتصفح.

### د) صور المنتجات

المنتجات دلوقتي برسومات SVG (زي التصميم المعتمد). لو عندك صور حقيقية، تتضاف مكان الـ SVG في `data/products.js`.

### هـ) نص سياسة الاستبدال والإرجاع

النص الحالي نص حقيقي جاهز للنشر، بس مكتوب من غير أرقام ملزمة (زي "١٤ يوم") لأن دي سياسة المحل وقراره. لو عايز مدة محددة، عدّلها في `index.html` في قسم `#refund`.

## ٣) النشر على استضافة ستاتيك مجانية

الموقع ٥ ملفات ستاتيك، فمفيش أمر build. المهم إن `index.html` يبقى في جذر الموقع.

**Vercel**

- أسهل طريقة: افتح [vercel.com/new](https://vercel.com/new) واسحب الفولدر، أو نزّل Vercel CLI واكتب `vercel` جوه الفولدر.
- Framework Preset: **Other**. Build Command: سيبها فاضية. Output Directory: سيبها فاضية (أو `.`).
- لو ربطت Git repo: Root Directory = الفولدر اللي فيه `index.html`.

**Netlify**

- اسحب الفولدر على [app.netlify.com/drop](https://app.netlify.com/drop).
- أو اربط Git repo: Build command فاضية، Publish directory = `.` (أو الفولدر اللي فيه `index.html`).

**Cloudflare Pages**

- Create a project → Direct Upload واسحب الفولدر، أو اربط Git repo.
- Framework preset: **None**. Build command فاضية. Build output directory = `/`.

بعد النشر هتاخد لينك زي `https://khattab-pi.vercel.app`. ده اللي يتحط في Pi Developer Portal.

## ٤) إعداد التطبيق في Pi Developer Portal

1. افتح **Pi Browser** على الموبايل، وبعدين `develop.pinet.com` (أو من قائمة Develop في Pi Browser).
2. **New App** واملأ:
   - App Name و Description
   - **Development URL**: لينك الموقع (لينك النشر أو لينك محلي وقت التطوير)
3. من صفحة التطبيق: اعمل **API Key** (ده المفتاح السري اللي السيرفر بس يستخدمه — مينفعش يتحط في الموقع) واعمل **Wallet** للتطبيق (المحفظة دي اللي بتستقبل مدفوعات Pi، ومفتاحها السري لازم يتحفظ في مكان آمن).
4. **وضع التجربة (Sandbox):**
   - `config.js` فيه `sandbox: true`.
   - افتح اللينك من **Sandbox URL** اللي بيظهر في صفحة التطبيق ("Run Development App in the Sandbox")، واللي بيفتح على `https://sandbox.minepi.com`.
   - أول مرة، الصفحة بتوريك كود تفويض. افتح Pi Browser → **Pi Utilities** → تحت خالص **Authorize Sandbox** → اكتب الكود.
5. **الإنتاج (Production):**
   - في صفحة التطبيق، دخل **Production URL** (لينك الموقع النهائي).
   - **تأكيد ملكية الدومين:** البوابة بتديك **validation key**. اعمل ملف اسمه بالظبط `validation-key.txt` في جذر الموقع (جنب `index.html`) وحط فيه المفتاح، وارفع الموقع تاني، وبعدين اضغط على الخطوة في البوابة عشان تتأكد.
   - **عملية دفع حقيقية:** بعد كده لازم تعمل عملية User-to-App واحدة على التطبيق عشان تأكد الربط بالنظام البيئي.
   - في `config.js` غيّر `sandbox: true` إلى `sandbox: false`.
6. **قبل ما تشغّل الإنتاج:** اتأكد إن `backendBase` متظبط والسيرفر شغال. لو `sandbox: false` والمنتج مالوش سعر، زر الدفع بيتقفل (مفيش مبلغ تجربة بيتحسب في الإنتاج).

## ٥) اللي محتاج Pi Browser حقيقي للتجربة

الحاجات دي **مش بتشتغل** في متصفح عادي (زي Chrome أو Safari على الكمبيوتر)، ومحتاجة Pi Browser على الموبايل:

- شاشة موافقة تسجيل الدخول بـ Pi وظهور اسم المستخدم الحقيقي.
- نافذة الدفع (`createPayment`) وتأكيد المعاملة من المحفظة.
- الموافقة والإتمام من السيرفر (`/approve` و `/complete`).
- تفويض الساندبوكس (Authorize Sandbox).
- فتح واتساب من جوه Pi Browser (الكود بيحاول `openUrlInSystemBrowser` وبيرجع للطريقة العادية لو مش متاحة).

في المتصفح العادي، الموقع بيكتشف إنه بره Pi Browser وبيعرض رسالة عربية واضحة بدل زر معطّل، والطلب على واتساب بيفضل شغال عادي.

---

# English

## What this is

A static, no-build-step Arabic RTL storefront for a mirror and glass-supplies business, built from the approved design. It adds Pi sign-in, Pi payments and a WhatsApp order flow without changing the approved visual design (the original stylesheet is untouched; new UI is appended in a second `<style>` block that reuses the same design tokens).

## Files

```
index.html            the single page (approved design + order sheet)
config.js             site config: WhatsApp number, Pi config, server endpoints
data/products.js      the 12 products (names, descriptions, prices) — single source
pi.js                 Pi SDK integration; the only place with server calls
app.js                renders products, order flow, form validation
```

## Before going live

1. **WhatsApp number (required).** In `config.js`, set `whatsappNumber: '201001234567'` — international format, no `+`, no spaces. It is the single constant behind every order button. Leave it empty and the UI tells the customer it isn't configured yet instead of opening a broken link. `whatsappDisplay`, `phoneDisplay`, `locationText` are optional; empty rows are hidden.
2. **Pi prices.** Every product currently has `pricePi: null`, so Pi payment is off and the customer is routed to a WhatsApp quote. Set `pricePi: 3.5` (etc.) in `data/products.js` to enable Pi payment for that product.
3. **A backend (required for Pi payments).** A static site cannot hold the Pi API key. Four placeholder endpoints are marked `[سيرفر]` in `pi.js` and configured in `config.js`:

   | Endpoint (in `config.js`)          | What your server must do |
   | ---------------------------------- | ------------------------ |
   | `POST /api/pi/payments/approve`    | call `POST https://api.minepi.com/v2/payments/{paymentId}/approve` with `Authorization: Key <PI_API_KEY>` |
   | `POST /api/pi/payments/complete`   | call `POST https://api.minepi.com/v2/payments/{paymentId}/complete` with `Authorization: Key <PI_API_KEY>` and body `{ "txid": "..." }` |
   | `POST /api/pi/payments/incomplete` | resolve an incomplete payment passed to `onIncompletePaymentFound` |
   | `POST /api/pi/auth/verify`         | verify the `accessToken` via `GET https://api.minepi.com/v2/me` with `Authorization: Bearer <accessToken>` |

   Then set `backendBase: 'https://api.your-domain.com'`. While it is empty, the Pi pay button tells the customer the backend isn't configured instead of opening a payment sheet that would hang. Your server must allow CORS for the site's origin.

   Two rules the client enforces: nothing is granted (no success screen) until `/complete` succeeds, and a non-200 from `/complete` is reported as an incomplete payment. A patched SDK can claim a payment happened; the 200 from Pi is the only proof.

4. **Product photos.** Products currently use SVG illustrations from the approved design. Swap them in `data/products.js`.
5. **Refund policy wording.** The published text is real, but deliberately has no fixed return window, since that is the owner's commercial decision. Edit `#refund` in `index.html` if a number should be stated.

## Deploying to free static hosting

No build command, no output directory to generate. `index.html` must be at the site root.

- **Vercel:** drag the folder into [vercel.com/new](https://vercel.com/new), or run `vercel` inside the folder. Framework preset **Other**, build command empty.
- **Netlify:** drag the folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect a repo with an empty build command and publish directory `.`.
- **Cloudflare Pages:** create a project with Direct Upload, or connect a repo with preset **None**, empty build command, output directory `/`.

## Pi Developer Portal

1. Open `develop.pinet.com` inside **Pi Browser** → **New App**.
2. Fill in App Name, Description and the **Development URL**.
3. Create an **API Key** (server-side only, never in this site) and an app **Wallet** (receives Pi payments; guard its private key).
4. **Sandbox:** keep `sandbox: true` in `config.js`. Open the app from the **Sandbox URL** shown on the app page (it runs on `https://sandbox.minepi.com`). The first visit shows an authorization code; enter it in Pi Browser → **Pi Utilities** → **Authorize Sandbox**.
5. **Production:** set the **Production URL**, download the provided **validation key**, serve it as `validation-key.txt` at the site root (next to `index.html`), verify the domain in the portal, then process one User-to-App transaction to confirm the integration. Finally set `sandbox: false` in `config.js`.
6. With `sandbox: false`, products without a `pricePi` disable the Pi pay button. The sandbox test amount is never used in production.

## What still needs a real Pi Browser

These cannot work in a normal desktop or mobile browser:

- the Pi sign-in consent screen and the real username
- the `createPayment` sheet and the wallet transaction
- server-side approve/complete against the Pi Platform API
- the sandbox authorization code flow
- opening WhatsApp from inside Pi Browser (the code tries `Pi.openUrlInSystemBrowser` and falls back to normal navigation)

Outside Pi Browser the page detects it (the SDK's bridge never answers, so a bounded probe times out) and shows a clear Arabic message instead of a dead button. WhatsApp ordering keeps working.
