/* Nagrik Saathi — offline helper (like The Mystic Prragati's). Makes the installed app open even
   without internet. Pages and files always come fresh from the internet first; the saved
   copy is used only when there is no internet. Change V to clear old saved copies. */
var V = "ns-v1";
var CORE = ["/", "/manifest.webmanifest", "/assets/site.css", "/assets/app.js", "/assets/img/icon-192.png", "/install-help.js"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(function (hit) {
      return hit || (r.mode === "navigate" ? caches.match("/") : undefined) || Response.error();
    });
  }));
});
