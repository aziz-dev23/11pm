/* Teksturalar: yog'och, marmar, beton, tosh. Hammasi shu yerda kod bilan chiziladi,
   tashqi rasm ishlatilmaydi. Har biri bir marta chiziladi va xotirada qoladi. */
'use strict';
var Tekstura = (function () {
  var kesh = {}, ZICH = 500; // piksel / metr
  function tasodif(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function tuval(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  // tola vertikal
  function yogoch(o) {
    var w = o.w || 1024, h = o.h || 1024, c = tuval(w, h), g = c.getContext('2d'), r = tasodif(o.seed), i, j;
    g.fillStyle = o.asos; g.fillRect(0, 0, w, h);
    function wrap(x, yarim, fn) { fn(x); if (x - yarim < 0) fn(x + w); if (x + yarim > w) fn(x - w); }
    for (i = 0; i < 34; i++) {
      (function () {
        var bw = 18 + r() * 110, rang = r() < 0.55 ? o.toq : o.och, a = 0.05 + r() * 0.17;
        wrap(r() * w, bw, function (x) {
          var gr = g.createLinearGradient(x - bw, 0, x + bw, 0);
          gr.addColorStop(0, rgba(rang, 0)); gr.addColorStop(0.5, rgba(rang, a)); gr.addColorStop(1, rgba(rang, 0));
          g.fillStyle = gr; g.fillRect(x - bw, 0, bw * 2, h);
        });
      })();
    }
    // tolalar: vertikal, h bo'yicha davriy to'lqin (chok ko'rinmaydi)
    var n = o.tola || 300;
    for (i = 0; i < n; i++) {
      (function () {
        var amp = 1 + r() * (o.tolqin || 5), ph = r() * 6.283, ph2 = r() * 6.283, kuch = Math.pow(r(), 2.2);
        g.strokeStyle = rgba(r() < 0.82 ? o.chiziq : o.och, 0.05 + kuch * 0.3); g.lineWidth = 0.6 + r() * 1.5;
        wrap(r() * w, amp * 2 + 3, function (x) {
          g.beginPath();
          for (j = 0; j <= 32; j++) {
            var v = j / 32, xx = x + Math.sin(v * 6.283 + ph) * amp + Math.sin(v * 12.566 + ph2) * amp * 0.4;
            if (j) g.lineTo(xx, v * h); else g.moveTo(xx, 0);
          }
          g.stroke();
        });
      })();
    }
    // cho'ziq "tog'" naqshi: taxta o'rtasida ichma-ich yoylar
    for (i = 0; i < (o.naqsh || 0); i++) {
      var cx = (i + 0.3 + r() * 0.4) * w / o.naqsh, keng = 46 + r() * 50;
      for (j = 1; j < 10; j++) {
        g.strokeStyle = rgba(o.chiziq, 0.10 + r() * 0.12); g.lineWidth = 0.8 + r() * 1.4;
        [-1, 1].forEach(function (tomon) {
          g.beginPath();
          for (var q = 0; q <= 48; q++) {
            var vv = q / 48, yarim = keng * (j / 9 * (0.45 + 0.55 * Math.pow(Math.sin(vv * Math.PI), 0.9)) + 0.25 * (1 - Math.sin(vv * Math.PI)));
            var xx2 = cx + Math.sin(vv * 6.283 + i) * 6 + tomon * yarim;
            if (q) g.lineTo(xx2, vv * h); else g.moveTo(xx2, 0);
          }
          g.stroke();
        });
      }
    }
    // poralar
    g.fillStyle = rgba(o.chiziq, 0.28);
    for (i = 0; i < (o.pora || 1500); i++) g.fillRect(r() * w, r() * h, 0.8, 3 + r() * 14);
    return c;
  }

  function marmar() {
    var w = 1536, h = 512, c = tuval(w, h), g = c.getContext('2d'), r = tasodif(41), i, j;
    g.fillStyle = '#EDEAE4'; g.fillRect(0, 0, w, h);
    for (i = 0; i < 46; i++) {
      var x = r() * w, y = r() * h, R = 60 + r() * 220;
      [x - w, x, x + w].forEach(function (xx) {
        var gr = g.createRadialGradient(xx, y, 0, xx, y, R), a = 0.03 + r() * 0.05;
        gr.addColorStop(0, rgba(r() < 0.6 ? '#A9A49C' : '#FFFFFF', a)); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(xx - R, y - R, R * 2, R * 2);
      });
    }
    function tomir(x, y, burchak, uz, kuch, chuq) {
      var pts = [[x, y]], a = burchak;
      for (var k = 0; k < uz; k++) { a += (r() - 0.5) * 0.55; a += (burchak - a) * 0.12; x += Math.cos(a) * 14; y += Math.sin(a) * 14; pts.push([x, y]); if (chuq && r() < 0.05) tomir(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), uz * 0.35, kuch * 0.55, chuq - 1); }
      [[7, 0.045], [3.2, 0.09], [1.3, 0.26]].forEach(function (s) {
        g.lineWidth = s[0] * (0.6 + kuch); g.strokeStyle = rgba(kuch > 0.75 ? '#7F7A72' : '#A39A8C', s[1] * (0.6 + kuch)); g.lineJoin = 'round';
        [-w, 0, w].forEach(function (sx) { g.beginPath(); pts.forEach(function (p, n) { if (n) g.lineTo(p[0] + sx, p[1]); else g.moveTo(p[0] + sx, p[1]); }); g.stroke(); });
      });
    }
    for (i = 0; i < 9; i++) tomir(i * w / 9 + r() * 80, -20, 0.95 + r() * 0.5, 46, 0.5 + r() * 0.5, 2);
    for (i = 0; i < 10; i++) tomir(r() * w, r() * h, 0.6 + r() * 0.9, 16, 0.25, 1);
    return c;
  }
  function beton(asos, seed) {
    var w = 1024, h = 512, c = tuval(w, h), g = c.getContext('2d'), r = tasodif(seed || 7), i;
    g.fillStyle = asos; g.fillRect(0, 0, w, h);
    for (i = 0; i < 90; i++) {
      var x = r() * w, y = r() * h, R = 30 + r() * 170, a = 0.03 + r() * 0.06, rang = r() < 0.5 ? '#000000' : '#FFFFFF';
      [x - w, x, x + w].forEach(function (xx) { var gr = g.createRadialGradient(xx, y, 0, xx, y, R); gr.addColorStop(0, rgba(rang, a)); gr.addColorStop(1, rgba(rang, 0)); g.fillStyle = gr; g.fillRect(xx - R, y - R, R * 2, R * 2); });
    }
    for (i = 0; i < 2600; i++) { g.fillStyle = rgba(r() < 0.5 ? '#000000' : '#FFFFFF', 0.05 + r() * 0.12); g.fillRect(r() * w, r() * h, 1 + r() * 1.4, 1 + r() * 1.4); }
    return c;
  }
  function qoraTosh() {
    var w = 1024, h = 512, c = tuval(w, h), g = c.getContext('2d'), r = tasodif(19), i;
    g.fillStyle = '#1C1D1F'; g.fillRect(0, 0, w, h);
    for (i = 0; i < 9000; i++) { var t = r(); g.fillStyle = t < 0.6 ? 'rgba(90,92,96,' + (0.2 + r() * 0.4) + ')' : t < 0.9 ? 'rgba(10,10,11,.6)' : 'rgba(190,186,178,' + (0.25 + r() * 0.5) + ')'; var s = 0.7 + r() * 1.8; g.fillRect(r() * w, r() * h, s, s); }
    return c;
  }

  var ROYXAT = {
    yongoq: function () { return yogoch({ asos: '#6E4C34', toq: '#4A2F1E', och: '#8C6547', chiziq: '#2F1C11', seed: 11, tola: 340, tolqin: 7, naqsh: 3 }); },
    dub: function () { return yogoch({ asos: '#C6A47A', toq: '#A98458', och: '#DDC29B', chiziq: '#7E5D3A', seed: 23, tola: 300, tolqin: 5, naqsh: 2, pora: 2600 }); },
    marmar: marmar,
    beton: function () { return beton('#ABA79F', 7); },
    qoraTosh: qoraTosh
  };
  function ol(k) { return kesh[k] || (kesh[k] = ROYXAT[k]()); }
  function bormi(k) { return !!kesh[k]; }
  return { ol: ol, bormi: bormi, ZICH: ZICH, tasodif: tasodif, tuval: tuval, rgba: rgba, _y: function (k) { return ROYXAT[k](); } };
})();
