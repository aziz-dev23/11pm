/* Ilova qobig'i: ekranlar, tugmalar, varaq, chop etish. Ekranlar E.nom = function () -> HTML, amallar X.nom = function (el, d) */
'use strict';
var E = {}, X = {}, U = { e: null, z: null, til: null };
var $ = function (s, r) { return (r || document).querySelector(s); }, H = function () { return Aloqa.H; }, rol = function () { return Aloqa.men ? Aloqa.men.rol : 'ega'; }, boshliq = function () { return rol() === 'ega' || rol() === 'admin'; };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var P = Matn.pul, som = function (x) { return P(x) + '\u00a0' + L('so‘m', 'сум'); }, mln = function (x) { return Math.abs(x) >= 1e6 ? Matn.son(Math.round(x / 1e5) / 10) + '\u00a0' + L('mln', 'млн') : P(x); };
function tb(nom, matn, d, sinf) { var s = '<button data-a="' + nom + '"'; for (var k in d || {}) if (d[k] != null) s += ' data-' + k + '="' + esc(d[k]) + '"'; return s + ' class="' + (sinf == null ? 't' : sinf) + '">' + matn + '</button>'; }
function seg(nom, q, a, d) { return '<div class="seg" role="group">' + a.map(function (x) { var o = { v: x[0] }; for (var k in d || {}) o[k] = d[k]; return tb(nom, x[1], o, String(x[0]) === String(q) ? 'on' : ''); }).join('') + '</div>'; }
function mayd(yozuv, ich, izoh) { return '<label class="md"><span>' + yozuv + '</span>' + ich + (izoh ? '<small>' + izoh + '</small>' : '') + '</label>'; }
function inp(k, v, o) { o = o || {}; return '<input data-i="' + k + '" value="' + esc(v == null ? '' : v) + '"' + (o.son ? ' inputmode="numeric" autocomplete="off"' : '') + (o.tur ? ' type="' + o.tur + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.d || '') + '>'; }
function sonOl(v) { var n = parseFloat(String(v).replace(/[^\d.,-]/g, '').replace(',', '.')); return isFinite(n) ? n : 0; }
function xabar(t, xato) { var x = $('#xabar'); x.textContent = t; x.className = 'xabar bor' + (xato ? ' x' : ''); clearTimeout(xabar.t); xabar.t = setTimeout(function () { x.className = 'xabar'; }, xato ? 4200 : 2400); }
function yoz(h, ok) {
  var r = Aloqa.yoz(h); if (r.xato) { if (r.xato === 'material') materialYoq(r.nima); else xabar(Matn.n('xato', r.xato), true); return false; }
  if (r.toldi) xabar(L('Telefon xotirasi to‘ldi, rasmlar saqlanmadi', 'Память заполнена, фото не сохранены'), true); else if (ok) xabar(ok); return r;
}
function materialYoq(a) { varaq(L('Skladda yetmaydi', 'Не хватает на складе'), '<table class="jd">' + a.map(function (x) { return '<tr><td>' + Matn.material(x.k) + '</td><td class="n">' + Matn.son(x.yetmaydi) + ' ' + Matn.n('b', x.b) + '</td></tr>'; }).join('') + '</table>' + (rol() === 'usta' ? '<p class="hira">' + L('Skladga ayting: xarid ro‘yxatida bor.', 'Скажите складу: это есть в списке закупки.') + '</p>' : tb('och', L('Xarid ro‘yxati', 'Список закупки'), { e: 'sklad', b: 'kerak' }, 't katta'))); }
function varaq(sar, ich) { var v = $('#varaq'); v.innerHTML = '<div class="v-ich" role="dialog" aria-label="' + esc(sar) + '"><div class="v-bosh"><h2>' + sar + '</h2>' + tb('yop', L('Yopish', 'Закрыть'), {}, 'yop') + '</div>' + ich + '</div>'; v.hidden = false; document.body.classList.add('yopiq'); v.scrollTop = 0; chizRasm(v); }
X.yop = function () { $('#varaq').hidden = true; $('#varaq').innerHTML = ''; document.body.classList.remove('yopiq'); U.vq = null; };

