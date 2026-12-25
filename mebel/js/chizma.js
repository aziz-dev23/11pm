/* Chizmalar (SVG): raskroy listi, devor ko'rinishi, bitta detal teshiklari bilan */
'use strict';
var Chizma = (function () {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // Raskroy listi. tik=true bo'lsa list telefon uchun tik turadi (2800 vertikal).
  // o: {tik, tanlangan (detal №), modul (indeks), M, rang: {...}}
  function list(g, li, o) {
    var L = g.r.list, l = g.r.listlar[li], tik = o.tik, VW = tik ? L.W : L.L, VH = tik ? L.L : L.W, c = o.rang || null, M = o.M;
    var dd = o.dd; if (!dd) { dd = {}; M.detallar.forEach(function (d) { dd[d.no] = d; }); }
    function box(p) { return tik ? { x: p.y, y: p.x, w: p.h, h: p.w } : { x: p.x, y: p.y, w: p.w, h: p.h }; }
    function at(k, v) { return c && c[k] ? ' style="' + v + ':' + c[k] + '"' : ''; }
    var s = '<svg class="lst' + (o.tekstura ? ' yog' + (o.och ? ' och' : '') : '') + '" viewBox="-14 -14 ' + (VW + 28) + ' ' + (VH + 28) + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    if (o.uslub) s += '<style>' + o.uslub + '</style>';
    if (o.tekstura) s += '<defs><pattern id="yogoch" width="2048" height="2048" patternUnits="userSpaceOnUse"' + (tik ? '' : ' patternTransform="rotate(90)"') + '><image href="' + o.tekstura + '" width="2048" height="2048" preserveAspectRatio="none"/></pattern></defs>';
    s += '<defs><pattern id="shtrix" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="60" class="shl"' + at('shtrix', 'stroke') + ' stroke-width="10"/></pattern></defs>';
    s += '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" class="lf"' + at('list', 'fill') + '/>';
    l.qoldiq.forEach(function (q) {
      var b = box(q);
      s += '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" class="qf" fill="url(#shtrix)"/>';
      if (b.w > 420 && b.h > 200) s += yoz(b.x + b.w / 2, b.y + b.h / 2, b.w >= b.h ? q.w + ' × ' + q.h : (tik ? q.w + ' × ' + q.h : q.w + ' × ' + q.h), 74, 'qt', b.h > b.w * 1.6 && b.w < 520 ? -90 : 0);
    });
    l.joy.forEach(function (p, i) {
      var b = box(p), d = dd[p.no], cl = 'dt' + (o.tanlangan === p.no ? ' tn' : o.modul != null && d.m === o.modul ? ' sh' : '');
      s += '<g class="' + cl + '" data-det="' + p.no + '" data-i="' + i + '"><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" class="df"' + (d.rang ? ' style="fill:' + d.rang + '"' : at('detal', 'fill')) + '/>';
      // kromka: L1/L2 uzunlik bo'ylab tomonlar. Joylashda x = cL (burilmagan) bo'lsa L tomonlar gorizontal.
      var hor = (p.bur ? 1 : 0) ^ (tik ? 1 : 0) ? false : true, kr = d.kr, t = 16;
      var tom = hor ? [['L1', 't'], ['L2', 'b'], ['W1', 'l'], ['W2', 'r']] : [['L1', 'l'], ['L2', 'r'], ['W1', 't'], ['W2', 'b']];
      tom.forEach(function (q) {
        var v = kr[q[0]]; if (!v) return;
        var x1 = b.x, y1 = b.y, x2 = b.x + b.w, y2 = b.y + b.h, z = t / 2 + 4;
        if (q[1] === 't') { y1 += z; y2 = y1; } else if (q[1] === 'b') { y1 = y2 - z; y2 = y1; } else if (q[1] === 'l') { x1 += z; x2 = x1; } else { x1 = x2 - z; x2 = x1; }
        s += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="k' + v + '" stroke-width="' + (v === 'A' ? t : t * 0.6) + '"' + (v === 'B' ? ' stroke-dasharray="46 30"' : '') + at('kromka', 'stroke') + '/>';
      });
      var o1 = Math.min(b.w, b.h), tx = d.cL + '×' + d.cW, tk = b.h > b.w * 1.25 && b.w < 560;
      var big = Math.min(150, Math.max(70, o1 * 0.42), (tk ? b.h : b.w) * 1.55 / String(d.yoz || p.no).length);
      if (o1 < 130) s += yoz(b.x + b.w / 2, b.y + b.h / 2, (Math.max(b.w, b.h) > 430 ? (d.yoz || p.no) + '  ·  ' + tx : d.yoz || p.no), Math.min(82, o1 * 0.8), 'n1', b.h > b.w ? -90 : 0);
      else if (tk) { s += yoz(b.x + b.w / 2 - big * 0.42, b.y + b.h / 2, d.yoz || p.no, big, 'n1', -90); s += yoz(b.x + b.w / 2 + big * 0.5, b.y + b.h / 2, tx, Math.min(74, b.h / 7), 'n2', -90); }
      else { s += yoz(b.x + b.w / 2, b.y + b.h / 2 - big * 0.34, d.yoz || p.no, big, 'n1', 0); s += yoz(b.x + b.w / 2, b.y + b.h / 2 + big * 0.56, tx, Math.min(74, b.w / 7), 'n2', 0); }
      s += '</g>';
    });
    return s + '</svg>';
    function yoz(x, y, t, fs, cls, rot) { return '<text x="' + x + '" y="' + y + '" font-size="' + Math.round(fs) + '" class="' + cls + '" text-anchor="middle" dominant-baseline="central"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(t) + '</text>'; }
  }

  // o'lchamlari bilan old ko'rinish. o: {run: 'A'|'B', tanlangan, nomi(m)}. Kupe va shkafda ichi ko'rinadi
  function texnik(M, o) {
    o = o || {}; var O = M.olcham, B = o.run === 'B', kux = M.tur === 'kuxnya', kup = M.tur === 'kupe', W = B ? O.W2 : O.W, H = O.H, fs = Math.round(Math.max(kux || kup || H > 1500 ? 72 : 44, W / 27)), cR = fs * (kux ? 3.6 : 2), cT = fs * 2.1, cB = fs * 2.2;
    var s = '<svg class="tx" viewBox="' + (-fs * 0.6) + ' ' + (-cT) + ' ' + (W + fs * 0.6 + cR) + ' ' + (H + cT + cB) + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    function r(x, y, w, h, c) { s += '<rect x="' + x + '" y="' + (H - y - h) + '" width="' + w + '" height="' + h + '" class="' + c + '"/>'; }
    function l(x1, y1, x2, y2, c) { s += '<line x1="' + x1 + '" y1="' + (H - y1) + '" x2="' + x2 + '" y2="' + (H - y2) + '" class="' + c + '"/>'; }
    function t(x, y, tx, c, rot, k) { var Y = H - y; s += '<text x="' + x + '" y="' + Y + '" font-size="' + Math.round(fs * (k || 1)) + '" class="' + (c || 'to') + '" text-anchor="middle" dominant-baseline="central"' + (rot ? ' transform="rotate(-90 ' + x + ' ' + Y + ')"' : '') + '>' + esc(tx) + '</text>'; }
    function gor(a, b, y, m, ust) { l(a, y, b, y, 'tl'); l(a, y - fs * 0.35, a, y + fs * 0.35, 'tl'); l(b, y - fs * 0.35, b, y + fs * 0.35, 'tl'); t((a + b) / 2, ust ? y + fs * 0.75 : y - fs * 0.72, m, 'to', false, b - a < fs * 2.2 ? 0.75 : 1); }
    function ver(a, b, x, m) { l(x, a, x, b, 'tl'); l(x - fs * 0.35, a, x + fs * 0.35, a, 'tl'); l(x - fs * 0.35, b, x + fs * 0.35, b, 'tl'); if (b - a > fs * 0.9) t(x + fs * 0.75, (a + b) / 2, m, 'to', true); }
    function belgi(m) { if (!o.nomi) return; var cy = m.y + m.h * (m.tur === 'shkaf' ? 0.5 : 0.5); s += '<rect x="' + (m.x + m.w / 2 - fs * 0.95) + '" y="' + (H - cy - fs * 0.75) + '" width="' + fs * 1.9 + '" height="' + fs * 1.5 + '" class="tn"/>'; t(m.x + m.w / 2, cy, o.nomi(m), 'tn1', false, 1.05); }
    if (kup) {
      var k = M.modullar[0]; r(0, 0, 16, H, 'tm'); r(W - 16, 0, 16, H, 'tm'); r(16, H - 16, W - 32, 16, 'tm'); r(16, O.P, W - 32, 16, 'tm'); r(16, 0, W - 32, O.P, 'ts');
      k.sek.forEach(function (q, i) {
        if (i) { var p0 = k.sek[i - 1], px = p0.x + p0.w; r(px, O.y0, q.x - px, O.y1 - O.y0, 'tm'); if (q.x - px > 16) l(px + 16, O.y0, px + 16, O.y1, 'tl'); }
        r(q.x, q.antresol - 16, q.w, 16, 'tm'); q.polka.forEach(function (y) { r(q.x, y - 16, q.w, 16, 'tf'); }); if (q.shtanga) r(q.x, q.shtanga - 12, q.w, 24, 'tsh'); gor(q.x, q.x + q.w, -fs * 0.7, q.w);
        var ys = [O.y0].concat(q.polka.slice().sort(function (a, b) { return a - b; }), [q.antresol]); for (var j = 1; j < ys.length; j++) { var a = ys[j - 1], b = ys[j] - 16; if (b - a > fs * 1.2) t(q.x + q.w / 2, (a + b) / 2, b - a); } t(q.x + q.w / 2, (q.antresol + O.y1) / 2, O.y1 - q.antresol);
      });
      if (O.stik) { l(O.stik, H - 16, O.stik, H, 'tst'); l(O.stik, 0, O.stik, O.y0, 'tst'); } gor(0, W, H + fs * 0.7, W, true); ver(0, H, W + fs * 0.7, H); return s + '</svg>';
    }
    if (kux) { M.stol.qism.forEach(function (q) { if (q.run === (B ? 'B' : 'A')) { r(q.x0, 0, q.x1 - q.x0, O.nojka, 'ts'); r(q.x0, O.past - 38, q.x1 - q.x0, 38, 'tk'); q.stik.forEach(function (x) { l(x, O.past - 60, x, O.past + 20, 'tst'); }); } }); if (B) { r(0, 0, 600, O.past, 'tb'); } else if (O.burchak) r(W - 600, 0, 600, O.past, 'tb'); }
    if (M.tur === 'komod') r(0, H - 16, W, 16, 'tm');
    M.modullar.forEach(function (m, i) {
      if (kux && m.run !== (B ? 'B' : 'A')) return; r(m.x, m.y, m.w, m.h, 'tm' + (o.tanlangan === i ? ' et' : ''));
      if (M.tur === 'shkaf') { r(m.x, 0, m.w, O.P, 'ts'); m.qotma.forEach(function (y) { r(m.x + 16, y - 16, m.w - 32, 16, 'tm'); }); m.polka.forEach(function (y) { r(m.x + 16, y - 16, m.w - 32, 16, 'tf'); }); m.yash.forEach(function (y) { r(y.x, y.y, y.w, y.h, 'tf'); }); if (m.shtanga) r(m.x + 16, m.shtanga - 12, m.w - 32, 24, 'tsh');
        var ys = [O.P + 16].concat(m.qotma, m.polka).sort(function (a, b) { return a - b; }).concat([H]); for (var j = 1; j < ys.length; j++) if (ys[j] - 16 - ys[j - 1] > fs * 1.2) t(m.x + m.w / 2, (ys[j] - 16 + ys[j - 1]) / 2, ys[j] - 16 - ys[j - 1]); }
      else { m.polka.forEach(function (y) { l(m.x + 16, y, m.x + m.w - 16, y, 'tp'); }); m.fas.forEach(function (f) { r(f.x, f.y, f.w, f.h, 'tf'); if (f.tur === 'eshik') { var ox = f.ilgak === 'chap' ? f.x : f.x + f.w, ix = f.ilgak === 'chap' ? f.x + f.w : f.x; l(ix, f.y, ox, f.y + f.h / 2, 'to2'); l(ox, f.y + f.h / 2, ix, f.y + f.h, 'to2'); } if (f.tur === 'lift') { l(f.x, f.y, f.x + f.w / 2, f.y + f.h, 'to2'); l(f.x + f.w / 2, f.y + f.h, f.x + f.w, f.y, 'to2'); } }); }
      if (m.tur === 'duxovka') r(m.x + 2, m.y + 120, m.w - 4, 595, 'td'); if (m.uya) m.uya.forEach(function (u) { r(m.x + 2, m.y + u[0], m.w - 4, u[1], 'td'); });
      if (M.tur !== 'shkaf') belgi(m); if (m.qator !== 'yuqori' && m.qator !== 'ant') gor(m.x, m.x + m.w, -fs * 0.7, m.w);
    });
    gor(0, W, H + fs * 0.7, W, true); var x = W + fs * 0.7;
    if (kux) { ver(0, O.nojka, x, O.nojka); ver(O.nojka, O.past - 38, x, 720); ver(O.past, O.yuqY, x, O.fartuk); ver(O.yuqY, O.yuqY + O.yuq, x, O.yuq); if (O.ant) ver(H - O.ant, H, x, O.ant); ver(0, H, x + fs * 1.6, H); } else ver(0, H, x, H);
    return s + '</svg>';
  }

  // Bitta detal: teshiklar o'rni o'lchamlari bilan. Detal tik turadi (uzunligi pastdan yuqoriga), old qirrasi chapda
  var RT = { konf: '#A5502B', torets: '#A5502B', pin: '#3F6B4F', planka: '#2F5D86', kosa: '#2F5D86', nap: '#7A5A9A', ruchka: '#8A6A1F' };
  function detal(d) {
    var L = d.L, W = d.W, fs = Math.max(15, Math.max(L * 0.72, W) / 17), cL = fs * 2.6, cR = fs * 6.4, cT = fs * 2.4, cB = fs * 3, k = d.kr || { L1: 'A', L2: 'A', W1: 'A', W2: 'A' };
    var s = '<svg class="dtl" viewBox="' + (-cL) + ' ' + (-cT) + ' ' + (W + cL + cR) + ' ' + (L + cT + cB) + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    function l(x1, y1, x2, y2, c, sw) { s += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + sw + '"/>'; }
    function t(x, y, tx, c, a, f, rot) { s += '<text x="' + x + '" y="' + y + '" font-size="' + (f || fs) + '" fill="' + c + '" text-anchor="' + (a || 'middle') + '" dominant-baseline="central"' + (rot ? ' transform="rotate(-90 ' + x + ' ' + y + ')"' : '') + '>' + esc(tx) + '</text>'; }
    s += '<rect x="0" y="0" width="' + W + '" height="' + L + '" fill="#FBF8F2" stroke="#231F1A" stroke-width="' + fs * 0.09 + '"/>';
    [['L1', 0, 0, 0, L], ['L2', W, 0, W, L], ['W1', 0, L, W, L], ['W2', 0, 0, W, 0]].forEach(function (q) { if (k[q[0]]) l(q[1], q[2], q[3], q[4], '#A5502B', fs * (k[q[0]] === 'A' ? 0.34 : 0.18)); });
    var ys = {}, xs = {};
    d.tesh.forEach(function (q) { var c = RT[q.t], x = q.y, y = L - q.x;
      if (q.e) { var u = q.e === 'W1' ? -1 : 1; l(x, y, x, y + u * Math.min(50, L * 0.2), c, Math.max(5, fs * 0.16)); s += '<path d="M' + (x - fs * 0.3) + ' ' + (y - u * fs * 0.55) + 'L' + (x + fs * 0.3) + ' ' + (y - u * fs * 0.55) + 'L' + x + ' ' + y + 'Z" fill="' + c + '"/>'; }
      else { var R = Math.max(q.d / 2, fs * 0.2); s += '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + (q.ch >= 16 ? c : '#fff') + '" stroke="' + c + '" stroke-width="' + fs * 0.12 + '"/>'; (ys[q.x] = ys[q.x] || { x: 0, c: c }).x = Math.max(ys[q.x].x, x); }
      xs[q.y] = c; });
    // balandliklar o'ngda, pastdan. Zich joylashsa pastga-yuqoriga suriladi
    var a = Object.keys(ys).map(Number).sort(function (p, q) { return p - q; }), joy = [], q = L + fs; a.forEach(function (v) { q = Math.min(q - fs * 1.08, L - v); joy.push(q); }); var osh = -fs - (joy.length ? joy[joy.length - 1] : 0); if (osh > 0) for (var i = joy.length - 1, u = -fs; i >= 0; i--, u += fs * 1.08) { if (joy[i] < u) joy[i] = u; else break; }
    a.forEach(function (v, i) { var c = ys[v].c; l(ys[v].x + fs * 0.4, L - v, W + fs * 0.3, L - v, c, fs * 0.05); l(W + fs * 0.3, L - v, W + fs * 1.1, joy[i], c, fs * 0.05); t(W + fs * 1.3, joy[i], v, c, 'start'); });
    var b = Object.keys(xs).map(Number).sort(function (p, q) { return p - q; }), oldin = -1e9; b.forEach(function (v) { var x = Math.max(v, oldin + fs * 2.1); oldin = x; l(v, L, x, L + fs * 0.8, xs[v], fs * 0.05); t(x, L + fs * 1.4, v, xs[v]); });
    t(W / 2, -fs * 1.3, W, '#231F1A', 'middle', fs * 1.15); t(-fs * 1.5, L / 2, L, '#231F1A', 'middle', fs * 1.15, true);
    return s + '</svg>';
  }
  return { list: list, texnik: texnik, detal: detal, RT: RT };
})();
