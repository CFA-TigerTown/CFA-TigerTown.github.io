/* Offline support. Bump VERSION after you change any file. */
var VERSION = 'tt-evals-v301';
var SHELL = ['./', 'index.html', 'app.js', 'training.js', 'setups.js', 'sched.js', 'admin.js', 'opsrep.js', 'ssdash.js', 'qiv.js', 'dtbk.js', 'install.js', 'learn.js', 'rewards.js', 'resources.js', 'org.js', 'config.js', 'manifest.webmanifest', 'manifest-shop.webmanifest',
  'vendor/jspdf.umd.min.js', 'vendor/jspdf.plugin.autotable.min.js',
  'ex/floor-aisle.jpg', 'ex/floor-cooler.jpg', 'ex/floor-freezer.jpg', 'ex/wedger.jpg', 'ex/slicer.jpg',
  'fonts/archivo.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // sync calls go straight to Google
  if (/\.mp4$/i.test(url.pathname)) return; // videos stream straight from the site (range requests)
  var fresh = req.mode === 'navigate' || /\/(index\.html|app\.js|training\.js|setups\.js|admin\.js|opsrep\.js|ssdash\.js|install\.js|learn\.js|rewards\.js|resources\.js|org\.js|config\.js)?$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(url.href, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(req.mode === 'navigate' ? 'index.html' : url.pathname.split('/').pop(), copy); });
      return r;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (m) { return m || fetch(req); }));
});

/* Schedule alerts (Dec 29 2026). The push has no text, so show a short alert and open the Schedule tab. */
self.addEventListener('push', function (e) {
  var t = 'TigerTown schedule', b = 'There is an update to the schedule or your requests. Tap to see it.';
  try { if (e.data) { var d = e.data.json(); t = d.title || t; b = d.body || b; } } catch (x) { }
  e.waitUntil(self.registration.showNotification(t, { body: b, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'tt-sched', renotify: true, data: { url: './#sched' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './#sched';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
