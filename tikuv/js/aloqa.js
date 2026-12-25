/* Aloqa: hodisalarni saqlash va yuborish. Ikki holat:
   'namuna' — serversiz, hammasi shu brauzerda; 'server' — PIN bilan, internet uzilsa yozuvlar navbatda turadi.
   window.NAMUNA — ochiq saytdagi nusxa: har doim namuna, server so'ralmaydi (qiymati: saytga qaytish manzili) */
'use strict';
const Aloqa = (() => {
  const A = { rejim: null, men: null, H: null, navbat: [], holat: 'tayyor', ozgar() {} };
  let jurnal = [], tasdiq = null, oxir = 0, es = null, oqiyapti = null, qayta = false, ketyapti = false;
  const ol = k => { try { return JSON.parse(localStorage.getItem('tt.' + k)); } catch (e) { return null; } };
  const qoy = (k, v) => { try { if (v == null) localStorage.removeItem('tt.' + k); else localStorage.setItem('tt.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const bugun = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  const daqiqa = () => Math.floor(Date.now() / 60000);
  const yangiId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const so = (y, tana) => fetch(y, { method: tana ? 'POST' : 'GET', headers: Object.assign({ 'X-Tikuv': '1' }, tana ? { 'Content-Type': 'application/json' } : {}), body: tana ? JSON.stringify(tana) : undefined, credentials: 'same-origin' }).then(r => r.json().then(j => { j._kod = r.status; return j; }));
  const rasmsiz = a => a.filter(h => h.t !== 'rasm');

  function saqla() {
    if (A.rejim === 'namuna') { if (!qoy('jurnal', jurnal)) { qoy('jurnal', rasmsiz(jurnal)); return false; } }
    else if (A.rejim === 'server') { qoy('navbat', A.navbat); if (!qoy('kesh', { men: A.men, oxir, a: rasmsiz(jurnal) })) qoy('kesh', null); } // juda katta bo'lsa, internetsiz ochilish o'chadi, yozuv yo'qolmaydi
    return true;
  }
  function quyil() { // tasdiqlangan holat ustiga hali yuborilmaganlari
    if (A.navbat.length) { A.H = Tizim.nusxa(tasdiq); A.navbat.forEach(h => Tizim.qolla(A.H, Tizim.nusxa(h))); } else A.H = tasdiq;
  }
  const holat = x => { if (A.holat !== x) { A.holat = x; A.ozgar('holat'); } };

  // yangi hodisa: avval shu yerda tekshiriladi, keyin yuboriladi
  A.yoz = h => {
    h.id = h.id || yangiId(); h.kun = h.kun || bugun(); h.v = daqiqa(); h.kim = A.men ? A.men.u : 'ega';
    if (A.rejim === 'server' && A.H === tasdiq) A.H = Tizim.nusxa(tasdiq);
    const r = Tizim.qolla(A.H, Tizim.nusxa(h), true); if (r.xato) return r;
    if (A.rejim === 'namuna') { jurnal.push(h); if (!saqla()) r.toldi = true; } else { A.navbat.push(h); saqla(); yubor(); }
    A.ozgar(); r.id = h.id; return r;
  };
  function yubor() {
    if (ketyapti || !A.navbat.length) return; ketyapti = true; holat('yuborilmoqda'); const qism = A.navbat.slice(0, 40);
    so('/api/hodisa', { a: qism }).then(r => {
      ketyapti = false; if (r._kod === 401) return chiqarildi(); if (!r.a) throw 0; const id = new Set(qism.map(h => h.id)), rad = r.a.filter(x => x.xato);
      return oqi().then(() => { A.navbat = A.navbat.filter(h => !id.has(h.id)); saqla(); quyil(); holat(A.navbat.length ? 'yuborilmoqda' : 'tayyor'); A.ozgar(); if (rad.length) A.ozgar('rad', rad[0].xato); if (A.navbat.length) yubor(); });
    }).catch(() => { ketyapti = false; holat('uzildi'); setTimeout(yubor, 4000); });
  }
  function oqi() {
    if (oqiyapti) { qayta = true; return oqiyapti; }
    oqiyapti = so('/api/hodisa?dan=' + oxir).then(r => {
      oqiyapti = null; if (r._kod === 401) { chiqarildi(); return; } if (!r.a) throw 0; if (r.boshidan) { jurnal = []; tasdiq = Tizim.ozod(); } const meniki = new Set(A.navbat.map(h => h.id)); let kech = null;
      r.a.forEach(h => { jurnal.push(h); const x = Tizim.qolla(tasdiq, Tizim.nusxa(h)); if (meniki.has(h.id) && (x.xato || x.kam)) kech = x.xato || 'kopish'; }); // boshqa telefon oldinroq yozib qo'ygan
      oxir = r.oxir; quyil(); saqla(); if (A.holat === 'uzildi') A.holat = 'tayyor'; A.ozgar(); if (kech) A.ozgar('rad', kech); if (qayta) { qayta = false; return oqi(); }
    }, e => { oqiyapti = null; holat('uzildi'); throw e; });
    return oqiyapti;
  }
  function tingla() { if (es) es.close(); es = new EventSource('/api/oqim'); es.onmessage = () => { oqi().catch(() => {}); }; es.onopen = () => { oqi().then(yubor).catch(() => {}); }; es.onerror = () => holat('uzildi'); }
  function chiqarildi() { if (es) es.close(); es = null; qoy('kesh', null); A.men = null; A.ozgar('kir'); }
  function kirdi(m) { A.men = m; A.rejim = 'server'; const k = ol('kesh'); jurnal = []; oxir = 0; tasdiq = Tizim.ozod(); A.navbat = k && k.men && k.men.u === m.u ? ol('navbat') || [] : []; quyil(); return oqi().then(() => { tingla(); yubor(); }); }

  A.boshla = () => {
    if (window.NAMUNA || location.protocol === 'file:' || /[?&]namuna/.test(location.search)) return A.namuna();
    so('/api/holat').then(h => {
      if (!h.server) throw 0; A.sozlangan = h.sozlangan; A.server = true; if (h.men) return kirdi(h.men).then(() => A.ozgar('tayyor')); A.ozgar('kir');
    }).catch(() => {
      const k = ol('kesh'); if (!k || !k.men) return A.server ? A.ozgar('kir') : A.namuna(); // internet yo'q: oxirgi holat ochiladi, yozuvlar navbatda turadi
      A.rejim = 'server'; A.men = k.men; jurnal = k.a; oxir = 0; tasdiq = Tizim.yigish(k.a); A.navbat = ol('navbat') || []; quyil(); A.holat = 'uzildi'; tingla(); A.ozgar('tayyor');
    });
  };
  const VER = 8;
  A.namunaJurnal = yangidan => { // namuna kuni eskirgan va odam hech narsa yozmagan bo'lsa, bugungi kunga qayta tuziladi
    let j = yangidan ? null : ol('jurnal'); const n = ol('nkun'), oz = j && j.some(h => h.id[0] === 'h');
    if (!j || !j.length || (!oz && (n !== bugun() + ':' + VER))) { j = Namuna.yarat(bugun(), daqiqa()); qoy('jurnal', j); qoy('nkun', bugun() + ':' + VER); } return j;
  };
  A.namuna = yangidan => { A.rejim = 'namuna'; jurnal = A.namunaJurnal(yangidan); A.H = Tizim.yigish(Tizim.nusxa(jurnal)); A.men = A.men || { u: 'ega', rol: 'ega', ism: '' }; A.ozgar('tayyor'); };
  A.boshidan = () => { qoy('jurnal', null); A.namuna(true); };
  // mijozlar sahifasi boshqa oynada so'rov qoldirsa, namunada ham darrov ko'rinadi
  window.addEventListener('storage', e => { if (A.rejim === 'namuna' && e.key === 'tt.jurnal' && e.newValue) { jurnal = ol('jurnal') || jurnal; A.H = Tizim.yigish(Tizim.nusxa(jurnal)); A.ozgar(); } });
  A.kir = pin => so('/api/kir', { pin }).then(r => r.men ? kirdi(r.men).then(() => r) : r);
  A.birinchi = (kod, pin, ism, namuna) => so('/api/boshla', { kod, pin, ism }).then(r => { if (!r.men) return r; const a = namuna ? so('/api/hodisa', { a: Namuna.yarat(bugun(), daqiqa()) }) : Promise.resolve(); return a.then(() => kirdi(r.men)).then(() => r); });
  A.chiq = () => { so('/api/chiq', {}).catch(() => {}); qoy('navbat', null); A.navbat = []; chiqarildi(); };
  A.jurnal = () => jurnal;
  A.tikla = a => { jurnal = a; saqla(); A.H = Tizim.yigish(Tizim.nusxa(a)); A.ozgar(); };
  const asos = () => location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
  const nm = () => A.rejim === 'namuna' && !window.NAMUNA && location.protocol !== 'file:'; // namunadan namunaga o'tilsin, haqiqiy ma'lumotga emas
  A.ochiqManzil = manba => { const q = [nm() ? 'namuna' : '', manba ? 'm=' + manba : ''].filter(Boolean).join('&'); return asos() + 'buyurtma/' + (location.protocol === 'file:' ? 'index.html' : '') + (q ? '?' + q : ''); };
  A.pachkaManzil = id => asos() + (location.protocol === 'file:' ? 'index.html' : nm() ? '?namuna' : window.NAMUNA ? '' : '?ish') + '#p=' + id;
  A.uyda = () => location.protocol === 'file:' || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname); // havola faqat shu Wi-Fi da ochiladi
  A.havola = b => A.rejim === 'server' ? so('/api/havola?z=' + b.id).then(r => A.ochiqManzil() + '#z=' + b.id + '&k=' + r.k) : Promise.resolve(A.ochiqManzil() + '#z=' + b.id);
  window.addEventListener('online', () => { if (A.rejim === 'server') oqi().then(yubor).catch(() => {}); });
  return Object.assign(A, { so, bugun, daqiqa, yangiId, ol, qoy });
})();
