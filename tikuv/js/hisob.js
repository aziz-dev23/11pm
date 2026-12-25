/* Sof hisob: narx, bichuv rejasi (nastil), pachkalar, sex quvvati va tor joy. Bu yerda ekran ham, saqlash ham yo'q. */
'use strict';
const Hisob = (() => {
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const yum = x => Math.round(x * 1000) / 1000;
  const RAZ = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '98', '104', '110', '116', '122', '128', '134', '140', '146', '152', '158', '164', '44', '46', '48', '50', '52', '54', '56', '58', '60', 'std'];
  const razTart = (a, b) => { const i = RAZ.indexOf(a), j = RAZ.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || (a < b ? -1 : 1); };

  // Boshlang'ich sozlama. Pullar so'mda, vaqtlar daqiqada
  const SOZ = { nomi: '', tel: '', tg: '', manzil: '', kunMin: 480, unum: 75, doimiy: 30000000, ustama: 25, chiqindi: 8, tay: 900000, pachka: 30, avans: 50, minimal: 50, namunaNarx: 250000, namunaKun: 4, bosmaNarx: 6000, brakChek: 3, kunlik: 5, maxQavat: 60, maxDona: 8, qaytaKun: 60, fikrKun: 7 };

  // Material: tur 'mato' rangli bo'ladi va chiqindi qo'shiladi; 'furn' rangsiz
  const MAT = {
    suprem: { n: ['Suprem', 'Кулирка'], b: 'kg', narx: 78000, tur: 'mato', qavat: 60 }, futer: { n: ['Uch ipli futer', 'Футер трёхнитка'], b: 'kg', narx: 92000, tur: 'mato', qavat: 35 }, pike: { n: ['Pike', 'Пике'], b: 'kg', narx: 88000, tur: 'mato', qavat: 50 }, kashkorse: { n: ['Kashkorse', 'Кашкорсе'], b: 'kg', narx: 95000, tur: 'mato', qavat: 50 },
    tisi: { n: ['TiSi mato', 'Ткань ТиСи'], b: 'm', narx: 34000, tur: 'mato', qavat: 50 }, plash: { n: ['Plash mato', 'Плащёвка'], b: 'm', narx: 29000, tur: 'mato', qavat: 60 }, koton: { n: ['Paxta mato', 'Хлопок'], b: 'm', narx: 31000, tur: 'mato', qavat: 50 },
    ip: { n: ['Ip', 'Нитки'], b: 'dona', narx: 14000, tur: 'furn' }, yorliq: { n: ['Yorliq', 'Этикетка'], b: 'dona', narx: 350, tur: 'furn' }, paket: { n: ['Paket', 'Пакет'], b: 'dona', narx: 600, tur: 'furn' }, tugma: { n: ['Tugma', 'Пуговица'], b: 'dona', narx: 250, tur: 'furn' }, molniya: { n: ['Molniya', 'Молния'], b: 'dona', narx: 3500, tur: 'furn' }, rezinka: { n: ['Rezinka', 'Резинка'], b: 'm', narx: 1800, tur: 'furn' }, shnur: { n: ['Shnur', 'Шнур'], b: 'm', narx: 1500, tur: 'furn' }, lenta: { n: ['Yaltiroq lenta', 'Светоотражающая лента'], b: 'm', narx: 4200, tur: 'furn' }
  };
  const BIRLIK = { kg: ['kg', 'кг'], m: ['m', 'м'], dona: ['dona', 'шт.'] };
  const matAsos = k => String(k).split('@')[0].split('|')[0];
  const mat = (H, k) => { const a = matAsos(k), z = (H.mat && Object.prototype.hasOwnProperty.call(H.mat, a) && H.mat[a]) || {}, s = Object.prototype.hasOwnProperty.call(MAT, a) ? MAT[a] : { n: [a, a], b: 'dona', narx: 0, tur: 'furn' }; return Object.assign({ k: a }, s, z); };

  /* ---------- pachkalar ----------
     Har rang va razmer alohida. Oxirgi qoldiq juda kichik bo'lsa, oldingi pachkaga qo'shiladi */
  function pachkala(a, q) {
    const r = [];
    Object.keys(a).forEach(rang => Object.keys(a[rang]).sort(razTart).forEach(raz => {
      let n = Math.round(a[rang][raz] || 0); if (n <= 0) return;
      const t = Math.floor(n / q), qol = n - t * q, b = []; for (let i = 0; i < t; i++) b.push(q);
      if (qol) { if (b.length && qol <= q / 4) b[b.length - 1] += qol; else b.push(qol); }
      b.forEach(x => r.push({ rang, raz, q: x }));
    }));
    return r;
  }

  /* ---------- nastil rejasi ----------
     Bitta rang uchun: qaysi razmerlar bitta raskladkada, necha qavat. Yig'indi aniq so'ralgan songa teng */
  function nastil(raz, maxQavat, maxDona) {
    const boshi = {}; Object.keys(raz).forEach(k => { if (raz[k] > 0) boshi[k] = Math.round(raz[k]); });
    const variant = (qol, nechta) => { // shu qoldiq uchun eng yaxshi birinchi nastillar
      const ks = Object.keys(qol).sort(razTart), nz = new Set([Math.min(maxQavat, Math.max(...ks.map(k => qol[k])))]), r = [], bor = new Set();
      ks.forEach(k => { for (let m = 1; m <= maxDona; m++) { const x = Math.floor(qol[k] / m); if (x > 0) nz.add(Math.min(maxQavat, x)); } });
      nz.forEach(q => {
        const nis = {}; let j = 0; ks.forEach(k => { const x = Math.min(maxDona, Math.floor(qol[k] / q)); if (x) { nis[k] = x; j += x; } });
        while (j > maxDona) { const k = Object.keys(nis).sort((a, b) => nis[b] / qol[b] - nis[a] / qol[a] || nis[b] - nis[a])[0]; nis[k]--; if (!nis[k]) delete nis[k]; j--; }
        const kalit = q + JSON.stringify(nis); if (!j || bor.has(kalit)) return; bor.add(kalit); const tugadi = ks.filter(k => qol[k] === (nis[k] || 0) * q).length; r.push({ nisbat: nis, qavat: q, dona: j * q, ball: j * q + tugadi * q * 1.5 });
      });
      return r.sort((a, b) => b.ball - a.ball || a.qavat - b.qavat).slice(0, nechta);
    };
    const KENG = [12, 6, 3]; let eng = null; // bir necha yo'lni oxirigacha sinab, eng kam nastillisini oladi
    (function yur(qol, a, chuq) {
      if (!Object.keys(qol).length) { const q = sum(a, x => x.qavat); if (!eng || a.length < eng.a.length || a.length === eng.a.length && q < eng.q) eng = { a, q }; return; }
      if (eng && a.length + 1 > eng.a.length || a.length > 2000) return;
      variant(qol, KENG[chuq] || 1).forEach(v => { const y = Object.assign({}, qol); Object.keys(v.nisbat).forEach(k => { y[k] -= v.nisbat[k] * v.qavat; if (y[k] <= 0) delete y[k]; }); yur(y, a.concat({ nisbat: v.nisbat, qavat: v.qavat, dona: v.dona }), chuq + 1); });
    })(boshi, [], 0);
    return eng ? eng.a : [];
  }
  // Hamma rang: bir xil raskladka bo'lsa ranglar bitta nastilga ustma-ust tushadi
  function nastilReja(a, S, maxQavat) {
    const MQ = Math.min(S.maxQavat, maxQavat || S.maxQavat);
    const g = {};
    Object.keys(a).forEach(rang => nastil(a[rang], MQ, S.maxDona).forEach(n => { const k = JSON.stringify(n.nisbat), x = g[k] || (g[k] = { nisbat: n.nisbat, dona: sum(Object.values(n.nisbat), v => v), qavat: [] }); x.qavat.push([rang, n.qavat]); }));
    const r = [];
    Object.values(g).forEach(x => { let j = [], s = 0; x.qavat.sort((p, q) => q[1] - p[1]).forEach(([rang, q]) => { while (q > 0) { const o = Math.min(q, MQ - s); j.push([rang, o]); s += o; q -= o; if (s >= MQ) { r.push({ nisbat: x.nisbat, qavat: j, jami: s, dona: s * x.dona }); j = []; s = 0; } } }); if (s) r.push({ nisbat: x.nisbat, qavat: j, jami: s, dona: s * x.dona }); });
    return r.sort((p, q) => q.dona - p.dona);
  }

  /* ---------- quvvat va tor joy ----------
     need: {mashina: daqiqa}. odam: [{id, mash:[...], q: kuniga daqiqa}].
     Ish T kunda bitadi, agar har qanday mashinalar to'plami uchun: shu to'plamdagi ish <= T × shularda ishlay oladigan odamlar quvvati.
     Shuning uchun eng tor to'plamni topish yetadi: bu taxmin emas, aniq pastki chegara. */
  function torlik(need, odam) {
    const ms = Object.keys(need).filter(m => need[m] > 0.001); if (!ms.length) return { kun: 0, tor: [], ish: 0, quvvat: 0 };
    let eng = { kun: -1, tor: [], ish: 0, quvvat: 0 };
    for (let b = 1; b < 1 << ms.length; b++) {
      const t = ms.filter((_, i) => b >> i & 1), ish = sum(t, m => need[m]), quvvat = sum(odam, o => o.mash.some(m => t.indexOf(m) >= 0) ? o.q : 0), kun = quvvat > 0 ? ish / quvvat : Infinity;
      if (kun > eng.kun + 1e-9) eng = { kun, tor: t, ish, quvvat };
    }
    return eng;
  }
  // Bitta odam bitta yangi mashinani o'rgansa, necha kun yutiladi
  function orgatish(need, odam) {
    const asos = torlik(need, odam).kun, r = [];
    Object.keys(need).forEach(m => odam.forEach((o, i) => { if (o.mash.indexOf(m) >= 0) return; const y = odam.slice(); y[i] = { id: o.id, q: o.q, mash: o.mash.concat(m) }; const k = torlik(need, y).kun; if (asos - k > 0.05) r.push({ u: o.id, mash: m, yutuq: asos - k, kun: k }); }));
    return r.sort((a, b) => b.yutuq - a.yutuq);
  }

  /* ---------- ish kuni ---------- */
  const dam = k => ((k % 7) + 7) % 7 === 3; // 1970-01-01 payshanba, 3 — yakshanba
  const ishKuni = (k, n) => { while (dam(k)) k++; n = Math.max(0, Math.ceil(n - 1e-9)); while (n > 0) { k++; if (!dam(k)) n--; } return k; };
  const ishKunlari = (a, b) => { let n = 0; for (let k = a; k <= b; k++) if (!dam(k)) n++; return n; };

  /* ---------- narx ---------- */
  const opSon = (mo, g) => mo.op.filter(o => !g || g.indexOf(o.g) >= 0);
  const daqiqa = mo => sum(opSon(mo, ['tik']), o => o.sek) / 60;
  const opNarx = (mo, g) => sum(opSon(mo, g), o => o.narx);
  const oylikDaq = (S, tikuvchi) => Math.max(1, tikuvchi) * 26 * S.kunMin * S.unum / 100;
  function narx(H, mo, soni, o = {}) {
    const S = H.soz, tikuvchi = o.tikuvchi || Object.values(H.xodim || {}).filter(x => x.faol && x.rol === 'tikuvchi').length || 8; let mato = 0, furn = 0;
    mo.sarf.forEach(x => { const m = mat(H, x.k); if (m.tur === 'mato') mato += o.mijozMato ? 0 : m.narx * x.q * (1 + S.chiqindi / 100); else furn += m.narx * x.q; });
    const daq = daqiqa(mo), ish = opNarx(mo), doim = S.doimiy / oylikDaq(S, tikuvchi) * daq, tay = (mo.tay == null ? S.tay : mo.tay) / Math.max(1, soni), bosma = o.bosma || 0, tan = mato + furn + ish + doim + tay + bosma;
    const n = Math.ceil(tan * (1 + (o.ustama == null ? S.ustama : o.ustama) / 100) / 500 - 1e-9) * 500;
    return { mato, furn, ish, doim, tay, bosma, tan, narx: n, foyda: n - tan, jami: n * soni, daq };
  }
  const POGONA = [50, 100, 300, 500, 1000, 3000];
  const pogona = (H, mo, o) => POGONA.filter(q => q >= H.soz.minimal || q === 50 && H.soz.minimal <= 50).map(q => [q, narx(H, mo, q, o).narx]);

  /* ---------- jadval (rang × razmer) ---------- */
  const jadJami = a => sum(Object.values(a || {}), r => sum(Object.values(r), q => +q || 0));
  const razlar = a => { const s = new Set(); Object.values(a || {}).forEach(r => Object.keys(r).forEach(k => s.add(k))); return [...s].sort(razTart); };
  return { SOZ, MAT, BIRLIK, RAZ, razTart, sum, yum, mat, matAsos, pachkala, nastil, nastilReja, torlik, orgatish, dam, ishKuni, ishKunlari, narx, pogona, POGONA, daqiqa, opNarx, opSon, oylikDaq, jadJami, razlar };
})();