/* ---------- menyu ---------- */
function menyu() {
  var r = rol(); if (Aloqa.rejim === 'mijoz' || U.e === 'yoq' || !Aloqa.men) return []; // kirmagan odamga menyu ko'rinmaydi
  if (r === 'usta') return [['ishlar', L('Ishlar', 'Работы')], ['pulim', L('Pulim', 'Мои деньги')]];
  if (r === 'kuryer') return [['yol', L('Yetkazish', 'Доставка')], ['pulim', L('Pulim', 'Мои деньги')]];
  if (r === 'sklad') return [['sklad', L('Sklad', 'Склад')], ['kesish', L('Raskroy', 'Раскрой')], ['pulim', L('Men', 'Я')]];
  return [['bugun', L('Bugun', 'Сегодня')], ['zakazlar', L('Zakazlar', 'Заказы')], ['sklad', L('Sklad', 'Склад')], ['ustalar', L('Ustalar', 'Мастера')]].concat(r === 'ega' ? [['pul', L('Pul', 'Деньги')]] : []);
}
var ASOS = { zakaz: 'zakazlar', yangi: 'zakazlar', kesish: 'sklad', odam: 'ustalar', sozlama: '', ish: 'ishlar' };
function och(e, d, tarixsiz) { X.yop(); U.e = e; for (var k in d || {}) U[k] = d[k]; if (!tarixsiz) { try { history.pushState({ e: e, z: U.z }, ''); } catch (x) {} } chiz(); window.scrollTo(0, 0); }
X.och = function (el, d) { var o = {}; ['z', 'b', 'u', 'st'].forEach(function (k) { if (d[k]) o[k] = d[k]; }); if (d.f) o.zf = d.f; o.tab = d.tab || null; och(d.e, o); };
window.addEventListener('popstate', function (e) { if (!$('#varaq').hidden) { X.yop(); return; } var s = e.state; if (s && s.e) { U.z = s.z; och(s.e, {}, true); } });

