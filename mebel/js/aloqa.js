/* Aloqa: hodisalarni saqlash va yuborish. Uch holat:
   'namuna' — serversiz, hammasi shu telefonda; 'server' — PIN bilan, internet uzilsa navbatda turadi; 'mijoz' — faqat ko'rish */
'use strict';
var Aloqa = (function () {
  var A = { rejim: null, men: null, H: null, navbat: [], holat: 'tayyor', ozgar: function () {} }, jurnal = [], tasdiq = null, oxir = 0, davr = '', es = null, oqiyapti = null, qayta = false;
  function ol(k) { try { return JSON.parse(localStorage.getItem('mt.' + k)); } catch (e) { return null; } }
  function qoy(k, v) { try { if (v == null) localStorage.removeItem('mt.' + k); else localStorage.setItem('mt.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function bugun() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function yangiId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function so(y, o) { o = o || {}; var h = { 'X-Mebel': '1' }; if (o.tana) h['Content-Type'] = 'application/json'; return fetch(y, { method: o.tana ? 'POST' : 'GET', headers: h, body: o.tana ? JSON.stringify(o.tana) : undefined, credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); }); }

  function saqla() { if (A.rejim === 'namuna') { if (!qoy('jurnal', jurnal)) { qoy('jurnal', jurnal.filter(function (h) { return h.t !== 'rasm'; })); return false; } } else if (A.rejim === 'server') { qoy('navbat', A.navbat); qoy('kesh', { men: A.men, oxir: oxir, davr: davr, a: jurnal.filter(function (h) { return h.t !== 'rasm'; }) }); } return true; }
  function quyil() { // tasdiqlangan holat ustiga hali yuborilmaganlari
    if (A.navbat.length) { A.H = JSON.parse(JSON.stringify(tasdiq)); A.navbat.forEach(function (h) { Tizim.qolla(A.H, JSON.parse(JSON.stringify(h))); }); } else A.H = tasdiq;
  }
  function holat(x) { A.holat = x; A.ozgar('holat'); }

  // yangi hodisa: avval shu yerda tekshiriladi, keyin yuboriladi
  A.yoz = function (h) {
    h.id = h.id || yangiId(); h.kun = h.kun || bugun(); h.kim = A.men ? A.men.u : 'ega';
    if (A.rejim === 'mijoz') return { xato: 'ruxsat' };
    if (A.rejim === 'server' && A.H === tasdiq) A.H = JSON.parse(JSON.stringify(tasdiq));
    var r = Tizim.qolla(A.H, JSON.parse(JSON.stringify(h))); if (r.xato) return r;
    if (A.rejim === 'namuna') { jurnal.push(h); if (!saqla()) r.toldi = true; } else { A.navbat.push(h); saqla(); yubor(); }
    A.ozgar(); r.id = h.id; return r;
  };
  var ketyapti = false;
  function yubor() {
    if (ketyapti || !A.navbat.length) return; ketyapti = true; holat('yuborilmoqda'); var qism = A.navbat.slice(0, 40);
    so('/api/hodisa', { tana: { a: qism } }).then(function (r) {
      ketyapti = false; if (r._kod === 401) return chiqarildi(); if (!r.a) throw 0; var rad = r.a.filter(function (x) { return x.xato; }), id = {}; qism.forEach(function (h) { id[h.id] = 1; });
      return oqi().then(function () { A.navbat = A.navbat.filter(function (h) { return !id[h.id]; }); saqla(); quyil(); holat(A.navbat.length ? 'yuborilmoqda' : 'tayyor'); A.ozgar(); if (rad.length) A.ozgar('rad', rad[0].xato); if (A.navbat.length) yubor(); });
    }).catch(function () { ketyapti = false; holat('uzildi'); setTimeout(yubor, 4000); });
  }
  function oqi() {
    if (oqiyapti) { qayta = true; return oqiyapti; }
    oqiyapti = so('/api/hodisa?dan=' + oxir + '&davr=' + encodeURIComponent(davr)).then(function (r) {
      oqiyapti = null; if (r._kod === 401) { chiqarildi(); return; } if (r.boshidan) { jurnal = []; tasdiq = Tizim.ozod(); } r.a.forEach(function (h) { jurnal.push(h); Tizim.qolla(tasdiq, JSON.parse(JSON.stringify(h))); }); oxir = r.oxir; davr = r.davr;
      quyil(); saqla(); if (A.holat === 'uzildi') { A.holat = 'tayyor'; } A.ozgar(); if (qayta) { qayta = false; return oqi(); }
    }, function (e) { oqiyapti = null; holat('uzildi'); throw e; }); return oqiyapti;
  }
  function tingla() { if (es) es.close(); es = new EventSource('/api/oqim'); es.onmessage = function () { oqi().catch(function () {}); }; es.onopen = function () { oqi().then(yubor).catch(function () {}); }; es.onerror = function () { holat('uzildi'); }; }
  function chiqarildi() { if (es) es.close(); es = null; qoy('kesh', null); A.men = null; A.ozgar('kir'); }
  function kirdi(m) { A.men = m; A.rejim = 'server'; var k = ol('kesh'); if (k && k.men && k.men.u === m.u && k.men.rol === m.rol) { jurnal = []; } oxir = 0; davr = ''; tasdiq = Tizim.ozod(); A.navbat = k && k.men && k.men.u === m.u ? ol('navbat') || [] : []; quyil(); return oqi().then(function () { tingla(); yubor(); }); }

  A.boshla = function () {
    var m = /[#&]m=([^&]+)/.exec(location.hash), l = /[#&]z=([\w-]+)&k=(\w+)/.exec(location.hash);
    if (m) { try { var d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))).replace(/[<>]/g, '').replace(/\\u00(3c|3e)/gi, '')); // begona havolada HTML bo'lmasin
      A.rejim = 'mijoz'; A.H = Tizim.yigish(d, true); A.ozgar('tayyor'); return; } catch (e) { A.H = null; A.ozgar('yoq'); return; } }
    if (window.NAMUNA || location.protocol === 'file:' || /[?&]namuna/.test(location.search)) return A.namuna();
    so('/api/holat').then(function (h) {
      if (!h.server) throw 0;
      if (l) { var yangila = function () { return so('/api/mijoz?z=' + l[1] + '&k=' + l[2]).then(function (r) { A.rejim = 'mijoz'; if (!r.a) { A.ozgar('yoq'); return; } A.H = Tizim.yigish(r.a, true); A.ozgar('tayyor'); }); }; setInterval(function () { yangila().catch(function () {}); }, 30000); return yangila(); }
      A.sozlangan = h.sozlangan; A.server = true; if (h.men) return kirdi(h.men).then(function () { A.ozgar('tayyor'); }); A.ozgar('kir');
    }).catch(function () {
      var k = ol('kesh'); if (!k || !k.men) return A.server ? A.ozgar('kir') : A.namuna(); // internet yo'q: oxirgi holat ochiladi, yozuvlar navbatda turadi
      A.rejim = 'server'; A.men = k.men; jurnal = k.a; oxir = 0; davr = ''; tasdiq = Tizim.yigish(k.a); A.navbat = ol('navbat') || []; quyil(); A.holat = 'uzildi'; tingla(); A.ozgar('tayyor');
    });
  };
  A.namuna = function (yangidan) { A.rejim = 'namuna'; qoy('namuna', 1); jurnal = yangidan ? null : ol('jurnal'); if (jurnal && ol('nver') !== '3:' + bugun() && !jurnal.some(function (h) { return h.id[0] === 'h'; })) jurnal = null; qoy('nver', '3:' + bugun()); // namuna yangilangan, odam o'zi yozmagan bo'lsa almashtiriladi
    if (!jurnal || !jurnal.length) { jurnal = Tizim.namuna(bugun()); saqla(); } A.H = Tizim.yigish(JSON.parse(JSON.stringify(jurnal))); A.men = A.men || { u: 'ega', rol: 'ega', ism: '' }; A.ozgar('tayyor'); };
  A.boshidan = function () { qoy('namuna', null); qoy('jurnal', null); };
  A.kir = function (pin) { return so('/api/kir', { tana: { pin: pin } }).then(function (r) { if (r.men) return kirdi(r.men).then(function () { return r; }); return r; }); };
  A.birinchi = function (kod, pin, ism, namuna) { return so('/api/boshla', { tana: { kod: kod, pin: pin, ism: ism } }).then(function (r) { if (!r.men) return r; var a = namuna ? so('/api/hodisa', { tana: { a: Tizim.namuna(bugun()) } }) : Promise.resolve(); return a.then(function () { return kirdi(r.men); }).then(function () { return r; }); }); };
  A.chiq = function () { so('/api/chiq', { tana: {} }).catch(function () {}); qoy('navbat', null); chiqarildi(); };
  A.so = so; A.bugun = bugun; A.yangiId = yangiId; A.ol = ol; A.qoy = qoy;
  A.jurnal = function () { return jurnal; };
  A.tikla = function (a) { jurnal = a; saqla(); A.H = Tizim.yigish(JSON.parse(JSON.stringify(a))); A.ozgar(); };
  // havola: zakazning o'zi havola ichida, tannarxsiz
  A.havola = function (z) {
    if (A.rejim === 'server') return so('/api/havola?z=' + z.id).then(function (r) { return location.origin + location.pathname + '#z=' + z.id + '&k=' + r.k; });
    var a = [{ id: z.id, t: 'zakaz', kun: z.tarix[0].kun, ism: z.ism, tur: z.tur, p: z.p, muddat: z.muddat, n: { jami: z.n.jami, avans: z.n.avans, usta: 0 } }], t = Tizim.tolangan(A.H, z); if (t) a.push({ id: 't', t: 'tolov', kun: bugun(), z: z.id, s: t });
    z.tarix.slice(1).forEach(function (x, i) { a.push(x.b === 1 ? { id: 'k', t: 'kesish', kun: x.kun, zz: [z.id], list: {}, yangi: [], olindi: [], ulush: {} } : { id: 'o' + i, t: 'oldinga', kun: x.kun, z: z.id, b: x.b }); });
    if (z.bosqich >= 4) a[0].kuryer = 'k'; return Promise.resolve(location.href.split('#')[0].split('?')[0] + '#m=' + btoa(unescape(encodeURIComponent(JSON.stringify(a)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
  };
  window.addEventListener('online', function () { if (A.rejim === 'server') oqi().then(yubor).catch(function () {}); });
  return A;
})();
