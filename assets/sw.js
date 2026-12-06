/* Nagrik Saathi — offline helper (like The Mystic Prragati's). Makes the installed app open even
   without internet. Pages and files always come fresh from the internet first; the saved
   copy is used only when there is no internet.
   Once the app is installed (or the install help is opened), every page listed in
   /sitemap.xml is saved on the phone, so the whole site opens without internet.
   Visitors who only browse do not download everything. Change V to clear old saved copies. */
var V = "ns-v2";
var CORE = ["/", "/manifest.webmanifest", "/assets/site.css", "/assets/app.js", "/assets/img/icon-192.png", "/install-help.js"];
var DONE = "/__all-pages-saved__";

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

/* Save every page from the sitemap (4 at a time), once per version. */
function saveAllPages() {
  return caches.open(V).then(function (c) {
    return c.match(DONE).then(function (done) {
      if (done) return;
      return fetch("/sitemap.xml", { cache: "no-cache" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (x) {
        var urls = [];
        x.replace(/<loc>\s*([^<\s]+)\s*<\/loc>/g, function (_, u) {
          try { var p = new URL(u); if (p.origin === location.origin && urls.indexOf(p.pathname) < 0) urls.push(p.pathname); } catch (e) {}
        });
        var i = 0;
        function next() {
          if (i >= urls.length) return Promise.resolve();
          var u = urls[i++];
          return c.match(u).then(function (hit) {
            if (hit) return;
            return fetch(u, { cache: "no-cache" }).then(function (res) {
              if (!res.ok) return;
              return res.blob().then(function (body) {
                var clean = new Response(body, { status: 200, headers: res.headers });
                var jobs = [c.put(u, clean.clone())];
                var fu = new URL(res.url).pathname;
                if (fu !== u) jobs.push(c.put(fu, clean.clone()));
                return Promise.all(jobs);
              });
            });
          }).catch(function () {}).then(next);
        }
        return Promise.all([next(), next(), next(), next()]).then(function () {
          if (urls.length) return c.put(DONE, new Response("1"));
        });
      });
    });
  }).catch(function () {});
}
self.addEventListener("message", function (e) {
  if (e.data === "save-all-pages") e.waitUntil(saveAllPages());
});

/* The same page can be asked for as /a.html, /a or /a/ — try all of them when offline. */
function variants(path) {
  var v = [path];
  if (/\.html$/.test(path)) {
    var b = path.replace(/\.html$/, "");
    v.push(b, b + "/");
    if (/\/index$/.test(b)) v.push(b.replace(/index$/, ""));
  } else if (/\/$/.test(path)) {
    v.push(path + "index.html");
    if (path.length > 1) v.push(path.slice(0, -1), path.slice(0, -1) + ".html");
  } else {
    v.push(path + ".html", path + "/");
  }
  return v;
}
function fromSaved(r) {
  var u = new URL(r.url);
  return caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(function (hit) {
    if (hit || r.mode !== "navigate") return hit;
    var list = variants(u.pathname), k = 0;
    function tryNext() {
      if (k >= list.length) return caches.match("/");
      return caches.match(list[k++], { ignoreSearch: true }).then(function (h) { return h || tryNext(); });
    }
    return tryNext();
  });
}

self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && res.type === "basic" && !res.redirected) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return fromSaved(r).then(function (hit) { return hit || Response.error(); });
  }));
});