function chiz() {
  if (!Aloqa.H && U.e !== 'kir' && U.e !== 'yoq') return;
  document.documentElement.lang = TIL; var m = menyu(), a = document.activeElement, fk = a && a.dataset && a.dataset.i && $('#ilova').contains(a) ? a.dataset.i : null, sel = fk && a.selectionStart;
  if (Aloqa.rejim === 'mijoz' && U.e !== 'yoq') U.e = 'mijoz'; else if (U.e !== 'kir' && U.e !== 'yoq' && (!U.e || !E[U.e] || !ruxsat(U.e))) U.e = m[0][0];
  var asos = m.some(function (x) { return x[0] === U.e; }) ? U.e : (ASOS[U.e] == null ? U.e : ASOS[U.e]), ic = E[U.e]();
  var hl = { tayyor: '', yuborilmoqda: L('yuborilmoqda', 'отправка'), uzildi: L('internet yo‘q', 'нет связи') + (Aloqa.navbat.length ? ': ' + Aloqa.navbat.length : '') }[Aloqa.holat];
  $('#ilova').innerHTML = '<header class="bosh">' + harf(nomi()) + '<div class="nom"><small>' + (Aloqa.men && Aloqa.rejim !== 'mijoz' ? Matn.hafta(Aloqa.bugun()) + ', ' + Matn.sanaT(Aloqa.bugun()) : L('Xush kelibsiz', 'Добро пожаловать')) + '</small><b>' + esc(nomi()) + '</b></div>' + (hl ? '<span class="aloqa ' + Aloqa.holat + '">' + hl + '</span>' : '') + (Aloqa.rejim === 'namuna' ? '<select data-i="rol" aria-label="' + L('Kim sifatida', 'Кто') + '">' + ['ega', 'admin', 'usta', 'sklad', 'kuryer'].map(function (r) { return '<option value="' + r + '"' + (r === rol() ? ' selected' : '') + '>' + Matn.n('rol', r) + '</option>'; }).join('') + '</select>' : '') + tb('til', TIL === 'uz' ? 'Рус' : 'O‘z', {}, 'til til1' + (Aloqa.men && boshliq() && Aloqa.rejim !== 'mijoz' && U.e !== 'kir' ? ' tkeng' : '')) + (Aloqa.men && Aloqa.H && boshliq() && Aloqa.rejim !== 'mijoz' && U.e !== 'kir' ? tb('och', '<i>' + BELGI.sozlama + '</i>', { e: 'sozlama' }, 'til soz' + (U.e === 'sozlama' ? ' on' : '')).replace('<button', '<button aria-label="' + L('Sozlama', 'Настройки') + '"') : '') + (Aloqa.rejim === 'server' && Aloqa.men ? tb('men', esc((Aloqa.men.ism || Matn.n('rol', rol())).slice(0, 10)), {}, 'til') : '') + '</header>' + (Aloqa.rejim === 'namuna' ? '<div class="nmb"><span>' + L('Namuna: raqamlar o‘ylab topilgan', 'Пример: цифры вымышлены') + '</span>' + '<a href="https://11pm.uz/">11pm.uz</a>' + '</div>' : '') +
    (m.length ? '<nav class="men" style="--n:' + m.length + '"><b class="men-n">' + esc(nomi()) + '</b>' + m.map(function (x) { return tb('och', '<i>' + BELGI[x[0]] + '</i><span>' + x[1] + '</span>', { e: x[0] }, x[0] === asos ? 'on' : '').replace('<button', '<button aria-label="' + x[1] + '"' + (x[0] === asos ? ' aria-current="page"' : '')); }).join('') + '</nav>' : '') + '<main class="ek ek-' + U.e + '">' + ic + '</main>';
  document.body.classList.toggle('mensiz', !m.length); document.body.classList.toggle('yangi', U.e === 'yangi'); chizRasm($('#ilova')); korsat($('#ilova')); if (fk) { var y = $('[data-i="' + fk + '"]'); if (y) { y.focus({ preventScroll: true }); try { y.setSelectionRange(sel, sel); } catch (x) {} } }
  if (E[U.e].keyin) E[U.e].keyin();
}
function korsat(r) { r.querySelectorAll('.seg .on,.filtr .on').forEach(function (b) { var p = b.parentNode; if (p.scrollWidth > p.clientWidth) p.scrollLeft = b.offsetLeft - p.offsetLeft - 50; }); } // tanlangan bo'lim ko'rinib tursin
function ruxsat(e) { var r = rol(); if (boshliq()) return !(r === 'admin' && e === 'pul'); return { usta: ['ishlar', 'ish', 'pulim', 'kesish'], kuryer: ['yol', 'pulim'], sklad: ['sklad', 'kesish', 'pulim'] }[r].indexOf(e) >= 0; }
function nomi() { return (Aloqa.H && Aloqa.H.soz.nomi) || L('Mebel sexi', 'Мебельный цех'); }
function bl(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '"/></svg>'; }
var BELGI = { bugun: bl('M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 15l2.5 2.5L16 13'), zakazlar: bl('M4 4h16v16H4zM12 4v16M4 12h8M15 11v3M9 7.5v1.5M9 15.5v1.5'), sklad: bl('M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8'), ustalar: bl('M14 6a4 4 0 0 0 5 5l-9 9-4-4 9-9a4 4 0 0 0-1-1z'), pul: bl('M3 7h18v11H3zM3 11h18M15 15h3'), sozlama: bl('M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'), ishlar: bl('M4 4h16v16H4zM12 4v16M4 12h8'), pulim: bl('M3 7h18v11H3zM3 11h18M15 15h3'), yol: bl('M3 6h11v10H3zM14 9h4l3 4v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'), kesish: bl('M4 4h16v16H4zM10 4v16M10 11h10M4 14h6') };

