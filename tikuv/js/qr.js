/* QR kod: ISO/IEC 18004, bayt rejimi, M daraja, 1–10 versiya (213 baytgacha). Tashqi kutubxonasiz.
   QR.svg(matn) -> SVG matni; QR.kod(matn) -> true/false to'r */
'use strict';
const QR = (() => {
  const EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const xom = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const sigim = v => Math.floor(xom(v) / 8) - EC[v] * BL[v];
  const kop = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  function boluvchi(d) { const r = Array(d - 1).fill(0).concat(1); let k = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = kop(r[j], k); if (j + 1 < d) r[j] ^= r[j + 1]; } k = kop(k, 2); } return r; }
  function qoldiq(a, b) { const r = b.map(() => 0); a.forEach(x => { const f = x ^ r.shift(); r.push(0); b.forEach((c, i) => { r[i] ^= kop(c, f); }); }); return r; }
  const tekis = v => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, q = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (let p = v * 4 + 10; r.length < n; p -= q) r.splice(1, 0, p); return r; };

  function kod(matn) {
    const b = []; for (const c of unescape(encodeURIComponent(matn))) b.push(c.charCodeAt(0));
    let v = 1; while (v <= 10 && sigim(v) * 8 < 4 + (v < 10 ? 8 : 16) + b.length * 8) v++; if (v > 10) throw new Error('QR: matn uzun');
    const bit = [], qosh = (x, n) => { for (let i = n - 1; i >= 0; i--) bit.push(x >>> i & 1); };
    qosh(4, 4); qosh(b.length, v < 10 ? 8 : 16); b.forEach(x => qosh(x, 8)); const S = sigim(v) * 8; qosh(0, Math.min(4, S - bit.length)); qosh(0, (8 - bit.length % 8) % 8); for (let p = 0xEC; bit.length < S; p ^= 0xEC ^ 0x11) qosh(p, 8);
    const dt = []; for (let i = 0; i < bit.length; i += 8) dt.push(parseInt(bit.slice(i, i + 8).join(''), 2));
    const nb = BL[v], ec = EC[v], jami = Math.floor(xom(v) / 8), qisqa = nb - jami % nb, ql = Math.floor(jami / nb), dv = boluvchi(ec), blok = []; let k = 0;
    for (let i = 0; i < nb; i++) { const d = dt.slice(k, k + ql - ec + (i < qisqa ? 0 : 1)); k += d.length; const e = qoldiq(d, dv); if (i < qisqa) d.push(0); blok.push(d.concat(e)); }
    const cw = []; for (let i = 0; i < blok[0].length; i++) blok.forEach((x, j) => { if (i !== ql - ec || j >= qisqa) cw.push(x[i]); });

    const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), f = Array.from({ length: n }, () => Array(n).fill(false));
    const qoy = (x, y, q) => { m[y][x] = !!q; f[y][x] = true; };
    for (let i = 0; i < n; i++) { qoy(6, i, i % 2 === 0); qoy(i, 6, i % 2 === 0); }
    const koz = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), a = x + dx, c = y + dy; if (a >= 0 && a < n && c >= 0 && c < n) qoy(a, c, d !== 2 && d !== 4); } };
    koz(3, 3); koz(n - 4, 3); koz(3, n - 4);
    const t = tekis(v); t.forEach((x, i) => t.forEach((y, j) => { if (i === 0 && j === 0 || i === 0 && j === t.length - 1 || i === t.length - 1 && j === 0) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) qoy(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const format = q => { let r = q; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const w = (q << 10 | r) ^ 0x5412, g = i => w >>> i & 1; for (let i = 0; i <= 5; i++) qoy(8, i, g(i)); qoy(8, 7, g(6)); qoy(8, 8, g(7)); qoy(7, 8, g(8)); for (let i = 9; i < 15; i++) qoy(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) qoy(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) qoy(8, n - 15 + i, g(i)); qoy(8, n - 8, 1); };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const w = v << 12 | r; for (let i = 0; i < 18; i++) { const q = w >>> i & 1, a = n - 11 + i % 3, c = Math.floor(i / 3); qoy(a, c, q); qoy(c, a, q); } }
    let i = 0; for (let o = n - 1; o >= 1; o -= 2) { if (o === 6) o = 5; for (let u = 0; u < n; u++) for (let j = 0; j < 2; j++) { const x = o - j, y = (o + 1 & 2) === 0 ? n - 1 - u : u; if (!f[y][x] && i < cw.length * 8) { m[y][x] = !!(cw[i >>> 3] >>> (7 - (i & 7)) & 1); i++; } } }
    const NQ = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const niqob = q => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y][x] && NQ[q](x, y) === 0) m[y][x] = !m[y][x]; };
    const jarima = () => {
      let r = 0, qora = 0; const qator = g => { let c = null, u = 0, s = ''; for (let j = 0; j < n; j++) { const x = g(j); s += x ? 1 : 0; if (x === c) { u++; if (u === 5) r += 3; else if (u > 5) r++; } else { c = x; u = 1; } } for (let j = 0; j + 11 <= n; j++) { const p = s.substr(j, 11); if (p === '10111010000' || p === '00001011101') r += 40; } };
      for (let y = 0; y < n; y++) { qator(j => m[y][j]); qator(j => m[j][y]); for (let x = 0; x < n; x++) { if (m[y][x]) qora++; if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) r += 3; } }
      return r + Math.floor(Math.abs(qora * 20 - n * n * 10) / (n * n)) * 10;
    };
    let eng = 0, kam = Infinity; for (let q = 0; q < 8; q++) { niqob(q); format(q); const j = jarima(); if (j < kam) { kam = j; eng = q; } niqob(q); }
    niqob(eng); format(eng); return m;
  }
  function svg(matn, sinf) { const m = kod(matn), n = m.length; let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) { let w = 1; while (x + w < n && m[y][x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } return `<svg class="${sinf || 'qr'}" viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR"><path fill="#fff" d="M-4-4h${n + 8}v${n + 8}h-${n + 8}z"/><path fill="#000" d="${d}"/></svg>`; }
  return { kod, svg };
})();
