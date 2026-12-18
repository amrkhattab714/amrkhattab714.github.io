/* ============================================================================
   بيانات المنتجات — ملف البيانات الوحيد
   ============================================================================
   عدّل من هنا فقط: الأسماء، الأوصاف، الأسعار، ترتيب الأقسام.

   • priceText : النص اللي يظهر على الكارت (مثال: "السعر حسب المقاس").
   • pricePi   : سعر ثابت بالـ Pi للمنتج. لو رقم، هيظهر جنبه سعر بالـ Pi
                 ويتفتح له الدفع بالـ Pi. لو null، الدفع بالـ Pi مقفول
                 والعميل يطلب عرض سعر على واتساب.
   • icon      : رسم المنتج (SVG) — يُترك زي ما هو إلا لو حابب تغيّره.
   • tone      : لون خلفية الصورة (t-warm / t-glass / t-steel).

   الأسعار دلوقتي كلها null لأن صاحب المحل لسه ما حدّدش أرقام.
   لما يحدد سعر منتج: حطّ الرقم في pricePi زي 3.5
   ========================================================================== */

const CATEGORIES = [
  {
    id: "c1",
    num: "01",
    title: "مرايات تاتش بتنوّر",
    desc: "مرايات بإضاءة، تُصنّع على المقاس المطلوب وبأشكال مختلفة.",
  },
  {
    id: "c2",
    num: "02",
    title: "لوازم دبل جلاس",
    desc: "مستلزمات تركيب الدبل جلاس: مفصلات، كلامبات، كوالين ومقابض.",
  },
  {
    id: "c3",
    num: "03",
    title: "مستلزمات السيكوريت",
    desc: "تجارة وتوزيع مستلزمات السيكوريت للمحلات والمقاولين وأصحاب الورش.",
  },
];

