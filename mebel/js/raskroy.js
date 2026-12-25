/* Raskroy: list bo'yicha detallarni joylash.
   Faqat gilyotina kesimlari — har bir kesim bo'lakni chetdan chetgacha to'g'ri kesadi,
   shuning uchun forma-raskroy stanokida bajarib bo'ladi. Arra qalinligi va list chetini
   tekislash hisobga olinadi. Teksturali listda detal burilmaydi. */
'use strict';
var Raskroy = (function () {
  function birlik(donalar) {
    var a = [];
    donalar.forEach(function (d) {
      for (var i = 0; i < d.q; i++) a.push({ no: d.no, w: d.cL, h: d.cW, bur: !!d.bur });
    });
    return a;
  }
  var SORT = {
    yuza: function (a, b) { return b.w * b.h - a.w * a.h || b.w - a.w; },
    katta: function (a, b) { return Math.max(b.w, b.h) - Math.max(a.w, a.h) || Math.min(b.w, b.h) - Math.min(a.w, a.h); },
    boy: function (a, b) { return b.h - a.h || b.w - a.w; },
    en: function (a, b) { return b.w - a.w || b.h - a.h; }
  };
  var TANLOV = {
    yuza: function (r, w, h) { return r.w * r.h - w * h; },
    qisqa: function (r, w, h) { return Math.min(r.w - w, r.h - h) * 1e4 + Math.max(r.w - w, r.h - h); },
    past: function (r, w, h) { return (r.li * 1e9) + (r.y + h) * 1e4 + r.x; }
  };
  // true => avval gorizontal kesim (butun en bo'ylab), false => vertikal
  var KESIM = {
    qisqa: function (r, w, h) { return (r.w - w) <= (r.h - h); },
    uzun: function (r, w, h) { return (r.w - w) > (r.h - h); },
    gor: function () { return true; },
    ver: function () { return false; }
  };

  function joyla(units, U, V, k, sort, tan, kes) {
    var listlar = [], arr = sort ? units.slice().sort(SORT[sort]) : units;
    var tf = TANLOV[tan], kf = KESIM[kes];
    for (var i = 0; i < arr.length; i++) {
      var u = arr[i], best = null, bs = Infinity;
      for (var li = 0; li < listlar.length; li++) {
        var fr = listlar[li].bosh;
        for (var j = 0; j < fr.length; j++) {
          var r = fr[j]; r.li = li;
          if (u.w <= r.w && u.h <= r.h) { var s1 = tf(r, u.w, u.h); if (s1 < bs) { bs = s1; best = [li, j, u.w, u.h, false]; } }
          if (u.bur && u.h <= r.w && u.w <= r.h) { var s2 = tf(r, u.h, u.w); if (s2 < bs) { bs = s2; best = [li, j, u.h, u.w, true]; } }
        }
      }
      if (!best) {
        var yangi = { joy: [], bosh: [{ x: 0, y: 0, w: U, h: V }] };
        if (u.w <= U && u.h <= V) { listlar.push(yangi); best = [listlar.length - 1, 0, u.w, u.h, false]; }
        else if (u.bur && u.h <= U && u.w <= V) { listlar.push(yangi); best = [listlar.length - 1, 0, u.h, u.w, true]; }
        else return null; // listga sig'maydi
      }
      var L = listlar[best[0]], rr = L.bosh[best[1]], w = best[2], h = best[3];
      L.joy.push({ no: u.no, x: rr.x, y: rr.y, w: w, h: h, bur: best[4] });
      L.bosh.splice(best[1], 1);
      var rw = rr.w - w - k, rh = rr.h - h - k;
      if (kf(rr, w, h)) {
        if (rh > 0) L.bosh.push({ x: rr.x, y: rr.y + h + k, w: rr.w, h: rh });
        if (rw > 0) L.bosh.push({ x: rr.x + w + k, y: rr.y, w: rw, h: h });
      } else {
        if (rw > 0) L.bosh.push({ x: rr.x + w + k, y: rr.y, w: rw, h: rr.h });
        if (rh > 0) L.bosh.push({ x: rr.x, y: rr.y + h + k, w: w, h: rh });
      }
    }
    return listlar;
  }

  function foydali(r) { return Math.min(r.w, r.h) >= 200 && Math.max(r.w, r.h) >= 400; }
  function baho(listlar) {
    var f = 0;
    listlar.forEach(function (l) { l.bosh.forEach(function (r) { if (foydali(r)) f += Math.pow(r.w * r.h / 1e6, 2); }); });
    return listlar.length * 1000 - f;
  }

  // donalar: [{no, cL, cW, q, bur}]  list: {L, W, chet, arra}
  // Qaytaradi: listlar, foizlar, sigmadi (listdan katta detallar, ekranda ogohlantiriladi) va quyi (yuzaga ko'ra eng kam list soni)
  function hisob(donalar, list) {
    var U = list.L - 2 * list.chet, V = list.W - 2 * list.chet, k = list.arra;
    var sig = function (d) { return (d.cL <= U && d.cW <= V) || (d.bur && d.cW <= U && d.cL <= V); };
    var sigmadi = donalar.filter(function (d) { return !sig(d); }), units = birlik(donalar.filter(sig)), eng = null, eb = Infinity;
    if (units.length) {
      Object.keys(SORT).forEach(function (s) {
        Object.keys(TANLOV).forEach(function (t) {
          Object.keys(KESIM).forEach(function (kk) {
            var b, r = joyla(units, U, V, k, s, t, kk);
            if (r && (b = baho(r)) < eb - 1e-9) { eb = b; eng = r; }
          });
        });
      });
    }
    if (eng && eng.length > 1) {
      var urug = 7, rnd = function () { urug = (urug * 1103515245 + 12345) % 2147483648; return urug / 2147483648; };
      var nomlar = Object.keys(SORT), tn = Object.keys(TANLOV), kn = Object.keys(KESIM), yuzaQ = Math.ceil(units.reduce(function (a, u) { return a + (u.w + k) * (u.h + k); }, 0) / ((U + k) * (V + k)) - 1e-9);
      for (var tt = 0; tt < (units.length > 24 ? 40 : 160) && eng.length > yuzaQ; tt++) {
        var f = 0.75 + rnd() * 0.5, ar = units.slice().sort(SORT[nomlar[tt % nomlar.length]]);
        for (var q2 = 0; q2 < ar.length; q2++) { var z = Math.min(ar.length - 1, q2 + Math.floor(rnd() * rnd() * 6 * f)), v = ar[q2]; ar[q2] = ar[z]; ar[z] = v; }
        var bq = joyla(ar, U, V, k, null, tn[tt % 3], kn[(tt >> 1) % 4]), bb;
        if (bq && (bb = baho(bq)) < eb - 1e-9) { eb = bb; eng = bq; }
      }
    }
    var maydon = units.reduce(function (a, u) { return a + (u.w + k) * (u.h + k); }, 0);
    var r = yakun((eng || []).map(function (l) {
      return {
        joy: l.joy.map(function (p) { return { no: p.no, x: p.x + list.chet, y: p.y + list.chet, w: p.w, h: p.h, bur: p.bur }; }),
        qoldiq: l.bosh.filter(foydali).map(function (q) { return { x: q.x + list.chet, y: q.y + list.chet, w: q.w, h: q.h }; }).sort(function (a, b) { return b.w * b.h - a.w * a.h; })
      };
    }), list);
    // quyi chegara: yuza bo'yicha, hamda yon yoniga qo'yib bo'lmaydigan katta detallar qatorlari bo'yicha
    var qat = 0; units.forEach(function (u) { if ((!u.bur || u.w > V) && u.w > U / 2) qat += u.h + k; });
    r.sigmadi = sigmadi; r.quyi = Math.max(Math.ceil(maydon / ((U + k) * (V + k)) - 1e-9), Math.ceil(qat / (V + k) - 1e-9));
    return r;
  }
  function yakun(listlar, list) {
    var yuza = 0, qol = 0, n = listlar.length, bir = list.L * list.W, dona = 0;
    listlar.forEach(function (l) {
      var a = l.joy.reduce(function (s, p) { return s + p.w * p.h; }, 0);
      l.chiqindi = 100 * (1 - a / bir); yuza += a; dona += l.joy.length;
      l.qoldiq.forEach(function (q) { qol += q.w * q.h; });
    });
    return {
      list: list, listlar: listlar, soni: n, dona: dona, yuza: yuza,
      chiqindi: n ? 100 * (1 - yuza / (n * bir)) : 0,   // listning detalga ishlatilmagan qismi, %
      qoldiq: n ? 100 * qol / (n * bir) : 0             // shundan keyingi zakazga yaraydigan qoldiq, %
    };
  }
  // Kattaroq mebel joylashuvini shu o'lchamga olib kelish: har detal o'z joyida qoladi, o'lchami kichrayadi.
  // katta va donalar bir xil tartibda: katta[i] o'rniga donalar[i] qo'yiladi
  function kichraytir(r, katta, donalar) {
    var dd = {}, qol = {}; katta.forEach(function (d, i) { dd[d.no] = donalar[i]; qol[d.no] = donalar[i].q; });
    var listlar = r.listlar.map(function (l) {
      var bosh = [], joy = l.joy.filter(function (p) { if (qol[p.no] > 0) { qol[p.no]--; return true; } bosh.push(p); return false; }); // ortiqcha detal olinadi, joyi bo'sh qoldiq bo'ladi
      return {
        qoldiq: l.qoldiq.concat(bosh.map(function (p) { return { x: p.x, y: p.y, w: p.w, h: p.h }; }).filter(foydali)).sort(function (a, b) { return b.w * b.h - a.w * a.h; }),
        joy: joy.map(function (p) { var d = dd[p.no]; return { no: d.no, x: p.x, y: p.y, w: p.bur ? d.cW : d.cL, h: p.bur ? d.cL : d.cW, bur: p.bur }; })
      };
    }).filter(function (l) { return l.joy.length; });
    var y = yakun(listlar, r.list);
    y.sigmadi = []; y.quyi = r.quyi;
    return y;
  }
  return { hisob: hisob, kichraytir: kichraytir, foydali: foydali };
})();