/* ---------- rasm ---------- */
var kuzat = window.IntersectionObserver ? new IntersectionObserver(function (a) { a.forEach(function (x) { if (!x.isIntersecting) return; kuzat.unobserve(x.target); x.target._kor = 1; if (x.target.parentNode) chizRasm(x.target.parentNode); }); }, { rootMargin: '300px' }) : null;
function chizRasm(r) {
  r.querySelectorAll('canvas[data-r]').forEach(function (c) {
    if (c.dataset.kut && window.IntersectionObserver && !c._kor) { kuzat.observe(c); return; } // ro'yxatdagi rasm ko'ringanda chiziladi
    var f = RASM[c.dataset.r]; if (!f) return; var o = f(c), dp = Math.min(window.devicePixelRatio || 1, 2.5), w = c.clientWidth || c.parentNode.clientWidth || 320, h = Math.round(w * (c.dataset.r === 'y' && window.innerWidth >= 900 ? 0.56 : +c.dataset.n || 0.72)); // noutbukda rasm past, ostidagi tugmalar ko'rinib tursin if (!o) return;
    c.style.height = h + 'px'; c.width = Math.round(w * dp); c.height = Math.round(h * dp); o.o.dpr = dp; c._joy = Korinish.chiz(c, o.M, o.o);
  });
}
var RASM = { z: function (c) { var z = Tizim.Z(H(), c.dataset.z); return z ? { M: Tizim.model(H(), z), o: { olcham: c.dataset.ol ? 1 : 0, ochiq: c.dataset.och ? 1 : 0 } } : null; } };
var oxirW = window.innerWidth; window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - oxirW) > 8) { oxirW = window.innerWidth; chizRasm(document); } });

/* ---------- rang ---------- */
var RANGLAR = [['bronza', ['Qora-bronza', 'Чёрный и бронза'], '#100E0C', '#8A7153', '#D9BA8B'], ['oq', ['Oq-qora', 'Чёрно-белый'], '#EEF0F5', '#0B0B0D', '#C9CCD6'], ['kok', ['To‘q ko‘k', 'Тёмно-синий'], '#EDF1F8', '#0D2750', '#A9C4EA']];
function rangQoy(k) { var r = RANGLAR.filter(function (x) { return x[0] === k; })[0] || RANGLAR[0]; document.documentElement.dataset.rang = r[0]; Korinish.tema(r[0]); var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = r[2]; U.rang = r[0]; }
X.rangq = function (el, d) { Aloqa.qoy('rang', d.v); rangQoy(d.v); var y = window.scrollY; chiz(); window.scrollTo(0, y); };

/* ---------- hodisalar ---------- */
document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) { if (b.disabled) return; var f = X[b.dataset.a]; if (f) f(b, b.dataset, e); return; } if (e.target.id === 'varaq') X.yop(); });
var I = {}; document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.i; if (k && I[k.split(':')[0]]) I[k.split(':')[0]](e.target, k.split(':')); });
document.addEventListener('input', function (e) { var k = e.target.dataset && e.target.dataset.i; if (k && I[k.split(':')[0]] && I[k.split(':')[0]].jonli) I[k.split(':')[0]].jonli(e.target, k.split(':')); });
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !$('#varaq').hidden) X.yop();
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !$('#varaq').hidden && $('#varaq').contains(e.target)) { var b = $('#varaq .t.katta'); e.target.blur(); if (b) setTimeout(function () { b.click(); }, 0); } // noutbukda Enter — asosiy tugma
});
X.til = function () { TIL = TIL === 'uz' ? 'ru' : 'uz'; Aloqa.qoy('til', TIL); chiz(); };
I.rol = function (el) { var x = H().xodim.filter(function (x) { return x.rol === el.value; })[0]; Aloqa.men = { rol: el.value, u: el.value === 'ega' ? 'ega' : x ? x.id : 'ega', ism: x ? x.ism : '' }; och(menyu()[0][0]); };
X.men = function () { varaq(esc(Aloqa.men.ism), '<p>' + Matn.n('rol', rol()) + '</p>' + tb('chiq', L('Chiqish', 'Выйти'), {}, 't katta')); };
X.chiq = function () { if (Aloqa.navbat.length && !U.chiqT) { U.chiqT = 1; xabar(L('Yuborilmagan yozuv bor. Baribir chiqish uchun yana bosing', 'Есть неотправленное. Нажмите ещё раз, чтобы выйти'), true); return; } U.chiqT = 0; X.yop(); Aloqa.chiq(); };

