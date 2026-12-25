/* Kirish ekrani va ishga tushirish */
'use strict';
E.kir = function () {
  if (Aloqa.server && !Aloqa.sozlangan) return '<div class="kir"><h1>' + L('Birinchi kirish', 'Первый вход') + '</h1><p>' + L('Kod server ishga tushgan oynada yozilgan.', 'Код написан в окне, где запущен сервер.') + '</p>' + mayd(L('Kod', 'Код'), inp('bkod', U.bkod, { son: 1 })) + mayd(L('Sex nomi', 'Название цеха'), inp('bnom', U.bnom)) + mayd(L('O‘zingizga PIN, 6 ta raqam', 'Ваш PIN, 6 цифр'), inp('bpin', U.bpin, { son: 1, tur: 'password' })) + '<label class="ch"><input type="checkbox" data-i="bnam"' + (U.bnam ? ' checked' : '') + '> ' + L('Namuna zakazlar bilan', 'С примерами заказов') + '</label>' + tb('birinchi', L('Boshlash', 'Начать'), {}, 't katta') + '</div>';
  var p = U.pin || ''; return '<div class="kir"><h1>PIN</h1><div class="nuq" aria-live="polite">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i < p.length ? 'on' : '') + '"></i>'; }).join('') + '</div><p class="xt">' + (U.pinX || '&nbsp;') + '</p><div class="tug">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(function (x) { return x === '' ? '<span></span>' : tb('pin', x, { v: x }, ''); }).join('') + '</div></div>';
};
E.yoq = function () { return '<div class="kir"><h1>' + L('Havola eskirgan', 'Ссылка не работает') + '</h1><p>' + L('Sexdan yangi havola so‘rang.', 'Попросите у цеха новую ссылку.') + '</p></div>'; };
['bkod', 'bnom', 'bpin'].forEach(function (k) { I[k] = function (el) { U[k] = el.value.trim(); }; I[k].jonli = I[k]; }); I.bnam = function (el) { U.bnam = el.checked; };
X.birinchi = function () { if (!/^\d{6,10}$/.test(U.bpin || '')) return xabar(L('PIN kamida 6 ta raqam', 'PIN: минимум 6 цифр'), true); Aloqa.birinchi(U.bkod || '', U.bpin, L('Ega', 'Владелец'), U.bnam).then(function (r) { if (r.men) { if (U.bnom) yoz({ t: 'soz', soz: { nomi: U.bnom.slice(0, 40) } }); U.bpin = ''; och('bugun'); } else xabar(r.xato === 'kod' ? L('Kod noto‘g‘ri', 'Неверный код') : r.xato === 'kut' ? L('Kuting: ', 'Подождите: ') + r.kut + ' s' : L('Bo‘lmadi', 'Не получилось'), true); }); };
X.pin = function (el, d) {
  if (U.pinK) return; U.pinX = ''; U.pin = U.pin || ''; if (d.v === '⌫') U.pin = U.pin.slice(0, -1); else if (U.pin.length < 10) U.pin += d.v; chiz(); if (U.pin.length < 6 || d.v === '⌫') return; U.pinK = 1;
  Aloqa.kir(U.pin).then(function (r) { U.pinK = 0; U.pin = ''; if (r.men) return och(menyu()[0][0]); U.pinX = r.kut ? L('Ko‘p xato. Kuting: ', 'Много ошибок. Подождите: ') + r.kut + ' s' : L('PIN noto‘g‘ri', 'Неверный PIN'); chiz(); }).catch(function () { U.pinK = 0; U.pin = ''; U.pinX = L('Server javob bermadi', 'Сервер не отвечает'); chiz(); });
};
document.addEventListener('keydown', function (e) { if (U.e === 'kir' && Aloqa.sozlangan !== false && (/^\d$/.test(e.key) || e.key === 'Backspace')) X.pin(null, { v: e.key === 'Backspace' ? '⌫' : e.key }); });
Aloqa.ozgar = function (n, x) {
  if (n === 'kir') { U.e = 'kir'; X.yop(); chiz(); return; } if (n === 'yoq') { U.e = 'yoq'; chiz(); return; } if (n === 'rad') { xabar(Matn.n('xato', x) === x ? L('Server qabul qilmadi: ', 'Сервер отклонил: ') + x : Matn.n('xato', x), true); return; }
  if (!Aloqa.H) return; if (n === 'tayyor' && U.e !== 'yangi') U.e = null; if (U.e === 'yangi' && n !== 'tayyor') return; // yozayotgan ekran jonli yangilanishda buzilmasin
  var a = document.activeElement; if (n !== 'tayyor' && a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#ilova').contains(a) && a.dataset.i !== 'rol') { U.kech = 1; return; } var y = window.scrollY; chiz(); window.scrollTo(0, y);
};
document.addEventListener('focusout', function () { if (U.kech) setTimeout(function () { if (U.kech) { U.kech = 0; Aloqa.ozgar(); } }, 200); });
var rq = /[?&]rang=(\w+)/.exec(location.search); rangQoy((rq && rq[1]) || Aloqa.ol('rang'));
var tq = /[?&]til=(uz|ru)/.exec(location.search); TIL = (tq && tq[1]) || Aloqa.ol('til') || 'uz';
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
Aloqa.boshla();
if (document.fonts && document.fonts.load) document.fonts.load('600 13px Manrope').then(function () { if (Aloqa.H) chizRasm(document); }).catch(function () {}); // rasmdagi raqamlar ham shu shriftda
