/* Hisob: o'lchamdan shkaflar, detallar, teshiklar, furnitura, raskroy va narx. 5 xil mebel.
   Hamma o'lcham mm da. x — devor bo'ylab, y — yuqoriga, z — xonaga qarab.
   Burchakli kuxnyada A devor chapdan burchakkacha, B devor burchakdan xonaga qarab o'lchanadi. */
'use strict';
var Hisob = (function () {
  var T = 16, KORPUS = 720, STOL = 38, FARTUK = 600, PD = 560, YD = 300, STOL_D = 600, TQ = 2;
  var GOLA = 28;                                   // ruchkasiz profil joyi
  var BUR = { w: 1050, y: 700, planka: 50 };       // burchak shkafi: pastki va yuqori eni, falsh-planka
  var KUPE = { D: 600, P: 70, ESHIK_ZONA: 100, OV: 30, ESHIK_KAM: 40, TOL_EN: 35, TOL_BOY: 58, ANTRESOL: 420 };
  var SHK = { P: 80, YASH: 640 }, KOM = { N: 60 };

  var FASAD = {
    oq: { mat: 'mdf' }, qum: { mat: 'mdf' }, zaytun: { mat: 'mdf' }, grafit: { mat: 'mdf' },
    yongoq: { mat: 'ldsp', dekor: true }, dub: { mat: 'ldsp', dekor: true }, oqL: { mat: 'ldsp', dekor: false }
  };
  var ESHIK = {
    oyna: { mat: 'oyna' }, yongoq: { mat: 'ldsp', dekor: true }, dub: { mat: 'ldsp', dekor: true },
    oq: { mat: 'ldsp', dekor: false }, grafit: { mat: 'ldsp', dekor: false }
  };
  var STOLE = { marmar: { tosh: false }, beton: { tosh: false }, dubStol: { tosh: false }, qoraTosh: { tosh: true } };
  var DARAJA = {
    oddiy: { petlya: 'petlyaOddiy', nap: 'napOddiy', lift: 'gazlift', kupe: 'kupeOddiy' },
    orta: { petlya: 'petlya', nap: 'napravlyayushchiy', lift: 'gazlift', kupe: 'kupeEshik' },
    yuqori: { petlya: 'petlyaBlum', nap: 'napBlum', lift: 'liftBlum', kupe: 'kupeYumshoq' }
  };
  // shkaf turlari: eng kichik va eng katta eni; bitta — zakazda bittadan ortiq bo'lmaydi va olib tashlanmaydi
  var TURI = {
    kuxnya: {
      eshik: [300, 900], yashik: [300, 900], butilka: [150, 200], moyka: [500, 900, 1], duxovka: [600, 600, 1], plita: [600, 900, 1],
      posuda: [450, 600], penal: [600, 600], xolod: [600, 900]
    },
    shkaf: { polka: [300, 1000], shtanga: [450, 1000], yashik: [450, 1000], ochiq: [250, 900] },
    komod: { yashik: [300, 1000], eshik: [300, 900], ochiq: [300, 1000] }
  };

  function yaxlit(x, q) { return Math.round(x / q) * q; }
  function bolish(w, n) { var b = Math.floor(w / n), q = w - b * n, a = []; for (var i = 0; i < n; i++) a.push(b + (i < q ? 1 : 0)); return a; }
  function sum(a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); }
  function eshikSoni(w) { return w <= 500 ? 1 : 2; }
  function petlyaSoni(h) { return h <= 900 ? 2 : h <= 1600 ? 3 : h <= 2000 ? 4 : 5; }
  function polkaSoni(h) { return h <= 750 ? 1 : 2; }
  function past(p) { return (p.past || 858); }                                   // stoleshnitsa usti
  function balandMi(t) { return t === 'penal' || t === 'xolod'; }

  /* ---------- chegaralar ---------- */
  function chegara(tur, p) {
    p = p || {};
    if (tur === 'kuxnya') {
      var q = (p.penal ? 600 : 0) + (p.xolod ? 650 : 0) + (p.posuda || 0), H0 = past(p) + FARTUK + 540;
      var H = p.antresol ? [yaxlit(past(p) + FARTUK + 900 + 4, 10), 2800] : [Math.ceil(H0 / 10) * 10, 2460];
      if (p.shakl === 'burchak') return { W: [1950 + q, 4800], W2: [1850, 4200], H: H };
      return { W: [1800 + q, 6000], H: H };
    }
    if (tur === 'kupe') return { W: [1200, 3000], H: [2000, 2700] };
    if (tur === 'shkaf') return { W: [500, 3200], H: [1800, 2700], D: [400, 600] };
    return p.xil === 'tv' ? { W: [1000, 2600], H: [350, 700], D: [350, 500] } : { W: [500, 2000], H: [600, 1200], D: [400, 550] };
  }

  /* ---------- joylash: qaysi shkaf qayerda ---------- */
  // Eni oshgan sari har qadamda faqat bitta shkaf kengayadi, yangisi faqat qo'shiladi: narx sababsiz tushmaydi
  function yoy(o, yol, qol, qolgani) { yol.forEach(function (q) { var x = Math.min(qol, q[1]); o[q[0]] += x; qol -= x; }); o[qolgani] += qol; }
  function eshiklarga(w) { return bolish(w, Math.ceil(w / 900)).map(function (x) { return { t: 'eshik', w: x }; }); }
  function avto(tur, p) {
    var W = p.W, a = [], o, yol;
    if (tur === 'kuxnya') {
      var bosh = []; if (p.xolod) bosh.push({ t: 'xolod', w: 650 }); if (p.penal) bosh.push({ t: 'penal', w: 600 });
      var P = p.posuda ? [{ t: 'posuda', w: p.posuda }] : [], pl = p.penal ? 'plita' : 'duxovka';
      W -= sum(bosh.concat(P), function (m) { return m.w; });
      if (p.shakl === 'burchak') {
        o = { D: 0, S: 600, M: 300 }; yol = [['M', 150]];
        if (W - BUR.w >= 1450) { o.D = 400; yol = [['M', 150], ['S', 200], ['M', 150], ['D', 200]]; }
        yoy(o, yol, W - BUR.w - o.D - o.S - o.M, 'M');
        var A = bosh.concat(o.D ? [{ t: 'yashik', w: o.D }] : [], eshiklarga(o.M), P, [{ t: 'moyka', w: o.S }]);
        var Q = p.W2 - STOL_D - BUR.planka, b = { E: 300, O: 600, M: 300, D: 0 }; yol = [['E', 150], ['M', 150]];
        if (Q >= 1700) { b.D = 400; yol = [['E', 150], ['M', 150], ['D', 200]]; }
        yoy(b, yol, Q - b.E - b.O - b.M - b.D, 'M');
        return { A: A, B: [{ t: 'eshik', w: b.E }, { t: pl, w: b.O }].concat(b.D ? [{ t: 'yashik', w: b.D }] : [], eshiklarga(b.M)) };
      }
      o = { D: 0, S: 600, M: 300, O: 600, E: 300 };
      if (W >= 2200) { o.D = 400; yol = [['M', 150], ['E', 150], ['D', 100], ['S', 200], ['M', 450], ['E', 150], ['D', 100]]; } else yol = [['M', 150], ['E', 150]];
      yoy(o, yol, W - (o.D + o.S + o.M + o.O + o.E), 'M');
      return { A: bosh.concat(o.D ? [{ t: 'yashik', w: o.D }] : [], [{ t: 'moyka', w: o.S }], P, eshiklarga(o.M), [{ t: pl, w: o.O }, { t: 'eshik', w: o.E }]) };
    }
    if (tur === 'shkaf') {
      var n = Math.ceil(W / 1000), tt = ['shtanga', 'polka', 'yashik', 'shtanga'];
      return { A: bolish(W, n).map(function (w, i) { return { t: tt[i], w: w }; }) };
    }
    if (tur === 'komod') {
      n = Math.ceil(W / 1000);
      if (p.xil === 'tv') { n = W < 1500 ? 2 : 3; return { A: bolish(W, n).map(function (w, i) { return { t: n === 3 && i === 1 ? 'ochiq' : 'yashik', w: w }; }) }; }
      return { A: bolish(W, n).map(function (w) { return { t: 'yashik', w: w }; }) };
    }
    return { A: [] };
  }
  function boshJoy(tur, p, run) { return tur !== 'kuxnya' || p.shakl !== 'burchak' ? p.W : run === 'B' ? p.W2 - STOL_D - BUR.planka : p.W - BUR.w; }
  // qatorni berilgan uzunlikka keltirish. Bo'lmasa null
  function moslash(tur, a, uz, tegma) {
    var R = TURI[tur], b = a.map(function (m) { var c = {}; for (var k in m) c[k] = m[k]; return c; }), qadam = 0;
    b.forEach(function (m) { var r = R[m.t]; m.w = Math.max(r[0], Math.min(r[1], m.w)); if (m.t === 'posuda') m.w = m.w < 525 ? 450 : 600; });
    function f() { return uz - sum(b, function (m) { return m.w; }); }
    function navbat() { return b.map(function (m, i) { return i; }).filter(function (i) { return i !== tegma && b[i].t !== 'posuda'; }).sort(function (x, y) {
      var yon = tegma == null ? 0 : Math.abs(x - tegma) - Math.abs(y - tegma); return (b[y].t === 'eshik') - (b[x].t === 'eshik') || yon || b[y].w - b[x].w; }); }
    while (f() && qadam++ < 20) {
      var q = f(); navbat().forEach(function (i) { if (!q) return; var r = R[b[i].t], y = Math.max(r[0], Math.min(r[1], b[i].w + q)); q -= y - b[i].w; b[i].w = y; });
      if (q > 0) { // hammasi eng katta: yangi shkaf
        var asos = tur === 'kuxnya' ? 'eshik' : b[b.length - 1].t; b.push({ t: asos, w: R[asos][0] });
      } else if (q < 0) { // joy yetmaydi: oddiy shkaf olinadi
        var s = -1; b.forEach(function (m, i) { if (i !== tegma && !R[m.t][2] && !balandMi(m.t) && (s < 0 || m.w <= b[s].w)) s = i; });
        if (s < 0 || b.length < 2) return null; b.splice(s, 1); if (tegma != null && s < tegma) tegma--;
      }
    }
    return f() ? null : b;
  }
  function joy(tur, p) {
    if (!p.joy) return avto(tur, p);
    var o = {}, ok = true; Object.keys(p.joy).forEach(function (r) { if (r === 'B' && p.shakl !== 'burchak') return; o[r] = moslash(tur, p.joy[r], boshJoy(tur, p, r)); if (!o[r]) ok = false; });
    if (p.shakl === 'burchak' && !o.B) ok = false;
    return ok ? o : avto(tur, p);
  }

  /* ---------- konstruktor: rasmdagi shkafni o'zgartirish. Hammasi yangi p qaytaradi yoki {xato} ---------- */
  var Konstruktor = (function () {
    function nus(p, j) { var q = {}; for (var k in p) q[k] = p[k]; q.joy = JSON.parse(JSON.stringify(j)); return q; }
    function qo(tur, p, run, a, tegma) { var j = joy(tur, p), b = moslash(tur, a, boshJoy(tur, p, run), tegma); if (!b) return { xato: 'joy' }; j[run] = b; return nus(p, j); }
    function tekis(a) { return a.map(function (m) { return { t: m.t, w: m.w, u: m.u }; }); }
    return {
      turlar: function (tur, p, run, i) { // shu joyga nima qo'ysa bo'ladi
        var a = joy(tur, p)[run]; if (!a || !a[i]) return []; var t = a[i].t;
        if (t === 'moyka') return ['moyka']; if (t === 'duxovka' || t === 'plita') return ['duxovka', 'plita'];
        return Object.keys(TURI[tur]).filter(function (k) { return !TURI[tur][k][2] && (!balandMi(k) || i === 0 && run === 'A' || k === t); });
      },
      turi: function (tur, p, run, i, t) { var a = tekis(joy(tur, p)[run]); if (this.turlar(tur, p, run, i).indexOf(t) < 0) return { xato: 'tur' }; a[i].t = t; delete a[i].u; return qo(tur, p, run, a, i); },
      yuqori: function (tur, p, run, i, u) { var a = tekis(joy(tur, p)[run]); a[i].u = u; return qo(tur, p, run, a); },
      eni: function (tur, p, run, i, w) { var a = tekis(joy(tur, p)[run]), r = TURI[tur][a[i].t]; if (w < r[0] || w > r[1]) return { xato: 'eni', r: r }; a[i].w = w; var q = qo(tur, p, run, a, i); return q.xato ? q : q.joy[run].length !== a.length && w < 300 ? { xato: 'joy' } : q; },
      sur: function (tur, p, run, i, yon) { var a = tekis(joy(tur, p)[run]), j = i + yon; if (j < 0 || j >= a.length || balandMi(a[i].t) || balandMi(a[j].t)) return { xato: 'chet' }; var v = a[i]; a[i] = a[j]; a[j] = v; return qo(tur, p, run, a); },
      qosh: function (tur, p, run, i, t) {
        var a = tekis(joy(tur, p)[run]), n = a.length, asos = t || (tur === 'kuxnya' ? 'eshik' : a[i].t), y = { t: asos, w: Math.max(TURI[tur][asos][0], Math.min(TURI[tur][asos][1], tur === 'kuxnya' ? 400 : 600)) };
        a.splice(i + 1, 0, y); var q = qo(tur, p, run, a, i + 1); return !q.xato && q.joy[run].length <= n ? { xato: 'joy' } : q;
      },
      olib: function (tur, p, run, i) { var a = tekis(joy(tur, p)[run]); if (TURI[tur][a[i].t][2]) return { xato: 'kerak' }; if (a.length < 2) return { xato: 'oxirgi' }; a.splice(i, 1); return qo(tur, p, run, a); },
      joy: joy
    };
  })();

  /* ---------- model yordamchilari ---------- */
  function yangiModel(tur, p) { return { tur: tur, p: p, modullar: [], detallar: [], fasadlar: [], furnitura: {}, stol: null, D: DARAJA[p.daraja] || DARAJA.orta }; }
  function furn(M, k, q) { if (q > 0) M.furnitura[k] = Math.round(((M.furnitura[k] || 0) + q) * 100) / 100; }
  // kr — kromka: L1,L2 uzun tomonlar, W1,W2 qisqa tomonlar; 'A' = 2 mm, 'B' = 0,4 mm. L1 — detalning old qirrasi
  function det(M, m, nom, L, W, q, kr, mat, tomon) {
    kr = kr || {};
    var d = { m: m, nom: nom, tomon: tomon || null, L: L, W: W, q: q, kr: { L1: kr.L1 || 0, L2: kr.L2 || 0, W1: kr.W1 || 0, W2: kr.W2 || 0 }, mat: mat || 'korpus', tesh: [] };
    M.detallar.push(d); return d;
  }
  /* Teshiklar. x — uzunlik bo'ylab (W1 qirradan), y — en bo'ylab (old L1 qirradan), d — diametr, ch — chuqurlik.
     t: konf (yuzadan o'tuvchi ø7), torets (qirradagi ø5, e — qaysi qirra), pin (polkaderjatel), planka (petlya plankasi), kosa (petlya ø35), nap (napravlyayushiy), ruchka */
  function tesh(d, t, x, y, D, ch, e) { var o = { t: t, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, d: D, ch: ch }; if (e) o.e = e; d.tesh.push(o); }
  function konfY(D) { return D <= 200 ? [25, D - 25] : D <= 450 ? [60, D - 60] : [60, Math.round(D / 2), D - 60]; }
  // b — tik detal (yon), g — gorizontal detal; markaz — tikda balandlik, dy — gorizontalning old qirradan surilishi
  function konf(M, chap, ong, g, markaz, dy) {
    konfY(g.W).forEach(function (y) {
      [chap, ong].forEach(function (b, i) { if (!b) return; tesh(b, 'konf', markaz, y + (dy || 0), 7, T); tesh(g, 'torets', i ? g.L : 0, y, 5, 50, i ? 'W2' : 'W1'); });
    });
    furn(M, 'konfirmat', konfY(g.W).length * ((chap ? 1 : 0) + (ong ? 1 : 0)) * g.q);
  }
  // polkaderjatel qatori: 32 mm qadam bilan 3 ta balandlik, usta polkani surib qo'yishi uchun
  function pin(boks, y, chuq, dy, kun) {
    var a = 37 + 32 * Math.ceil(Math.max(0, dy - 5) / 32), b = a + 32 * Math.floor((dy + chuq - 40 - a) / 32);
    boks.forEach(function (d) { if (!d) return; [-32, 0, 32].forEach(function (s) { [a, b].forEach(function (yy) {
      var bor = d.tesh.some(function (t) { return t.t === 'pin' && t.x === y + s && t.y === yy; });
      if (bor) d.tesh.forEach(function (t) { if (t.t === 'pin' && t.x === y + s && t.y === yy) t.ch = T; }); else if (y + s > 30 && y + s < d.L - 30) tesh(d, 'pin', y + s, yy, 5, 12); }); }); });
  }
  // petlya joylari (eshik pastidan). Polkaga to'g'ri kelsa suriladi
  function petlyaJoy(h, polkalar) {
    var n = petlyaSoni(h), chet = h < 400 ? Math.round(h / 4) : 100, a = [], i;
    for (i = 0; i < n; i++) a.push(Math.round(chet + (h - 2 * chet) * i / (n - 1)));
    return a.map(function (y) {
      for (var s = 0; s <= 160; s += 10) for (var k = 0; k < 2; k++) { var z = y + (k ? s : -s); if (z >= 70 && z <= h - 70 && polkalar.every(function (q) { return Math.abs(q - z) > 45; })) return z; }
      return y;
    });
  }
  // fasad: MDF bo'lsa buyurtma ro'yxatiga, LDSP bo'lsa raskroyga. Teshiklari ikkalasida ham bor. vertikal: tolasi tik
  function fasad(M, m, nom, w, h, vertikal, tomon) {
    var f = FASAD[M.p.fasad], L = vertikal ? h : w, W = vertikal ? w : h;
    if (f.mat !== 'mdf') return det(M, m, nom, L, W, 1, { L1: 'A', L2: 'A', W1: 'A', W2: 'A' }, 'fasad', tomon);
    var d = { m: m, nom: nom, w: w, h: h, q: 1, L: L, W: W, tomon: tomon || null, tesh: [], mdf: true }; M.fasadlar.push(d); return d;
  }
  function ruchkaT(M, d, x, y, uz, tik) { if (M.p.gola) return; [-1, 1].forEach(function (s) { tesh(d, 'ruchka', x + (tik ? s * uz / 2 : 0), y + (tik ? 0 : s * uz / 2), 5, 18); }); }
  /* eshiklar: mod ichida y0 dan h balandlikda. c: {chap, ong} yonlar, siljish — yon detal pastidan eshik pastigacha, polka — eshik pastidan polkalar, x, w — eshik joyi */
  function eshiklar(M, mi, mod, y0, h, c) {
    var w0 = c.w || mod.w, x = (c.x != null ? c.x : mod.x) + TQ, n = c.n || eshikSoni(w0), eh = h - 2 * TQ, pj = petlyaJoy(eh, c.polka || []);
    bolish(w0 - 2 * TQ * n, n).forEach(function (w, i) {
      var chap = n === 2 ? i === 0 : c.ilgak ? c.ilgak === 'chap' : mod.chapIlgak;
      mod.fas.push({ x: x, y: y0 + TQ, w: w, h: eh, tur: 'eshik', ilgak: chap ? 'chap' : 'ong', past: !!c.past });
      var d = fasad(M, mi, c.nom || 'feshik', w, eh, true, n === 2 ? (chap ? 'chap' : 'ong') : null);
      // eshik detali: y=0 — ilgak tomoni. x — pastdan
      pj.forEach(function (y) { tesh(d, 'kosa', y, 22.5, 35, 12.5); var b = chap ? c.chap : c.ong; if (b) [-16, 16].forEach(function (s) { tesh(b, 'planka', y + TQ + (c.siljish || 0) + s, 37, 5, 12); }); });
      ruchkaT(M, d, c.past ? eh - 130 : Math.min(130, eh / 2), w - 38, 160, true);
      furn(M, M.D.petlya, pj.length); if (!M.p.gola) furn(M, 'ruchka', 1);
      x += w + 2 * TQ;
    });
  }
  function lift(M, mi, mod, y0, h, chap, ong) {
    var w = mod.w - 2 * TQ, eh = h - 2 * TQ; mod.fas.push({ x: mod.x + TQ, y: y0 + TQ, w: w, h: eh, tur: 'lift' });
    var d = fasad(M, mi, 'flift', w, eh, false), n = w > 700 ? 3 : 2; // tepa qirrasida petlya: L — eni
    for (var i = 0; i < n; i++) tesh(d, 'kosa', Math.round(80 + (w - 160) * i / (n - 1)), 22.5, 35, 12.5);
    ruchkaT(M, d, w / 2, eh - 34, 160, true);
    furn(M, M.D.petlya, n); furn(M, M.D.lift, w > 600 ? 2 : 1); if (!M.p.gola) furn(M, 'ruchka', 1);
  }
  // yashik korpusi. ich — ichki eni, chuq — uzunligi, markaz — napravlyayushiy balandligi yonda
  function yashik(M, mi, ich, chuq, hb, boks, markaz, dy) {
    var bw = ich - 26;
    det(M, mi, 'ybok', chuq, hb, 2, { L1: 'B' }); det(M, mi, 'yold', bw - 2 * T, hb, 2, { L1: 'B' });
    var a = Math.max(bw - 2, chuq - 2), b = Math.min(bw - 2, chuq - 2); det(M, mi, 'ydno', a, b, 1, {}, 'hdf');
    furn(M, 'konfirmat', 8); furn(M, M.D.nap, 1);
    boks.forEach(function (d) { if (d) [37, 261, 389].forEach(function (y) { if (y < chuq - 20) tesh(d, 'nap', markaz, y + (dy || 0), 5, 12); }); });
  }
  function yashikFas(M, mi, x, y, w, h, uz) { var d = fasad(M, mi, 'fyashik', w, h, false); ruchkaT(M, d, w / 2, Math.min(44, h / 2), uz || 192, true); if (!M.p.gola) furn(M, 'ruchka', 1); return { x: x, y: y, w: w, h: h, tur: 'yashik' }; }
  function yonlar(M, mi, L, W, kr) { return [det(M, mi, 'bok', L, W, 1, kr, 'korpus', 'chap'), det(M, mi, 'bok', L, W, 1, kr, 'korpus', 'ong')]; }
  function orqa(M, mi, w, h) { det(M, mi, 'orqa', Math.max(w, h) - 4, Math.min(w, h) - 4, 1, {}, 'hdf'); }

  /* ---------- KUXNYA ---------- */
  function kuxnya(p) {
    var burch = p.shakl === 'burchak', H = p.H, M = yangiModel('kuxnya', p), PA = past(p), N = PA - STOL - KORPUS;
    var zona = Math.floor((H - PA - FARTUK) / 10) * 10, ant = p.antresol ? Math.max(300, Math.min(450, zona - 720)) : 0, hw = zona - ant, yY = H - zona;
    var J = joy('kuxnya', p), VYT = (p.plita === 'gaz' ? 750 : 650) - (yY - PA);  // vytyajka yuqori qator pastidan qancha baland
    M.olcham = { W: p.W, W2: burch ? p.W2 : 0, H: H, D: STOL_D, past: PA, nojka: N, fartuk: yY - PA, yuq: hw, yuqY: yY, ant: ant, vytY: yY + VYT, burchak: burch };
    M.joy = J;

    function modul(run, i, t, x, y, w, h, d, qator) {
      var o = { run: run, i: i, n: 0, qator: qator, tur: t, x: x, y: y, w: w, h: h, d: d, fas: [], polka: [], chapIlgak: run === 'A' ? x < p.W / 2 : false }; M.modullar.push(o); return M.modullar.length - 1;
    }
    var raqam = 0;
    function pastki(run, i, t, x, w) {
      var mi = modul(run, i, t, x, N, w, KORPUS, PD, 'past'), mod = M.modullar[mi], ich = w - 2 * T, gk = p.gola ? GOLA : 0, fh = KORPUS - gk; mod.n = ++raqam;
      if (t === 'posuda') { // korpus yo'q, faqat eshigi
        mod.fas.push({ x: x + TQ, y: N + TQ, w: w - 2 * TQ, h: fh - 2 * TQ, tur: 'posuda' }); var pf = fasad(M, mi, 'fposuda', w - 2 * TQ, fh - 2 * TQ, true); ruchkaT(M, pf, fh - 60, w / 2 - TQ, 160, false); if (!p.gola) furn(M, 'ruchka', 1); return;
      }
      var b = yonlar(M, mi, KORPUS, PD, { L1: 'A' }), dno = det(M, mi, 'dno', ich, PD, 1, { L1: 'A' });
      konf(M, b[0], b[1], dno, T / 2);
      konf(M, b[0], b[1], det(M, mi, 'tsarga', ich, 100, 1, { L1: 'A' }, 'korpus', 'old'), KORPUS - T / 2);
      konf(M, b[0], b[1], det(M, mi, 'tsarga', ich, 100, 1, {}, 'korpus', 'orqa'), KORPUS - T / 2, PD - 100);
      furn(M, 'nojka', w > 800 ? 6 : 4); furn(M, 'krepej', 1);
      if (t !== 'moyka' && t !== 'duxovka') orqa(M, mi, w, KORPUS);
      if (t === 'eshik' || t === 'burchak') {
        var y = T + Math.round((KORPUS - 2 * T) / 2); mod.polka.push(N + y); det(M, mi, 'polka', ich - 2, PD - 20, 1, { L1: 'A' }); pin(b, y - T, PD - 20, 20); furn(M, 'polkaderjatel', 4);
        if (t === 'eshik') eshiklar(M, mi, mod, N, fh, { chap: b[0], ong: b[1], past: true, polka: [y - T / 2] });
        else { // burchak: eshik ochiq tomonda, ilgagi burchakdan uzoq yonda
          eshiklar(M, mi, mod, N, fh, { chap: b[0], ong: b[1], past: true, polka: [y - T / 2], w: BUR.w - STOL_D - BUR.planka, n: 1, ilgak: 'chap' });
          mod.fas.push({ x: x + BUR.w - STOL_D - BUR.planka, y: N + TQ, w: BUR.planka - TQ, h: fh - 2 * TQ, tur: 'planka' }); fasad(M, mi, 'fplanka', BUR.planka - TQ, fh - 2 * TQ, true);
          fasad(M, mi, 'fplanka', BUR.planka - TQ, fh - 2 * TQ, true); // ikkinchisi B devordagi birinchi shkaf yonida
        }
      } else if (t === 'moyka') eshiklar(M, mi, mod, N, fh, { chap: b[0], ong: b[1], past: true });
      else if (t === 'yashik' || t === 'plita') {
        var yf = N + KORPUS - gk, hh, hb, C = p.gola ? GOLA : 0;
        if (t === 'plita') { // tepada varochnaya: yuqorida falsh, ostida 2 ta chuqur yashik
          hh = p.gola ? [0, 330, 330] : [116, 296, 296]; hb = [0, 200, 200];
        } else { hh = p.gola ? [0, 330, 330] : [176, 266, 266]; hb = [100, 180, 180]; }
        if (p.gola) { var bal = KORPUS - gk - C - 2 * TQ * 2; hh = [0, Math.ceil(bal / 2), Math.floor(bal / 2)]; hb = [0, 200, 200]; }
        hh.forEach(function (h, k) {
          if (!h) return; yf -= h + TQ;
          if (t === 'plita' && k === 0) { mod.fas.push({ x: x + TQ, y: yf, w: w - 2 * TQ, h: h, tur: 'falsh' }); fasad(M, mi, 'ffalsh', w - 2 * TQ, h, false); }
          else { mod.fas.push(yashikFas(M, mi, x + TQ, yf, w - 2 * TQ, h)); yashik(M, mi, ich, 500, hb[k], b, Math.round(Math.max(yf - N + 20, 32) + hb[k] / 2)); }
          yf -= TQ; if (p.gola && k === 1) yf -= C;
        });
      } else if (t === 'butilka') {
        mod.fas.push({ x: x + TQ, y: N + TQ, w: w - 2 * TQ, h: fh - 2 * TQ, tur: 'yashik' }); var bf = fasad(M, mi, 'fbutilka', w - 2 * TQ, fh - 2 * TQ, true); ruchkaT(M, bf, fh - 60, w / 2 - TQ, 96, false); furn(M, 'butilka', 1); if (!p.gola) furn(M, 'ruchka', 1);
      } else if (t === 'duxovka') { // duxovka uyasi 600 mm: polka usti 120 da
        mod.polka.push(N + 120); konf(M, b[0], b[1], det(M, mi, 'duxpolka', ich, PD - 20, 1, { L1: 'A' }), 120 - T / 2, 20);
        mod.fas.push({ x: x + TQ, y: N + TQ, w: w - 2 * TQ, h: 116, tur: 'falsh' }); fasad(M, mi, 'ffalsh', w - 2 * TQ, 116, false);
      }
    }
    function penal(run, i, x, w) { // yashik emas: pastda eshik, 600 duxovka, 380 mikro, tepada eshik
      var h = H - N, mi = modul(run, i, 'penal', x, N, w, h, PD, 'baland'), mod = M.modullar[mi], ich = w - 2 * T; mod.n = ++raqam;
      var b = yonlar(M, mi, h, PD, { L1: 'A' }), s1 = KORPUS, s2 = s1 + 600 + T, s3 = s2 + 382 + T; mod.uya = [[s1, 600], [s2, 382]];
      konf(M, b[0], b[1], det(M, mi, 'dno', ich, PD, 1, { L1: 'A' }), T / 2); konf(M, b[0], b[1], det(M, mi, 'krisha', ich, PD, 1, { L1: 'A' }), h - T / 2);
      [s1, s2, s3].forEach(function (y) { konf(M, b[0], b[1], det(M, mi, 'duxpolka', ich, PD - 20, 1, { L1: 'A' }), y - T / 2, 20); mod.polka.push(N + y); });
      var py = Math.round(KORPUS / 2); det(M, mi, 'polka', ich - 2, PD - 20, 1, { L1: 'A' }); pin(b, py - T, PD - 20, 20); furn(M, 'polkaderjatel', 4); mod.polka.push(N + py);
      orqa(M, mi, w, h); furn(M, 'nojka', 4); furn(M, 'krepej', 2);
      eshiklar(M, mi, mod, N, KORPUS, { chap: b[0], ong: b[1], past: true, polka: [py - T / 2], siljish: 0 });
      eshiklar(M, mi, mod, N + s3 - T, h - s3 + T, { chap: b[0], ong: b[1], siljish: s3 - T, polka: [T / 2] });
    }
    function yuqori(run, i, t, x, w) {
      if (t === 'yoq') return;
      var y = yY, h = hw; if (t === 'vytyajka') { y = yY + VYT; h = hw - VYT; }
      var mi = modul(run, i, t, x, y, w, h, YD, 'yuqori'), mod = M.modullar[mi], ich = w - 2 * T, b = yonlar(M, mi, h, YD, { L1: 'A', W1: 'B' }); mod.n = ++raqam;
      konf(M, b[0], b[1], det(M, mi, 'krisha', ich, YD, 1, { L1: 'A' }), h - T / 2); konf(M, b[0], b[1], det(M, mi, 'dno', ich, YD, 1, { L1: 'A' }), T / 2);
      orqa(M, mi, w, h); furn(M, 'naves', 1); furn(M, 'krepej', 1);
      var pl = [];
      if (t === 'eshik' || t === 'ochiq' || t === 'yburchak') {
        var ns = polkaSoni(h); for (var k = 1; k <= ns; k++) pl.push(Math.round(h * k / (ns + 1)));
        det(M, mi, 'polka', ich - 2, YD - 20, ns, { L1: 'A' }); furn(M, 'polkaderjatel', 4 * ns);
        pl.forEach(function (q) { mod.polka.push(y + q); pin(b, q - T, YD - 20, 20); });
      }
      if (t === 'sushka') furn(M, 'sushka', 1);
      if (t === 'vytyajka') lift(M, mi, mod, y, h, b[0], b[1]);
      else if (t === 'yburchak') {
        eshiklar(M, mi, mod, y, h, { chap: b[0], ong: b[1], polka: pl.map(function (q) { return q - T / 2; }), w: BUR.y - YD - BUR.planka, n: 1, ilgak: 'chap' });
        mod.fas.push({ x: x + BUR.y - YD - BUR.planka, y: y + TQ, w: BUR.planka - TQ, h: h - 2 * TQ, tur: 'planka' }); fasad(M, mi, 'fplanka', BUR.planka - TQ, h - 2 * TQ, true); fasad(M, mi, 'fplanka', BUR.planka - TQ, h - 2 * TQ, true);
      } else if (t !== 'ochiq') eshiklar(M, mi, mod, y, h, { chap: b[0], ong: b[1], polka: pl.map(function (q) { return q - T / 2; }) });
      if (ant) {
        mi = modul(run, i, 'ant', x, H - ant, w, ant, YD, 'ant'); mod = M.modullar[mi]; mod.n = ++raqam; b = yonlar(M, mi, ant, YD, { L1: 'A', W1: 'B' });
        konf(M, b[0], b[1], det(M, mi, 'krisha', ich, YD, 1, { L1: 'A' }), ant - T / 2); konf(M, b[0], b[1], det(M, mi, 'dno', ich, YD, 1, { L1: 'A' }), T / 2);
        orqa(M, mi, w, ant); furn(M, 'naves', 1); furn(M, 'krepej', 1);
        if (t === 'yburchak') { eshiklar(M, mi, mod, H - ant, ant, { chap: b[0], ong: b[1], w: BUR.y - YD - BUR.planka, n: 1, ilgak: 'chap' }); mod.fas.push({ x: x + BUR.y - YD - BUR.planka, y: H - ant + TQ, w: BUR.planka - TQ, h: ant - 2 * TQ, tur: 'planka' }); fasad(M, mi, 'fplanka', BUR.planka - TQ, ant - 2 * TQ, true); fasad(M, mi, 'fplanka', BUR.planka - TQ, ant - 2 * TQ, true); }
        else lift(M, mi, mod, H - ant, ant, b[0], b[1]);
      }
    }
    function yTur(m) { return m.t === 'duxovka' || m.t === 'plita' ? 'vytyajka' : m.u || (m.t === 'moyka' ? 'sushka' : m.w < 300 ? 'ochiq' : 'eshik'); }

    var x = 0, tepa = [], bosh = 0, bB0 = STOL_D + BUR.planka;
    J.A.forEach(function (m, i) {
      if (m.t === 'xolod') { modul('A', i, 'xolod', x, 0, m.w, Math.min(H, 2000), 600, 'baland'); bosh = x + m.w; }
      else if (m.t === 'penal') { penal('A', i, x, m.w); bosh = x + m.w; }
      else { pastki('A', i, m.t, x, m.w); tepa.push(['A', i, yTur(m), x, m.w]); }
      x += m.w;
    });
    if (burch) {
      pastki('A', -1, 'burchak', x, BUR.w); tepa.push(['A', -1, 'eshik', x, BUR.w - BUR.y], ['A', -1, 'yburchak', x + BUR.w - BUR.y, BUR.y], ['B', -1, 'eshik', YD + BUR.planka, STOL_D - YD]);
      x = bB0; J.B.forEach(function (m, i) { pastki('B', i, m.t, x, m.w); tepa.push(['B', i, yTur(m), x, m.w]); x += m.w; });
    }
    var tepaBor = tepa.filter(function (a) { return a[2] !== 'yoq'; }); tepaBor.forEach(function (a) { yuqori.apply(null, a); });

    // stoleshnitsa: A devorda burchakkacha, B devorda burchakdan keyin. Uzun bo'lsa shkaf chegarasida stik
    var uz = p.stolUzun || 3000, st = STOLE[p.stol], bol = [], stik = [];
    function qism(run, x0, x1, qator) {
      var b = [x1 - x0], s = [];
      if (!st.tosh && x1 - x0 > uz) { s = stikTop(x0, x1, qator, uz); var ch = [x0].concat(s, [x1]); b = []; for (var i = 1; i < ch.length; i++) b.push(ch[i] - ch[i - 1]); }
      s.forEach(function (q) { stik.push({ run: run, x: q }); }); b.forEach(function (q) { bol.push(q); }); return { run: run, x0: x0, x1: x1, bolak: b, stik: s };
    }
    function chegaralar(run) { return M.modullar.filter(function (m) { return m.run === run && m.qator === 'past'; }); }
    var qs = [qism('A', bosh, p.W, chegaralar('A'))]; if (burch) qs.push(qism('B', STOL_D, p.W2, chegaralar('B')));
    var jami = sum(qs, function (q) { return q.x1 - q.x0; }), dona = st.tosh ? 0 : bol.length;
    if (!st.tosh && burch && qs[0].bolak.length === 1 && qs[1].bolak.length === 1 && jami <= uz - 4) dona = 1;
    M.stol = { tur: p.stol, tosh: st.tosh, qism: qs, bolak: bol, stik: stik, burchak: burch && !st.tosh, W: jami, D: STOL_D, y: PA - STOL, dona: dona, uzun: uz };
    furn(M, 'tsokol', Math.ceil((p.W - (p.xolod && !p.joy ? 650 : 0) + (burch ? p.W2 - STOL_D : 0)) / 4000));
    if (p.gola) furn(M, 'gola', Math.ceil(sum(M.modullar.filter(function (m) { return m.qator === 'past'; }), function (m) { return m.w * (m.tur === 'yashik' || m.tur === 'plita' ? 2 : 1); }) / 100) / 10);
    yakunla(M); return M;
  }
  function stikTop(x0, x1, mods, uz) {
    var kerak = Math.ceil((x1 - x0) / uz) - 1, ch = [], tops = [];
    mods.forEach(function (m, i) { var k = mods[i + 1]; if (!k || m.x + m.w <= x0) return; var yon = [m.tur, k.tur]; ch.push({ x: m.x + m.w, yomon: yon.indexOf('duxovka') >= 0 || yon.indexOf('plita') >= 0 ? 10 : yon.indexOf('moyka') >= 0 || yon.indexOf('posuda') >= 0 ? 1 : 0 }); });
    function tanla(kr, start, ol) {
      if (ol.length === kr) {
        var a = [x0].concat(ol.map(function (c) { return c.x; }), [x1]), ok = true, bal = 0;
        for (var i = 1; i < a.length; i++) { if (a[i] - a[i - 1] > uz) ok = false; bal += Math.abs(a[i] - a[i - 1] - (x1 - x0) / (kr + 1)); }
        ol.forEach(function (c) { bal += c.yomon * 400; }); if (ok) tops.push({ bal: bal, x: ol.map(function (c) { return c.x; }) }); return;
      }
      for (var i2 = start; i2 < ch.length; i2++) tanla(kr, i2 + 1, ol.concat([ch[i2]]));
    }
    for (var k = kerak; k <= kerak + 2 && !tops.length; k++) tanla(k, 0, []);
    if (!tops.length) { var a = []; for (var i = 1; i <= kerak; i++) a.push(Math.round(x0 + (x1 - x0) * i / (kerak + 1))); return a; }
    tops.sort(function (a, b) { return a.bal - b.bal; }); return tops[0].x;
  }

  /* ---------- SHKAF-KUPE ---------- */
  function kupe(p) {
    var W = p.W, H = p.H, K = KUPE, D = K.D, M = yangiModel('kupe', p), Wo = W - 2 * T, Ho = H - K.P - 2 * T, DI = D - K.ESHIK_ZONA, n = W <= 1900 ? 2 : 3;
    var ew = Math.floor((Wo + (n - 1) * K.OV) / n), eh = Ho - K.ESHIK_KAM, tw = ew - K.TOL_EN, th = eh - K.TOL_BOY, ZD = K.ESHIK_ZONA;
    var y0 = K.P + T, y1 = H - T, antY = y1 - Math.max(250, Math.min(K.ANTRESOL, y1 - y0 - 1576));
    // krisha va dno listga sig'masa, ikki seksiya: o'rtada juft stoyka, krisha, dno va tsokol shu yerda bo'linadi
    var juft = Wo > (p.listUzun || 2780), nj = juft ? Math.ceil(n / 2) - 1 : -1, stoykaE = [], a, i;
    for (a = 0; a < n - 1; a++) stoykaE.push(a === nj ? 2 * T : T);
    var ws = bolish(Wo - sum(stoykaE, function (v) { return v; }), n), stikX = null, bolak = [Wo];
    M.olcham = { W: W, H: H, D: D, P: K.P, Wo: Wo, Ho: Ho, DI: DI, y0: y0, y1: y1, antY: antY, n: n };
    if (juft) { var chp = T; for (a = 0; a <= nj; a++) chp += ws[a] + (a < nj ? stoykaE[a] : T); stikX = chp; bolak = [chp - T, W - T - chp]; }
    var bok = yonlar(M, 0, H, D, { L1: 'A' }), tm = juft ? ['chap', 'ong'] : [null], kr = [], dn = [];
    bolak.forEach(function (b, k) { kr.push(det(M, 0, 'krisha', b, D, 1, { L1: 'A' }, 'korpus', tm[k])); });
    bolak.forEach(function (b, k) { dn.push(det(M, 0, 'dno', b, D, 1, { L1: 'A' }, 'korpus', tm[k])); });
    bolak.forEach(function (b, k) { var t = det(M, 0, 'tsokol', b, K.P, 2, {}, 'korpus', tm[k]); if (!k) tesh(t, 'torets', 0, K.P / 2, 5, 50, 'W1'); if (k === bolak.length - 1) tesh(t, 'torets', b, K.P / 2, 5, 50, 'W2'); });
    bok.forEach(function (b, q) { [H - T / 2, K.P + T / 2].forEach(function (x, j) { var g = (j ? dn : kr)[q ? bolak.length - 1 : 0]; konfY(D).forEach(function (y) { tesh(b, 'konf', x, y, 7, T); tesh(g, 'torets', q ? g.L : 0, y, 5, 50, q ? 'W2' : 'W1'); }); }); [40, D - 40].forEach(function (y) { tesh(b, 'konf', K.P / 2, y, 7, T); }); });
    furn(M, 'konfirmat', 16);
    var tik = [bok[0]], sx = T, st = [];
    for (i = 0; i < n - 1; i++) { sx += ws[i]; for (a = 0; a < stoykaE[i] / T; a++) { var s = det(M, 0, 'stoyka', Ho, DI, 1, { L1: 'A' }, 'korpus', stoykaE[i] > T ? (a ? 'ong' : 'chap') : null); s.sx = sx + T * a + T / 2; st.push(s);
      konfY(DI).forEach(function (y) { [kr, dn].forEach(function (g, j) { var k = juft && s.sx > stikX ? 1 : 0, gx = s.sx - (k ? stikX : T); tesh(g[k], 'konf', gx, y + ZD, 7, T); tesh(s, 'torets', j ? 0 : Ho, y, 5, 50, j ? 'W1' : 'W2'); }); }); furn(M, 'konfirmat', 6); } sx += stoykaE[i]; }
    if (juft) furn(M, 'styajka', 4);
    M.olcham.stik = stikX; M.olcham.bolak = bolak;
    var x = T, orqaX = [2], sek = [], sn = 0, sekT = p.sek || [];
    ws.forEach(function (w, i) {
      var chap = i ? st[sn - 1] : bok[0], ong = i < n - 1 ? st[sn] : bok[1], cs = i ? 0 : y0, os = i < n - 1 ? 0 : y0, cd = i ? 0 : ZD, od = i < n - 1 ? 0 : ZD; // stoyka pastdan y0 da turadi, yondan ZD orqaroq
      if (i < n - 1) sn += stoykaE[i] / T;
      var t = sekT[i] || (i ? (i === 2 ? 'aralash' : 'shtanga') : 'polka'), s = { x: x, w: w, tur: t, polka: [], shtanga: null, antresol: antY };
      var an = det(M, 0, 'antresol', w, DI, 1, { L1: 'A' });
      // ikki yonidagi antresol konfirmatlari bitta joyga tushmasin: toq seksiyada 32 mm surilgan
      konfY(DI).forEach(function (y) { y += i % 2 * 32; tesh(chap, 'konf', antY - T / 2 - (i ? y0 : 0), y + cd, 7, T); tesh(ong, 'konf', antY - T / 2 - (i < n - 1 ? y0 : 0), y + od, 7, T); tesh(an, 'torets', 0, y, 5, 50, 'W1'); tesh(an, 'torets', w, y, 5, 50, 'W2'); }); furn(M, 'konfirmat', 6);
      function pq(y) { s.polka.push(y); pin([chap], y - T - (i ? y0 : 0), DI - 10, cd + 10); pin([ong], y - T - (i < n - 1 ? y0 : 0), DI - 10, od + 10); }
      if (t === 'polka') {
        var g = antY - T - y0, ns = Math.max(2, Math.round(g / 350) - 1), bosh = bolish(g - ns * T, ns + 1), yp = y0;
        for (var k = 0; k < ns; k++) { yp += bosh[k] + T; pq(yp); }
        det(M, 0, 'polka', w - 2, DI - 10, ns, { L1: 'A' }); furn(M, 'polkaderjatel', 4 * ns);
      } else {
        s.shtanga = antY - T - 60; furn(M, 'shtanga', Math.ceil(w / 100) / 10); furn(M, 'shtangaderjatel', 2);
        if (t === 'aralash') { pq(y0 + 900); det(M, 0, 'polka', w - 2, DI - 10, 1, { L1: 'A' }); furn(M, 'polkaderjatel', 4); }
      }
      sek.push(s); x += w; if (i < n - 1) { orqaX.push(x + stoykaE[i] / 2); x += stoykaE[i]; }
    });
    orqaX.push(W - 2);
    for (i = 1; i < orqaX.length; i++) det(M, 0, 'orqa', H - K.P - 4, Math.floor(orqaX[i] - orqaX[i - 1]), 1, {}, 'hdf');
    var es = ESHIK[p.eshik], qadam = n > 1 ? (Wo - ew) / (n - 1) : 0, esh = [];
    for (i = 0; i < n; i++) esh.push({ x: Math.round(T + i * qadam), y: y0 + Math.round((Ho - eh) / 2), w: ew, h: eh, yol: i % 2, tw: tw, th: th });
    if (es.mat === 'ldsp') det(M, 0, 'kupe', th, tw, n, {}, 'kupe10');
    M.oyna = es.mat === 'oyna' ? { q: n, w: tw, h: th } : null;
    furn(M, M.D.kupe, n); furn(M, 'rels', Math.ceil(2 * Wo / 100) / 10); furn(M, 'krepej', n);
    M.modullar.push({ qator: 'kupe', run: 'A', i: 0, tur: 'kupe', n: 1, x: 0, y: 0, w: W, h: H, d: D, sek: sek, esh: esh, fas: [], polka: [] });
    yakunla(M); return M;
  }

  /* ---------- ESHIKLI SHKAF: har seksiya alohida korpus, liftga va eshikka sig'adi ---------- */
  function shkaf(p) {
    var M = yangiModel('shkaf', p), H = p.H, D = (p.D || 600) - 20, P = SHK.P, J = joy('shkaf', p), x = 0; M.joy = J;
    M.olcham = { W: p.W, H: H, D: D + 20, P: P };
    J.A.forEach(function (m, i) {
      var w = m.w, ich = w - 2 * T, mod = { run: 'A', i: i, n: i + 1, qator: 'shkaf', tur: m.t, x: x, y: 0, w: w, h: H, d: D, fas: [], polka: [], qotma: [], yash: [], shtanga: null, chapIlgak: i % 2 === 0 }, mi = M.modullar.length; M.modullar.push(mod);
      var b = yonlar(M, mi, H, D, { L1: 'A' });
      konf(M, b[0], b[1], det(M, mi, 'dno', ich, D, 1, { L1: 'A' }), P + T / 2); konf(M, b[0], b[1], det(M, mi, 'krisha', ich, D, 1, { L1: 'A' }), H - T / 2);
      var ts = det(M, mi, 'tsokol', ich, P, 2, {}); b.forEach(function (d, k) { [D * 0.08, D - 40].forEach(function (y) { tesh(d, 'konf', P / 2, y, 7, T); }); tesh(ts, 'torets', k ? ich : 0, P / 2, 5, 50, k ? 'W2' : 'W1'); }); furn(M, 'konfirmat', 4);
      orqa(M, mi, w, H - P); furn(M, 'krepej', 1); if (i) furn(M, 'styajka', 4);
      function qotma(y) { mod.qotma.push(y); konf(M, b[0], b[1], det(M, mi, 'polkaQ', ich, D - 20, 1, { L1: 'A' }), y - T / 2, 20); }
      function polkalar(a, c) { // a dan c gacha teng bo'lingan
        var g = c - a, ns = Math.max(0, Math.round(g / 340) - 1); if (!ns) return; var bo = bolish(g - ns * T, ns + 1), y = a, orta = g > 1400 ? Math.floor(ns / 2) : -1, sur = 0;
        for (var k = 0; k < ns; k++) { y += bo[k] + T; if (k === orta) qotma(y); else { mod.polka.push(y); pin(b, y - T, D - 20, 20); sur++; } }
        det(M, mi, 'polka', ich - 2, D - 20, sur, { L1: 'A' }); furn(M, 'polkaderjatel', 4 * sur);
      }
      var y0 = P + T, y1 = H - T;
      if (m.t === 'polka' || m.t === 'ochiq') polkalar(y0, y1);
      else {
        var ay = y1 - Math.max(200, Math.min(340, y1 - y0 - (m.t === 'yashik' ? SHK.YASH + 950 : 1500))); qotma(ay); mod.shtanga = ay - T - 60; furn(M, 'shtanga', Math.ceil(ich / 100) / 10); furn(M, 'shtangaderjatel', 2);
        if (m.t === 'yashik') { // eshik ortida 3 ta yashik: petlya xalaqit bermasligi uchun ikki yonida planka
          var ty = y0 + SHK.YASH; qotma(ty); det(M, mi, 'yplanka', SHK.YASH - T, 60, 4, { L1: 'B' }); furn(M, 'konfirmat', 8);
          for (var k = 0; k < 3; k++) { var yy = y0 + 12 + k * 205; mod.yash.push({ x: x + T + 32, y: yy, w: ich - 64, h: 190 }); yashik(M, mi, ich - 2 * T, 450 <= D - 60 ? 450 : 300, 160, [], 0); det(M, mi, 'yfasad', ich - 2 * T - 6, 190, 1, { L1: 'B', W1: 'B', W2: 'B' }); }
        }
      }
      if (m.t !== 'ochiq') eshiklar(M, mi, mod, P, H - P, { chap: b[0], ong: b[1], siljish: P, polka: mod.polka.concat(mod.qotma).map(function (y) { return y - T / 2 - P; }), uzun: true });
      x += w;
    });
    yakunla(M); return M;
  }

  /* ---------- KOMOD, TV TUMBA ---------- */
  function komod(p) {
    var M = yangiModel('komod', p), W = p.W, H = p.H, D = p.D || (p.xil === 'tv' ? 400 : 450), N = KOM.N, J = joy('komod', p), n = J.A.length, KD = D - 18, bh = H - N - T; M.joy = J;
    M.olcham = { W: W, H: H, D: D, P: N };
    var kr = det(M, 0, 'krisha', W, D, 1, { L1: 'A', W1: 'A', W2: 'A' }), bok = [det(M, 0, 'bok', bh, KD, 1, { L1: 'A' }, 'korpus', 'chap')], dno = det(M, 0, 'dno', W - 2 * T, KD, 1, { L1: 'A' }), x = 0, tik = [bok[0]], ichH = bh - T;
    J.A.forEach(function (m, i) { x += m.w; if (i < n - 1) { var s = det(M, 0, 'stoyka', ichH, KD, 1, { L1: 'A' }); s.sx = x; tik.push(s); } });
    bok.push(det(M, 0, 'bok', bh, KD, 1, { L1: 'A' }, 'korpus', 'ong')); tik.push(bok[1]);
    konf(M, bok[0], bok[1], dno, T / 2);
    tik.forEach(function (s, i) { // tepaga konfirmat bilan emas, polkaderjatel burchak bilan: yuzasi toza qoladi
      if (i && i < n) konfY(KD).forEach(function (y) { tesh(dno, 'konf', s.sx - T, y, 7, T); tesh(s, 'torets', 0, y, 5, 50, 'W1'); });
      furn(M, 'ugolok', 2); });
    furn(M, 'konfirmat', 3 * (n - 1)); furn(M, 'nojka', 4 + 2 * (n - 1)); orqa(M, 0, W, bh);
    x = 0;
    J.A.forEach(function (m, i) {
      var w = m.w, chT = i ? T / 2 : T, onT = i < n - 1 ? T / 2 : T, ich = w - chT - onT, mod = { run: 'A', i: i, n: i + 1, qator: 'komod', tur: m.t, x: x, y: N, w: w, h: bh, d: D, ichX: x + chT, ich: ich, fas: [], polka: [], chapIlgak: i < n / 2 }, mi = M.modullar.length; M.modullar.push(mod);
      var c = tik[i], o = tik[i + 1], cs = i ? T : 0, os = i < n - 1 ? T : 0; // stoyka dno ustida turadi
      if (m.t === 'yashik') {
        var r = Math.max(p.xil === 'tv' ? 1 : 3, Math.min(6, Math.round((Math.ceil(H / 40) * 40 - N - T) / 210))), hs = bolish(bh - 2 * TQ * r, r), y = N;
        hs.forEach(function (h) { mod.fas.push(yashikFas(M, mi, x + TQ, y + TQ, w - 2 * TQ, h, 160)); var hb = Math.max(80, Math.min(200, h - 50)), mk = Math.round(Math.max(y - N + TQ + 16, T + 8) + hb / 2);
          yashik(M, mi, ich, Math.floor((KD - 20) / 50) * 50, hb, [], 0); [[c, cs], [o, os]].forEach(function (q) { [53, 245, 373].forEach(function (z) { if (z < KD - 40) tesh2(q[0], mk - q[1], z); }); }); y += h + 2 * TQ; });
      } else {
        var ns = bh > 450 ? Math.max(1, Math.round(bh / 340) - 1) : bh > 380 ? 1 : 0, bo = bolish(ichH - ns * T, ns + 1), yy = T; if (ns) { det(M, mi, 'polka', ich - 2, KD - 20, ns, { L1: 'A' }); furn(M, 'polkaderjatel', 4 * ns); }
        for (var k = 0; k < ns; k++) { yy += bo[k] + T; mod.polka.push(N + yy); pin([c], yy - T - cs, KD - 20, 20); pin([o], yy - T - os, KD - 20, 20); }
        if (m.t === 'eshik') { eshiklar(M, mi, mod, N, bh, { polka: mod.polka.map(function (q) { return q - N - T / 2; }) });
          var fs = mod.fas; fs.forEach(function (f) { petlyaJoy(f.h, mod.polka.map(function (q) { return q - N - T / 2; })).forEach(function (q) { var ch = f.ilgak === 'chap', b = ch ? c : o; [-16, 16].forEach(function (s) { tesh(b, 'planka', q + TQ - (ch ? cs : os) + s, 37, 5, 12); }); }); }); }
      }
      x += w;
    });
    function tesh2(d, x, y) { var bor = d.tesh.filter(function (t) { return t.t === 'nap' && t.x === x && t.y === y; })[0]; if (bor) bor.ch = T; else tesh(d, 'nap', x, y, 5, 12); }
    yakunla(M); return M;
  }

  /* ---------- raqamlash, kesish o'lchami, kromka metri ---------- */
  function yakunla(M) {
    var A = 0, B = 0, tA = M.p.kromkaAyir === false ? 0 : 2; M.detallar = M.detallar.filter(function (d) { return d.q > 0; });
    M.detallar.forEach(function (d, i) {
      d.no = i + 1; var k = d.kr, t = function (e) { return e === 'A' ? tA : 0; };
      d.cL = d.L - t(k.W1) - t(k.W2); d.cW = d.W - t(k.L1) - t(k.L2);
      [['L1', d.L], ['L2', d.L], ['W1', d.W], ['W2', d.W]].forEach(function (e) { if (k[e[0]] === 'A') A += d.q * (e[1] + 30); if (k[e[0]] === 'B') B += d.q * (e[1] + 30); });
    });
    M.fasadlar.forEach(function (f, i) { f.no = i + 1; });
    M.kromka = { A: Math.ceil(A / 1000), B: Math.ceil(B / 1000) };
    M.fasadM2 = Math.ceil(sum(M.fasadlar, function (f) { return f.w * f.h * f.q; }) / 1e4) / 100;
    M.oynaM2 = M.oyna ? Math.ceil(M.oyna.q * M.oyna.w * M.oyna.h / 1e4) / 100 : 0;
  }

  /* ---------- raskroy ---------- */
  function guruhlar(M) { // rang ham kerak: boshqa rangdagi zakazlar birga kesilmaydi
    var g = [{ k: 'korpus', narx: 'ldspOq', rang: M.p.korpus || 'oq', tekstura: false }], f = FASAD[M.p.fasad], e = ESHIK[M.p.eshik];
    if (M.tur !== 'kupe' && f && f.mat === 'ldsp') g.push({ k: 'fasad', narx: f.dekor ? 'ldspDekor' : 'ldspOq', rang: f.dekor ? M.p.fasad : 'oq', tekstura: !!f.dekor });
    if (M.tur === 'kupe' && e && e.mat === 'ldsp') g.push({ k: 'kupe10', narx: 'ldsp10', rang: M.p.eshik, tekstura: e.dekor });
    g.push({ k: 'hdf', narx: 'hdf', rang: 'oq', tekstura: false }); return g;
  }
  function donalar(M, g) { return M.detallar.filter(function (x) { return x.mat === g.k; }).map(function (x) { return { no: x.no, nom: x.nom + (x.tomon || ''), cL: x.cL, cW: x.cW, q: x.q, bur: !g.tekstura }; }); }
  // Katta o'lcham uchun topilgan joylash kichigiga ham to'g'ri keladi. Joylash faqat to'r nuqtalarida qidiriladi va hamma kattaroq
  // nuqtalardan eng kam listlisi olinadi: mebel kattalashganda list soni kamaymaydi. Qo'lda o'zgartirilgan joylashda to'g'ridan-to'g'ri hisob
  var TW = 50, TH = 40, _tor = {}, _torSoni = 0;
  function katta(a, b) { return a.length === b.length && a.every(function (x, i) { return x.nom === b[i].nom && x.q >= b[i].q && x.cL >= b[i].cL && x.cW >= b[i].cW; }); }
  function torNuqta(tur, q, W, H, W2, g, soz, d) {
    var b = {}, x; for (x in q) b[x] = q[x]; b.W = W; b.H = H; if (q.shakl === 'burchak') b.W2 = W2;
    var k = JSON.stringify([tur, g.k, soz.list, b]), c = _tor[k];
    if (c === undefined) { if (_torSoni > 2000) { _tor = {}; _torSoni = 0; } c = { d: donalar(quril(tur, b), g), r: null }; _tor[k] = c; _torSoni++; }
    if (!katta(c.d, d)) return null;
    if (!c.r) c.r = Raskroy.hisob(c.d, soz.list);
    return c.r.sigmadi.length ? null : c;
  }
  function raskroylar(M, soz, tur, q) {
    var ch = chegara(tur, q);
    return guruhlar(M).map(function (g) {
      var d = donalar(M, g), eng = null, W0 = Math.ceil(q.W / TW) * TW, H0 = Math.ceil(q.H / TH) * TH, Z0 = q.shakl === 'burchak' ? Math.ceil(q.W2 / TW) * TW : 0, n = 0, cheg = tur === 'shkaf' || tur === 'komod' ? 110 : 40, dz, dh, dw;
      function yaxshi() { return eng && eng.r.soni <= eng.r.quyi; }
      if (!q.joy) for (dz = 0; dz <= (Z0 ? 100 : 0) && !yaxshi(); dz += TW) for (dh = 0; dh <= 480 && !yaxshi(); dh += TH) {
        for (dw = 0; dw <= 600 && n < cheg; dw += TW) {
          var c = torNuqta(tur, q, W0 + dw, H0 + dh, Z0 + dz, g, soz, d); if (!c) break; n++;
          if (!eng || c.r.soni < eng.r.soni) eng = c; if (yaxshi()) break;
        }
        if (!dw) break;
      }
      var r = eng ? Raskroy.kichraytir(eng.r, eng.d, d) : Raskroy.hisob(d, soz.list);
      return { k: g.k, narx: g.narx, rang: g.rang, tekstura: g.tekstura, r: r };
    }).filter(function (g) { return g.r.soni || g.r.sigmadi.length; });
  }

  /* ---------- narx ---------- */
  function narx(M, ras, soz) {
    var n = soz.narx, mat = [], fur = [], jamiList = 0;
    function qator(a, k, q, b, rang) { q = Math.round(q * 100) / 100; if (q > 0) a.push({ k: k, q: q, b: b, bir: n[k], jami: Math.round(q * n[k]), rang: rang || null }); }
    ras.forEach(function (g) { // bir xil material va rang bitta qatorga
      var bor = mat.filter(function (l) { return l.k === g.narx && l.rang === g.rang; })[0];
      if (bor) { bor.q += g.r.soni; bor.jami = Math.round(bor.q * bor.bir); } else qator(mat, g.narx, g.r.soni, 'list', g.rang); jamiList += g.r.soni; });
    qator(mat, 'raskroy', jamiList, 'list');
    qator(mat, 'kromka2', M.kromka.A, 'm'); qator(mat, 'kromka04', M.kromka.B, 'm'); qator(mat, 'kromkalash', M.kromka.A + M.kromka.B, 'm');
    qator(mat, 'mdf', M.fasadM2, 'm2'); qator(mat, 'oyna', M.oynaM2, 'm2');
    if (M.stol) {
      var uz = Math.ceil(M.stol.W / 10) / 100;
      if (M.stol.tosh) qator(mat, 'stolTosh', uz, 'm'); else { qator(mat, 'stol', M.stol.dona, 'dona'); qator(mat, 'stik', M.stol.stik.length, 'dona'); if (M.stol.burchak) qator(mat, 'burchakStik', 1, 'dona'); }
      if (M.p.fartuk) { if (M.stol.tosh) qator(mat, 'fartukTosh', uz, 'm'); else qator(mat, 'fartuk', M.stol.bolak.length, 'dona'); }
      qator(mat, 'plintus', Math.ceil(M.stol.W / 3000), 'dona'); qator(mat, 'teshik', 2, 'dona');
    }
    Narx.royxat.forEach(function (r) { if (r.g === 'furnitura' && M.furnitura[r.k]) qator(fur, r.k, M.furnitura[r.k], r.b); });
    var S = function (a) { return sum(a, function (l) { return l.jami; }); }, SM = S(mat), SF = S(fur), xarajat = SM + SF;
    // usta foizi umumiy summadan olinadi: T = xarajat*(1+ustama) / (1-usta)
    var TT = Math.ceil(xarajat * (100 + soz.ustama) / (100 - soz.usta) / 10000 - 1e-9) * 10000, U = Math.round(TT * soz.usta / 100);
    return { material: mat, furnitura: fur, SM: SM, SF: SF, xarajat: xarajat, jami: TT, usta: U, sex: TT - xarajat - U, avans: Math.round(TT * soz.avans / 100 / 10000) * 10000 };
  }

  var QUR = { kuxnya: kuxnya, kupe: kupe, shkaf: shkaf, komod: komod };
  function quril(tur, q) { return QUR[tur](q); }
  function tola(tur, p, soz) { var q = {}; for (var k in p) q[k] = p[k]; if (!q.joy) delete q.joy; q.stolUzun = soz.stolUzun; q.kromkaAyir = soz.kromkaAyir; q.listUzun = soz.list.L - 2 * soz.list.chet; return q; }
  function toliq(tur, p, soz) {
    var q = tola(tur, p, soz), M = quril(tur, q);
    M.raskroy = raskroylar(M, soz, tur, q);
    M.sigmadi = M.raskroy.reduce(function (a, g) { return a.concat(g.r.sigmadi); }, []);
    M.narx = narx(M, M.raskroy, soz); return M;
  }
  // yangi zakaz uchun boshlang'ich qiymatlar
  function boshlangich(tur) {
    return {
      kuxnya: { shakl: 'togri', W: 3200, W2: 2400, H: 2200, past: 858, fasad: 'zaytun', korpus: 'oq', stol: 'marmar', fartuk: true, plita: 'gaz', posuda: 0, penal: false, xolod: false, antresol: false, gola: false, daraja: 'orta' },
      kupe: { W: 2400, H: 2400, eshik: 'oyna', korpus: 'oq', daraja: 'orta' },
      shkaf: { W: 1800, H: 2300, D: 600, fasad: 'dub', korpus: 'oq', daraja: 'orta' },
      komod: { xil: 'komod', W: 1200, H: 850, D: 450, fasad: 'dub', korpus: 'oq', daraja: 'orta' }
    }[tur];
  }
  // smetaning 3 varianti: shu o'lcham, boshqa material va furnitura
  function variantlar(tur, p, soz) {
    return ['oddiy', 'orta', 'yuqori'].map(function (d) {
      var q = JSON.parse(JSON.stringify(p)); q.daraja = d;
      if (tur === 'kupe') q.eshik = d === 'oddiy' ? 'oq' : d === 'orta' ? (p.eshik === 'oq' || p.eshik === 'oyna' ? 'dub' : p.eshik) : 'oyna';
      else { var L = FASAD[p.fasad].mat === 'ldsp'; q.fasad = d === 'yuqori' ? (L ? 'qum' : p.fasad) : d === 'orta' ? (tur === 'kuxnya' && L ? 'qum' : p.fasad) : (L ? p.fasad : 'oqL'); if (tur !== 'kuxnya' && d === 'orta' && !L) q.fasad = 'dub'; }
      if (tur === 'kuxnya') q.stol = d === 'yuqori' ? 'qoraTosh' : STOLE[p.stol].tosh ? 'marmar' : p.stol;
      return { d: d, p: q, M: toliq(tur, q, soz) };
    });
  }

  return { toliq: toliq, quril: quril, chegara: chegara, Konstruktor: Konstruktor, boshlangich: boshlangich, variantlar: variantlar, FASAD: FASAD, ESHIK: ESHIK, STOLE: STOLE, DARAJA: DARAJA, TURI: TURI, T: T, TQ: TQ, KORPUS: KORPUS, STOL: STOL, FARTUK: FARTUK, YD: YD, PD: PD, STOL_D: STOL_D, BUR: BUR, KUPE: KUPE, SHK: SHK };
})();