/* ---------- kichik yordamchilar ---------- */
function qisqa(z) { var p = z.p; return (z.tur === 'komod' ? Matn.n('tur', p.xil === 'tv' ? 'tv' : 'komod') : Matn.n('tur', z.tur) + (p.shakl === 'burchak' ? ', ' + L('burchakli', 'угловая') : '')) + ' ' + p.W + (p.shakl === 'burchak' ? ' × ' + p.W2 : '') + ' × ' + p.H; }
function xodim(id) { var x = id && Tizim.topish(H().xodim, id); return x ? x.ism : ''; }
function muddat(z) { var f = z.muddat - Aloqa.bugun(); return '<span class="' + (z.bosqich === 6 ? 'hira' : f < 0 ? 'xt' : f < 3 ? 'et' : '') + '">' + Matn.sana(z.muddat) + (z.bosqich === 6 ? '' : f < 0 ? ', ' + Matn.kun(-f) + ' ' + L('kechikdi', 'просрочка') : f === 0 ? ', ' + L('bugun', 'сегодня') : '') + '</span>'; }
function yol(z) { return '<ol class="yol">' + Matn.N.bosqich.map(function (b, i) { var t = z.tarix.filter(function (x) { return x.b === i; })[0]; return '<li class="' + (i < z.bosqich ? 'bor' : i === z.bosqich ? 'bor hoz' : '') + '"><b>' + L(b[0], b[1]) + '</b>' + (t && i <= z.bosqich ? '<small>' + Matn.sana(t.kun) + '</small>' : '') + '</li>'; }).join('') + '</ol>'; }
function nusxa(t) { // http da clipboard bo'lmasligi mumkin
  function eski() { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); xabar(ok ? L('Nusxa olindi', 'Скопировано') : L('Matnni qo‘lda belgilab oling', 'Выделите текст вручную'), !ok); }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { xabar(L('Nusxa olindi', 'Скопировано')); }, eski); else eski();
}
function yuborish(sar, t) { U.yub = t; varaq(sar, '<textarea class="yub" data-i="yub" rows="9">' + esc(t) + '</textarea><div class="qt">' + (navigator.share ? tb('ulash', L('Yuborish', 'Отправить'), {}, 't katta') : '') + tb('nus', L('Nusxa olish', 'Скопировать'), {}, 't' + (navigator.share ? '' : ' katta')) + '</div>'); }
I.yub = function (el) { U.yub = el.value; }; I.yub.jonli = I.yub; X.nus = function () { nusxa(U.yub); }; X.ulash = function () { navigator.share({ text: U.yub }).catch(function () {}); };
function yukla(nom, matn, tur) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([matn], { type: tur || 'text/plain' })); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
function chopEt(html) { $('#chop').innerHTML = html; setTimeout(function () { window.print(); }, 60); }
function rasmOl(el, w, ok) { var f = el.files && el.files[0]; if (!f) return; var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { var k = Math.min(1, w / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.68)); }; i.onerror = function () { xabar(L('Rasm ochilmadi', 'Фото не открылось'), true); }; i.src = u; }
