/* ============================================================
   Google Analytics 4 — مزرعة سويق الشعير
   ------------------------------------------------------------
   معطّل ما دام المعرّف فارغًا. للتفعيل: ضع معرّف القياس (يبدأ بـ G-).
   لا يُرسل أي اسم أو جوال أو نص رسالة أو رابط واتساب.
   ============================================================ */
(function () {
  var GA_ID = "G-Q80QEC3Z1L";   // خاصية «مزرعة سويق الشعير - saweeqs.com»

  window.saweeqsGA = function () {};          // لا شيء قبل التفعيل
  if (!/^G-[A-Z0-9]{6,12}$/.test(GA_ID)) return;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_ID, {
    allow_google_signals: false,               // بدون ربط إعلاني
    allow_ad_personalization_signals: false
  });

  // أحداث بقيم عامة فقط
  window.saweeqsGA = function (name, params) {
    try { gtag("event", name, params || {}); } catch (e) {}
  };

  // نقرة على أي رابط واتساب: تُسجّل بدون الرابط (فيه نص الطلب)
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]') : null;
    if (!a) return;
    var where = a.closest("#msg") ? "register_fallback" : a.closest("#visitMsg") ? "visit_fallback" : "link";
    window.saweeqsGA("whatsapp_click", { link_location: where });
  }, true);
})();
