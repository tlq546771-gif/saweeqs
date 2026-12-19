/* ============================================================
   موافقة التتبّع الإعلاني (ميتا · سناب · تيك توك) — مزرعة سويق الشعير
   ------------------------------------------------------------
   الحالة الافتراضية: معطّل. لا تظهر أي نافذة ولا يُحمّل أي كود
   إعلاني ما دامت المعرّفات فارغة.
   للتفعيل لاحقًا: ضع معرّف كل بكسل من حساب المزرعة المعتمد فقط.
   لا تشغّل حملة قبل مراجعة صفحة الخصوصية.
   ============================================================ */
(function () {
  var CONFIG = {
    META_PIXEL_ID:   "",   // معرّف بكسل ميتا (إنستغرام)
    SNAP_PIXEL_ID:   "",   // معرّف بكسل سناب
    TIKTOK_PIXEL_ID: ""    // معرّف بكسل تيك توك
  };
  var KEY = "saweeqs_ads_consent_v1";   // granted | denied
  var INTEREST_MS = 10000;               // 10 ثوانٍ ظاهرة = وسم «مهتم»

  var enabled = !!(CONFIG.META_PIXEL_ID || CONFIG.SNAP_PIXEL_ID || CONFIG.TIKTOK_PIXEL_ID);
  var loaded = false, interestSent = false;

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function granted() { return enabled && getChoice() === "granted"; }

  /* ---------- تحميل البكسلات (بعد الموافقة فقط، وبلا بيانات شخصية) ---------- */
  function loadPixels() {
    if (loaded || !granted()) return;
    loaded = true;
    if (CONFIG.META_PIXEL_ID) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('set', 'autoConfig', false, CONFIG.META_PIXEL_ID); // لا أحداث تلقائية
      window.fbq('init', CONFIG.META_PIXEL_ID);                     // بدون مطابقة متقدمة
      window.fbq('track', 'PageView');
    }
    if (CONFIG.SNAP_PIXEL_ID) {
      (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u);})(window,document,'https://sc-static.net/scevent.min.js');
      window.snaptr('init', CONFIG.SNAP_PIXEL_ID, {});               // بدون بريد أو جوال
      window.snaptr('track', 'PAGE_VIEW');
    }
    if (CONFIG.TIKTOK_PIXEL_ID) {
      !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};}(window,document,'ttq');
      window.ttq.load(CONFIG.TIKTOK_PIXEL_ID);
      window.ttq.page();
    }
    watchInterest();
  }

  /* ---------- الأحداث: زيارة (مرة) · مهتم · نقرة واتساب ---------- */
  function send(name) {
    if (!granted() || !loaded) return;
    if (name === "interested") {
      if (CONFIG.META_PIXEL_ID) window.fbq('trackCustom', 'Interested');
      if (CONFIG.SNAP_PIXEL_ID) window.snaptr('track', 'VIEW_CONTENT');
      if (CONFIG.TIKTOK_PIXEL_ID) window.ttq.track('ViewContent');
    } else if (name === "whatsapp_click") {   // نقرة فقط، ليست طلبًا مؤكدًا
      if (CONFIG.META_PIXEL_ID) window.fbq('track', 'Contact');
      if (CONFIG.SNAP_PIXEL_ID) window.snaptr('track', 'CUSTOM_EVENT_1');
      if (CONFIG.TIKTOK_PIXEL_ID) window.ttq.track('Contact');
    }
  }
  window.saweeqsTrack = function (name) { try { send(name); } catch (e) {} };

  function watchInterest() {
    var shown = 0, last = Date.now(), timer;
    function fire() { if (interestSent) return; interestSent = true; clearInterval(timer); send("interested"); detach(); }
    function tick() {
      var now = Date.now();
      if (document.visibilityState === "visible") shown += now - last;
      last = now;
      if (shown >= INTEREST_MS) fire();
    }
    function onScroll() {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h > 0.3) fire();
    }
    function onClick(e) { if (e.target.closest && e.target.closest("a,button,summary,select,input")) fire(); }
    function detach() { removeEventListener("scroll", onScroll); document.removeEventListener("click", onClick, true); }
    timer = setInterval(tick, 1000);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
  }

  /* ---------- نافذة الموافقة ---------- */
  function banner() {
    if (document.getElementById("ads-consent")) return;
    var box = document.createElement("div");
    box.id = "ads-consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-live", "polite");
    box.setAttribute("aria-label", "إعدادات الإعلانات");
    box.style.cssText = "position:fixed;inset-inline:12px;bottom:12px;z-index:2147483000;max-width:560px;margin-inline:auto;background:#16261c;color:#fff;border:1.5px solid #d4a43a;border-radius:16px;padding:16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 15px/1.8 'IBM Plex Sans Arabic',Tahoma,sans-serif;direction:rtl;text-align:right";
    box.innerHTML =
      '<p style="margin:0 0 12px">تسمح لنا باستخدام أدوات ميتا وسناب وتيك توك عشان تظهر لك إعلانات سويق لاحقًا؟ تقدر تتصفح وتطلب حجز سواء وافقت أو رفضت. <a href="/privacy" style="color:#d4a43a">الخصوصية</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" data-c="granted" style="flex:1 1 auto;min-height:46px;border-radius:999px;border:2px solid #d4a43a;background:#d4a43a;color:#1a1405;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer">السماح بالتتبّع الإعلاني</button>' +
      '<button type="button" data-c="denied" style="flex:1 1 auto;min-height:46px;border-radius:999px;border:2px solid #d4a43a;background:transparent;color:#d4a43a;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer">الرفض</button>' +
      '</div>';
    box.addEventListener("click", function (e) {
      var c = e.target.getAttribute && e.target.getAttribute("data-c");
      if (!c) return;
      var before = getChoice();
      setChoice(c);
      box.remove();
      if (c === "granted") { loadPixels(); }               // تُسجّل زيارة الصفحة الحالية فورًا
      else if (before === "granted" && loaded) {          // سحب الموافقة: إيقاف أي إرسال لاحق
        try { window.fbq && window.fbq('consent', 'revoke'); } catch (e2) {}
        location.reload();
      }
    });
    document.body.appendChild(box);
  }

  function init() {
    var links = document.querySelectorAll("[data-consent-open]");
    for (var i = 0; i < links.length; i++) {
      if (!enabled) continue;
      links[i].hidden = false;
      links[i].addEventListener("click", function (e) { e.preventDefault(); banner(); });
    }
    if (!enabled) return;                 // لا معرّفات = لا نافذة ولا تحميل
    var c = getChoice();
    if (c === "granted") loadPixels();
    else if (c !== "denied") banner();    // تجاهل النافذة = لا تحميل
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
