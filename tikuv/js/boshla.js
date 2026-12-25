/* Kirish ekrani va ishga tushirish */
'use strict';
E.kir = () => {
  if (Aloqa.server && !Aloqa.sozlangan) return `<div class="kir"><div class="kirs"></div><h1>${L('Birinchi kirish', 'Первый вход')}</h1><p>${L('Kod server ishga tushgan oynada yozilgan.', 'Код написан в окне, где запущен сервер.')}</p>${md(L('Kod', 'Код'), inp('bkod', { son: 1 }))}${md(L('Sex nomi', 'Название цеха'), inp('bnom'))}${md(L('O‘zingizga PIN, 6 ta raqam', 'Ваш PIN, 6 цифр'), inp('bpin', { son: 1, tur: 'password' }))}${bel('bnam', L('Namuna buyurtmalar bilan', 'С примерами заказов'))}${tb('birinchi', L('Boshlash', 'Начать'), {}, 't s kat')}</div>`;
  const p = U.pin || ''; return `<div class="kir"><div class="kirs"></div><h1>${L('PIN kiriting', 'Введите PIN')}</h1><div class="nuq" aria-live="polite">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < p.length ? 'on' : ''}"></i>`).join('')}</div><p class="xq">${U.pinX || '&nbsp;'}</p><div class="tug">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(x => x === '' ? '<span></span>' : tb('pin', x, { v: x }, '')).join('')}</div></div>`;
};
X.birinchi = () => { if (!/^\d{6,10}$/.test(U.f.bpin || '')) return xabar(L('PIN kamida 6 ta raqam', 'PIN: минимум 6 цифр'), true); Aloqa.birinchi(String(U.f.bkod || '').trim(), U.f.bpin, L('Ega', 'Владелец'), U.f.bnam).then(r => { if (r.men) { if (U.f.bnom) yoz({ t: 'soz', soz: { nomi: U.f.bnom.trim().slice(0, 60) } }); U.f = {}; och('bugun'); } else xabar(r.xato === 'kod' ? L('Kod noto‘g‘ri', 'Неверный код') : r.xato === 'kut' ? L('Kuting: ', 'Подождите: ') + r.kut + ' s' : L('Bo‘lmadi', 'Не получилось'), true); }).catch(() => xabar(L('Server javob bermadi', 'Сервер не отвечает'), true)); };
X.pin = (el, d) => {
  if (U.pinK) return; U.pinX = ''; U.pin = U.pin || ''; if (d.v === '⌫') U.pin = U.pin.slice(0, -1); else if (U.pin.length < 10) U.pin += d.v; chiz(); if (U.pin.length < 6 || d.v === '⌫') return; U.pinK = 1;
  Aloqa.kir(U.pin).then(r => { U.pinK = 0; U.pin = ''; if (r.men) { const q = U.keyin; U.keyin = null; return q ? och(q[0], q[1]) : och(menyu()[0][0]); } U.pinX = r.kut ? L('Ko‘p xato. Kuting: ', 'Много ошибок. Подождите: ') + r.kut + ' s' : L('PIN noto‘g‘ri', 'Неверный PIN'); chiz(); }).catch(() => { U.pinK = 0; U.pin = ''; U.pinX = L('Server javob bermadi', 'Сервер не отвечает'); chiz(); });
};
document.addEventListener('keydown', e => { if (U.e === 'kir' && Aloqa.sozlangan !== false && (/^\d$/.test(e.key) || e.key === 'Backspace')) X.pin(null, { v: e.key === 'Backspace' ? '⌫' : e.key }); });
const xashP = () => { const m = /#p=([\w-]+)/.exec(location.hash); return m ? ['pachka', { p: m[1] }] : null; }; // yorliqdagi QR
window.addEventListener('hashchange', () => { const q = xashP(); if (q && Aloqa.men) och(q[0], q[1]); });
Aloqa.ozgar = (n, x) => {
  if (n === 'kir') { U.e = 'kir'; U.keyin = xashP(); yopV(); chiz(); return; } if (n === 'rad') { xabar(L('Qabul qilinmadi: ', 'Не принято: ') + N_('xato', x).toLowerCase(), true); chiz(); return; } if (!Aloqa.H) return;
  if (n === 'tayyor') { if (boshliq() && Aloqa.H.ochiq && Aloqa.H.ochiq.bugun !== kunB()) ochiqYangila(); const q = xashP(); if (q) return och(q[0], q[1]); if (U.e === 'kir') U.e = null; chiz(); return; }
  const a = document.activeElement; if (U.vq || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#ilova').contains(a)) || U.e === 'bich') { U.kech = 1; return; } const y = window.scrollY; chiz(); window.scrollTo(0, y); // yozayotgan odamning ekrani buzilmasin
};
{ const r = /[?&]rang=(\w+)/.exec(location.search), t = /[?&]til=(uz|ru)/.exec(location.search); rangQoy((r && r[1]) || Aloqa.ol('rang')); TIL = (t && t[1]) || Aloqa.ol('til') || 'uz'; }
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
Aloqa.boshla();
