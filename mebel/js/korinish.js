/* Rasm: mebel katalog sahifasidagi kabi chiziladi. Oddiy canvas, hamma narsa Hisob bergan haqiqiy o'lchamlardan.
   Yuza (face): A — orqa devor bo'ylab, B — o'ng devor bo'ylab (burchakli kuxnya). d — devordan chuqurlik. */
'use strict';
var Korinish = (function () {
  var T = Tekstura, qatlam = [];
  var RANG = { oq: '#ECE9E2', oqL: '#EFEDE8', qum: '#D3C3A9', zaytun: '#7C8168', grafit: '#44484A' };
  var KORPUS = { oq: '#EFECE5', kulrang: '#A9A7A1', grafit: '#4A4D4E' };
  var TEMA = {
    kunduz: null,
    bronza: { devor: ['#4A4035', '#201B16'], devorB: ['#2B251E', '#3D342A'], pol: '#4E3C2A', plintus: '#3A3229', texnika: '#0F0D0B', yorug: 0.30, soya: 0.62, matn: '#F6F0E7', urgu: '#E9C893', yorliq: 'rgba(28,25,22,.86)', nur: 'rgba(255,205,135,' },
    oq: { devor: ['#F1F2F5', '#D6D8DE'], devorB: ['#D9DBE1', '#ECEDF1'], pol: '#B4AFA8', plintus: '#FFFFFF', texnika: '#17181B', yorug: 0.5, soya: 0.4, matn: '#0B0B0D', urgu: '#0B0B0D', yorliq: 'rgba(255,255,255,.92)' },
    kok: { devor: ['#EAF1FA', '#C6D5E9'], devorB: ['#CBD9EB', '#E3ECF7'], pol: '#9FA9B8', plintus: '#FFFFFF', texnika: '#101B2E', yorug: 0.5, soya: 0.4, matn: '#0C1A33', urgu: '#1F4E94', yorliq: 'rgba(255,255,255,.92)' }
  };
  var TM = { devor: ['#EDE6DB', '#D8CDBC'], devorB: ['#D9CFBF', '#E9E1D4'], pol: '#BFA57F', plintus: '#F6F2EB', texnika: '#26231F', yorug: 0.55, soya: 0.42, matn: '#2A2620', urgu: '#A5502B', yorliq: 'rgba(233,225,212,.9)' }; TEMA.kunduz = TM; var hozirgi = 'kunduz';
  var JEZ = ['#7E6338', '#E2C48D', '#B08C52', '#6B5230'], PO = ['#8E9194', '#F1F3F4', '#B9BDC0', '#7B7F82'];
  var STOLT = { marmar: 'marmar', beton: 'beton', dubStol: 'dub', qoraTosh: 'qoraTosh' };
  function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function tus(c, k) { var a = hex(c), q = k > 0 ? 255 : 0, m = Math.abs(k); return 'rgb(' + a.map(function (v) { return Math.round(v + (q - v) * m); }).join(',') + ')'; }

  // o: {dpr, olcham, tepa, past, ochiq (0..1 ichini ko'rsatish), tanlangan (modul indeksi)}. Qaytaradi: bosish uchun joylar [{m, q: [[x,y]...]}] CSS px da
  function chiz(cv, M, o) {
    o = o || {};
    var g = cv.getContext('2d'), PW = cv.width, PH = cv.height, dp = o.dpr || 1, O = M.olcham, W = O.W, H = O.H, kux = M.tur === 'kuxnya', kup = M.tur === 'kupe', B = !!O.burchak, W2 = O.W2 || 0;
    var zr = kux ? 578 : O.D, hc = kux || H > 1500 ? 1250 : 1100, Dc = B ? 5600 : 9500, cx = B ? W * 0.40 : W / 2, ol = o.olcham ? 1 : 0;
    var tepa = (o.tepa || 0) * dp, past = (o.past || 0) * dp, av = PH - tepa - past, s, X0, Yh;
    function k(z) { return Dc / (Dc + zr - z); }
    if (B) { // burchakli: chap chet, o'ng devor va yaqin tomon hammasi sig'sin
      var ks = k(W2), kw = k(0), L = cx * k(zr), R0 = (W - cx) * ks, tp = Math.max((H - hc) * ks, (H - hc) * kw), pb = hc * ks;
      s = Math.min(PW * 0.96 / (L + R0 + 60), av * 0.95 / (tp + pb)); X0 = PW * 0.02 + (PW * 0.96 - (L + R0) * s) / 2 + L * s; Yh = tepa + (av - (tp + pb) * s) * 0.45 + tp * s;
    } else {
      var Wk = Math.max(W, kux || kup ? 0 : 1500), Hk = Math.max(H, kux || kup ? 0 : 1250);
      s = Math.min(PW * (ol ? 0.80 : 0.90) / (Wk + 60), av * (ol ? 0.74 : 0.86) / Hk); X0 = PW / 2 - (ol ? PW * 0.035 : 0);
      var bosh = av - H * s, Yb = Math.round(PH - past - Math.max(av * (ol ? 0.15 : 0.07), Math.min(bosh * 0.4, av * 0.24))); Yh = Yb - hc * s;
    }
    function X(x, z) { return X0 + (x - cx) * s * k(z); }
    function Y(y, z) { return Yh - (y - hc) * s * k(z); }
    function P(f, u, y) { return f.r === 'B' ? [X(W - f.d, u), Y(y, u)] : [X(u, f.d), Y(y, f.d)]; }
    function A(d) { return { r: 'A', d: d }; }
    function F(r, d) { return { r: r, d: d }; }
    function Q(f, u0, y0, u1, y1) { var q = [P(f, u0, y1), P(f, u1, y1), P(f, u1, y0), P(f, u0, y0)]; if (f.r !== 'B') q = q.map(function (p) { return [Math.round(p[0]), Math.round(p[1])]; }); q.f = f; q.u = [u0, u1]; q.v = [y0, y1]; return q; } // tepa-chap, tepa-o'ng, past-o'ng, past-chap
    function yol(q) { g.beginPath(); q.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
    function toldir(q, c) { g.fillStyle = c; yol(q); g.fill(); }
    function gr(a, b, st) { var q = g.createLinearGradient(a[0], a[1], b[0], b[1]); st.forEach(function (c, i) { q.addColorStop(Array.isArray(c) ? c[0] : i / (st.length - 1), Array.isArray(c) ? c[1] : c); }); return q; }
    function rect(r, f) { g.fillStyle = f; g.fillRect(r.x, r.y, r.w, r.h); }
    function box(q) { return { x: q[0][0], y: q[0][1], w: Math.max(1, q[1][0] - q[0][0]), h: Math.max(1, q[3][1] - q[0][1]) }; }
    // ustki yuza (stoleshnitsa, plita): u — devor bo'ylab, d0..d1 — chuqurlik
    function U(r, u0, u1, d0, d1, y) { function p(u, d) { return r === 'B' ? [X(W - d, u), Y(y, u)] : [X(u, d), Y(y, d)]; } return [p(u0, d0), p(u1, d0), p(u1, d1), p(u0, d1)]; }

    // tekstura: piksel haqiqiy santimetrga mos. B yuzada perspektiva bo'lgani uchun tor tasmalar bilan
    function tekstura(q, nom, gor, ofx, ofy) {
      var tx = T.ol(nom), Z = 1000 / T.ZICH, f = q.f, pt = g.createPattern(tx, 'repeat'); ofx = ofx || 0; ofy = ofy || 0;
      function qo(cl, x, y, sx, sy, w, h) { g.save(); yol(cl); g.clip(); g.translate(x, y); g.scale(sx, sy); if (gor) { g.rotate(-Math.PI / 2); g.translate(-h, 0); var v = w; w = h; h = v; } g.scale(Z, Z); g.translate(-ofx, -ofy); g.fillStyle = pt; g.fillRect(ofx, ofy, w / Z + 2, h / Z + 2); g.restore(); }
      if (f.r !== 'B') { var b = box(q), m = s * k(f.d); qo(q, b.x, b.y, m, m, b.w / m, b.h / m); return; }
      for (var u = q.u[0]; u < q.u[1]; u += 80) { var u1 = Math.min(q.u[1], u + 80), st = Q(f, u, q.v[0], Math.min(q.u[1], u1 + 4), q.v[1]), sy = s * k((u + u1) / 2), sx = (st[1][0] - st[0][0]) / (Math.min(q.u[1], u1 + 4) - u); var of0 = ofx; if (!gor) ofx = of0 + (u - q.u[0]) / Z; else ofy += u > q.u[0] ? 80 / Z : 0; qo(st, st[0][0], Math.min(st[0][1], st[1][1]), sx, sy, u1 - u + 6, q.v[1] - q.v[0] + 60); if (!gor) ofx = of0; }
    }
    // yumshoq qatlam: kichraytirib kattalashtirish. ctx.filter kerak emas (iPhone uni bilmaydi)
    function yumshoq(fn, mode, alpha) {
      var i, dj = 4; function qt(n) { var c = qatlam[n] || (qatlam[n] = T.tuval(8, 8)); c.width = Math.max(2, Math.round(PW / Math.pow(2, n + 1))); c.height = Math.max(2, Math.round(PH / Math.pow(2, n + 1))); var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return x; }
      var a = qt(0); a.scale(a.canvas.width / PW, a.canvas.height / PH); fn(a);
      for (i = 1; i < dj; i++) { var p = qt(i); p.drawImage(qatlam[i - 1], 0, 0, p.canvas.width, p.canvas.height); }
      for (i = dj - 2; i >= 0; i--) { var u = qt(i); u.drawImage(qatlam[i + 1], 0, 0, u.canvas.width, u.canvas.height); }
      g.save(); g.globalCompositeOperation = mode || 'source-over'; g.globalAlpha = alpha == null ? 1 : alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(qatlam[0], 0, 0, PW, PH); g.restore();
    }
    function soya(qs, a0) { yumshoq(function (a) { a.fillStyle = 'rgba(15,10,5,' + a0 + ')'; qs.forEach(function (q) { a.beginPath(); q.forEach(function (p, i) { if (i) a.lineTo(p[0], p[1]); else a.moveTo(p[0], p[1]); }); a.closePath(); a.fill(); }); }); }

    /* ---------- xona ---------- */
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    rect({ x: 0, y: 0, w: PW, h: PH }, gr([0, 0], [PW, PH * 0.9], TM.devor));
    var Yp = Math.round(Y(0, 0)), zt = Math.min(zr + Dc * 0.6, zr + Dc - 700);
    if (B) toldir([[X(W, 0), -10], [PW + 10, -10], [PW + 10, PH + 10], [X(W, zt), Y(0, zt)], [X(W, 0), Y(0, 0)]], gr([X(W, 0), 0], [PW, 0], TM.devorB));
    var rn = T.tasodif(5), xs = Math.floor((-X0 / s) / 190) - 6, i, j; g.save(); g.beginPath(); if (B) { g.moveTo(0, Yp); g.lineTo(X(W, 0), Yp); g.lineTo(X(W, zt), Y(0, zt)); g.lineTo(X(W, zt), PH); g.lineTo(0, PH); } else g.rect(0, Yp, PW, PH - Yp); g.clip();
    rect({ x: 0, y: Yp, w: PW, h: PH - Yp }, TM.pol);
    for (i = xs; i < -xs + W / 190 + 6; i++) {
      var a0 = i * 190, tn = (rn() - 0.5) * 0.16, qat = [0, 250 + rn() * 500]; while (qat[qat.length - 1] < zt) qat.push(qat[qat.length - 1] + 700 + rn() * 500);
      for (j = 0; j < qat.length - 1; j++) { var z0 = qat[j], z1 = Math.min(zt, qat[j + 1]), p = [[X(a0, z0), Y(0, z0)], [X(a0 + 190, z0), Y(0, z0)], [X(a0 + 190, z1), Y(0, z1)], [X(a0, z1), Y(0, z1)]], rq = tus(TM.pol, tn + (rn() - 0.5) * 0.08);
        if (z1 <= z0 || Math.max(p[1][0], p[2][0]) < 0 || Math.min(p[0][0], p[3][0]) > PW) continue; toldir(p, rq); g.strokeStyle = 'rgba(30,20,10,.22)'; g.lineWidth = Math.max(1, 0.5 * dp); g.beginPath(); g.moveTo(p[3][0], p[3][1]); g.lineTo(p[2][0], p[2][1]); g.moveTo(p[1][0], p[1][1]); g.lineTo(p[2][0], p[2][1]); g.stroke(); }
    }
    rect({ x: 0, y: Yp, w: PW, h: PH - Yp }, gr([0, Yp], [0, PH], ['rgba(20,12,4,.22)', 'rgba(20,12,4,.02)', 'rgba(20,12,4,.12)'])); g.restore();
    toldir(Q(A(14), -9000, 0, B ? W : 9000, 80), TM.plintus); if (B) toldir(Q(F('B', 14), 0, 0, zt, 80), tus(TM.plintus, -0.06));

    /* ---------- umumiy chizish ---------- */
    function metall(q, gor, nom) { var c = nom || JEZ; toldir(q, gor ? gr(q[0], q[3], [c[1], c[2], c[0], c[3]]) : gr(q[0], q[1], [c[0], c[1], c[2], c[3]])); }
    function ruchka(f, u, y, uz, gor) { if (M.p.gola) return; var q = gor ? Q(f, u - uz / 2, y - 6, u + uz / 2, y + 6) : Q(f, u - 6, y - uz / 2, u + 6, y + uz / 2); g.save(); g.translate(dp * 0.8, dp * 1.2); toldir(q, 'rgba(0,0,0,.28)'); g.restore(); metall(q, gor); }
    var fkey = kup ? M.p.eshik : M.p.fasad, KOR = KORPUS[M.p.korpus] || KORPUS.oq, TIRQ = fkey === 'oq' || fkey === 'qum' || fkey === 'oqL' ? '#3A352D' : '#1D1913';
    function yuza(f, x, y, w, h, key, gor, seed) {
      var q = Q(f, x, y, x + w, y + h), bB = f.r === 'B';
      if (key === 'yongoq' || key === 'dub') tekstura(q, key, gor, (x * 0.5) % 900 + (gor ? y * 0.37 : 0), (gor ? x * 0.5 : (y + h) * 0.5) + (seed || 0) * 37); else toldir(q, RANG[key]);
      var br = 0.5 - (q[0][0] + q[1][0]) / 2 / PW; toldir(q, gr(q[0], [q[0][0] + (q[1][0] - q[0][0]) * 0.6, q[3][1]], ['rgba(255,255,255,' + (0.10 + br * 0.08).toFixed(3) + ')', 'rgba(255,255,255,0)', 'rgba(0,0,0,' + (0.09 - br * 0.05).toFixed(3) + ')']));
      if (bB) toldir(q, 'rgba(20,12,4,.10)');
      var l = Math.max(1, Math.round(0.6 * dp)); g.lineWidth = l; // qirra
      [[0, 1, 'rgba(255,255,255,.34)'], [0, 3, 'rgba(255,255,255,.18)'], [3, 2, 'rgba(0,0,0,.24)'], [1, 2, 'rgba(0,0,0,.18)']].forEach(function (e) { g.strokeStyle = e[2]; g.beginPath(); g.moveTo(q[e[0]][0], q[e[0]][1]); g.lineTo(q[e[1]][0], q[e[1]][1]); g.stroke(); });
      return q;
    }
    function yumRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    var joylar = []; function joyQosh(mi, q) { joylar.push({ m: mi, q: q.map(function (p) { return [p[0] / dp, p[1] / dp]; }) }); }
    // tartib: uzoqdan yaqinga
    function tartib(q) { var a = []; M.modullar.forEach(function (m, i) { if (q.indexOf(m.qator) >= 0) a.push([m, i]); }); return a.sort(function (x, y) { return x[0].run === y[0].run ? x[0].x - y[0].x : x[0].run === 'A' ? -1 : 1; }); }

    if (kux) kuxnya(); else if (kup) kupe(); else if (M.tur === 'shkaf') shkaf(); else komod();

    /* ---------- kuxnya ---------- */
    function kuxnya() {
      var st = M.stol, tk = STOLT[st.tur], y1 = O.past, N = O.nojka, YF = 318, qA = st.qism[0], bosh = qA.x0;
      var sh = []; if (qA.x1 > bosh) { sh.push(Q(A(0), bosh + 30, -60, W, O.past - 40), Q(A(0), bosh + 30, O.yuqY - 70, W + (B ? 0 : 90), H - 40)); } M.modullar.forEach(function (m) { if (m.qator === 'baland') sh.push(Q(A(0), m.x + 40, -60, m.x + m.w + 60, m.y + m.h - 60)); }); if (B) sh.push(Q(F('B', 0), 0, -40, W2 + 70, O.past - 40), Q(F('B', 0), 0, O.yuqY - 70, W2 + 60, H - 40)); soya(sh, TM.soya);
      soya([[[X(-10, 420), Y(0, 420)], [X(W + 30, 420), Y(0, 420)], [X(W + (B ? 0 : 110), zr + 210), Y(0, zr + 210)], [X(-10, zr + 150), Y(0, zr + 150)]]].concat(B ? [[[X(W - 900, 420), Y(0, 420)], [X(W, 420), Y(0, 420)], [X(W, W2 + 100), Y(0, W2 + 100)], [X(W - 760, W2 + 100), Y(0, W2 + 100)]]] : []), 0.67);
      var vyt = M.modullar.filter(function (m) { return m.tur === 'vytyajka'; })[0];
      if (M.p.fartuk) st.qism.forEach(function (q) {
        [[q.run === 'B' ? 0 : q.x0, q.x1, O.yuqY]].concat(vyt && vyt.run === q.run ? [[vyt.x, vyt.x + vyt.w, vyt.y]] : []).forEach(function (r) { var fq = Q(F(q.run, 6), r[0], y1, r[1], r[2]); tekstura(fq, tk, tk === 'dub', 120, 30); toldir(fq, gr(fq[0], fq[2], ['rgba(255,255,255,.10)', 'rgba(0,0,0,.05)'])); if (q.run === 'B') toldir(fq, 'rgba(20,12,4,.10)'); });
        q.stik.forEach(function (x) { toldir(Q(F(q.run, 6), x - 1, y1, x + 1, O.yuqY), 'rgba(0,0,0,.28)'); });
      });
      if (TM.nur && M.p.fartuk) st.qism.forEach(function (q) { var nq = Q(F(q.run, 7), q.run === 'B' ? 0 : q.x0, y1, q.x1, O.yuqY); g.save(); g.globalCompositeOperation = 'multiply'; toldir(nq, 'rgb(150,132,112)'); g.globalCompositeOperation = 'screen'; toldir(nq, gr(nq[0], nq[3], [[0, TM.nur + '.85)'], [0.35, TM.nur + '.34)'], [1, TM.nur + '.04)']])); g.restore(); }); // yuqori shkaf ostidagi yoritgich
      else soya([Q(A(0), bosh, O.yuqY - 170, W, O.yuqY + 40)].concat(B ? [Q(F('B', 0), 0, O.yuqY - 170, W2, O.yuqY + 40)] : []), TM.soya * 0.9);
      // baland shkaf va muzlatgich
      tartib(['baland']).forEach(function (a) { var m = a[0]; if (m.tur === 'xolod') xolod(m, a[1]); else penal(m, a[1]); });
      function osma(run) {
        tartib(['yuqori', 'ant']).forEach(function (a, n) {
          var m = a[0]; if (m.run !== run) return; var f = F(run, YF), kq = Q(F(run, YF - 18), m.x, m.y, m.x + m.w, m.y + m.h); joyQosh(a[1], kq);
          if (m.tur === 'ochiq') { ichi(m, run, YF - 18); return; }
          toldir(kq, TIRQ); m.fas.forEach(function (e, i) { yuza(f, e.x, e.y, e.w, e.h, fkey, false, n + i); if (e.tur === 'lift') ruchka(f, e.x + e.w / 2, e.y + 34, 160, true); if (e.tur === 'eshik') ruchka(f, e.ilgak === 'chap' ? e.x + e.w - 38 : e.x + 38, e.y + 130, 160, false); });
          if (m.tur === 'vytyajka') metall(Q(F(run, YF + 14), m.x + 6, m.y - 32, m.x + m.w - 6, m.y), true, PO);
        });
        // osti va oxirgi yon
        var oxir = M.modullar.filter(function (m) { return m.run === run && m.qator === 'yuqori'; }).pop(); if (oxir && run === 'B') { toldir([[X(W - YF, W2), Y(H, W2)], [X(W, W2), Y(H, W2)], [X(W, W2), Y(oxir.y, W2)], [X(W - YF, W2), Y(oxir.y, W2)]], tus(KOR, -0.06)); }
      }
      osma('A');
      // stoleshnitsa
      function stol(run) {
        st.qism.forEach(function (q) {
          if (q.run !== run) return; var x0 = q.x0, x1 = q.x1, u = U(run, x0, x1, 0, 600, y1); g.save(); yol(u); g.clip(); var ub = [[Math.min(u[0][0], u[3][0]), u[0][1]], [Math.max(u[1][0], u[2][0]), u[0][1]], [Math.max(u[1][0], u[2][0]), Math.max(u[2][1], u[3][1])], [Math.min(u[0][0], u[3][0]), Math.max(u[2][1], u[3][1])]]; if (run === 'B') ub = [[u[3][0] < u[0][0] ? u[3][0] : u[0][0], Math.min(u[0][1], u[1][1])], [u[1][0], Math.min(u[0][1], u[1][1])], [u[1][0], u[2][1]], [Math.min(u[3][0], u[0][0]), u[2][1]]]; ub.f = A(600);
          tekstura(ub, tk, tk === 'dub', 60, 400); toldir(ub, gr(ub[0], ub[3], ['rgba(0,0,0,.22)', 'rgba(255,255,255,.22)'])); g.restore();
          q.stik.forEach(function (x) { toldir(U(run, x - 4, x + 4, 0, 600, y1), '#B9BDC0'); });
          M.modullar.forEach(function (m) { if (m.run === run && m.qator === 'past') { if (m.tur === 'moyka') moyka(m); if (m.tur === 'duxovka' || m.tur === 'plita') plita(m); } });
          var qr = Q(F(run, 600), x0, y1 - 38, run === 'A' && B ? W - 600 : x1, y1); tekstura(qr, tk, tk === 'dub', 300, 90); toldir(qr, gr(qr[0], qr[3], ['rgba(255,255,255,.30)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.24)']));
          q.stik.forEach(function (x) { toldir(Q(F(run, 600), x - 4, y1 - 38, x + 4, y1), '#B9BDC0'); });
          if (run === 'B') { var e = [[X(W - 600, x1), Y(y1, x1)], [X(W, x1), Y(y1, x1)], [X(W, x1), Y(y1 - 38, x1)], [X(W - 600, x1), Y(y1 - 38, x1)]]; e.f = A(x1); e.u = [W - 600, W]; e.v = [y1 - 38, y1]; tekstura(e, tk, tk === 'dub', 100, 200); toldir(U('B', 600, 604, 0, 600, y1), 'rgba(0,0,0,.35)'); }
        });
      }
      function moyka(m) {
        var c = m.x + m.w / 2, w = Math.min(700, m.w - 80), r = m.run; toldir(U(r, c - w / 2, c + w / 2, 90, 510, y1), PO[2]); toldir(U(r, c - w / 2 + 25, c + w / 2 - 25, 120, 490, y1), '#4C4F50');
        var p0 = r === 'B' ? [X(W - 80, c), Y(y1, c)] : [X(c, 80), Y(y1, 80)], ks = s * k(r === 'B' ? c : 80), rr = 95 * ks, kh = 300 * ks, lw = Math.max(1.8 * dp, 24 * ks), yo = r === 'B' ? -1 : 1; g.lineCap = 'round';
        [[lw + dp, 'rgba(0,0,0,.25)', dp], [lw, JEZ[2], 0], [lw * 0.35, JEZ[1], -lw * 0.18]].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = q[0]; g.beginPath(); g.moveTo(p0[0] + q[2], p0[1]); g.lineTo(p0[0] + q[2], p0[1] - kh + rr); g.arc(p0[0] + yo * rr + q[2], p0[1] - kh + rr, rr, yo > 0 ? Math.PI : 0, yo > 0 ? 0 : Math.PI, yo < 0); g.lineTo(p0[0] + yo * 2 * rr + q[2], p0[1] - kh + rr + 45 * ks); g.stroke(); }); g.lineCap = 'butt';
      }
      function plita(m) {
        var c = m.x + m.w / 2, r = m.run; toldir(U(r, c - 290, c + 290, 50, 560, y1 + 6), M.p.plita === 'gaz' ? '#2A2C2D' : '#0F1011'); toldir(Q(F(r, 560), c - 290, y1, c + 290, y1 + 6), '#2B2D2E');
        if (M.p.plita === 'gaz') [[-145, 180], [145, 180], [-145, 420], [145, 420]].forEach(function (q) { var y = y1 + 30, a = 95; [[c + q[0] - a, c + q[0] + a, q[1] - 6, q[1] + 6], [c + q[0] - 6, c + q[0] + 6, q[1] - a, q[1] + a]].forEach(function (z) { toldir(U(r, z[0], z[1], z[2], z[3], y), '#0B0C0C'); }); });
      }
      stol('A');
      function pastlar(run) {
        var a = tartib(['past']).filter(function (q) { return q[0].run === run; }), x0 = run === 'A' ? bosh : 600, x1 = run === 'A' ? (B ? W - 578 : W) : W2, f = F(run, zr); if (x1 <= x0) return;
        var ts = Q(F(run, 520), x0, 0, x1, N); toldir(ts, tus(RANG.grafit, -0.25)); toldir(ts, gr(ts[0], ts[3], ['rgba(0,0,0,.65)', 'rgba(0,0,0,.15)'])); toldir(Q(F(run, zr - 1), x0, N, x1, y1 - 38), TIRQ);
        a.forEach(function (q, n) {
          var m = q[0]; joyQosh(q[1], Q(f, m.x, N, Math.min(m.x + m.w, x1), y1 - 38)); if (m.tur === 'duxovka') duxovka(m, f, m.y + 120, 595);
          m.fas.forEach(function (e, i) {
            yuza(f, e.x, e.y, e.w, e.h, fkey, e.tur === 'yashik' && m.tur !== 'butilka' || e.tur === 'falsh', n + i); if (e.tur === 'yashik' && m.tur !== 'butilka') ruchka(f, e.x + e.w / 2, e.y + e.h - 44, 192, true);
            if (e.tur === 'posuda' || m.tur === 'butilka') ruchka(f, e.x + e.w / 2, e.y + e.h - 60, m.tur === 'butilka' ? 96 : 160, true); if (e.tur === 'eshik') ruchka(f, e.ilgak === 'chap' ? e.x + e.w - 38 : e.x + 38, e.y + e.h - 130, 160, false);
          });
          if (M.p.gola) { metall(Q(f, m.x, y1 - 38 - 26, m.x + m.w, y1 - 38 - 14), true, ['#3A3B3C', '#6A6C6E', '#4A4C4E', '#2A2B2C']); }
        });
        if (run === 'B') { yuzaYon(W2, W - zr, W, N, y1 - 38); }
        var os = Q(F(run, zr + 1), x0, y1 - 98, x1, y1 - 38); toldir(os, gr(os[0], os[3], ['rgba(0,0,0,.42)', 'rgba(0,0,0,0)']));
      }
      function yuzaYon(z, xa, xb, ya, yb) { var q = Q(A(z), xa, ya, xb, yb); toldir(q, tus(KOR, -0.05)); toldir(q, gr(q[0], q[2], ['rgba(255,255,255,.12)', 'rgba(0,0,0,.10)'])); }
      pastlar('A'); if (B) { stol('B'); osma('B'); pastlar('B'); }
      if (!B) bezak();
      function bezak() {
        var a = M.modullar.filter(function (m) { return m.qator === 'past'; }), ox = a[a.length - 1], bs = a[0].tur === 'moyka' || a[0].tur === 'duxovka' || a[0].tur === 'plita' ? null : a[0];
        if (ox.tur !== 'moyka' && ox.tur !== 'duxovka' && ox.tur !== 'plita') { var bx = ox.x + ox.w * 0.55, bw = Math.min(230, ox.w * 0.6), q = Q(A(70), bx - bw / 2, y1, bx + bw / 2, y1 + 330), b = box(q), rr = 26 * s; g.fillStyle = 'rgba(0,0,0,.22)'; yumRect(b.x + 3 * dp, b.y + 2 * dp, b.w, b.h, rr); g.fill(); g.save(); yumRect(b.x, b.y, b.w, b.h, rr); g.clip(); tekstura(q, M.p.fasad === 'dub' || M.p.stol === 'dubStol' ? 'yongoq' : 'dub', false, 300, 100); g.restore(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(b.x + b.w / 2, b.y + 34 * s, Math.max(1, 12 * s), 0, 6.3); g.fill(); }
        if (bs && bs !== ox) idish(X(bs.x + bs.w * 0.36, 260), Y(y1, 260), 1);
      }
    }
    function duxovka(m, f, y, h) { // o'rnatiladigan pech yoki mikro
      var x0 = m.x + 2, x1 = m.x + m.w - 2, r = Q(f, x0, y, x1, y + h), kich = h < 450; toldir(r, TM.texnika); var pn = Q(f, x0, y + h - (kich ? 60 : 90), x1, y + h); toldir(pn, gr(pn[0], pn[3], ['rgba(255,255,255,.16)', 'rgba(255,255,255,.05)']));
      var oy = Q(f, x0 + 38, y + 40, x1 - 38, y + h - (kich ? 85 : 155)); toldir(oy, gr(oy[0], oy[2], [[0, 'rgba(255,255,255,.16)'], [0.32, 'rgba(255,255,255,.05)'], [0.33, 'rgba(255,255,255,.10)'], [0.48, 'rgba(255,255,255,.02)'], [1, 'rgba(255,255,255,.04)']]));
      if (!kich) [90, m.w - 90].forEach(function (x) { var c = P(f, m.x + x, y + h - 45); g.fillStyle = PO[2]; g.beginPath(); g.arc(c[0], c[1], Math.max(1.4 * dp, 17 * s), 0, 6.3); g.fill(); });
      var c2 = m.x + m.w / 2; toldir(Q(f, c2 - 40, y + h - (kich ? 38 : 52), c2 + 40, y + h - (kich ? 26 : 40)), 'rgba(230,140,70,.75)'); var rq = Q(f, c2 - 230, y + h - (kich ? 78 : 125), c2 + 230, y + h - (kich ? 66 : 113)); metall(rq, true, PO);
    }
    function penal(m, mi) {
      var f = A(zr), kq = Q(A(zr - 1), m.x, m.y, m.x + m.w, m.y + m.h); joyQosh(mi, kq); toldir(Q(A(520), m.x, 0, m.x + m.w, m.y), tus(RANG.grafit, -0.45)); toldir(kq, TIRQ);
      m.fas.forEach(function (e, i) { yuza(f, e.x, e.y, e.w, e.h, fkey, false, i); ruchka(f, e.ilgak === 'chap' ? e.x + e.w - 38 : e.x + 38, e.past ? e.y + e.h - 130 : e.y + 130, 160, false); });
      duxovka(m, f, m.y + m.uya[0][0] + 2, 596); duxovka(m, f, m.y + m.uya[1][0], 380);
    }
    function xolod(m, mi) { // muzlatgich mijozniki, faqat joyi ko'rsatiladi
      var f = A(640), x = m.x + 25, w = Math.min(600, m.w - 50), h = m.h - 40, q = Q(f, x, 20, x + w, 20 + h); joyQosh(mi, q); toldir(q, gr(q[0], q[1], ['#B7BABC', '#DADDDF', '#C6C9CB', '#A3A6A8'])); toldir(Q(f, x, 680, x + w, 690), 'rgba(0,0,0,.4)');
      metall(Q(f, x + w - 60, 760, x + w - 45, 1300), false, PO); metall(Q(f, x + w - 60, 300, x + w - 45, 610), false, PO);
    }
    function ichi(m, run, d) { // ochiq shkaf
      var f0 = F(run, 0), f = F(run, d), T1 = 16; toldir(Q(f0, m.x, m.y, m.x + m.w, m.y + m.h), tus(KOR, -0.2)); yonIch(run, m.x + T1, m.y, m.y + m.h, d, -0.16); yonIch(run, m.x + m.w - T1, m.y, m.y + m.h, d, -0.26);
      m.polka.concat([m.y + T1, m.y + m.h]).forEach(function (y) { taxta(run, m.x, m.x + m.w, y, d); }); [[m.x, m.x + T1], [m.x + m.w - T1, m.x + m.w]].forEach(function (q) { toldir(Q(f, q[0], m.y, q[1], m.y + m.h), KOR); });
    }
    function yonIch(run, u, y0, y1, d, t) { var a = P(F(run, 0), u, y1), b = P(F(run, d), u, y1), c = P(F(run, d), u, y0), e = P(F(run, 0), u, y0); toldir([a, b, c, e], tus(KOR, t)); }
    function taxta(run, u0, u1, y, d) { if (y - 16 > hc) toldir(U(run, u0, u1, 0, d, y - 16), tus(KOR, -0.4)); if (y < hc) toldir(U(run, u0, u1, 0, d, y), tus(KOR, -0.04)); var q = Q(F(run, d), u0, y - 16, u1, y); toldir(q, tus(KOR, -0.02)); if (y - 16 <= hc + 400) { var q2 = Q(F(run, d), u0, y - 42, u1, y - 16); toldir(q2, gr(q2[0], q2[3], ['rgba(0,0,0,.22)', 'rgba(0,0,0,0)'])); } }
    function idish(vx, vy, m) { // idish va novda
      var vh = 190 * s * m, vw = 120 * s * m, uz = 380 * s * m, y = vy - vh * 0.92, rn2 = T.tasodif(77);
      [[-0.22, 1], [0.12, 0.86], [0.38, 0.62]].forEach(function (b) { var ex = vx + Math.sin(b[0]) * uz * b[1], ey = y - Math.cos(b[0]) * uz * b[1], c2 = vx + Math.sin(b[0] * 0.3) * uz * 0.5, d2 = y - uz * b[1] * 0.55; g.strokeStyle = '#5B5138'; g.lineWidth = Math.max(0.8, 5 * s); g.beginPath(); g.moveTo(vx, y); g.quadraticCurveTo(c2, d2, ex, ey); g.stroke();
        for (var q = 3; q <= 10; q++) { var u = q / 10, px = (1 - u) * (1 - u) * vx + 2 * (1 - u) * u * c2 + u * u * ex, py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * d2 + u * u * ey, L = uz * (0.13 + rn2() * 0.04); g.save(); g.translate(px, py); g.rotate(b[0] + (q % 2 ? 1 : -1) * (0.75 + rn2() * 0.35)); g.fillStyle = tus('#6F7A56', (rn2() - 0.5) * 0.3); g.beginPath(); g.ellipse(0, -L / 2, L * 0.17, L / 2, 0, 0, 6.3); g.fill(); g.restore(); } });
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(vx + vw * 0.35, vy, vw * 0.7, vw * 0.1, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(vx - vw * 0.2, vy - vh); g.bezierCurveTo(vx - vw * 0.2, vy - vh * 0.75, vx - vw * 0.62, vy - vh * 0.6, vx - vw * 0.5, vy - vh * 0.18); g.quadraticCurveTo(vx - vw * 0.42, vy, vx - vw * 0.25, vy); g.lineTo(vx + vw * 0.25, vy); g.quadraticCurveTo(vx + vw * 0.42, vy, vx + vw * 0.5, vy - vh * 0.18); g.bezierCurveTo(vx + vw * 0.62, vy - vh * 0.6, vx + vw * 0.2, vy - vh * 0.75, vx + vw * 0.2, vy - vh); g.closePath(); g.fillStyle = gr([vx - vw * 0.55, 0], [vx + vw * 0.55, 0], [[0, tus('#B9674A', 0.12)], [0.35, tus('#B9674A', 0.2)], [1, tus('#B9674A', -0.4)]]); g.fill();
    }
    function taxlam(x, y, n) { var c = ['#B9674A', '#D9C9AF', '#8B9076']; for (var i = 0; i < 3; i++) { var r = box(Q(A(300), x - 150, y + i * 55, x + 150, y + i * 55 + 52)); g.fillStyle = gr([0, r.y], [0, r.y + r.h], [tus(c[(i + n) % 3], 0.15), tus(c[(i + n) % 3], -0.25)]); yumRect(r.x, r.y, r.w, r.h, Math.min(r.h / 2, 18 * s)); g.fill(); } }
    function ilgich(x, w, y, uzun, i) { var c = ['#C98C6B', '#E5DACA', '#7C8168'], n = Math.max(3, Math.min(7, Math.floor(w / 130))); metall(Q(A(260), x, y - 12, x + w, y + 12), true, PO);
      for (var a = 0; a < n; a++) { var xx = x + w * (0.14 + a * 0.62 / n + (a > 2 ? 0.05 : 0)), z = 270, X1 = X(xx, z), Y1 = Y(y - 30, z), uz = Math.min(uzun, 760 + (a * 137 % 200)), en = 46; g.strokeStyle = PO[2]; g.lineWidth = Math.max(1, 5 * s); g.beginPath(); g.moveTo(X1, Y(y + 4, z)); g.lineTo(X1, Y1); g.stroke(); g.fillStyle = gr([X1 - en * s, 0], [X1 + en * s, 0], [tus(c[(a + i) % 3], 0.1), tus(c[(a + i) % 3], -0.3)]); g.beginPath(); g.moveTo(X1, Y1); g.lineTo(X1 + en * s, Y1 + 60 * s); g.lineTo(X1 + en * s * 0.9, Y1 + uz * s); g.lineTo(X1 - en * s * 0.9, Y1 + uz * s); g.lineTo(X1 - en * s, Y1 + 60 * s); g.closePath(); g.fill(); } }
    function polSoya() { soya([Q(A(0), 30, -60, W + 90, H - 40)], TM.soya); soya([[[X(-10, 300), Y(0, 300)], [X(W + 30, 300), Y(0, 300)], [X(W + 110, zr + 190), Y(0, zr + 190)], [X(-10, zr + 130), Y(0, zr + 130)]]], 0.67); }

    /* ---------- eshikli shkaf ---------- */
    function shkaf() {
      polSoya(); var och = o.ochiq, D = O.D - 20;
      M.modullar.forEach(function (m, n) {
        var P0 = O.P; joyQosh(n, Q(A(D), m.x, 0, m.x + m.w, H)); var ts = Q(A(D - 30), m.x, 0, m.x + m.w, P0); toldir(ts, tus(KOR, -0.12)); toldir(ts, gr(ts[0], ts[3], ['rgba(0,0,0,.45)', 'rgba(0,0,0,.1)']));
        if (och || m.tur === 'ochiq') {
          var or = Q(A(0), m.x, P0, m.x + m.w, H); toldir(or, tus(KOR, -0.12)); toldir(or, gr(or[0], or[2], ['rgba(0,0,0,.08)', 'rgba(0,0,0,.26)'])); yonIch('A', m.x + 16, P0, H, D, -0.16); yonIch('A', m.x + m.w - 16, P0, H, D, -0.26);
          m.polka.concat(m.qotma, [P0 + 16, H]).sort(function (a, b) { return Math.abs(b - hc) - Math.abs(a - hc); }).forEach(function (y) { taxta('A', m.x, m.x + m.w, y, D - 10); });
          if (m.shtanga) ilgich(m.x + 16, m.w - 32, m.shtanga, m.tur === 'yashik' ? 800 : 1000, n); if (!m.shtanga) m.polka.slice(0, 4).forEach(function (y, q) { taxlam(m.x + m.w * (q % 2 ? 0.35 : 0.62), y, q); });
          m.yash.forEach(function (y) { var q = Q(A(D - 40), y.x, y.y, y.x + y.w, y.y + y.h); toldir(q, KOR); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = dp; yol(q); g.stroke(); });
          [[m.x, m.x + 16], [m.x + m.w - 16, m.x + m.w]].forEach(function (q) { toldir(Q(A(D), q[0], 0, q[1], H), KOR); }); toldir(Q(A(D), m.x, H - 16, m.x + m.w, H), KOR);
          [m.x, m.x + m.w].forEach(function (x) { toldir(Q(A(D), x - 0.7, 0, x + 0.7, H), 'rgba(0,0,0,.35)'); });
        } else { toldir(Q(A(D), m.x, P0, m.x + m.w, H), TIRQ); m.fas.forEach(function (e, i) { yuza(A(D + 18), e.x, e.y, e.w, e.h, fkey, false, n * 2 + i); ruchka(A(D + 18), e.ilgak === 'chap' ? e.x + e.w - 38 : e.x + 38, e.y + 960, 320, false); }); }
      });
    }
    /* ---------- komod, tumba ---------- */
    function komod() {
      polSoya(); var D = O.D, N = O.P, KD = D - 18; for (var x = 40; x <= W; x += (W - 80) / Math.max(1, M.modullar.length)) toldir(Q(A(KD - 40), x - 18, 0, x + 18, N), '#2A2622');
      M.modullar.forEach(function (m, n) {
        joyQosh(n, Q(A(KD), m.x, N, m.x + m.w, H)); if (m.tur === 'ochiq') { var or = Q(A(0), m.x, N, m.x + m.w, H - 16); toldir(or, tus(KOR, -0.25)); yonIch('A', m.x + 12, N, H - 16, KD, -0.16); yonIch('A', m.x + m.w - 12, N, H - 16, KD, -0.26); m.polka.concat([N + 16]).forEach(function (y) { taxta('A', m.x, m.x + m.w, y, KD); }); [[m.x, m.x + 12], [m.x + m.w - 12, m.x + m.w]].forEach(function (q) { toldir(Q(A(KD), q[0], N, q[1], H - 16), KOR); }); }
        else { toldir(Q(A(KD), m.x, N, m.x + m.w, H - 16), TIRQ); m.fas.forEach(function (e, i) { yuza(A(D), e.x, e.y, e.w, e.h, fkey, e.tur === 'yashik', n + i); if (e.tur === 'yashik') ruchka(A(D), e.x + e.w / 2, e.y + e.h - Math.min(44, e.h / 2), 160, true); else ruchka(A(D), e.ilgak === 'chap' ? e.x + e.w - 38 : e.x + 38, e.y + e.h - 130, 160, false); }); }
      });
      var tu = U('A', 0, W, 0, D, H); if (H < hc) { toldir(tu, tus(KOR, 0.05)); toldir(tu, gr(tu[0], tu[3], ['rgba(0,0,0,.2)', 'rgba(255,255,255,.1)'])); } var tq = Q(A(D), 0, H - 16, W, H); toldir(tq, KOR); toldir(tq, gr(tq[0], tq[3], ['rgba(255,255,255,.4)', 'rgba(0,0,0,.15)']));
      if (M.p.xil === 'tv') { var tw = Math.min(1250, W * 0.72), q = Q(A(90), W / 2 - tw / 2, H + 60, W / 2 + tw / 2, H + 60 + tw * 0.57); toldir(q, '#121314'); toldir(q, gr(q[0], q[2], ['rgba(255,255,255,.12)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.04)'])); toldir(Q(A(100), W / 2 - 150, H, W / 2 + 150, H + 12), '#1A1B1C'); toldir(Q(A(95), W / 2 - 25, H, W / 2 + 25, H + 62), '#1A1B1C'); }
      else idish(X(W * 0.24, 230), Y(H, 230), 1.1);
    }
    /* ---------- shkaf-kupe ---------- */
    function kupe() {
      polSoya(); var m = M.modullar[0], och = o.ochiq || 0, D = O.D; joyQosh(0, Q(A(D), 0, 0, W, H));
      var or = Q(A(0), 16, O.y0, W - 16, O.y1); toldir(or, tus(KOR, -0.12)); toldir(or, gr(or[0], or[2], ['rgba(0,0,0,.10)', 'rgba(0,0,0,.30)']));
      m.sek.forEach(function (q, i) {
        q.polka.concat([q.antresol]).sort(function (a, b) { return Math.abs(b - hc) - Math.abs(a - hc); }).forEach(function (y) { taxta('A', q.x, q.x + q.w, y, O.DI - 10); }); if (q.polka.length > 1) q.polka.slice(1, 3).forEach(function (y, n) { taxlam(q.x + q.w * (n ? 0.35 : 0.6), y, n); }); if (q.shtanga) ilgich(q.x, q.w, q.shtanga, 900, i);
        if (i < m.sek.length - 1) { var sx = q.x + q.w, nx = m.sek[i + 1].x; yonIch('A', (sx + nx) / 2 < W / 2 ? nx : sx, O.y0, O.y1, O.DI, -0.2); toldir(Q(A(O.DI), sx, O.y0, nx, O.y1), tus(KOR, -0.03)); if (nx - sx > 16) toldir(Q(A(O.DI), (sx + nx) / 2 - 1, O.y0, (sx + nx) / 2 + 1, O.y1), 'rgba(0,0,0,.35)'); }
      });
      yonIch('A', 16, O.y0, O.y1, D, -0.16); yonIch('A', W - 16, O.y0, O.y1, D, -0.26); toldir(U('A', 16, W - 16, 0, D, O.y1), tus(KOR, -0.38)); toldir(U('A', 16, W - 16, 0, D, O.y0), tus(KOR, -0.1));
      var ts = Q(A(D - 20), 16, 0, W - 16, O.P); toldir(ts, tus(KOR, -0.12)); toldir(ts, gr(ts[0], ts[3], ['rgba(0,0,0,.45)', 'rgba(0,0,0,.1)']));
      var es = m.esh, n = es.length; es.map(function (e, i) { return i; }).sort(function (a, b) { return es[b].yol - es[a].yol; }).forEach(function (i) {
        var e = es[i], z = e.yol ? 535 : 575, x = e.x + (i === 0 ? och * ((n === 2 ? es[1].x : es[1].x) - es[0].x) * 0.96 : 0), f = A(z), prof = M.p.eshik === 'grafit' ? ['#101112', '#4B4E50', '#232526', '#0B0C0C'] : PO, r = Q(f, x, e.y, x + e.w, e.y + e.h);
        if (!e.yol) { g.fillStyle = gr([r[0][0] - 14 * dp, 0], [r[0][0], 0], ['rgba(0,0,0,0)', 'rgba(0,0,0,.30)']); g.fillRect(r[0][0] - 14 * dp, r[0][1], 14 * dp, r[3][1] - r[0][1]); g.fillStyle = gr([r[1][0], 0], [r[1][0] + 14 * dp, 0], ['rgba(0,0,0,.34)', 'rgba(0,0,0,0)']); g.fillRect(r[1][0], r[0][1], 14 * dp, r[3][1] - r[0][1]); }
        if (M.p.eshik === 'oyna') oyna(box(Q(f, x + 22, e.y + 45, x + e.w - 22, e.y + e.h - 32)), i); else yuza(f, x + 22, e.y + 45, e.w - 44, e.h - 77, M.p.eshik, false, i * 3);
        metall(Q(f, x, e.y, x + 26, e.y + e.h), false, prof); metall(Q(f, x + e.w - 26, e.y, x + e.w, e.y + e.h), false, prof); metall(Q(f, x + 26, e.y + e.h - 34, x + e.w - 26, e.y + e.h), true, prof); metall(Q(f, x + 26, e.y, x + e.w - 26, e.y + 48), true, prof);
      });
      metall(Q(A(592), 16, O.y1 - 42, W - 16, O.y1), true, PO); metall(Q(A(592), 16, O.y0, W - 16, O.y0 + 9), true, PO); [[0, 16], [W - 16, W]].forEach(function (q, i) { var r = Q(A(600), q[0], 0, q[1], H); toldir(r, KOR); toldir(r, i ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)'); }); toldir(Q(A(600), 16, O.y1, W - 16, H), KOR); toldir(Q(A(600), 16, O.P, W - 16, O.y0), tus(KOR, -0.05));
      if (O.stik) [[O.y1, H], [0, O.y0]].forEach(function (q) { toldir(Q(A(600), O.stik - 1.5, q[0], O.stik + 1.5, q[1]), 'rgba(0,0,0,.45)'); });
    }
    function oyna(r, i) { // oynada qarama-qarshi devor, deraza va pol aks etadi
      var fy = r.y + r.h * 0.72; rect(r, gr([r.x, r.y], [r.x + r.w, r.y + r.h * 0.7], ['#F2ECE2', '#DDD2C1', '#C7B9A4'])); g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); g.fillStyle = gr([0, fy], [0, r.y + r.h], [tus(TM.pol, 0.18), tus(TM.pol, -0.12)]); g.fillRect(r.x, fy, r.w, r.h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(r.x, fy - Math.max(1, dp), r.w, Math.max(1, dp));
      yumshoq(function (a) { var wx = X(W * 0.5 - 620, 575), ww = 1240 * s, wy = r.y + r.h * 0.07, wh = r.h * 0.5; a.fillStyle = 'rgba(255,255,255,.8)'; a.fillRect(wx, wy, ww * 0.47, wh); a.fillRect(wx + ww * 0.53, wy, ww * 0.47, wh); }, 'source-over', 0.75);
      g.fillStyle = gr([r.x, r.y], [r.x + r.w, r.y + r.w * 0.6], [[0, 'rgba(255,255,255,0)'], [0.42, 'rgba(255,255,255,0)'], [0.47, 'rgba(255,255,255,.22)'], [0.56, 'rgba(255,255,255,.22)'], [0.6, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(r.x, r.y, r.w, r.h); g.fillStyle = 'rgba(0,0,0,' + (i % 2 ? 0.09 : 0) + ')'; g.fillRect(r.x, r.y, r.w, r.h); g.restore();
    }

    /* ---------- yorug'lik ---------- */
    yumshoq(function (a) { var L = Math.min(PW * 0.9, 2600 * s), y0 = -PH * 0.05, h = PH * 0.8; a.fillStyle = '#FFF4DE'; for (var c = 0; c < 2; c++) for (var q = 0; q < 3; q++) { var bx = PW * 0.02 + c * L * 0.27, by = y0 + q * h / 3, bw = L * 0.23, bh = h / 3 * 0.86, sk = L * 0.42; a.beginPath(); a.moveTo(bx + sk * (by / PH), by); a.lineTo(bx + bw + sk * (by / PH), by); a.lineTo(bx + bw + sk * ((by + bh) / PH), by + bh); a.lineTo(bx + sk * ((by + bh) / PH), by + bh); a.closePath(); a.fill(); } }, 'soft-light', TM.yorug);
    g.save(); g.globalCompositeOperation = 'multiply'; rect({ x: 0, y: 0, w: PW, h: PH }, gr([0, 0], [PW, PH], TM.nur ? ['rgba(255,240,220,1)', 'rgba(176,160,142,1)'] : ['rgba(255,252,246,1)', 'rgba(222,216,208,1)'])); g.restore();

    if (o.tanlangan != null) joylar.forEach(function (j) { if (j.m !== o.tanlangan) return; yol(j.q.map(function (p) { return [p[0] * dp, p[1] * dp]; })); g.save(); g.globalAlpha = 0.2; g.fillStyle = TM.urgu; g.fill(); g.restore(); g.strokeStyle = TM.urgu; g.lineWidth = 3 * dp; g.stroke(); });
    if (ol) olchamlar();
    function olchamlar() {
      var fs = 13 * dp, t2 = 5 * dp; g.strokeStyle = g.fillStyle = TM.matn; g.lineWidth = Math.max(1, dp); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 ' + fs + 'px Manrope, system-ui, -apple-system, Roboto, sans-serif';
      function yozuv(x, y, tx) { var w = g.measureText(tx).width + 8 * dp; g.save(); g.fillStyle = TM.yorliq; g.fillRect(x - w / 2, y - fs * 0.72, w, fs * 1.44); g.restore(); g.fillText(tx, x, y); }
      function gor(a, b, y, tx, doim) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.moveTo(a, y - t2); g.lineTo(a, y + t2); g.moveTo(b, y - t2); g.lineTo(b, y + t2); g.stroke(); if (doim || b - a > g.measureText(tx).width + 6 * dp) yozuv((a + b) / 2, y, tx); }
      var ty = Math.max(fs, Y(H, B ? 0 : zr) - 16 * dp);
      if (B) { gor(X(0, 0), X(W, 0), ty, W + ' mm', true); tartib(['past', 'baland']).forEach(function (a) { var m = a[0], p = P(F(m.run, zr + 10), m.tur === 'burchak' ? m.x + 200 : m.x + m.w / 2, O.nojka / 2); yozuv(p[0], p[1], String(m.w)); }); var q = P(F('B', 0), W2 * 0.75, H); yozuv(Math.min(PW - 40 * dp, q[0] - 10 * dp), Math.max(fs, q[1] - 14 * dp), W2 + ' mm'); return; }
      gor(X(0, zr), X(W, zr), ty, W + ' mm', true); var py = Math.min(PH - past - 12 * dp, Yb + 18 * dp);
      (kup ? M.modullar[0].sek : M.modullar.filter(function (m) { return m.qator !== 'yuqori' && m.qator !== 'ant'; })).forEach(function (m) { gor(X(m.x, zr), X(m.x + m.w, zr), py, String(m.w)); });
      var hx = Math.min(PW - 14 * dp, X(W, zr) + 20 * dp), a = Y(0, zr), b = Y(H, zr); g.beginPath(); g.moveTo(hx, a); g.lineTo(hx, b); g.moveTo(hx - t2, a); g.lineTo(hx + t2, a); g.moveTo(hx - t2, b); g.lineTo(hx + t2, b); g.stroke(); g.save(); g.translate(hx, (a + b) / 2); g.rotate(-Math.PI / 2); yozuv(0, 0, H + ' mm'); g.restore();
    }
    return joylar;
  }
  function top(joylar, x, y) { // bosilgan nuqtadagi eng yaqin (oxirgi chizilgan) shkaf
    for (var i = joylar.length - 1; i >= 0; i--) { var q = joylar[i].q, ich = false; for (var a = 0, b = q.length - 1; a < q.length; b = a++) if ((q[a][1] > y) !== (q[b][1] > y) && x < (q[b][0] - q[a][0]) * (y - q[a][1]) / (q[b][1] - q[a][1]) + q[a][0]) ich = !ich; if (ich) return joylar[i].m; } return null;
  }
  function tema(k) { var o = hozirgi; hozirgi = TEMA[k] ? k : 'kunduz'; TM = TEMA[hozirgi]; return o; }
  return { chiz: chiz, top: top, tema: tema, RANG: RANG, KORPUS: KORPUS };
})();
