/* Internetsiz ochilishi uchun: sayt fayllari saqlanadi, ma'lumot (/api/) hech qachon keshga tushmaydi */
var NOM = 'mebel-5', FAYL = ['./', 'index.html', 'css/uslub.css', 'manifest.webmanifest', 'belgi.svg', 'shrift/manrope.ttf'].concat(['narx', 'raskroy', 'hisob', 'tizim', 'matn', 'tekshiruv', 'tekstura', 'korinish', 'chizma', 'aloqa', 'ilova', 'zakaz', 'bolimlar', 'panel', 'sklad', 'odam', 'pul', 'boshla'].map(function (f) { return 'js/' + f + '.js'; }));
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NOM).then(function (c) { return c.addAll(FAYL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== NOM && n.indexOf('mebel') === 0; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') === 0) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var n = r.clone(); caches.open(NOM).then(function (c) { c.put(e.request, n); }); } return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
