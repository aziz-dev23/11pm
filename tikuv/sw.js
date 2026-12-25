/* Internetsiz ochilishi uchun: sayt fayllari saqlanadi, ma'lumot (/api/) hech qachon keshga tushmaydi */
const NOM = 'tikuv-3', FAYL = ['./', 'index.html', 'css/uslub.css', 'manifest.webmanifest', 'belgi.svg', 'shrift/manrope.ttf'].concat(['matn', 'hisob', 'qr', 'tizim', 'namuna', 'rasm', 'aloqa', 'ilova', 'crm', 'sex', 'yozuv', 'ombor', 'odam', 'topish', 'tartib', 'sozlama', 'boshla'].map(f => 'js/' + f + '.js'), ['galtak', 'mashina', 'mato', 'rulon', 'k-futbolka', 'k-polo', 'k-hudi', 'k-svitshot', 'k-shim', 'k-jilet', 'k-xalat', 'k-fartuk', 'k-koylak', 'k-sumka'].map(f => 'surat/' + f + '.webp'));
self.addEventListener('install', e => { e.waitUntil(caches.open(NOM).then(c => c.addAll(FAYL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NOM && n.indexOf('tikuv') === 0).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') === 0 || u.pathname.indexOf('/buyurtma/') >= 0) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const n = r.clone(); caches.open(NOM).then(c => c.put(e.request, n)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
