/* Tizim: hamma ish hodisalar jurnali orqali. Har hodisa hamma telefonda bir xil tartibda qo'llanadi va bir xil natija beradi.
   Pul faqat kassa yozuvi bilan o'zgaradi, material faqat xarid bilan kiradi va bosqich tugaganda chiqadi.
   Hodisa: {id, t: tur, kun, kim, ...}. Shart bajarilmasa {xato} qaytadi va holat o'zgarmaydi. */
'use strict';
var Tizim = (function () {
  var BITDI = 6; // 0 avans kutilmoqda/navbatda, 1 raskroy, 2 kromka va teshik, 3 yig'ish, 4 yetkazish, 5 o'rnatish, 6 topshirildi
  var FURN = Narx.royxat.filter(function (r) { return r.g === 'furnitura'; }).map(function (r) { return r.k; }), LIST = ['ldspOq', 'ldspDekor', 'ldsp10', 'hdf'];
  var SARF = { 1: { mat: LIST, xizmat: ['raskroy'] }, 2: { mat: ['kromka2', 'kromka04'], xizmat: ['kromkalash'] }, 3: { mat: ['mdf', 'oyna'].concat(FURN), xizmat: [] }, 5: { mat: ['stol', 'stolTosh', 'fartuk', 'fartukTosh', 'stik', 'burchakStik', 'plintus'], xizmat: ['teshik'] } };
  var _m = {};
  function yum(x) { return Math.round(x * 100) / 100; }
  function sum(a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); }
  function topish(a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function asos(k) { return k.split('|')[0]; }
  function kalit(k, rang) { return LIST.indexOf(k) >= 0 && k !== 'hdf' ? k + '|' + (rang || 'oq') : k; }
  function ozod() { return { soz: Narx.yangi(), zakaz: [], sklad: {}, qoldiq: [], kassa: [], nasiya: [], kafolat: [], xodim: [], boshi: 0,
    joylar: [{ id: 'sklad' }, { id: 'sex' }], joyda: {}, buyurtma: [], harakat: [], davomat: {}, minimal: {}, kamomad: 0 }; }
  function Z(H, id) { return topish(H.zakaz, id); }

  function model(H, z) {
    var k = JSON.stringify([z.tur, z.p, H.soz.list, H.soz.stolUzun, H.soz.narx]), c = _m[z.id]; if (c && c.k === k) return c.m;
    var m = Hisob.toliq(z.tur, z.p, H.soz); _m[z.id] = { k: k, m: m }; return m;
  }
  // zakazga kerakli material: kalit -> {q, bir, b}
  function reja(H, z) { var o = {}, n = model(H, z).narx; n.material.concat(n.furnitura).forEach(function (l) { var k = kalit(l.k, l.rang), x = o[k] || (o[k] = { q: 0, bir: l.bir, b: l.b, jami: 0 }); x.q = yum(x.q + l.q); x.jami += l.jami; }); return o; }
  function bosqichMat(H, z, b) { var r = reja(H, z), s = SARF[b]; if (!s) return []; return Object.keys(r).filter(function (k) { return s.mat.indexOf(asos(k)) >= 0; }).map(function (k) { return { k: k, q: r[k].q, b: r[k].b, bir: r[k].bir, jami: r[k].jami }; }); }

  /* ---------- pul ---------- */
  function kassa(H) { return H.boshi + sum(H.kassa, function (y) { return y.s; }); }
  function tolangan(H, z) { return sum(H.kassa, function (y) { return y.tur === 'tolov' && y.z === z.id ? y.s : 0; }); }
  function qarz(H, z) { return z.n.jami - tolangan(H, z); }
  function pulHolat(H, z) { // zakaz qancha qoldiradi: sarflangani haqiqiy narxda, qolgani rejada
    var r = reja(H, z), fakt = 0, qol = 0, k; for (k in z.sarf) fakt += z.sarf[k].s;
    for (k in r) if (!z.sarf[k] && !(z.kesildi && LIST.indexOf(asos(k)) >= 0)) qol += r[k].jami;
    var qosh = sum(H.kassa, function (y) { return y.tur === 'boshqa' && y.z === z.id ? -y.s : 0; }), kur = z.kuryer ? H.soz.kuryer : 0;
    return { jami: z.n.jami, tolandi: tolangan(H, z), qarz: qarz(H, z), fakt: fakt, qolgan: qol, qoshimcha: qosh, usta: z.n.usta, kuryer: kur, foyda: z.n.jami - z.n.usta - fakt - qol - qosh - kur };
  }
  function xodimHolat(H, id) {
    var x = topish(H.xodim, id), zs = H.zakaz.filter(function (z) { return !z.bekor && (x.rol === 'kuryer' ? z.kuryer === id : z.u === id); });
    var topdi = sum(zs, function (z) { return x.rol === 'kuryer' ? (z.bosqich >= 4 ? H.soz.kuryer : 0) : z.bosqich === BITDI ? z.n.usta : 0; }), oldi = -sum(H.kassa, function (y) { return y.tur === 'maosh' && y.u === id ? y.s : 0; });
    return { ish: zs.filter(function (z) { return x.rol === 'kuryer' ? z.bosqich < 4 : z.bosqich < BITDI; }), bitdi: zs.filter(function (z) { return x.rol === 'kuryer' ? z.bosqich >= 4 : z.bosqich === BITDI; }), topdi: topdi, oldi: oldi, hozir: Math.max(0, topdi - oldi), avans: Math.max(0, oldi - topdi), keyin: sum(zs, function (z) { return x.rol !== 'kuryer' && z.bosqich < BITDI ? z.n.usta : 0; }) };
  }
  function nasiyaJami(H) { return sum(H.nasiya, function (n) { return n.s - n.tolandi; }); }

  /* ---------- sklad ---------- */
  function bor(H, k) { return H.sklad[k] ? H.sklad[k].q : 0; }
  // Material qayerda turgani alohida: joyda[k] = {sklad: 4, sex: 2}. Yig'indisi har doim sklad[k].q ga teng
  function joyi(H, k, j) { return (H.joyda[k] && H.joyda[k][j]) || 0; }
  function joyQosh(H, k, j, q) { var x = H.joyda[k] || (H.joyda[k] = {}); x[j] = yum((x[j] || 0) + q); if (Math.abs(x[j]) < 0.005) delete x[j]; }
  // ishga chiqarish: avval sexdagidan, keyin asosiy skladdan, keyin boshqa joylardan. joylar — qayerdan olingani (qaytarish uchun)
  function chiqar(H, k, q, joylar) {
    var x = H.sklad[k], c = x.q > 0 ? Math.round(x.s * q / x.q) : 0, qol = q; x.q = yum(x.q - q); x.s -= c; if (x.q <= 0.001) { x.q = 0; c += x.s; x.s = 0; }
    ['sex', 'sklad'].concat(H.joylar.map(function (j) { return j.id; })).forEach(function (j) { var o = Math.min(qol, joyi(H, k, j)); if (o > 0.001) { joyQosh(H, k, j, -o); qol = yum(qol - o); if (joylar) joylar[j] = yum((joylar[j] || 0) + o); } }); return c;
  }
  function kirit(H, k, q, s, j) { var x = H.sklad[k] || (H.sklad[k] = { q: 0, s: 0 }); x.q = yum(x.q + q); x.s += s; joyQosh(H, k, topish(H.joylar, j) ? j : 'sklad', q); }
  function qaytar(H, k, y) { for (var j in y.joy) kirit(H, k, y.joy[j], 0, j); H.sklad[k].s += y.s; }
  function harakat(H, h, t, a, o) { if (!a.length) return; var x = { id: h.id, t: t, kun: h.kun, kim: h.kim || null, a: a }; for (var k in o || {}) x[k] = o[k]; H.harakat.push(x); if (H.harakat.length > 400) H.harakat.shift(); }
  function yolda(H, k) { return yum(sum(H.buyurtma, function (b) { return b.yopildi ? 0 : sum(b.a, function (l) { return l.k === k ? Math.max(0, l.q - l.keldi) : 0; }); })); }
  // muddati yaqin zakazga avval ajratiladi
  function kerak(H) {
    var qol = {}, k, o = {}; for (k in H.sklad) qol[k] = H.sklad[k].q;
    H.zakaz.filter(function (z) { return z.bosqich < BITDI && !z.bekor; }).sort(function (a, b) { return a.muddat - b.muddat; }).forEach(function (z) {
      for (var b = z.bosqich + 1; b <= 5; b++) bosqichMat(H, z, b).forEach(function (l) {
        if (z.sarf[l.k]) return; var x = o[l.k] || (o[l.k] = { band: 0, yetmaydi: 0, zakaz: [], b: l.b }), ol = Math.min(qol[l.k] || 0, l.q); x.band = yum(x.band + l.q); qol[l.k] = yum((qol[l.k] || 0) - ol);
        if (l.q - ol > 0.001) { x.yetmaydi = yum(x.yetmaydi + l.q - ol); x.zakaz.push(z.id); }
      });
    });
    for (k in H.minimal) { var m = H.minimal[k], bosh = qol[k] || 0; if (m > bosh + 0.001) { var y = o[k] || (o[k] = { band: 0, yetmaydi: 0, zakaz: [], b: (Narx.royxat.filter(function (r) { return r.k === asos(k); })[0] || {}).b }); y.zaxira = yum(m - bosh); y.yetmaydi = yum(y.yetmaydi + y.zaxira); } }
    return o;
  }
  function xaridRoyxati(H) { var kr = kerak(H), ym = function (k) { return yum(kr[k].yetmaydi - yolda(H, k)); }; // buyurtma berilgani ikkinchi marta so'ralmaydi
    return Object.keys(kr).filter(function (k) { return ym(k) > 0; }).map(function (k) { var q = kr[k].b === 'm2' ? ym(k) : Math.ceil(ym(k) - 1e-9), bir = H.soz.narx[asos(k)]; return { k: k, b: kr[k].b, q: q, bir: bir, jami: Math.round(q * bir), zakaz: kr[k].zakaz }; }).sort(function (a, b) { return b.jami - a.jami; }); }
  function yetadimi(H, z, b) { return bosqichMat(H, z, b).filter(function (l) { return bor(H, l.k) + 0.001 < l.q; }).map(function (l) { return { k: l.k, kerak: l.q, bor: bor(H, l.k), yetmaydi: yum(l.q - bor(H, l.k)), b: l.b }; }); }

  /* ---------- birga kesish va qoldiqdan kesish ----------
     Bir xil material va rangdagi hamma tanlangan zakaz detallari bitta raskroyda. Avval skladdagi bo'laklar sinab ko'riladi */
  function kesishReja(H, idlar, qoldiqdan) {
    var zs = idlar.map(function (id) { return Z(H, id); }), g = {}, L = H.soz.list, RNG = ['#E9D9C3', '#D5DBC8', '#D3DCE4', '#E8CFC4', '#DDD3E4', '#E6E0B8'];
    zs.forEach(function (z, zi) { model(H, z).raskroy.forEach(function (r) {
      var k = kalit(r.narx, r.rang), x = g[k] || (g[k] = { k: k, tekstura: r.tekstura, d: [], dd: {}, alohida: 0, yuza: {} }); x.alohida += r.r.soni; x.smeta = x.alohida;
      model(H, z).detallar.filter(function (d) { return d.mat === r.k; }).forEach(function (d) { var no = z.id + '#' + d.no; x.d.push({ no: no, cL: d.cL, cW: d.cW, q: d.q, bur: !r.tekstura }); x.dd[no] = { z: z.id, m: d.m, nom: d.nom, cL: d.cL, cW: d.cW, kr: d.kr, yoz: zs.length > 1 ? (zi + 1) + '-' + d.no : String(d.no), rang: zs.length > 1 ? RNG[zi % 6] : null }; x.yuza[z.id] = (x.yuza[z.id] || 0) + d.cL * d.cW * d.q; });
    }); });
    return Object.keys(g).map(function (k) {
      var x = g[k]; if (zs.length > 1) x.alohida = sum(zs, function (z) { return sum(model(H, z).raskroy, function (r) { return kalit(r.narx, r.rang) === k ? Math.min(r.r.soni, yolgiz(H, z, r).soni) : 0; }); }); // solishtirish halol bo'lsin: har zakaz yolg'iz kesilganda eng yaxshi natija
      var birga = Raskroy.hisob(x.d, L), sigmadi = birga.sigmadi, eng = { r: birga, olindi: [], bolak: [] }, i;
      if (birga.soni > x.smeta) eng = null;
      if (!eng) { // birga yomonroq chiqsa, har zakaz o'z listida qoladi
        var ls = []; zs.forEach(function (z) { model(H, z).raskroy.forEach(function (r) { if (kalit(r.narx, r.rang) === k) r.r.listlar.forEach(function (l) { ls.push({ joy: l.joy.map(function (p) { return { no: z.id + '#' + p.no, x: p.x, y: p.y, w: p.w, h: p.h, bur: p.bur }; }), qoldiq: l.qoldiq, chiqindi: l.chiqindi }); }); }); }); eng = { r: { list: L, listlar: ls, soni: ls.length }, olindi: [], bolak: [] };
      }
      if (qoldiqdan && !sigmadi.length) { // bo'lakka sig'ganini unga joylab, qolgani listga. Faqat list tejalsa qabul qilinadi
        var bl = H.qoldiq.filter(function (q) { return q.k === k; }).sort(function (a, b) { return a.w * a.h - b.w * b.h; }), qol = x.d.map(function (d) { return { no: d.no, cL: d.cL, cW: d.cW, q: d.q, bur: d.bur }; }), olindi = [], bolak = [];
        for (i = 0; i < bl.length && i < 12; i++) {
          var q = bl[i], j = toldir(qol, q, L.arra); if (!j.length) continue; olindi.push(q.id); bolak.push({ id: q.id, w: q.w, h: q.h, joy: j });
          j.forEach(function (p) { qol.forEach(function (d) { if (d.no === p.no) d.q--; }); }); qol = qol.filter(function (d) { return d.q > 0; });
          var r2 = qol.length ? Raskroy.hisob(qol, L) : { list: L, listlar: [], soni: 0 }; if (r2.soni < eng.r.soni) { eng = { r: r2, olindi: olindi.slice(), bolak: bolak.slice() }; }
        }
      }
      var yangi = []; eng.r.listlar.forEach(function (l) { l.qoldiq.forEach(function (q) { yangi.push({ w: q.w, h: q.h }); }); });
      return { k: k, soni: eng.r.soni, alohida: x.alohida, tejaldi: Math.max(0, x.alohida - eng.r.soni), r: eng.r, bolak: eng.bolak, olindi: eng.olindi, yangi: yangi, dd: x.dd, yuza: x.yuza, sigmadi: sigmadi, tekstura: x.tekstura };
    });
  }
  var _y = {};
  function yolgiz(H, z, r) { var k = z.id + r.k + JSON.stringify([z.p, H.soz.list]), c = _y[k]; if (!c) c = _y[k] = Raskroy.hisob(model(H, z).detallar.filter(function (d) { return d.mat === r.k; }).map(function (d) { return { no: d.no, cL: d.cL, cW: d.cW, q: d.q, bur: !r.tekstura }; }), H.soz.list); return c; }
  // bitta bo'lakka katta detaldan boshlab joylash (gilyotina, arra qalinligi bilan)
  function toldir(dona, q, arra) {
    var bosh = [{ x: 0, y: 0, w: q.w, h: q.h }], joy = [], a = []; dona.forEach(function (d) { for (var i = 0; i < d.q; i++) a.push(d); }); a.sort(function (x, y) { return y.cL * y.cW - x.cL * x.cW; });
    a.forEach(function (d) { var e = null, eb = Infinity; bosh.forEach(function (r, i) { [[d.cL, d.cW, false], [d.cW, d.cL, true]].forEach(function (o) { if (o[2] && !d.bur || o[0] > r.w || o[1] > r.h) return; var b = r.w * r.h - o[0] * o[1]; if (b < eb) { eb = b; e = [i, o]; } }); }); if (!e) return;
      var r = bosh.splice(e[0], 1)[0], w = e[1][0], h = e[1][1], rw = r.w - w - arra, rh = r.h - h - arra; joy.push({ no: d.no, x: r.x, y: r.y, w: w, h: h, bur: e[1][2] });
      if (rw < rh) { if (rh > 0) bosh.push({ x: r.x, y: r.y + h + arra, w: r.w, h: rh }); if (rw > 0) bosh.push({ x: r.x + w + arra, y: r.y, w: rw, h: h }); } else { if (rw > 0) bosh.push({ x: r.x + w + arra, y: r.y, w: rw, h: r.h }); if (rh > 0) bosh.push({ x: r.x, y: r.y + h + arra, w: w, h: rh }); } });
    return joy;
  }
  function kesishHodisa(H, idlar, qoldiqdan) {
    var K = kesishReja(H, idlar, qoldiqdan), h = { t: 'kesish', zz: idlar, list: {}, yangi: [], olindi: [], ulush: {}, tejaldi: 0 };
    K.forEach(function (x) { h.list[x.k] = x.soni; x.yangi.forEach(function (q) { if (asos(x.k) !== 'hdf') h.yangi.push({ k: x.k, w: q.w, h: q.h }); }); h.olindi = h.olindi.concat(x.olindi); var j = sum(idlar, function (id) { return x.yuza[id] || 0; }); h.ulush[x.k] = {}; idlar.forEach(function (id) { if (x.yuza[id]) h.ulush[x.k][id] = Math.round(1e6 * x.yuza[id] / j) / 1e6; }); h.tejaldi += Math.max(0, x.tejaldi); });
    return { h: h, K: K };
  }
  // bo'lib o'tgan raskroyni qayta ko'rish: o'sha zakazlar va o'shanda ishlatilgan bo'laklar bilan bir xil natija chiqadi
  function kesishKorish(H, z) {
    var g = z.kesildi && H.kesish && H.kesish[z.kesildi]; if (!g) return kesishReja(H, [z.id], false);
    return kesishReja({ soz: H.soz, zakaz: H.zakaz, qoldiq: g.olindi }, g.zz, g.olindi.length > 0);
  }
  // qaysi navbatdagi zakazlarni birga kessa list tejaladi
  function birgaTaklif(H) {
    var zs = H.zakaz.filter(function (z) { return z.bosqich === 0 && !z.bekor && (!z.n.jami || tolangan(H, z) > 0) && !model(H, z).sigmadi.length; }).sort(function (a, b) { return a.muddat - b.muddat; }).slice(0, 5); if (zs.length < 2) return null;
    var id = zs.map(function (z) { return z.id; }), K = kesishReja(H, id, true), tej = 0, list = 0; K.forEach(function (x) { list += Math.max(0, x.tejaldi); tej += Math.max(0, x.tejaldi) * H.soz.narx[asos(x.k)]; }); return list ? { zz: id, list: list, som: tej, K: K } : null;
  }

  /* ---------- vaqt: ustalar bandligi ---------- */
  function ishKun(H, z) { var M = model(H, z), n = M.tur === 'kupe' ? M.olcham.n * 1.6 : M.modullar.filter(function (m) { return m.tur !== 'xolod'; }).length * (M.tur === 'shkaf' ? 1.6 : 1); return Math.max(2, Math.ceil(n / (H.soz.kuniga || 2.5)) + (M.tur === 'kuxnya' ? 2 : 1)); }
  function dam(k) { return (k + 4) % 7 === 0; } // 1970-01-01 payshanba: yakshanba
  function qosh(k, n) { while (n > 0) { k++; if (!dam(k)) n--; } return k; }
  function band(H, bugun) {
    return H.xodim.filter(function (x) { return x.rol === 'usta' && !x.ketdi; }).map(function (x) {
      var k = bugun, a = H.zakaz.filter(function (z) { return z.u === x.id && z.bosqich < BITDI && !z.bekor; }).sort(function (p, q) { return (q.bosqich > 0) - (p.bosqich > 0) || p.muddat - q.muddat; }).map(function (z) { var n = Math.max(1, Math.ceil(ishKun(H, z) * (BITDI - z.bosqich) / BITDI)), b = k; k = qosh(k, n); return { z: z.id, bosh: b, oxir: k, kech: k > z.muddat }; });
      return { u: x.id, ish: a, bosh: k };
    });
  }
  // eng erta sana: eng bo'sh usta navbati + shu ish + materialga 1 kun
  function engErta(H, bugun, tur, p) { var n = ishKun(H, { id: '_yangi', tur: tur, p: p }), e = null; band(H, bugun).forEach(function (b) { var k = qosh(b.bosh, n + 1); if (!e || k < e.kun) e = { kun: k, u: b.u, ish: n }; }); return e || { kun: qosh(bugun, n + 1), u: null, ish: n }; }

  /* ---------- oy bo'yicha hisob ---------- */
  function oy(bugun, orqa) { var d = new Date(bugun * 864e5), y = d.getUTCFullYear(), m = d.getUTCMonth() - (orqa || 0); return { a: Date.UTC(y, m, 1) / 864e5, b: Date.UTC(y, m + 1, 1) / 864e5, m: ((m % 12) + 12) % 12, y: new Date(Date.UTC(y, m, 1)).getUTCFullYear() }; }
  function pulOy(H, o) { // oydagi kirim va chiqim, chiqim nimaga ketgani
    var r = { kirim: 0, chiqim: 0, tur: {}, boshi: H.boshi, yozuv: [] };
    H.kassa.forEach(function (y) { if (y.kun < o.a) { r.boshi += y.s; return; } if (y.kun >= o.b) return; r.yozuv.push(y); if (y.s > 0) r.kirim += y.s; else { r.chiqim -= y.s; var k = y.tur === 'boshqa' ? 'b:' + (y.kat || (y.nom === 'ijara' ? 'ijara' : y.nom === 'kafolat' ? 'kafolat' : 'boshqa')) : y.tur === 'nasiya' ? 'xarid' : y.tur; r.tur[k] = (r.tur[k] || 0) - y.s; } });
    r.oxiri = r.boshi + r.kirim - r.chiqim; return r;
  }
  function odamOy(H, id, o, bugun) { // bitta odamning oyi: kelgan kunlari, topshirgan ishlari, topgani va olgani
    var x = topish(H.xodim, id), d = H.davomat[id] || {}, r = { kun: 0, ishKuni: 0, bitdi: [], topdi: 0, oldi: 0, vaqtida: 0, shkaf: 0, kafolat: 0, dav: {} }, k, B = x.rol === 'kuryer' ? 4 : BITDI;
    for (k = Math.max(o.a, x.sana || 0); k < o.b && k <= bugun; k++) if (!dam(k)) r.ishKuni++;
    for (k in d) if (+k >= o.a && +k < o.b) { r.kun += d[k]; r.dav[k] = d[k]; }
    if (x.rol === 'usta' || x.rol === 'kuryer') H.zakaz.forEach(function (z) {
      if (z.bekor || (x.rol === 'kuryer' ? z.kuryer : z.u) !== id) return; var t = z.tarix.filter(function (q) { return q.b === B; })[0]; H.kafolat.forEach(function (q) { if (q.z === z.id && q.kun >= o.a && q.kun < o.b) r.kafolat++; });
      if (!t || t.kun < o.a || t.kun >= o.b) return; r.bitdi.push(z); r.topdi += x.rol === 'kuryer' ? H.soz.kuryer : z.n.usta; if (t.kun <= z.muddat) r.vaqtida++; r.shkaf += model(H, z).modullar.filter(function (m) { return m.tur !== 'xolod'; }).length;
    });
    H.kassa.forEach(function (y) { if (y.tur === 'maosh' && y.u === id && y.kun >= o.a && y.kun < o.b) r.oldi -= y.s; }); return r;
  }

  /* ---------- hodisalar ---------- */
  function pulYoz(H, h, y) { y.id = h.id; y.kun = h.kun; y.kim = h.kim || null; H.kassa.push(y); }
  var MAY = ['ism', 'rol', 'ketdi', 'tel', 'sana', 'ish'];
  function keldi(H, h) { var x = h.kim && topish(H.xodim, h.kim); if (!x) return; var d = H.davomat[x.id] || (H.davomat[x.id] = {}); if (d[h.kun] == null) d[h.kun] = 1; } // bosqich belgilagan odam o'sha kuni ishda bo'lgan
  var Q = {
    soz: function (H, h) { for (var k in h.soz) { if (k === 'narx') { var n = {}; for (var a in H.soz.narx) n[a] = H.soz.narx[a]; for (a in h.soz.narx) if (h.soz.narx[a] >= 0) n[a] = h.soz.narx[a]; H.soz.narx = n; } else H.soz[k] = h.soz[k]; } },
    boshi: function (H, h) { H.boshi = h.s || 0; },
    xodim: function (H, h) { var x = topish(H.xodim, h.u || h.id); if (x) { MAY.forEach(function (k) { if (h[k] != null) x[k] = h[k]; }); } else { x = { id: h.u || h.id }; MAY.forEach(function (k) { if (h[k] != null) x[k] = h[k]; }); H.xodim.push(x); } },
    zakaz: function (H, h) { if (Z(H, h.id)) return { xato: 'bor' }; H.zakaz.push({ id: h.id, no: H.zakaz.length + 1, ism: h.ism || '', tel: h.tel || '', manzil: h.manzil || '', tur: h.tur, p: h.p, n: h.n || { jami: 0, usta: 0, avans: 0 }, muddat: h.muddat, u: h.u || null, kuryer: h.kuryer || null, bosqich: 0, sarf: {}, yuk: {}, yolda: false, tarix: [{ b: 0, kun: h.kun }], rasm: [], zamer: h.zamer || null, izoh: h.izoh || '' }); },
    ozgar: function (H, h) {
      var z = Z(H, h.z); if (!z) return { xato: 'yoq' }; if ((h.p || h.tur) && z.bosqich > 0) return { xato: 'kesilgan' }; // summa to'langanidan kam bo'lmasligini ekran tekshiradi: ustada to'lovlar ko'rinmaydi, natija hammada bir xil bo'lishi kerak
      ['ism', 'tel', 'manzil', 'tur', 'p', 'n', 'muddat', 'u', 'kuryer', 'zamer', 'izoh'].forEach(function (k) { if (h[k] !== undefined) z[k] = h[k]; });
    },
    bekor: function (H, h) { var z = Z(H, h.z); if (!z || z.bosqich > 0) return { xato: 'kesilgan' }; var t = tolangan(H, z); if (t > 0) { pulYoz(H, h, { tur: 'tolov', z: z.id, s: -t }); } z.bekor = true; },
    tolov: function (H, h) { var z = Z(H, h.z); if (!z || z.bekor) return { xato: 'yoq' }; if (!(h.s > 0)) return { xato: 'nol' }; if (h.s > qarz(H, z)) return { xato: 'ortiq', qarz: qarz(H, z) }; pulYoz(H, h, { tur: 'tolov', z: z.id, s: h.s }); },
    boshqa: function (H, h) { if (!h.s) return { xato: 'nol' }; pulYoz(H, h, { tur: 'boshqa', nom: h.nom || '', kat: h.kat || null, s: h.s, z: h.z || null }); },
    maosh: function (H, h) { if (!(h.s > 0) || !topish(H.xodim, h.u)) return { xato: 'nol' }; pulYoz(H, h, { tur: 'maosh', u: h.u, s: -h.s }); },
    xarid: function (H, h) {
      var a = (h.a || []).filter(function (l) { return l.q > 0 && !(l.bir < 0); }); if (!a.length) return { xato: 'nol' }; var s = 0; a.forEach(function (l) { var x = Math.round(l.q * (l.bir || 0)); s += x; kirit(H, l.k, l.q, x, l.joy); });
      var by = h.b && topish(H.buyurtma, h.b); if (by) { a.forEach(function (l) { var q = l.q; by.a.forEach(function (m) { if (m.k !== l.k || !(q > 0)) return; m.keldi = yum(m.keldi + q); q = 0; }); }); if (h.yop || by.a.every(function (m) { return m.keldi + 0.001 >= m.q; })) by.yopildi = h.kun; }
      harakat(H, h, 'prixod', a.map(function (l) { return { k: l.k, q: l.q }; }), { ga: topish(H.joylar, a[0].joy) ? a[0].joy : 'sklad', kimdan: h.kimdan || '' });
      if (h.nasiya) H.nasiya.push({ id: h.id, kimdan: h.kimdan || '', s: s, tolandi: 0, kun: h.kun, muddat: h.muddat || null }); else pulYoz(H, h, { tur: 'xarid', s: -s, a: a.map(function (l) { return { k: l.k, q: l.q }; }) });
    },
    buyurtma: function (H, h) { var a = (h.a || []).filter(function (l) { return l.q > 0; }); if (!a.length) return { xato: 'nol' }; H.buyurtma.push({ id: h.id, no: H.buyurtma.length + 1, kimdan: h.kimdan || '', kun: h.kun, kutiladi: h.kutiladi || null, yopildi: null, a: a.map(function (l) { return { k: l.k, q: l.q, bir: l.bir || 0, keldi: 0 }; }) }); },
    buyurtmaYop: function (H, h) { var b = topish(H.buyurtma, h.b); if (!b || b.yopildi) return { xato: 'yoq' }; b.yopildi = h.kun; },
    kochir: function (H, h) {
      var a = (h.a || []).filter(function (l) { return l.q > 0; }); if (!a.length || h.dan === h.ga || !topish(H.joylar, h.dan) || !topish(H.joylar, h.ga)) return { xato: 'joyy' }; var j = {}; a.forEach(function (l) { j[l.k] = (j[l.k] || 0) + l.q; });
      for (var k in j) if (joyi(H, k, h.dan) + 0.001 < j[k]) return { xato: 'kam', k: k }; a.forEach(function (l) { joyQosh(H, l.k, h.dan, -l.q); joyQosh(H, l.k, h.ga, l.q); }); harakat(H, h, 'kochir', a.map(function (l) { return { k: l.k, q: l.q }; }), { dan: h.dan, ga: h.ga });
    },
    sanoq: function (H, h) { // haqiqiy sanab chiqilgan son. Kam chiqsa, qiymati kamomadga yoziladi
      if (!(h.q >= 0) || !topish(H.joylar, h.joy) || !h.k) return { xato: 'nol' }; var e = joyi(H, h.k, h.joy), f = yum(h.q - e), x = H.sklad[h.k] || (H.sklad[h.k] = { q: 0, s: 0 }); if (!f) return; if (f < 0) { var c = x.q > 0 ? Math.round(x.s * -f / x.q) : 0; x.s -= c; H.kamomad += c; }
      x.q = yum(x.q + f); if (x.q <= 0.001) { H.kamomad += x.s; x.q = 0; x.s = 0; } joyQosh(H, h.k, h.joy, f); harakat(H, h, 'sanoq', [{ k: h.k, q: f }], { ga: h.joy });
    },
    joy: function (H, h) { var j = topish(H.joylar, h.j || h.id); if (j) j.nom = h.nom; else H.joylar.push({ id: h.id, nom: h.nom || '' }); },
    minimal: function (H, h) { if (h.q > 0) H.minimal[h.k] = h.q; else delete H.minimal[h.k]; },
    davomat: function (H, h) { if (!topish(H.xodim, h.u)) return { xato: 'yoq' }; var d = H.davomat[h.u] || (H.davomat[h.u] = {}); if (h.v == null) delete d[h.d]; else d[h.d] = h.v; },
    nasiyaTolov: function (H, h) { var n = topish(H.nasiya, h.n); if (!n || !(h.s > 0) || h.s > n.s - n.tolandi) return { xato: 'ortiq' }; n.tolandi += h.s; pulYoz(H, h, { tur: 'nasiya', n: n.id, nom: n.kimdan, s: -h.s }); },
    sotuv: function (H, h) { if (!(h.s > 0)) return { xato: 'nol' }; if (h.qid) { if (!topish(H.qoldiq, h.qid)) return { xato: 'yoq' }; H.qoldiq = H.qoldiq.filter(function (q) { return q.id !== h.qid; }); } pulYoz(H, h, { tur: 'sotuv', nom: h.nom || '', s: h.s }); },
    kesish: function (H, h) {
      var zs = (h.zz || []).map(function (id) { return Z(H, id); }), k, i; if (!zs.length || zs.some(function (z) { return !z || z.bosqich !== 0 || z.bekor; })) return { xato: 'bosqich' };
      var nima = []; for (k in h.list) if (bor(H, k) + 0.001 < h.list[k]) nima.push({ k: k, kerak: h.list[k], bor: bor(H, k), yetmaydi: yum(h.list[k] - bor(H, k)), b: 'list' }); if (nima.length) return { xato: 'material', nima: nima };
      if ((h.olindi || []).some(function (id) { return !topish(H.qoldiq, id); })) return { xato: 'qoldiq' };
      var jl = 0, og = {}, guruh = { list: {}, olindi: H.qoldiq.filter(function (q) { return h.olindi.indexOf(q.id) >= 0; }) };
      for (k in h.list) { var jy = {}, c = h.list[k] ? chiqar(H, k, h.list[k], jy) : 0, qolC = c, u = h.ulush[k] || {}, ids = Object.keys(u); guruh.list[k] = { q: h.list[k], s: c, joy: jy }; jl += h.list[k];
        ids.forEach(function (id, n) { var s = n === ids.length - 1 ? qolC : Math.round(c * u[id]); qolC -= s; Z(H, id).sarf[k] = { q: yum(h.list[k] * u[id]), s: s, b: 1 }; og[id] = (og[id] || 0) + h.list[k] * u[id]; }); }
      harakat(H, h, 'chiqim', Object.keys(h.list).filter(function (k) { return h.list[k]; }).map(function (k) { return { k: k, q: h.list[k] }; }), { zz: h.zz, b: 1 }); keldi(H, h);
      H.qoldiq = H.qoldiq.filter(function (q) { return h.olindi.indexOf(q.id) < 0; }); h.yangi.forEach(function (q, n) { H.qoldiq.push({ id: h.id + '-' + n, k: q.k, w: q.w, h: q.h, kes: h.id }); });
      zs.forEach(function (z) { z.sarf.raskroy = { q: yum(og[z.id] || 0), s: Math.round((og[z.id] || 0) * (H.soz.narx.raskroy || 0)), b: 1, xizmat: true }; z.bosqich = 1; z.kesildi = h.id; z.tarix.push({ b: 1, kun: h.kun }); });
      (H.kesish = H.kesish || {})[h.id] = { zz: h.zz, list: guruh.list, olindi: guruh.olindi, tejaldi: h.tejaldi || 0, kun: h.kun, yangiSoni: h.yangi.length };
    },
    oldinga: function (H, h) {
      var z = Z(H, h.z); if (!z || z.bekor) return { xato: 'yoq' }; var b = z.bosqich + 1; if (h.b && h.b !== b) return { xato: 'bosqich' }; if (b === 1) return { xato: 'kesish' }; if (b > BITDI) return { xato: 'bitgan' }; if (b === 4 && !z.kuryer && !H.erkin) return { xato: 'kuryer' };
      if (b === 4 && h.s > 0 && h.s > qarz(H, z)) return { xato: 'ortiq', qarz: qarz(H, z) };
      var y = H.erkin ? [] : yetadimi(H, z, b); if (y.length) return { xato: 'material', nima: y };
      if (!H.erkin) { var ml = bosqichMat(H, z, b); ml.forEach(function (l) { var j = {}; z.sarf[l.k] = { q: l.q, s: chiqar(H, l.k, l.q, j), b: b, joy: j }; }); harakat(H, h, 'chiqim', ml.map(function (l) { return { k: l.k, q: l.q }; }), { zz: [z.id], b: b }); keldi(H, h); } var r = reja(H, z); if (SARF[b]) SARF[b].xizmat.forEach(function (k) { if (r[k]) z.sarf[k] = { q: r[k].q, s: r[k].jami, b: b, xizmat: true }; });
      if (b === 4 && h.s > 0) pulYoz(H, h, { tur: 'tolov', z: z.id, s: h.s }); z.bosqich = b; z.tarix.push({ b: b, kun: h.kun }); if (b === 4) z.yolda = false;
    },
    orqaga: function (H, h) {
      var z = Z(H, h.z), b = z && z.bosqich, k; if (!b) return { xato: 'boshi' };
      if (b === 1) { // birga kesilgan bo'lsa, hammasi birga qaytadi
        var g = H.kesish[z.kesildi], zs = g.zz.map(function (id) { return Z(H, id); }); if (zs.some(function (x) { return x.bosqich !== 1; })) return { xato: 'birga' }; if (H.qoldiq.filter(function (q) { return q.kes === z.kesildi; }).length !== g.yangiSoni) return { xato: 'qoldiq' };
        for (k in g.list) if (g.list[k].q) qaytar(H, k, g.list[k]); harakat(H, h, 'qaytdi', Object.keys(g.list).filter(function (k) { return g.list[k].q; }).map(function (k) { return { k: k, q: g.list[k].q }; }), { zz: g.zz, b: 1 }); var kid = z.kesildi; H.qoldiq = H.qoldiq.filter(function (q) { return q.kes !== kid; }).concat(g.olindi); delete H.kesish[kid];
        zs.forEach(function (x) { for (var a in x.sarf) if (x.sarf[a].b === 1) delete x.sarf[a]; x.bosqich = 0; x.kesildi = null; x.tarix = x.tarix.filter(function (t) { return t.b < 1; }); }); return;
      }
      var qa = []; for (k in z.sarf) if (z.sarf[k].b === b) { if (!z.sarf[k].xizmat) { qaytar(H, k, z.sarf[k]); qa.push({ k: k, q: z.sarf[k].q }); } delete z.sarf[k]; } harakat(H, h, 'qaytdi', qa, { zz: [z.id], b: b }); z.bosqich = b - 1; z.tarix = z.tarix.filter(function (x) { return x.b < b; });
    },
    rasm: function (H, h) { var z = Z(H, h.z); if (!z) return { xato: 'yoq' }; z.rasm.push({ id: h.id, r: h.r, b: z.bosqich, kun: h.kun }); if (z.rasm.length > 12) z.rasm.shift(); },
    yuk: function (H, h) { var z = Z(H, h.z); if (!z) return { xato: 'yoq' }; if (h.v) z.yuk[h.n] = 1; else delete z.yuk[h.n]; },
    yol: function (H, h) { var z = Z(H, h.z); if (!z || z.bosqich !== 3) return { xato: 'bosqich' }; if (!yuklandi(H, z)) return { xato: 'yuk' }; z.yolda = true; },
    kafolat: function (H, h) { var z = Z(H, h.z); if (!z || z.bosqich !== BITDI) return { xato: 'bosqich' }; H.kafolat.push({ id: h.id, z: h.z, matn: h.matn || '', sabab: h.sabab || 'sex', kun: h.kun, yopildi: null, s: 0 }); },
    kafolatYop: function (H, h) { var k = topish(H.kafolat, h.k); if (!k || k.yopildi) return { xato: 'yoq' }; k.yopildi = h.kun; k.s = h.s || 0; if (h.s > 0) pulYoz(H, h, { tur: 'boshqa', nom: 'kafolat', s: -h.s, z: k.z }); }
  };
  function qolla(H, h) { var f = Q[h.t]; if (!f) return { xato: 'tur' }; var r = f(H, h); return r || { ok: true }; }

  /* ---------- kuryer: nimani yuklash kerak ---------- */
  function yuk(H, z) {
    var M = model(H, z), a = [];
    if (M.tur === 'kupe') { a.push({ id: 'pn', t: 'panel', n: sum(M.detallar, function (d) { return d.mat === 'korpus' ? d.q : 0; }) }, { id: 'or', t: 'orqa', n: sum(M.detallar, function (d) { return d.mat === 'hdf' ? d.q : 0; }) }, { id: 'es', t: 'eshik', n: M.olcham.n }, { id: 're', t: 'rels' }); }
    else if (M.tur === 'komod') a.push({ id: 'kd', t: 'komod', n: 1 });
    else M.modullar.forEach(function (m, i) { if (m.tur !== 'xolod' && m.tur !== 'posuda') a.push({ id: 'm' + i, t: 'modul', m: i }); });
    if (M.stol) { (M.stol.tosh ? M.stol.qism.map(function (q) { return q.x1 - q.x0; }) : M.stol.bolak).forEach(function (b, i) { a.push({ id: 's' + i, t: 'stol', n: b }); if (M.p.fartuk) a.push({ id: 'f' + i, t: 'fartuk', n: b }); }); a.push({ id: 'ts', t: 'tsokolPl' }); }
    a.push({ id: 'qt', t: 'quti' }); return a;
  }
  function yuklandi(H, z) { return yuk(H, z).every(function (x) { return z.yuk[x.id]; }); }

  // zakaz qo'shishda narx muzlaydi: keyin bozor narxi o'zgarsa ham kelishilgan summa o'zgarmaydi
  function muzlat(M) { var n = M.narx; return { jami: n.jami, usta: n.usta, avans: n.avans, xarajat: n.xarajat }; }

  /* ---------- namuna ma'lumot: hammasi hodisalar orqali, shuning uchun sklad va kassa o'zaro to'g'ri ---------- */
  function namuna(bugun) {
    var a = [], H = ozod(), n = 0;
    function y(h, kun) { h.id = h.id || 'n' + (++n); h.kun = bugun + (kun || 0); h.kim = h.kim || 'ega'; var r = qolla(H, h); if (r.xato) throw new Error('namuna ' + h.t + ' ' + JSON.stringify(r).slice(0, 300)); a.push(h); return h; }
    y({ t: 'boshi', s: 18000000 }, -75);
    [['u1', 'Bahrom', 'usta', 'Kuxnya ustasi', 700], ['u2', 'Rustam', 'usta', 'Shkaf va kupe', 420], ['u3', 'Sherzod', 'usta', 'Yig‘uvchi', 150], ['k1', 'Jahongir', 'kuryer', 'Labo mashina', 300], ['k2', 'Doniyor', 'kuryer', 'O‘rnatishda yordam beradi', 90], ['s1', 'Farrux', 'sklad', 'Skladchi', 260], ['a1', 'Mansur', 'admin', 'Zakaz qabul qiladi', 500]].forEach(function (x) { y({ t: 'xodim', u: x[0], ism: x[1], rol: x[2], ish: x[3], sana: bugun - x[4] }, -75); });
    function p(tur, o) { var q = Hisob.boshlangich(tur); for (var k in o) q[k] = o[k]; return q; }
    function zk(id, ism, manzil, tur, o, u, kr, kun, mud) { var q = p(tur, o), M = Hisob.toliq(tur, q, H.soz); y({ t: 'zakaz', id: id, ism: ism, manzil: manzil, tur: tur, p: q, n: muzlat(M), u: u, kuryer: kr, muddat: bugun + mud }, kun); return Z(H, id); }
    function ol(z, gacha, kun, foiz, nas) { var l = []; for (var b = 1; b <= gacha; b++) bosqichMat(H, z, b).forEach(function (m) { if (m.bir) l.push({ k: m.k, q: m.q, bir: Math.max(10, Math.round(m.bir * foiz / 100) * 100) || m.bir }); }); y({ t: 'xarid', a: l, nasiya: !!nas, kimdan: nas || undefined, muddat: nas ? bugun + 6 : undefined }, kun); }
    function kes(id, kun) { var k = kesishHodisa(H, id, false).h; k.kim = 'u1'; y(k, kun); }
    function yur(z, kunlar) { kunlar.forEach(function (k) { y({ t: 'oldinga', z: z.id }, k); }); }
    function tl(z, s, kun, kim) { y({ t: 'tolov', z: z.id, s: Math.floor(s / 10000) * 10000, kim: kim }, kun); }
    function toliq(z, k0, nar) { tl(z, z.n.jami * 0.5, k0); ol(z, 5, k0 + 2, nar); kes([z.id], k0 + 4); yur(z, [k0 + 5, k0 + 9, k0 + 12, k0 + 13, k0 + 14]); tl(z, qarz(H, z), k0 + 14, z.kuryer); }
    toliq(zk('z7', 'Shuhrat', 'Mirobod, namuna 5', 'kuxnya', { W: 2400, fasad: 'oqL', stol: 'beton', daraja: 'oddiy' }, 'u1', 'k1', -70, -54), -70, 0.99);
    toliq(zk('z8', 'Otabek', 'Uchtepa, namuna 31', 'shkaf', { W: 1800, H: 2400 }, 'u2', 'k2', -58, -45), -58, 1.01);
    toliq(zk('z9', 'G‘ayrat', 'Shayxontohur, namuna 2', 'kuxnya', { W: 3000, fasad: 'qum', stol: 'marmar' }, 'u1', 'k1', -36, -20), -36, 1);
    y({ t: 'boshqa', nom: 'Oktabr ijarasi', kat: 'ijara', s: -3500000 }, -62); y({ t: 'boshqa', nom: 'Noyabr ijarasi', kat: 'ijara', s: -3500000 }, -33); y({ t: 'maosh', u: 'u1', s: 2000000 }, -52); y({ t: 'maosh', u: 'u2', s: 900000 }, -42); y({ t: 'maosh', u: 'u1', s: 2100000 }, -20);
    var z4 = zk('z4', 'Akmal', 'Chilonzor, namuna 17', 'kupe', { W: 1800, eshik: 'oq' }, 'u2', 'k2', -28, -6); tl(z4, z4.n.jami * 0.5, -28); ol(z4, 5, -25, 0.98); kes(['z4'], -23); yur(z4, [-22, -18, -8, -7, -6]); tl(z4, qarz(H, z4), -6, 'k2');
    var z3 = zk('z3', 'Nodir', 'Yunusobod, namuna 3', 'kuxnya', { W: 2700, fasad: 'dub', stol: 'beton', plita: 'elektr' }, 'u3', 'k1', -22, 1); tl(z3, z3.n.jami * 0.5, -22); ol(z3, 5, -19, 1.02); kes(['z3'], -16); yur(z3, [-14, -5, -1]); tl(z3, z3.n.jami * 0.3, -1, 'k1');
    var z2 = zk('z2', 'Sardor', 'Sergeli, namuna 24', 'shkaf', { W: 2400, H: 2500, fasad: 'yongoq', korpus: 'grafit' }, 'u2', 'k1', -11, 2); tl(z2, z2.n.jami * 0.5, -11); ol(z2, 3, -9, 0.99, 'Material bozori'); kes(['z2'], -7); yur(z2, [-5, -1]);
    [['ldspOq|oq', 6], ['ldspDekor|dub', 2], ['hdf', 4], ['kromka2', 220], ['kromka04', 60], ['petlya', 40], ['napravlyayushchiy', 8], ['ruchka', 30], ['nojka', 50], ['tsokol', 3], ['polkaderjatel', 150], ['naves', 14], ['konfirmat', 600], ['krepej', 30], ['plintus', 3]].forEach(function (x, i, l) { l[i] = { k: x[0], q: x[1], bir: H.soz.narx[asos(x[0])] }; if (i === l.length - 1) y({ t: 'xarid', a: l }, -4); });
    y({ t: 'maosh', u: 'k2', s: 150000 }, -5); y({ t: 'maosh', u: 'u2', s: 700000 }, -4); y({ t: 'maosh', u: 'u3', s: 500000 }, -3); y({ t: 'boshqa', nom: 'Dekabr ijarasi', kat: 'ijara', s: -3500000 }, -3); y({ t: 'boshqa', nom: 'Elektr', kat: 'svet', s: -640000 }, -6); y({ t: 'boshqa', nom: 'Yuk mashinasi', kat: 'transport', s: -350000 }, -9);
    var z1 = zk('z1', 'Dilshod', 'Mirzo Ulug‘bek, namuna 8', 'kuxnya', { shakl: 'burchak', W: 2800, W2: 2400, posuda: 0 }, 'u1', 'k2', -2, 16); tl(z1, z1.n.avans, -2);
    var z5 = zk('z5', 'Zafar', 'Yakkasaroy, namuna 40', 'komod', { W: 1200 }, 'u3', 'k1', -1, 9); tl(z5, z5.n.avans, -1);
    var bz = xaridRoyxati(H).filter(function (l) { return ['mdf', 'stol', 'fartuk'].indexOf(l.k) >= 0; }); y({ t: 'buyurtma', kimdan: 'Fasad sexi', a: bz.map(function (l) { return { k: l.k, q: l.q, bir: l.bir }; }), kutiladi: bugun + 2 }, -1); y({ t: 'kochir', a: [{ k: 'ldspOq|oq', q: 3 }, { k: 'hdf', q: 2 }], dan: 'sklad', ga: 'sex', kim: 's1' }, -2); y({ t: 'minimal', k: 'konfirmat', q: 300 }, -2);
    [['u1', 0.96], ['u2', 0.9], ['u3', 0.84], ['k1', 0.92], ['k2', 0.8], ['s1', 0.95], ['a1', 0.97]].forEach(function (x, i) { for (var k = -70; k < 0; k++) if (!dam(bugun + k)) { var t = (Math.sin((k * 7 + i * 13) * 12.9898) * 43758.5453) % 1; t = t < 0 ? t + 1 : t; y({ t: 'davomat', u: x[0], d: bugun + k, v: t < x[1] ? 1 : t < x[1] + 0.04 ? 0.5 : 0 }, k); } });
    zk('z6', 'Kamol', 'Olmazor, namuna 11', 'shkaf', { W: 1600, H: 2400 }, null, null, 0, 20);
    y({ t: 'kafolat', z: 'z4', matn: 'Eshik roligi ovoz chiqaryapti', sabab: 'montaj' }, -1);
    return a;
  }
  function yigish(a, erkin) { var H = ozod(); if (erkin) H.erkin = true; // mijoz sahifasi: sklad ko'rinmaydi, faqat bosqich
    a.forEach(function (h) { qolla(H, h); }); return H; }
  return { BITDI: BITDI, SARF: SARF, ozod: ozod, qolla: qolla, yigish: yigish, Z: Z, model: model, reja: reja, kassa: kassa, tolangan: tolangan, qarz: qarz, pulHolat: pulHolat, xodimHolat: xodimHolat, nasiyaJami: nasiyaJami, bor: bor, kerak: kerak, xaridRoyxati: xaridRoyxati, yetadimi: yetadimi, bosqichMat: bosqichMat, kesishReja: kesishReja, kesishHodisa: kesishHodisa, kesishKorish: kesishKorish, birgaTaklif: birgaTaklif, band: band, engErta: engErta, ishKun: ishKun, qosh: qosh, dam: dam, yolda: yolda, joyi: joyi, oy: oy, pulOy: pulOy, odamOy: odamOy, yuk: yuk, yuklandi: yuklandi, muzlat: muzlat, namuna: namuna, asos: asos, topish: topish };
})();
