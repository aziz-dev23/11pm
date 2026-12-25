/* Tizim: hamma ish hodisalar jurnali orqali. Har telefon hodisalarni bir xil tartibda qo'llaydi va bir xil natija oladi.
   Zanjir: kesildi >= tikildi >= OTK >= qadoq >= yuborildi. Bir pachkada bir operatsiya faqat bir marta to'lanadi.
   Hodisa: {id, t: tur, kun, v: daqiqa, kim, ...}. qolla(H, h, qatiy): qatiy — odam hozir kiritdi, xato bo'lsa hech narsa o'zgarmaydi;
   aks holda (jurnal qayta o'qilganda) ikki telefon bir pachkani yozgan bo'lsa, keyingisi qolganicha qabul qilinadi. */
'use strict';
const Tizim = (() => {
  const { sum, yum, ishKuni, jadJami, razlar } = Hisob;
  const nusxa = x => JSON.parse(JSON.stringify(x));
  const bor = (o, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(o, id) ? o[id] : null;
  const ozod = () => ({ soz: Object.assign({}, Hisob.SOZ), mat: {}, xodim: {}, model: {}, mijoz: {}, sorov: {}, nomzod: {}, buyurtma: {}, pachka: {}, tuzat: {}, ish: [], kassa: [], nasiya: {}, sklad: {}, harakat: [], davomat: {}, rasm: [], ochiq: null, no: 0, v: 0 });
  const KOCH = (x, h, a) => a.forEach(k => { if (h[k] !== undefined) x[k] = h[k]; });
  const xato = (x, q) => Object.assign({ xato: x }, q);

  /* bir holat uchun bir marta hisoblanadigan narsalar */
  const XOT = new WeakMap();
  function eslab(H, k, f) { let m = XOT.get(H); if (!m || m.v !== H.v) XOT.set(H, m = { v: H.v, o: new Map() }); if (!m.o.has(k)) m.o.set(k, f()); return m.o.get(k); }

  /* ---------- pachka ---------- */
  const tikOp = b => b.op.filter(o => o.g === 'tik'), qadOp = b => b.op.filter(o => o.g === 'qad'), topOp = (b, id) => b.op.find(o => o.id === id);
  const tikildi = (b, p) => { let m = p.q; tikOp(b).forEach(o => { m = Math.min(m, p.op[o.id] || 0); }); return m; };
  const tayyor = (b, p) => { let m = p.ok; qadOp(b).forEach(o => { m = Math.min(m, p.op[o.id] || 0); }); return m; };
  const tekshirsa = (b, p) => tikildi(b, p) - p.ok - p.yar - p.tuz; // OTK ga tayyor turgani
  const opChegara = (o, p) => o.g === 'tik' ? p.q : o.g === 'qad' ? p.ok : 0;
  const opQoldi = (o, p) => Math.max(0, opChegara(o, p) - (p.op[o.id] || 0));
  const pachkalar = (H, b) => b.p.map(id => H.pachka[id]);

  /* ---------- sklad ---------- */
  function kirit(H, k, q, s) { const x = H.sklad[k] || (H.sklad[k] = { q: 0, s: 0 }); if (x.q < 0) x.s = 0; x.q = yum(x.q + q); x.s += s; if (q > 0 && s > 0) x.oxir = s / q; }
  function chiqar(H, k, q) { const x = H.sklad[k] || (H.sklad[k] = { q: 0, s: 0 }), bir = x.q > 0 && x.s > 0 ? x.s / x.q : x.oxir || (k.indexOf('@') > 0 ? 0 : Hisob.mat(H, k).narx), c = Math.round(bir * q); x.q = yum(x.q - q); x.s = x.q > 0 ? Math.max(0, x.s - c) : 0; return c; }
  const harakat = (H, h, t, a, o) => { if (a.length) { H.harakat.push(Object.assign({ id: h.id, t, kun: h.kun, kim: h.kim || null, a }, o)); if (H.harakat.length > 500) H.harakat.shift(); } };
  const matKalit = (H, b, k, rang) => (Hisob.mat(H, k).tur === 'mato' ? k + '|' + rang : k) + (b.mato === 'mijoz' && Hisob.mat(H, k).tur === 'mato' ? '@' + b.m : '');

  /* ---------- hodisalar ---------- */
  const kassa = (H, h, o) => H.kassa.push(Object.assign({ id: h.id, kun: h.kun, kim: h.kim || null }, o));
  const iz = (s, h, o) => s.tarix.push(Object.assign({ id: h.id, kun: h.kun, v: h.v || 0, kim: h.kim || null }, o));
  const Q = {
    soz(H, h) { Object.assign(H.soz, h.soz || {}); },
    material(H, h) { if (!h.k) return xato('bosh'); H.mat[h.k] = Object.assign(H.mat[h.k] || {}, h.nom ? { n: [h.nom, h.nom] } : {}, h.b ? { b: h.b } : {}, h.narx != null ? { narx: h.narx } : {}, h.tur ? { tur: h.tur } : {}); },
    xodim(H, h) { const id = h.u || h.id, x = bor(H.xodim, id) || (H.xodim[id] = { id, faol: true, mash2: [], ism: '', rol: 'tikuvchi' }); KOCH(x, h, ['ism', 'rol', 'mash', 'mash2', 'tel', 'sana', 'faol', 'oylik']); },
    model(H, h) { const id = h.mo || h.id, x = bor(H.model, id) || (H.model[id] = { id, op: [], sarf: [], tur: 'futbolka', nom: '', kun: h.kun }); KOCH(x, h, ['nom', 'tur', 'sarf', 'op', 'izoh', 'ochiq', 'arxiv', 'tay', 'raz']); },
    mijoz(H, h) { const id = h.m || h.id, x = bor(H.mijoz, id) || (H.mijoz[id] = { id, ism: '', tur: 'boshqa', manba: 'boshqa', kun: h.kun, qadam: null, tarix: [] }); KOCH(x, h, ['ism', 'tur', 'tel', 'tg', 'manba', 'izoh']); },
    nomzod(H, h) { const id = h.nz || h.id, x = bor(H.nomzod, id) || (H.nomzod[id] = { id, ism: '', tur: 'boshqa', holat: 'yangi', kun: h.kun }); if (h.holat && h.holat !== x.holat && h.holat !== 'yangi') { x.yozildi = x.yozildi || h.kun; x.oxir = h.kun; } KOCH(x, h, ['ism', 'tur', 'qayer', 'tel', 'holat', 'izoh', 's']); },
    sorov(H, h) { if (!bor(H.mijoz, h.m)) return xato('yoq'); H.sorov[h.id] = { id: h.id, m: h.m, nima: h.nima || '', soni: h.soni || 0, model: h.model || null, b: 0, summa: h.summa || 0, manba: h.manba || H.mijoz[h.m].manba, kun: h.kun, v: h.v || 0, qadam: h.qadam || null, izoh: h.izoh || '', muddat: h.muddat || null, saytdan: h.saytdan || 0, javob: h.saytdan ? null : h.v || 0, tarix: [{ id: h.id, t: 'ochildi', kun: h.kun, v: h.v || 0, kim: h.kim || null }] }; },
    sozgar(H, h) { const s = bor(H.sorov, h.s); if (!s) return xato('yoq'); if (s.yopiq) return xato('yopiq'); KOCH(s, h, ['nima', 'soni', 'model', 'summa', 'izoh', 'muddat', 'manba']); },
    bosqich(H, h) { const s = bor(H.sorov, h.s); if (!s) return xato('yoq'); if (s.yopiq && !h.och) return xato('yopiq'); if (h.och) { if (s.buyurtma) return xato('yopiq'); s.yopiq = null; s.sabab = null; } if (!(h.b >= 0 && h.b <= 4)) return xato('son'); s.b = h.b; iz(s, h, { t: 'bosqich', b: h.b }); },
    aloqa(H, h) { const s = h.s ? bor(H.sorov, h.s) : bor(H.mijoz, h.m); if (!s) return xato('yoq'); iz(s, h, { t: 'aloqa', tur: h.tur, izoh: h.izoh || '', javob: h.javob }); s.qadam = h.qadam || null; if (h.s) { if (s.javob == null) s.javob = h.v || 0; if (s.b === 0 && h.javob !== 0) s.b = 1; } },
    qadam(H, h) { const s = h.s ? bor(H.sorov, h.s) : bor(H.mijoz, h.m); if (!s) return xato('yoq'); s.qadam = h.qadam || null; },
    narx(H, h) { const s = bor(H.sorov, h.s); if (!s) return xato('yoq'); if (s.yopiq) return xato('yopiq'); s.taklif = { model: h.model, soni: h.soni, narx: h.narx, bosma: h.bosma || 0, mijozMato: h.mijozMato || 0, kun: h.kun, muddat: h.muddat || null }; s.model = h.model; s.soni = h.soni; s.summa = h.narx * h.soni; if (s.javob == null) s.javob = h.v || 0; if (s.b < 2) s.b = 2; if (h.qadam !== undefined) s.qadam = h.qadam; iz(s, h, { t: 'narx', narx: h.narx, soni: h.soni }); },
    namuna(H, h) { const s = bor(H.sorov, h.s); if (!s) return xato('yoq'); if (s.yopiq) return xato('yopiq'); s.namuna = { holat: h.holat, kun: h.kun, izoh: h.izoh || '' }; if (s.b < 3) s.b = 3; if (h.holat === 'maqul' && s.b < 4) s.b = 4; if (h.qadam !== undefined) s.qadam = h.qadam; iz(s, h, { t: 'namuna', holat: h.holat, izoh: h.izoh || '' }); },
    yoq(H, h) { const s = bor(H.sorov, h.s); if (!s) return xato('yoq'); if (s.yopiq) return xato('yopiq'); s.yopiq = 'yoq'; s.sabab = h.sabab; s.yopKun = h.kun; s.qadam = null; iz(s, h, { t: 'yoq', sabab: h.sabab }); },
    buyurtma(H, h, qatiy) {
      const mo = bor(H.model, h.model), soni = jadJami(h.jadval); if (!mo || !mo.op.length || (qatiy && h.m && !bor(H.mijoz, h.m))) return xato('yoq'); // ishchilarga mijoz ismi yuborilmaydi, buyurtma baribir ochiladi if (!(soni > 0) || !(h.muddat > 0)) return xato('bosh');
      H.no = Math.max(H.no + 1, h.no || 0); const jadval = {}; Object.keys(h.jadval).forEach(r => { if (jadJami({ x: h.jadval[r] }) > 0) { jadval[r] = {}; Object.keys(h.jadval[r]).forEach(z => { if (h.jadval[r][z] > 0) jadval[r][z] = Math.round(h.jadval[r][z]); }); } });
      const b = H.buyurtma[h.id] = { id: h.id, no: H.no, m: h.m || null, s: h.s || null, model: mo.id, nom: mo.nom, tur: mo.tur, op: nusxa(mo.op), sarf: nusxa(mo.sarf), jadval, soni, narx: h.narx || 0, jami: (h.narx || 0) * soni, avans: Math.round((h.narx || 0) * soni * (h.avans == null ? H.soz.avans : h.avans) / 100), muddat: h.muddat, mato: h.mato === 'mijoz' ? 'mijoz' : 'sex', bosma: h.bosma || 0, izoh: h.izoh || '', kun: h.kun, p: [], yub: {}, yuborish: [], kesYak: false, etalon: null };
      const s = h.s && bor(H.sorov, h.s); if (s) { s.yopiq = 'buyurtma'; s.buyurtma = b.id; s.b = 4; s.qadam = null; s.yopKun = h.kun; if (s.namuna && s.namuna.holat === 'maqul') b.etalon = s.namuna.kun; iz(s, h, { t: 'buyurtma', no: b.no }); }
    },
    bozgar(H, h) { const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (b.bitdi || b.bekor) return xato('yopiq'); KOCH(b, h, ['muddat', 'izoh', 'etalon']); if (h.narx >= 0) { b.narx = h.narx; b.jami = h.narx * b.soni; } },
    bekor(H, h) { const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (b.p.length || b.bitdi) return xato('bichilgan'); b.bekor = h.kun; b.sabab = h.sabab || ''; },
    tolov(H, h) { const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (!(h.s > 0)) return xato('summa'); if (h.s > qarz(H, b) + 1) return xato('koptolov'); kassa(H, h, { t: 'tolov', kat: 'tolov', s: h.s, b: b.id, m: b.m }); },
    boshqa(H, h) { if (!h.s) return xato('summa'); kassa(H, h, { t: 'boshqa', kat: h.kat || 'boshqa', s: h.s, nom: h.nom || '', manba: h.manba || null }); },
    maosh(H, h) { if (!bor(H.xodim, h.u)) return xato('yoq'); if (!(h.s > 0)) return xato('summa'); kassa(H, h, { t: 'maosh', kat: 'oylik', s: -h.s, u: h.u, tur: h.tur || 'avans' }); },
    xarid(H, h) {
      if (!h.a || !h.a.length || h.a.some(x => !(x.q > 0) || !(x.bir >= 0))) return xato('bosh'); let s = 0; h.a.forEach(x => { const c = Math.round(x.q * x.bir); s += c; kirit(H, x.k, x.q, c); });
      if (s > 0) { if (h.nasiya) H.nasiya[h.id] = { id: h.id, kimdan: h.kimdan || '', s, tolandi: 0, kun: h.kun, muddat: h.muddat || h.kun + 30 }; else kassa(H, h, { t: 'xarid', kat: 'mato', s: -s, nom: h.kimdan || '' }); } harakat(H, h, 'kirim', h.a.map(x => ({ k: x.k, q: x.q })), { izoh: h.kimdan || '' });
    },
    nasiyaTolov(H, h) { const n = bor(H.nasiya, h.n); if (!n) return xato('yoq'); if (!(h.s > 0) || h.s > n.s - n.tolandi + 1) return xato('summa'); n.tolandi += h.s; kassa(H, h, { t: 'nasiya', kat: 'mato', s: -h.s, nom: n.kimdan }); },
    sanoq(H, h) { if (!(h.q >= 0)) return xato('son'); const x = H.sklad[h.k] || (H.sklad[h.k] = { q: 0, s: 0 }), f = yum(h.q - x.q), bir = x.q > 0 && x.s > 0 ? x.s / x.q : x.oxir || Hisob.mat(H, h.k).narx; x.q = yum(h.q); x.s = Math.round(x.q * bir); harakat(H, h, 'sanoq', [{ k: h.k, q: f }], {}); },
    bichuv(H, h) {
      const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (b.bitdi || b.bekor) return xato('yopiq'); const n = jadJami(h.a); if (!(n > 0)) return xato('bosh'); if (Object.keys(h.a).some(r => !b.jadval[r])) return xato('yoq');
      let c = 0; const ch = []; (h.mato || []).forEach(x => { if (x.q > 0) { c += chiqar(H, x.k, x.q); ch.push({ k: x.k, q: -x.q }); } });
      b.sarf.forEach(x => { const m = Hisob.mat(H, x.k); if (m.tur !== 'mato') { const q = yum(x.q * n); c += chiqar(H, x.k, q); ch.push({ k: x.k, q: -q }); } }); harakat(H, h, 'chiqim', ch, { b: b.id });
      b.matS = (b.matS || 0) + c; b.matoQ = b.matoQ || {}; (h.mato || []).forEach(x => { b.matoQ[x.k] = yum((b.matoQ[x.k] || 0) + x.q); }); b.kesKun = b.kesKun || h.kun;
      Hisob.pachkala(h.a, h.pq > 0 ? h.pq : H.soz.pachka).forEach(x => { const no = b.p.length + 1, id = 'p' + b.no + '-' + no; H.pachka[id] = { id, no, b: b.id, rang: x.rang, raz: x.raz, q: x.q, op: {}, ok: 0, yar: 0, tuz: 0, kun: h.kun, oxir: h.kun }; b.p.push(id); });
      if (h.yakun) b.kesYak = true; const o = b.op.find(q => q.g === 'bich'); if (o && h.u) H.ish.push({ h: h.id, u: h.u, b: b.id, o: o.id, p: null, q: n, s: n * o.narx, sek: n * o.sek, kun: h.kun });
    },
    ish(H, h, qatiy) {
      const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (b.bekor) return xato('yopiq'); const o = topOp(b, h.o); if (!o || (o.g !== 'tik' && o.g !== 'qad')) return xato('yoq'); const reja = [], kam = [], bosh = {};
      for (const [pid, q0] of h.a || []) { const p = bor(H.pachka, pid); if (!p || p.b !== b.id || !(q0 > 0)) { if (qatiy) return xato('yoq'); continue; } const qoldi = opQoldi(o, p) - (bosh[pid] || 0), q = Math.min(q0, qoldi); if (q < q0) { if (qatiy) return xato(o.g === 'qad' && p.ok <= (p.op[o.id] || 0) && p.ok < p.q ? 'otkoldin' : 'kopish', { p: pid }); kam.push([pid, q0 - q]); } if (q > 0) { reja.push([p, q]); bosh[pid] = (bosh[pid] || 0) + q; } }
      if (!reja.length) return xato('kopish', { kam }); reja.forEach(([p, q]) => { p.op[o.id] = (p.op[o.id] || 0) + q; p.oxir = Math.max(p.oxir, h.kun); H.ish.push({ h: h.id, u: h.u || null, b: b.id, o: o.id, p: p.id, q, s: Math.round(q * o.narx), sek: q * o.sek, kun: h.kun }); }); if (kam.length) return { kam };
    },
    ishbekor(H, h) {
      const a = H.ish.filter(x => x.h === h.h && x.p); if (!a.length) return xato('yoq'); const orqa = []; a.forEach(x => { const p = H.pachka[x.p]; orqa.push([p, x.o, p.op[x.o]]); p.op[x.o] -= x.q; });
      const b = H.buyurtma[a[0].b], buz = a.some(x => { const p = H.pachka[x.p]; return tikildi(b, p) < p.ok + p.yar + p.tuz; }) || Object.keys(b.yub).some(r => Object.keys(b.yub[r]).some(z => b.yub[r][z] > sum(pachkalar(H, b), p => p.rang === r && p.raz === z ? tayyor(b, p) : 0)));
      if (buz) { orqa.reverse().forEach(([p, k, q]) => { p.op[k] = q; }); return xato('otkdan'); } H.ish = H.ish.filter(x => !(x.h === h.h && x.p));
    },
    otk(H, h, qatiy) {
      const p = bor(H.pachka, h.p); if (!p) return xato('yoq'); const b = H.buyurtma[p.b], bk = (h.brak || []).filter(x => x.q > 0), n = (h.ok || 0) + sum(bk, x => x.q), qoldi = tekshirsa(b, p); if (!(n > 0)) return xato('bosh'); if (n > qoldi) return xato(tikildi(b, p) < p.q && qatiy ? 'tikilmagan' : 'kopish');
      p.ok += h.ok || 0; p.oxir = Math.max(p.oxir, h.kun); bk.forEach((x, i) => { const id = h.id + '-' + i, e = H.ish.filter(y => y.p === p.id && y.o === x.o).pop(); H.tuzat[id] = { id, p: p.id, b: b.id, q: x.q, qoldi: x.q, sabab: x.sabab, o: x.o, u: e ? e.u : null, kun: h.kun }; p.tuz += x.q; });
      const o = b.op.find(q => q.g === 'otk'); if (o && h.u && h.ok) H.ish.push({ h: h.id, u: h.u, b: b.id, o: o.id, p: null, q: h.ok, s: Math.round(h.ok * o.narx), sek: h.ok * o.sek, kun: h.kun });
    },
    tuzat(H, h) { const t = bor(H.tuzat, h.i); if (!t || !(t.qoldi > 0)) return xato('yoq'); const q = h.q || t.qoldi; if (q > t.qoldi) return xato('son'); const p = H.pachka[t.p]; t.qoldi -= q; p.tuz -= q; p.oxir = Math.max(p.oxir, h.kun); if (h.n === 'yaroqsiz') { p.yar += q; t.yar = (t.yar || 0) + q; } },
    yubor(H, h) {
      const b = bor(H.buyurtma, h.b); if (!b) return xato('yoq'); if (b.bitdi || b.bekor) return xato('yopiq'); const t = tayyorJad(H, b), n = jadJami(h.a); if (!(n > 0) && !h.yakun) return xato('bosh');
      for (const r of Object.keys(h.a || {})) for (const z of Object.keys(h.a[r])) if (h.a[r][z] > ((t[r] || {})[z] || 0)) return xato('kopyubor');
      Object.keys(h.a || {}).forEach(r => Object.keys(h.a[r]).forEach(z => { if (h.a[r][z] > 0) { b.yub[r] = b.yub[r] || {}; b.yub[r][z] = (b.yub[r][z] || 0) + h.a[r][z]; } })); if (n > 0) b.yuborish.push({ id: h.id, kun: h.kun, a: nusxa(h.a), n, izoh: h.izoh || '' });
      const y = jadJami(b.yub); if (y >= b.soni || h.yakun) { b.bitdi = h.kun; b.jami = b.narx * Math.min(y, Math.max(b.soni, y)); const m = b.m && bor(H.mijoz, b.m); if (m && !m.qadam) m.qadam = { tur: 'fikr', kun: h.kun + H.soz.fikrKun }; }
    },
    davomat(H, h) { if (!bor(H.xodim, h.u)) return xato('yoq'); const d = H.davomat[h.d] || (H.davomat[h.d] = {}); if (h.n == null) delete d[h.u]; else d[h.u] = h.n; },
    rasm(H, h) { H.rasm.push({ id: h.id, joy: h.joy, r: h.r, kun: h.kun, kim: h.kim || null }); },
    rasmoch(H, h) { H.rasm = H.rasm.filter(x => x.id !== h.r); },
    ochiq(H, h) { H.ochiq = Object.assign({}, h.o, { kun: h.kun }); }
  };
  function qolla(H, h, qatiy) { const f = Object.prototype.hasOwnProperty.call(Q, h.t) ? Q[h.t] : null; if (!f) return xato('yoq'); const r = f(H, h, qatiy); H.v++; return r || {}; }
  function yigish(a) { const H = ozod(); a.forEach(h => qolla(H, h)); return H; }

  /* ---------- pul ---------- */
  const kassaJ = H => sum(H.kassa, y => y.s);
  const tolangan = (H, b) => sum(H.kassa, y => y.t === 'tolov' && y.b === b.id ? y.s : 0);
  const qarz = (H, b) => b.bekor ? 0 : Math.max(0, b.jami - tolangan(H, b));
  // Sarflangani haqiqiy, qolgani texkarta bo'yicha: tugamagan buyurtmaning foydasi ham ko'rinadi
  function foyda(H, b) {
    const h = holat(H, b), odam = Object.values(H.xodim).filter(x => x.faol && x.rol === 'tikuvchi').length || 1, daqNarx = H.soz.doimiy / Hisob.oylikDaq(H.soz, odam); let ish = 0, daq = 0; H.ish.forEach(x => { if (x.b !== b.id) return; ish += x.s; const o = topOp(b, x.o); if (o && o.g === 'tik') daq += x.sek / 60; });
    const mat = b.matS || 0, qk = b.bitdi ? 0 : Math.max(0, h.maqsad - h.kes); let qMat = 0, qIsh = 0, qDaq = 0;
    if (!b.bitdi) { b.sarf.forEach(x => { const m = Hisob.mat(H, x.k); if (m.tur === 'mato' && b.mato === 'mijoz') return; qMat += qk * x.q * m.narx * (m.tur === 'mato' ? 1 + H.soz.chiqindi / 100 : 1); }); b.op.forEach(o => { const q = Math.max(0, h.maqsad - (o.g === 'bich' ? h.kes : o.g === 'otk' ? h.ok : h.op[o.id]) - (o.g === 'tik' ? 0 : h.yar)); qIsh += q * o.narx; if (o.g === 'tik') qDaq += q * o.sek / 60; }); }
    const bos = b.bosma * (b.bitdi ? h.ok : h.maqsad), r = { jami: b.jami, mat: mat + qMat, ish: ish + qIsh, doim: daqNarx * (daq + qDaq), bosma: bos, sarf: mat + ish + daqNarx * daq + b.bosma * h.ok, tugadi: !!b.bitdi }; r.xarajat = r.mat + r.ish + r.doim + r.bosma; r.foyda = r.jami - r.xarajat; return r;
  }

  /* ---------- buyurtma holati ---------- */
  function holat(H, b) {
    return eslab(H, 'h' + b.id, () => {
      const r = { soni: b.soni, kes: 0, tik: 0, ok: 0, tay: 0, yub: jadJami(b.yub), tuz: 0, yar: 0, kut: 0, op: {} }; b.op.forEach(o => { r.op[o.id] = 0; });
      pachkalar(H, b).forEach(p => { r.kes += p.q; r.tik += tikildi(b, p); r.ok += p.ok; r.tay += tayyor(b, p); r.tuz += p.tuz; r.yar += p.yar; r.kut += Math.max(0, tekshirsa(b, p)); b.op.forEach(o => { r.op[o.id] += p.op[o.id] || 0; }); });
      r.maqsad = b.kesYak || r.kes >= b.soni ? r.kes : b.soni; const jamiSek = sum(tikOp(b), o => o.sek), qilindi = sum(tikOp(b), o => o.sek * r.op[o.id]); r.foiz = jamiSek && r.maqsad ? qilindi / (jamiSek * r.maqsad) : 0;
      r.b = b.bekor ? 'bekor' : b.bitdi ? 'bitdi' : !r.kes ? 'navbat' : r.tik < r.maqsad ? 'tikuv' : r.tay < r.kes - r.yar ? 'otk' : 'tayyor'; return r;
    });
  }
  function tayyorJad(H, b) { const o = {}; pachkalar(H, b).forEach(p => { const t = tayyor(b, p); if (t) { o[p.rang] = o[p.rang] || {}; o[p.rang][p.raz] = (o[p.rang][p.raz] || 0) + t; } }); Object.keys(b.yub).forEach(r => Object.keys(b.yub[r]).forEach(z => { if (o[r]) { o[r][z] = (o[r][z] || 0) - b.yub[r][z]; if (o[r][z] <= 0) delete o[r][z]; if (!Object.keys(o[r]).length) delete o[r]; } })); return o; }
  function pachkaJad(H, b, f) { const o = {}; pachkalar(H, b).forEach(p => { const t = f(p); o[p.rang] = o[p.rang] || {}; o[p.rang][p.raz] = (o[p.rang][p.raz] || 0) + t; }); return o; }
  const faol = H => Object.values(H.buyurtma).filter(b => !b.bitdi && !b.bekor).sort((a, b) => a.muddat - b.muddat || a.no - b.no);

  /* ---------- quvvat, muddat, tor joy ---------- */
  const tikuvchilar = H => Object.values(H.xodim).filter(x => x.faol && x.rol === 'tikuvchi');
  const quvvat = H => tikuvchilar(H).map(x => ({ id: x.id, mash: [x.mash].concat(x.mash2 || []).filter(Boolean), q: H.soz.kunMin * H.soz.unum / 100 }));
  function kerakDaq(H, b) { const r = holat(H, b), o = {}; tikOp(b).forEach(x => { const q = Math.max(0, r.maqsad - r.op[x.id]); if (q) o[x.mash] = (o[x.mash] || 0) + q * x.sek / 60; }); return o; }
  const qoshDaq = (a, b) => { const o = Object.assign({}, a); Object.keys(b).forEach(k => { o[k] = (o[k] || 0) + b[k]; }); return o; };
  function jadval(H, bugun) {
    return eslab(H, 'j' + bugun, () => {
      const od = quvvat(H); let yig = {}, old = 0;
      return faol(H).map(b => { const n = kerakDaq(H, b), r = holat(H, b), bosh = !Object.keys(n).length; yig = qoshDaq(yig, n); const t = Hisob.torlik(yig, od), kun = bosh ? 0 : Math.min(400, Math.max(t.kun, r.kes ? 0 : 1)), a = ishKuni(bugun, bosh ? 0 : Math.min(400, old)), oxir = ishKuni(bugun, r.b === 'tayyor' ? 0 : kun + 1); if (!bosh) old = kun; return { b, daq: sum(Object.values(n), x => x), boshi: a, oxir, kech: Math.max(0, oxir - b.muddat), tor: t }; });
    });
  }
  const yuklama = H => faol(H).reduce((a, b) => qoshDaq(a, kerakDaq(H, b)), {});
  const torJoy = H => eslab(H, 'tor', () => { const n = yuklama(H), od = quvvat(H); return Object.assign({ need: n, orgat: Hisob.orgatish(n, od).slice(0, 3) }, Hisob.torlik(n, od)); });
  function engErta(H, bugun, op, soni) { const n = {}; op.forEach(x => { if (x.g === 'tik') n[x.mash] = (n[x.mash] || 0) + soni * x.sek / 60; }); const t = Hisob.torlik(qoshDaq(yuklama(H), n), quvvat(H)).kun; return ishKuni(bugun, Math.min(400, Math.max(1, t)) + 2); } // +1 bichuv, +1 OTK va qadoq
  const bandGacha = (H, bugun) => { const t = torJoy(H).kun; return t > 0 && isFinite(t) ? ishKuni(bugun, t) : bugun; };

  /* ---------- xodim puli ---------- */
  function xodimHisob(H, u, dan, gacha) {
    const x = bor(H.xodim, u) || {}, r = { topdi: 0, dona: 0, daq: 0, kun: {}, op: {}, keldi: 0, oldi: 0, brak: 0 };
    H.ish.forEach(i => { if (i.u !== u || i.kun < dan || i.kun > gacha) return; r.topdi += i.s; r.dona += i.q; r.daq += i.sek / 60; r.kun[i.kun] = (r.kun[i.kun] || 0) + i.s; const k = i.b + ':' + i.o, o = r.op[k] || (r.op[k] = { b: i.b, o: i.o, q: 0, s: 0 }); o.q += i.q; o.s += i.s; });
    for (const d in H.davomat) if (+d >= dan && +d <= gacha && H.davomat[d][u] > 0) { r.keldi += H.davomat[d][u]; if (x.oylik) { const s = Math.round(x.oylik / 26 * H.davomat[d][u]); r.topdi += s; r.kun[d] = (r.kun[d] || 0) + s; } }
    H.kassa.forEach(y => { if (y.t === 'maosh' && y.u === u && y.kun >= dan && y.kun <= gacha) r.oldi -= y.s; }); Object.values(H.tuzat).forEach(t => { if (t.u === u && t.kun >= dan && t.kun <= gacha) r.brak += t.q; });
    r.unum = r.keldi ? r.daq / (r.keldi * H.soz.kunMin) : 0; return r;
  }
  const oyHaqi = (H, u) => { const r = xodimHisob(H, u, 0, 1e6); return r.topdi - r.oldi; }; // hozir berilishi kerak bo'lgan pul

  /* ---------- sklad: nima yetmaydi ---------- */
  function kerakMat(H) {
    return eslab(H, 'mat', () => {
      const qol = {}, o = {}; Object.keys(H.sklad).forEach(k => { qol[k] = Math.max(0, H.sklad[k].q); });
      faol(H).forEach(b => { if (b.kesYak) return; const kes = pachkaJad(H, b, p => p.q); Object.keys(b.jadval).forEach(r => { const n = Math.max(0, sum(Object.keys(b.jadval[r]), z => Math.max(0, b.jadval[r][z] - ((kes[r] || {})[z] || 0)))); if (!n) return; b.sarf.forEach(x => { const m = Hisob.mat(H, x.k), k = matKalit(H, b, x.k, r), q = yum(n * x.q * (m.tur === 'mato' ? 1 + H.soz.chiqindi / 100 : 1)), y = o[k] || (o[k] = { k, kerak: 0, yet: 0, b: [] }), ol = Math.min(qol[k] || 0, q); y.kerak = yum(y.kerak + q); qol[k] = yum((qol[k] || 0) - ol); if (q - ol > 0.001) { y.yet = yum(y.yet + q - ol); if (y.b.indexOf(b.id) < 0) y.b.push(b.id); } }); }); });
      return o;
    });
  }

  /* ---------- CRM ---------- */
  const ochiqS = H => Object.values(H.sorov).filter(s => !s.yopiq);
  const mijozB = (H, m) => Object.values(H.buyurtma).filter(b => b.m === m && !b.bekor).sort((a, b) => a.kun - b.kun);
  function oraliq(H, m) { const a = mijozB(H, m); if (a.length < 2) return null; return Math.round((a[a.length - 1].kun - a[0].kun) / (a.length - 1)); }
  function qaytaTaklif(H, bugun) { // buyurtma vaqti kelgan, lekin jim turgan mijozlar
    return Object.values(H.mijoz).map(m => { const a = mijozB(H, m.id); if (!a.length || a.some(b => !b.bitdi) || ochiqS(H).some(s => s.m === m.id)) return null; const o = oraliq(H, m.id), ox = a[a.length - 1], kun = ox.kun + (o || H.soz.qaytaKun); return { m, oraliq: o, kun, otdi: bugun - ox.kun, ox }; }).filter(x => x && x.kun - 5 <= bugun).sort((a, b) => a.kun - b.kun);
  }
  function vazifalar(H, bugun, v) { // bugun kim bilan gaplashish kerak
    const r = []; ochiqS(H).forEach(s => { const m = H.mijoz[s.m]; if (s.javob == null) r.push({ d: 0, h: 'yangi', s, m, kut: Math.max(0, (v || 0) - s.v) }); else if (!s.qadam) r.push({ d: 2, h: 'qadamsiz', s, m }); else if (s.qadam.kun < bugun) r.push({ d: 1, h: 'kech', s, m, q: s.qadam }); else if (s.qadam.kun === bugun) r.push({ d: 3, h: 'bugun', s, m, q: s.qadam }); });
    Object.values(H.mijoz).forEach(m => { if (m.qadam && m.qadam.kun <= bugun) r.push({ d: m.qadam.kun < bugun ? 4 : 5, h: m.qadam.kun < bugun ? 'kech' : 'bugun', m, q: m.qadam }); }); qaytaTaklif(H, bugun).forEach(x => { if (!x.m.qadam) r.push({ d: 6, h: 'qayta', m: x.m, qt: x }); });
    return r.sort((a, b) => a.d - b.d || (a.q && b.q ? a.q.kun - b.q.kun : 0) || (b.kut || 0) - (a.kut || 0));
  }
  function kanallar(H, dan) {
    const o = {}, x = k => o[k] || (o[k] = { k, sorov: 0, narx: 0, buyurtma: 0, summa: 0, xarj: 0, ochiq: 0 });
    Object.values(H.sorov).forEach(s => { if (s.kun < dan) return; const a = x(s.manba); a.sorov++; if (s.taklif || s.b >= 2 || s.yopiq === 'buyurtma') a.narx++; if (!s.yopiq) a.ochiq++; if (s.yopiq === 'buyurtma') { a.buyurtma++; const b = H.buyurtma[s.buyurtma]; if (b && !b.bekor) a.summa += b.jami; } });
    H.kassa.forEach(y => { if (y.manba && y.kun >= dan) x(y.manba).xarj -= y.s; }); return Object.values(o).sort((a, b) => b.summa - a.summa || b.sorov - a.sorov);
  }
  const mediana = a => { if (!a.length) return null; a = a.slice().sort((x, y) => x - y); const i = a.length >> 1; return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2; };
  const javobVaqti = (H, dan) => mediana(Object.values(H.sorov).filter(s => s.saytdan && s.kun >= dan && s.javob != null).map(s => Math.max(0, s.javob - s.v)));

  /* ---------- turib qolgan pachkalar ---------- */
  const turgan = (H, bugun, n = 3) => { const r = []; faol(H).forEach(b => pachkalar(H, b).forEach(p => { if (tayyor(b, p) < p.q - p.yar && Hisob.ishKunlari(p.oxir + 1, bugun) > n && Object.keys(p.op).length) r.push({ b, p, kun: bugun - p.oxir }); })); return r.sort((a, b) => b.kun - a.kun); };

  /* ---------- tartib: sex qanchalik tizimlashgan. Javobni odam emas, ma'lumot beradi ---------- */
  function tartib(H, bugun) {
    const f = faol(H), ish14 = H.ish.filter(x => x.kun > bugun - 14), kunlar = new Set(ish14.map(x => x.kun)), hammaKun = Math.max(1, Hisob.ishKunlari(bugun - 13, bugun)), ul = (a, g) => a.length ? sum(a, x => g(x) ? 1 : 0) / a.length : null, oy = Object.values(H.buyurtma).filter(b => b.bitdi && b.bitdi > bugun - 45);
    const bk = Object.values(H.tuzat).filter(t => t.kun > bugun - 30), otk = sum(Object.values(H.pachka), p => p.oxir > bugun - 30 ? p.ok + p.yar : 0), yoqol = sum(oy, b => { const r = holat(H, b); return Math.max(0, r.kes - r.yub - r.yar); }), kes = sum(oy, b => holat(H, b).kes), od = Object.values(H.xodim).filter(x => x.faol && x.rol !== 'ega'), jv = javobVaqti(H, bugun - 30), dv = Object.keys(H.davomat).filter(d => +d > bugun - 14 && +d <= bugun).length, tg = Object.values(H.nomzod).filter(x => x.yozildi > bugun - 7).length;
    const nb = q => Math.max(0, Math.min(1, q)); return [
      { k: 'texkarta', q: ul(f, b => b.op.length > 1 && b.op.every(o => o.narx > 0 && o.sek > 0)) }, { k: 'muddat', q: ul(f, b => b.muddat && (tolangan(H, b) > 0 || b.kun > bugun - 3)) }, { k: 'bichuv', q: ul(f.filter(b => b.p.length), b => b.matoQ && Object.keys(b.matoQ).length) },
      { k: 'kunlik', q: H.ish.length ? nb(kunlar.size / hammaKun) : null }, { k: 'davomat', q: od.length ? nb(dv / hammaKun) : null }, { k: 'yoqolgan', q: kes ? nb(1 - yoqol / kes / 0.02) : null, son: yoqol, jami: kes }, { k: 'brak', q: otk ? nb(1 - Math.max(0, sum(bk, t => t.q) / otk * 100 - H.soz.brakChek) / 5) : null, son: otk ? sum(bk, t => t.q) / otk * 100 : 0 },
      { k: 'qadam', q: ul(ochiqS(H), s => s.qadam && s.qadam.kun >= bugun) }, { k: 'javob', q: jv == null ? null : nb(1 - (jv - 60) / 600), son: jv }, { k: 'izlash', q: nb(tg / (H.soz.kunlik * 6)), son: tg, jami: H.soz.kunlik * 6 }];
  }
  return { ozod, qolla, yigish, bor, nusxa, holat, tikildi, tayyor, tekshirsa, opQoldi, opChegara, topOp, tikOp, qadOp, pachkalar, pachkaJad, tayyorJad, matKalit, faol, tikuvchilar, quvvat, jadval, yuklama, kerakDaq, torJoy, engErta, bandGacha, kassaJ, tolangan, qarz, foyda, xodimHisob, oyHaqi, kerakMat, ochiqS, mijozB, oraliq, qaytaTaklif, vazifalar, kanallar, javobVaqti, turgan, tartib, TURLAR: Object.keys(Q) };
})();
