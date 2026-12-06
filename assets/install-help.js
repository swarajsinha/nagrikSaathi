/* Infinity Digital — "Install as an app" help (shared by all Infinity Digital websites).
   - Catches the browser's install offer, so one tap can install where the browser allows it.
   - Always explains Google Play Protect's message and offers the no-message way
     (Chrome ⋮ → Add to Home screen → Create shortcut).
   - Shows simple steps on iPhone/iPad and laptops.
   Use:  <script src="/install-help.js" data-app="हिंदी नाम|English name" defer></script>  (or load it from the site's own JS)
         then call  IDInstall.open()  from any install button; IDInstall.open(evt) also accepts an
         install event the site caught itself.
   Styles are set from JavaScript (no inline <style>), so strict Content-Security-Policy is fine.
   To switch install buttons off later (when the Play Store app is ready): set ON = false. */
(function () {
  "use strict";
  if (window.IDInstall) return;
  var ON = true;
  var me = document.currentScript;
  var cfg = (me && me.dataset) || {};
  var dp = null, box = null;

  function fire() { try { document.dispatchEvent(new Event("id-install-change")); } catch (e) {} }
  try {
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); dp = e; fire(); });
    window.addEventListener("appinstalled", function () { dp = null; close(); fire(); });
  } catch (e) {}

  function standalone() {
    try {
      return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        navigator.standalone === true || /[?&]src=app/.test(location.search) ||
        document.documentElement.classList.contains("app") || document.documentElement.classList.contains("is-app");
    } catch (e) { return false; }
  }
  function platform() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    if (/Android/i.test(ua)) return "android";
    return "other";
  }
  function hi() { return /^hi/i.test(document.documentElement.lang || ""); }
  function appName() {
    if (cfg.app) { var a = cfg.app.split("|"); return (hi() ? a[0] : a[1] || a[0]).trim(); }
    var m = document.querySelector('meta[name="application-name"],meta[name="apple-mobile-web-app-title"]');
    return (m && m.content) || "";
  }
  function color() {
    if (cfg.color) return cfg.color;
    var m = document.querySelector('meta[name="theme-color"]');
    var c = m && m.content;
    return c && !/^#?f{3,6}$/i.test(c.replace("#", "")) ? c : "#1f3a5f";
  }

  var TX = {
    title: ["📲 ऐप की तरह इंस्टॉल करें", "📲 Install as an app"],
    why: ["होम स्क्रीन पर {n} का आइकन बनेगा और एक टैप में खुलेगी। कोई डाउनलोड फ़ाइल नहीं, कोई लॉगिन नहीं, पूरी तरह फ़्री।",
      "Put {n} on your home screen as an icon that opens in one tap. No download file, no login, completely free."],
    off: ["📶 इंस्टॉल करने के बाद बिना इंटरनेट भी चलेगी: एक बार खोले गए पेज बाद में बिना इंटरनेट के भी खुलेंगे।",
      "📶 Works even without internet once installed: pages you have opened before will open later without internet too."],
    now: ["अभी इंस्टॉल करें", "Install now"],
    and: [["Chrome में ऊपर दाईं ओर ⋮ (तीन बिंदु) दबाएँ।", "\"Install app / ऐप इंस्टॉल करें\" या \"Add to Home screen / होम स्क्रीन पर जोड़ें\" दबाएँ।", "\"इंस्टॉल\" दबाएँ। होम स्क्रीन पर आइकन आ जाएगा।"],
      ["In Chrome, tap ⋮ (three dots) at the top right.", "Tap \"Install app\" or \"Add to Home screen\".", "Tap \"Install\". The icon appears on your home screen."]],
    ios: [["Safari में नीचे शेयर बटन (⬆️ वाला चौकोर) दबाएँ।", "नीचे स्क्रॉल करके \"Add to Home Screen / होम स्क्रीन पर जोड़ें\" दबाएँ।", "ऊपर \"Add / जोड़ें\" दबाएँ। आइकन आ जाएगा।"],
      ["In Safari, tap the Share button (square with ⬆️).", "Scroll down and tap \"Add to Home Screen\".", "Tap \"Add\". The icon appears on your home screen."]],
    pc: [["Chrome या Edge में ऊपर पता-पट्टी के दाईं ओर ⊕ (इंस्टॉल) आइकन दबाएँ।", "या मेनू ⋮ → \"Install / इंस्टॉल\" चुनें।"],
      ["In Chrome or Edge, click the ⊕ (install) icon at the right of the address bar.", "Or open the menu ⋮ → \"Install\"."]],
    ppT: ["अगर \"Play Protect\" का संदेश आए", "If a \"Play Protect\" message appears"],
    pp1: ["यह Google की अपनी आम जाँच है, क्योंकि यह ऐप Play Store से नहीं आया। इसमें कोई ख़तरा या वायरस नहीं है। \"More details / और जानकारी\" → \"Install anyway / फिर भी इंस्टॉल करें\" दबा दें।",
      "This is Google's routine check, because the app did not come from the Play Store. There is no risk or virus. Tap \"More details\" → \"Install anyway\"."],
    pp2: ["या बिना किसी संदेश वाला आसान तरीका: Chrome में ⋮ → \"Add to Home screen / होम स्क्रीन पर जोड़ें\" → \"Create shortcut / शॉर्टकट बनाएँ\" → \"Add / जोड़ें\"। आइकन बन जाएगा। (Samsung Internet नहीं, Chrome इस्तेमाल करें।)",
      "Or the easy no-message way: in Chrome tap ⋮ → \"Add to Home screen\" → \"Create shortcut\" → \"Add\". The icon appears. (Use Chrome, not Samsung Internet.)"],
    ok: ["ठीक है", "OK"],
    close: ["बंद करें", "Close"]
  };
  function t(k) { return TX[k][hi() ? 0 : 1]; }

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) for (var k in css) e.style[k] = css[k];
    if (text != null) e.textContent = text;
    return e;
  }
  function close() {
    if (box && box.parentNode) box.parentNode.removeChild(box);
    box = null;
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) { if (e.key === "Escape") close(); }

  function open(e) {
    if (!ON) return;
    if (e && typeof e.prompt === "function") dp = e;
    try { document.dispatchEvent(new Event("id-install-open")); } catch (x) {}
    close();
    var c = color(), p = platform(), n = appName() || (hi() ? "इस वेबसाइट" : "this website");
    box = el("div", { position: "fixed", top: "0", left: "0", right: "0", bottom: "0", zIndex: "2147483000", background: "rgba(0,0,0,.55)", display: "flex",
      alignItems: "flex-end", justifyContent: "center", padding: "12px", boxSizing: "border-box" });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    var card = el("div", { background: "#fff", color: "#222", width: "100%", maxWidth: "460px", maxHeight: "88vh", overflowY: "auto",
      borderRadius: "18px", padding: "20px 18px 16px", boxSizing: "border-box", boxShadow: "0 10px 40px rgba(0,0,0,.3)",
      font: "16px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Devanagari',sans-serif", textAlign: "left" });
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-label", t("title"));
    var x = el("button", { float: "right", border: "0", background: "transparent", fontSize: "22px", lineHeight: "1", cursor: "pointer", color: "#555", padding: "2px 6px" }, "✕");
    x.type = "button"; x.setAttribute("aria-label", t("close")); x.addEventListener("click", close);
    card.appendChild(x);
    card.appendChild(el("h3", { margin: "0 0 8px", fontSize: "19px", color: c }, t("title")));
    card.appendChild(el("p", { margin: "0 0 10px", color: "#444", fontSize: "15px" }, t("why").replace("{n}", n)));
    card.appendChild(el("p", { margin: "0 0 14px", color: "#0f5132", background: "#e8f6ee", border: "1px solid #b7e1c8",
      borderRadius: "10px", padding: "9px 11px", fontSize: "14.5px", fontWeight: "600" }, t("off")));

    if (dp) {
      var b = el("button", { display: "block", width: "100%", border: "0", borderRadius: "12px", background: c, color: "#fff",
        fontSize: "17px", fontWeight: "700", padding: "13px", cursor: "pointer", margin: "0 0 14px" }, t("now"));
      b.type = "button";
      b.addEventListener("click", function () {
        var d = dp; dp = null; close();
        try { d.prompt(); d.userChoice.then(fire, fire); } catch (e) { fire(); }
      });
      card.appendChild(b);
    } else {
      var steps = p === "ios" ? TX.ios : (p === "android" ? TX.and : TX.pc);
      var ol = el("ol", { margin: "0 0 14px", paddingLeft: "22px", color: "#222", listStyle: "decimal" });
      steps[hi() ? 0 : 1].forEach(function (s) { ol.appendChild(el("li", { margin: "0 0 6px", color: "#222" }, s)); });
      card.appendChild(ol);
    }
    if (p !== "ios") {
      var pp = el("div", { background: "#fff8e6", border: "1px solid #f0d58a", borderRadius: "12px", padding: "12px 13px", margin: "0 0 14px", fontSize: "14.5px" });
      pp.appendChild(el("b", { display: "block", margin: "0 0 6px", color: "#6b4d00" }, "🛡️ " + t("ppT")));
      pp.appendChild(el("p", { margin: "0 0 8px", color: "#3a3a3a" }, t("pp1")));
      pp.appendChild(el("p", { margin: "0", color: "#3a3a3a" }, t("pp2")));
      card.appendChild(pp);
    }
    var ok = el("button", { display: "block", width: "100%", border: "1px solid " + c, borderRadius: "12px", background: "#fff", color: c,
      fontSize: "16px", fontWeight: "600", padding: "11px", cursor: "pointer" }, t("ok"));
    ok.type = "button"; ok.addEventListener("click", close);
    card.appendChild(ok);
    box.appendChild(card);
    document.body.appendChild(box);
    document.addEventListener("keydown", onKey);
    try { ok.focus(); } catch (e) {}
  }

  /* Optional top bar (data-bar="1"), for sites that have no bar of their own. ✕ hides it for good. */
  function bar() {
    try {
      if (cfg.bar !== "1" || !ON || standalone() || document.getElementById("iabar")) return;
      try { if (localStorage.getItem("ia_bar_x") === "1") return; } catch (e) {}
      var c = color();
      var b = el("div", { display: "flex", alignItems: "center", gap: "10px", background: c, color: "#fff", padding: "8px 12px",
        font: "600 14px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Devanagari',sans-serif", position: "relative", zIndex: "50" });
      b.id = "iabar";
      var tx = el("span", { flex: "1", minWidth: "0" });
      var ib = el("button", { border: "0", borderRadius: "999px", background: "#fff", color: c, font: "700 14px system-ui,sans-serif",
        padding: "7px 14px", cursor: "pointer", flex: "none" });
      var xb = el("button", { border: "0", background: "transparent", color: "#fff", fontSize: "18px", cursor: "pointer", padding: "2px 6px", flex: "none" }, "✕");
      ib.type = xb.type = "button";
      function txt() {
        tx.textContent = hi() ? "📲 इसे ऐप की तरह फ़ोन में रखें, इंस्टॉल करने पर बिना इंटरनेट भी चलेगी" : "📲 Keep it on your phone like an app: once installed, it works even without internet";
        ib.textContent = hi() ? "इंस्टॉल" : "Install";
        xb.setAttribute("aria-label", hi() ? "बंद करें" : "Close");
      }
      txt();
      ib.addEventListener("click", function () { open(); });
      xb.addEventListener("click", function () { try { localStorage.setItem("ia_bar_x", "1"); } catch (e) {} if (b.parentNode) b.parentNode.removeChild(b); });
      b.appendChild(tx); b.appendChild(ib); b.appendChild(xb);
      var h = cfg.barPos === "top" ? null : document.querySelector("body > header, header");
      if (h && h.parentNode) h.parentNode.insertBefore(b, h.nextSibling); else document.body.insertBefore(b, document.body.firstChild);
      try { new MutationObserver(txt).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
      window.addEventListener("appinstalled", function () { if (b.parentNode) b.parentNode.removeChild(b); });
    } catch (e) {}
  }
  function barWhenReady() {
    if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") && !dp) return;
    if (document.body) bar(); else document.addEventListener("DOMContentLoaded", bar);
  }
  barWhenReady();
  try { window.addEventListener("beforeinstallprompt", function () { setTimeout(barWhenReady, 0); }); } catch (e) {}

  window.IDInstall = {
    open: open,
    close: close,
    on: function () { return ON && !standalone(); },
    canPrompt: function () { return !!dp; },
    standalone: standalone,
    platform: platform
  };
})();