const PRODUCTS = [
  /* ---------- 01 · مرايات تاتش بتنوّر ---------- */
  {
    id: "mirror-front-light",
    category: "c1",
    title: "مراية تاتش — إضاءة أمامية",
    note: "نور على وش المراية، مناسب للحمام والاستخدام اليومي.",
    priceText: "السعر حسب المقاس",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-warm",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="14" height="21" rx="7"/><path d="M12.5 9.5h7M12.5 13h7"/><path d="M13 24.5v2.5M19 24.5v2.5"/></svg>`,
  },
  {
    id: "mirror-back-light",
    category: "c1",
    title: "مراية تاتش — إضاءة خلفية",
    note: "هالة نور من ورا المراية، بتبان كأنها معلّقة في الهوا.",
    priceText: "السعر حسب المقاس",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-warm",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 17c0-6.4 5.1-11.5 11.5-11.5S27.5 10.6 27.5 17" stroke-dasharray="2.5 3"/><rect x="9" y="7" width="14" height="18" rx="6"/><path d="M13 28h6"/></svg>`,
  },
  {
    id: "mirror-perimeter-light",
    category: "c1",
    title: "مراية تاتش — إضاءة محيطية",
    note: "إطار نور حوالين المراية، بيتناسب مع ديكورات الحمامات الحديثة.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-warm",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="4.5" width="19" height="23" rx="4"/><rect x="11" y="9" width="10" height="14" rx="2"/></svg>`,
  },
  {
    id: "mirror-custom",
    category: "c1",
    title: "مراية بمقاس خاص",
    note: "لو عندك مقاس مش موجود، ابعتلنا المقاس وننفذهولك.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-warm",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="6" width="12" height="18" rx="2"/><path d="M24 6v18M22 8l2-2 2 2M22 22l2 2 2-2"/></svg>`,
  },
  /* ---------- 02 · لوازم دبل جلاس ---------- */
  {
    id: "dg-hinges",
    category: "c2",
    title: "مفصلات دبل جلاس",
    note: "مفصلات للباب الزجاج، بمقاسات مختلفة حسب سمك الزجاج.",
    priceText: "السعر حسب المقاس",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-glass",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="9.5" height="14" rx="2"/><rect x="19" y="9" width="9.5" height="14" rx="2"/><path d="M13 16h6"/><circle cx="16" cy="12.5" r="1.1"/><circle cx="16" cy="19.5" r="1.1"/></svg>`,
  },
  {
    id: "dg-clamps",
    category: "c2",
    title: "كلامبات وتثبيت زجاج",
    note: "كلامبات تثبيت للأرض والحيطة، ولتركيب الزجاج بدون إطار.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-glass",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="4" width="8" height="24" rx="1.2"/><path d="M6.5 11h5.5M20 11h5.5"/><path d="M6.5 7.5v7M25.5 7.5v7"/><path d="M6.5 21h5.5M20 21h5.5"/><path d="M6.5 17.5v7M25.5 17.5v7"/></svg>`,
  },
  {
    id: "dg-locks",
    category: "c2",
    title: "كوالين دبل جلاس",
    note: "كوالين للباب الزجاج، متوفرة بأكثر من شكل.",
    priceText: "السعر حسب المقاس",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-glass",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="14" width="14" height="12" rx="3"/><path d="M12.5 14v-3.5a3.5 3.5 0 0 1 7 0V14"/><circle cx="16" cy="20" r="1.4"/></svg>`,
  },
  {
    id: "dg-handles",
    category: "c2",
    title: "مقابض وأكسسوار",
    note: "مقابض للباب الزجاج، ومستلزمات صغيرة للتركيب.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-glass",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="12.5" y="6" width="4.6" height="20" rx="2.3" fill="currentColor" stroke="none"/><path d="M17.1 10.5h5.4M17.1 21.5h5.4"/><path d="M22.5 8.5v4M22.5 19.5v4"/></svg>`,
  },
  /* ---------- 03 · مستلزمات السيكوريت ---------- */
  {
    id: "securit-cut",
    category: "c3",
    title: "زجاج سيكوريت على المقاس",
    note: "تُقص المقاسات على الطلب، حسب المقاس والسُمك المطلوب.",
    priceText: "السعر حسب المقاس",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-steel",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5" width="21" height="22" rx="2"/><path d="M10 22.5 22.5 10M10 17l6-6"/></svg>`,
  },
  {
    id: "securit-frosted",
    category: "c3",
    title: "سيكوريت مصنفر (سادة)",
    note: "زجاج سيكوريت بمظهر مصنفر، للخصوصية في الحمامات والمكاتب.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-steel",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5" width="21" height="22" rx="2"/><circle cx="11" cy="11" r="1"/><circle cx="16" cy="11" r="1"/><circle cx="21" cy="11" r="1"/><circle cx="11" cy="17" r="1"/><circle cx="16" cy="17" r="1"/><circle cx="21" cy="17" r="1"/><circle cx="11" cy="23" r="1"/><circle cx="16" cy="23" r="1"/><circle cx="21" cy="23" r="1"/></svg>`,
  },
  {
    id: "securit-accessories",
    category: "c3",
    title: "لوازم واكسسوارات تركيب",
    note: "مسامير، سيليكون، ولوازم تركيب السيكوريت.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-steel",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="4"/><path d="M11 4.5v2.5M11 15v2.5M4.5 11H7M15 11h2.5"/><path d="M19 22h9M19 26h9"/></svg>`,
  },
  {
    id: "securit-bulk",
    category: "c3",
    title: "توريد بالكميات للمحلات",
    note: "توريد وكميات للمحلات والمقاولين، بعرض سعر للكمية.",
    priceText: "اطلب عرض سعر",
    pricePi: null, // ← سعر ثابت بالـ Pi، مثال: 3.5
    tone: "t-steel",
    icon: `<svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="10" width="13" height="11" rx="2"/><path d="M16.5 13.5h5l5 3.5v4h-10"/><circle cx="9.5" cy="24" r="2"/><circle cx="22.5" cy="24" r="2"/></svg>`,
  },
];

/* لا تعدّل تحت السطر ده */
window.KHATTAB_DATA = { categories: CATEGORIES, products: PRODUCTS };
