/* Ilova qobig'i: ekranlar, menyu, varaq, maydonlar. Ekran E.nom() -> HTML, amal X.nom(el, d), maydon data-f -> U.f */
'use strict';
const E = {}, X = {}, U = { e: null, p: {}, f: {} };
const $ = (s, r) => (r || document).querySelector(s);
const H = () => Aloqa.H, rol = () => Aloqa.men ? Aloqa.men.rol : 'ega', men = () => Aloqa.men ? Aloqa.men.u : 'ega', ega = () => rol() === 'ega', boshliq = () => ega() || rol() === 'menejer', kunB = () => Aloqa.bugun();
const at = d => Object.keys(d || {}).filter(k => d[k] != null && d[k] !== false).map(k => ` data-${k}="${esc(d[k])}"`).join('');
const tb = (a, m, d, s) => `<button data-a="${a}"${at(d)} class="${s == null ? 't' : s}">${m}</button>`;
const seg = (a, q, r, d) => `<div class="seg" role="group">${r.filter(Boolean).map(x => tb(a, x[1], Object.assign({ v: x[0] }, d), String(x[0]) === String(q) ? 'on' : '')).join('')}</div>`;
const chip = (a, q, r, d, s) => `<div class="fil ${s || ''}">${r.filter(Boolean).map(x => tb(a, x[1] + (x[2] != null ? `<em>${x[2]}</em>` : ''), Object.assign({ v: x[0] }, d), 'ch' + (String(x[0]) === String(q) ? ' on' : ''))).join('')}</div>`;
const teg = (m, s) => `<span class="teg ${s || ''}">${m}</span>`;
const kar = (sar, ich, o = {}) => `<section class="kar ${o.s || ''}">${sar ? `<header><h2>${sar}${o.son != null ? `<span class="sano ${o.sq || ''}">${o.son}</span>` : ''}</h2>${o.ong || ''}</header>` : ''}${o.izoh ? `<p class="hira">${o.izoh}</p>` : ''}${ich}</section>`;
const sn = a => `<div class="sn">${a.filter(Boolean).map(x => `<div class="${x[3] || ''}"><span>${x[0]}</span><b>${x[1]}</b>${x[2] ? `<small>${x[2]}</small>` : ''}</div>`).join('')}</div>`;
const bosh = (b, p, t) => `<section class="kar bosq"><b>${b}</b><p>${p}</p>${t || ''}</section>`;
const md = (yoz, ich, izoh) => `<label class="md"><span>${yoz}</span>${ich}${izoh ? `<small>${izoh}</small>` : ''}</label>`;
/* maydon: qiymati U.f[k] da turadi. r: o'zgarsa ekran qayta chiziladi */
const inp = (k, o = {}) => `<input data-f="${k}"${o.r ? ' data-r="1"' : ''} value="${esc(U.f[k] == null ? '' : U.f[k])}"${o.son ? ' inputmode="decimal" autocomplete="off"' : ''} type="${o.tur || 'text'}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}>`;
const sel = (k, a, o = {}) => `<select data-f="${k}"${o.r ? ' data-r="1"' : ''}>${a.map(x => `<option value="${esc(x[0])}"${String(x[0]) === String(U.f[k] == null ? '' : U.f[k]) ? ' selected' : ''}>${x[1]}</option>`).join('')}</select>`;
const mat = (k, o = {}) => `<textarea data-f="${k}" rows="${o.q || 3}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}>${esc(U.f[k] || '')}</textarea>`;
const bel = (k, m, o = {}) => `<label class="bel"><input type="checkbox" data-f="${k}"${o.r ? ' data-r="1"' : ''}${U.f[k] ? ' checked' : ''}> ${m}</label>`;
const sur = (k, q, o = {}) => `<div class="sur">${tb('sur', '−', { k, q: -q }, '')}${inp(k, { son: 1, r: o.r })}${tb('sur', '+', { k, q }, '')}</div>`;
const sonOl = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[\s\u00a0]/g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
const F = k => sonOl(U.f[k]);
X.sur = (el, d) => { U.f[d.k] = Math.max(0, Hisob.yum(F(d.k) + +d.q)); qayta(); };
X.foy = (el, d) => { U.f[d.k] = d.v; qayta(); }; // chip yoki seg bilan maydonni to'ldirish

/* ---------- xabar va varaq ---------- */
function xabar(t, x) { const e = $('#xabar'); e.textContent = t; e.className = 'xabar bor' + (x ? ' x' : ''); clearTimeout(xabar.t); xabar.t = setTimeout(() => { e.className = 'xabar'; }, x ? 4200 : 2300); }
function yoz(h, ok) { const r = Aloqa.yoz(h); if (r.xato) { xabar(N_('xato', r.xato), true); return false; } if (r.toldi) xabar(L('Brauzer xotirasi to‘ldi, rasmlar saqlanmadi', 'Память браузера заполнена, фото не сохранены'), true); else if (ok) xabar(ok); return r; }
function varaq(sar, f, s) { U.vq = typeof f === 'function' ? f : () => f; U.vs = sar; U.vk = s || ''; vchiz(true); }
function vchiz(yangi) { if (!U.vq) return; const v = $('#varaq'), fk = fokus(v), o = v.firstChild, y = o ? o.scrollTop : 0; v.innerHTML = `<div class="v-ich ${U.vk}" role="dialog" aria-label="${esc(U.vs)}"><div class="v-bosh"><h2>${U.vs}</h2>${tb('yop', '×', {}, 'db').replace('<button', `<button aria-label="${L('Yopish', 'Закрыть')}"`)}</div>${U.vq()}</div>`; v.hidden = false; document.body.classList.add('yopiq'); if (!yangi) v.firstChild.scrollTop = y; fk(); korsat(v); }
function yopV() { U.vq = null; const v = $('#varaq'); v.hidden = true; v.innerHTML = ''; document.body.classList.remove('yopiq'); if (U.kamera) U.kamera(); }
X.yop = () => { yopV(); if (U.kech) { U.kech = 0; chiz(); } };
function fokus(r) { const a = document.activeElement, k = a && a.dataset && a.dataset.f && r.contains(a) ? a.dataset.f : null, s = k && a.type !== 'range' && a.type !== 'date' ? a.selectionStart : null; return () => { if (!k) return; const y = r.querySelector(`[data-f="${k}"]`); if (!y) return; y.focus({ preventScroll: true }); try { if (s != null) y.setSelectionRange(s, s); } catch (e) {} }; }
const qayta = () => { if (U.vq) vchiz(); else chiz(); };

/* ---------- menyu ---------- */
const BOL = { bugun: ['Bugun', 'Сегодня'], crm: ['Mijozlar', 'Клиенты'], topish: ['Mijoz topish', 'Поиск клиентов'], sex: ['Sex', 'Цех'], yozuv: ['Ish yozish', 'Запись работы'], otk: ['OTK', 'ОТК'], model: ['Modellar', 'Модели'], ombor: ['Sklad', 'Склад'], odam: ['Odamlar', 'Люди'], pul: ['Pul', 'Деньги'], pulim: ['Pulim', 'Мои деньги'], tartib: ['Tartib', 'Порядок'], soz: ['Sozlama', 'Настройки'] };
const MENYU = { ega: [['bugun', 'crm', 'sex', 'odam', 'pul'], ['topish', 'yozuv', 'otk', 'model', 'ombor', 'tartib', 'soz']], menejer: [['bugun', 'crm', 'topish', 'sex'], ['model', 'ombor', 'tartib', 'soz']], brigadir: [['sex', 'yozuv', 'otk', 'odam'], ['ombor', 'pulim']], bichuvchi: [['sex', 'ombor', 'pulim'], []], tikuvchi: [['yozuv', 'pulim'], []], otk: [['otk', 'sex', 'pulim'], []] };
const ASOS = { sorov: 'crm', mijoz: 'crm', buy: 'sex', pachka: 'sex', bich: 'sex', modelb: 'model', odamb: 'odam' };
const menyu = () => Aloqa.men && U.e !== 'yoq' ? MENYU[rol()] : [[], []];
const nomi = (e) => { const x = BOL[e]; if (e === 'yozuv' && rol() === 'tikuvchi') return L('Ishim', 'Моя работа'); if (e === 'sex' && rol() === 'bichuvchi') return L('Bichuv', 'Раскрой'); return L(x[0], x[1]); };
const mumkin = e => { const m = menyu(), a = ASOS[e] || e; if (rol() === 'tikuvchi' && e === 'pachka') return true; return m[0].concat(m[1]).indexOf(a) >= 0; };
function och(e, p, tarixsiz) { yopV(); U.e = e; U.p = p || {}; if (!tarixsiz) { try { history.pushState({ e, p: U.p }, '', location.href.split('#')[0]); } catch (x) {} } chiz(); window.scrollTo(0, 0); }
X.och = (el, d) => { const p = {}; Object.keys(d).forEach(k => { if (k !== 'a' && k !== 'e') p[k] = d[k]; }); och(d.e, p); };
X.tab = (el, d) => { U.p[d.k || 'tab'] = d.v; const y = window.scrollY; chiz(); window.scrollTo(0, y); };
X.orqa = () => { if (history.length > 1) history.back(); else och(menyu()[0][0]); };
window.addEventListener('popstate', e => { if (!$('#varaq').hidden) { yopV(); try { history.pushState({ e: U.e, p: U.p }, ''); } catch (x) {} return; } const s = e.state; if (s && s.e) och(s.e, s.p, true); });
X.yana = () => varaq(L('Bo‘limlar', 'Разделы'), () => `<div class="qs">${menyu()[1].map(e => `<button class="qt" data-a="och" data-e="${e}"><span class="i">${B_[e]}</span><span class="m"><b>${nomi(e)}</b><small>${YANA[e] ? YANA[e]() : ''}</small></span>${B_.ong.replace('<svg', '<svg width="22" height="22"')}</button>`).join('')}</div>`);
const YANA = { topish: () => L('Kimga yozish, qaysi kanal ishlayapti', 'Кому писать, какой канал работает'), yozuv: () => L('Kim nechta tikdi', 'Кто сколько сшил'), otk: () => L('Tekshirish, brak, tuzatish', 'Проверка, брак, исправление'), model: () => L('Operatsiya, vaqt va narx', 'Операции, время и цена'), ombor: () => L('Mato va furnitura', 'Ткань и фурнитура'), tartib: () => L('Sexda nima joyida, nima yo‘q', 'Что в порядке, а что нет'), soz: () => L('Narx, odamlar, sahifa, zaxira', 'Цены, люди, страница, копия'), pulim: () => L('Bugungi va oylik hisobim', 'Мой заработок') };
const sexNomi = () => (H() && H().soz.nomi) || L('Tikuv sexi', 'Швейный цех');

/* ---------- chizish ---------- */
function chiz() {
  if (!Aloqa.H && U.e !== 'kir') return; document.documentElement.lang = TIL; const m = menyu();
  if (U.e !== 'kir' && (!U.e || !E[U.e] || !mumkin(U.e))) { U.e = m[0][0]; U.p = {}; }
  const il = $('#ilova'), fk = fokus(il), a = ASOS[U.e] || U.e, kr = Aloqa.men && U.e !== 'kir', ic = E[U.e]();
  const hl = Aloqa.holat === 'uzildi' ? L('internet yo‘q', 'нет связи') + (Aloqa.navbat.length ? ': ' + Aloqa.navbat.length : '') : '', vz = kr && boshliq() ? Tizim.vazifalar(H(), kunB(), Aloqa.daqiqa()).length : 0, nm = Aloqa.rejim === 'namuna', ism = ega() || !Aloqa.men || !Aloqa.men.ism ? sexNomi() : Aloqa.men.ism;
  const rl = nm ? `<label class="nmr"><span>${L('Kim bo‘lib ko‘rasiz?', 'Смотреть как')}</span><select data-a2="rol">${Object.keys(MENYU).map(r => `<option value="${r}"${r === rol() ? ' selected' : ''}>${N_('rol', r)}</option>`).join('')}</select></label>` : '', ayt = (b, t) => b.replace('<button', `<button aria-label="${t}"`), yn = m[1].length;
  il.innerHTML = (kr ? `<nav class="yonm" aria-label="${L('Bo‘limlar', 'Разделы')}"><div class="lg"><span class="av">${esc(sexNomi()[0])}</span><span>${esc(sexNomi())}</span></div>${m[0].map(e => yonT(e, a, vz)).join('')}${yn ? '<hr>' : ''}${m[1].map(e => yonT(e, a, 0)).join('')}</nav>` : '') +
    `<header class="bosh">${kr ? ayt(tb('men', esc(ism[0] || '?'), {}, 'av'), L('Men', 'Профиль')) : `<span class="av">${esc(sexNomi()[0])}</span>`}<div class="nm"><small>${kr ? salom() : L('Xush kelibsiz', 'Добро пожаловать')}<span class="faqn">, ${Matn.hafta(kunB()).toLowerCase()}, ${Matn.sana(kunB())}</span></small><b>${esc(ism)}</b></div>${hl ? `<span class="uz">${hl}</span>` : ''}${ayt(tb('til', TIL === 'uz' ? 'Ру' : 'O‘z', {}, 'db' + (yn ? ' faqn' : '')), L('Til', 'Язык'))}${kr && boshliq() ? ayt(tb('och', B_.bong + (vz ? `<span class="nqt">${vz}</span>` : ''), { e: 'crm' }, 'db'), L('Bugun gaplashish kerak', 'Связаться сегодня')) : ''}${kr && yn ? ayt(tb('yana', B_.yana, {}, 'db faqt'), L('Bo‘limlar', 'Разделы')) : ''}</header>` +
    (nm ? `<div class="nmb"><span>${L('Namuna: raqamlar o‘ylab topilgan', 'Пример: цифры вымышлены')}</span>${rl}${window.NAMUNA ? `<a href="${esc(window.NAMUNA)}">${esc(window.NAMUNA.replace(/^https?:|\//g, ''))}</a>` : location.protocol === 'file:' ? '' : `<a href="./">${L('O‘z sexim', 'Мой цех')}</a>`}</div>` : '') +
    (kr ? `<nav class="men">${m[0].map(e => `<button data-a="och" data-e="${e}" aria-label="${nomi(e)}" class="${e === a ? 'on' : ''}"${e === a ? ' aria-current="page"' : ''}>${B_[e]}<span>${nomi(e)}</span></button>`).join('')}</nav>` : '') + `<main class="ek-${U.e}">${ic}</main>`;
  const tq = kr && !!E[U.e].nt; document.body.classList.toggle('ntb', tq); document.body.classList.toggle('shb', kr && !!$('.shn', il)); document.body.classList.toggle('nms', nm); if (nm) document.documentElement.style.setProperty('--nb', $('.nmb', il).offsetHeight + 'px'); const tc = $('meta[name=theme-color]'); if (tc) tc.content = tq && window.innerWidth < 900 ? '#0A1B3C' : U.rang === 'tun' ? '#070F21' : '#EDF1F7';
  document.body.classList.toggle('mensiz', !kr); fk(); korsat(il); if (U.vq) vchiz(); if (E[U.e].keyin) E[U.e].keyin();
}
const salom = () => { const s = new Date().getHours(); return s < 5 ? L('Xayrli tun', 'Доброй ночи') : s < 11 ? L('Xayrli tong', 'Доброе утро') : s < 18 ? L('Xayrli kun', 'Добрый день') : L('Xayrli kech', 'Добрый вечер'); };
const yonT = (e, a, vz) => `<button data-a="och" data-e="${e}" class="${e === a ? 'on' : ''}"${e === a ? ' aria-current="page"' : ''}>${B_[e]}<span>${nomi(e)}</span>${e === 'crm' && vz ? `<span class="sn2">${vz}</span>` : ''}</button>`;
function korsat(r) { r.querySelectorAll('.seg .on,.fil .on').forEach(b => { const p = b.parentNode; if (p.scrollWidth > p.clientWidth + 2) p.scrollLeft = b.offsetLeft - p.offsetLeft - 60; }); }

/* ---------- hodisalar ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { if (b.disabled) return; const f = X[b.dataset.a]; if (f) { e.preventDefault(); f(b, b.dataset, e); } return; } if (e.target.id === 'varaq') X.yop(); });
const maydon = (el, oxir) => { const k = el.dataset && el.dataset.f; if (!k) return; U.f[k] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.r && (oxir || el.type === 'range' || el.type === 'checkbox')) qayta(); };
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.jon) X[e.target.dataset.jon](e.target, e.target.dataset); else maydon(e.target, false); });
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.a2) X[e.target.dataset.a2](e.target, e.target.dataset); else if (e.target.type !== 'range') maydon(e.target, true); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#varaq').hidden) X.yop(); if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const r = e.target.closest('.v-ich,main'), b = r && r.querySelector('.t.kat'); e.target.blur(); if (b) setTimeout(() => { if (b.isConnected) b.click(); }, 0); } });
let oxirW = window.innerWidth; window.addEventListener('resize', () => { if ((oxirW < 900) !== (window.innerWidth < 900)) { oxirW = window.innerWidth; if (Aloqa.H) chiz(); } });
document.addEventListener('focusout', () => { if (U.kech && !U.vq) setTimeout(() => { if (U.kech && !U.vq) { U.kech = 0; chiz(); } }, 200); });
X.til = () => { TIL = TIL === 'uz' ? 'ru' : 'uz'; Aloqa.qoy('til', TIL); const y = window.scrollY; chiz(); window.scrollTo(0, y); };
X.rol = el => { const x = Object.values(H().xodim).find(x => x.rol === el.value && (el.value !== 'tikuvchi' || x.mash === 'ov')); Aloqa.men = { rol: el.value, u: el.value === 'ega' ? 'ega' : x ? x.id : 'ega', ism: x ? x.ism : '' }; U.f = {}; och(menyu()[0][0]); };
X.men = () => varaq(esc((!ega() && Aloqa.men.ism) || sexNomi()), () => `<p class="hira">${N_('rol', rol())}</p><section class="kar">${md(L('Til', 'Язык'), seg('tilq', TIL, [['uz', 'O‘zbekcha'], ['ru', 'Русский']]))}${md(L('Ko‘rinish', 'Вид'), seg('rangq', U.rang, [['kun', L('Yorug‘', 'Светлый')], ['tun', L('Qorong‘i', 'Тёмный')]]))}</section>${Aloqa.rejim === 'server' ? tb('chiq', L('Chiqish', 'Выйти'), {}, 't x keng') : ''}`);
X.tilq = (el, d) => { if (d.v !== TIL) X.til(); };
X.chiq = () => { if (Aloqa.navbat.length && !U.chiqT) { U.chiqT = 1; return xabar(L('Yuborilmagan yozuv bor. Baribir chiqish uchun yana bosing', 'Есть неотправленное. Нажмите ещё раз, чтобы выйти'), true); } U.chiqT = 0; yopV(); Aloqa.chiq(); };
const rangQoy = r => { document.documentElement.dataset.rang = r === 'tun' ? 'tun' : 'kun'; U.rang = r === 'tun' ? 'tun' : 'kun'; };
X.rangq = (el, d) => { Aloqa.qoy('rang', d.v); rangQoy(d.v); chiz(); };

/* ---------- umumiy bo'laklar ---------- */
const xod = id => { const x = id && Tizim.bor(H().xodim, id); return x ? esc(x.ism) : ''; };
const opN = o => esc((o.n || [])[TIL === 'ru' ? 1 : 0] || (o.n || [])[0] || o.id);
const matN = k => { const a = Hisob.mat(H(), k), p = String(k).split('@')[0].split('|')[1]; return esc(a.n[TIL === 'ru' ? 1 : 0] || a.n[0]) + (p ? ', ' + N_('rang', p).toLowerCase() : '') + (String(k).indexOf('@') > 0 ? ' (' + L('mijozniki', 'клиента') + ')' : ''); };
const matB = k => { const b = Hisob.BIRLIK[Hisob.mat(H(), k).b] || ['', '']; return b[TIL === 'ru' ? 1 : 0]; };
const rgN = r => (Tizim.bor(Matn.N.rang, r) ? N_('rang', r) : esc(r)), rgI = r => `<i class="rg" style="background:${Kiyim.hex(r)}"></i>`, razN = z => z === 'std' ? L('Bir razmer', 'Один размер') : esc(z);
const buyN = b => '№' + b.no + ' ' + esc(modN(b.nom)), mijN = id => { const m = id && Tizim.bor(H().mijoz, id); return m ? esc(m.ism) : ''; };
const uydaIz = () => Aloqa.uyda() ? `<p class="izo">${L('Dastur hali internetga joylanmagan: bu havola faqat shu Wi-Fi ichida ochiladi.', 'Программа ещё не в интернете: ссылка откроется только в этой сети Wi-Fi.')}</p>` : '';
const MASHGA = { ov: 'оверлок', pr: 'прямострочку', rs: 'распошивалку', tg: 'петельную машину', qo: 'ручную работу', dz: 'утюг' };
const orgat = (u, m, k) => L(`${xod(u)} ${N_('mash', m).toLowerCase()}da ham ishlasa, ${Matn.son(k)} kun yutiladi.`, `Если ${xod(u)} сядет и за ${MASHGA[m] || N_('mash', m).toLowerCase()}, выиграете ${Matn.son(k)} дн.`);
const kunQ = k => Matn.nisbiy(k, kunB()), uKun = (k, b) => { const f = k - (b == null ? kunB() : b); return f < 0 ? Matn.kunS(-f) + ' ' + L('o‘tib ketdi', 'просрочено') : f === 0 ? L('bugun', 'сегодня') : Matn.kunS(f) + ' ' + L('qoldi', 'осталось'); };
const sarl = (h, p, o) => `<div class="sar"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>${o || ''}</div>`;
const orqaga = m => `<div>${tb('orqa', B_.orq + (m || L('Orqaga', 'Назад')), {}, 'hv')}</div>`;
/* to'q ko'k tepa: ikki qatorli sarlavha va qidiruv; ostidan yumaloq varaq chiqadi */
const tepaB = (a, b, p, q) => `<section class="nt"><div><h1>${a}<em>${b}</em></h1>${p ? `<p>${p}</p>` : ''}</div>${q || ''}</section>`;
const qidir = (k, ph, o) => `<div class="qid"><label>${B_.izla}<input data-f="${k}" data-jon="qidm" data-k="${k}" value="${esc(U.f[k] || '')}" placeholder="${ph}" aria-label="${ph}"></label>${o || ''}</div>`;
const surK = (r, b, m, d) => `<button class="sur1" style="background-image:url(surat/${r}.webp)" data-a="och"${at(d)}><span><b>${b}</b><small>${m}</small></span></button>`;
/* buyum sahifasi: tepada kiyim surati, ostidan varaq */
const buyum = (rasm, ong, ich) => `<div class="shq"><div class="shn"><div class="ch1">${tb('orqa', B_.orq, {}, 'db').replace('<button', `<button aria-label="${L('Orqaga', 'Назад')}"`)}${ong || '<span></span>'}</div>${rasm}</div><div class="shv">${ich}</div></div>`;
/* santimetr lentasi: qism [[son, sinf], ...] chapdan ustma-ust */
function lenta(jami, qism) { const q = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000].find(x => jami / x <= 6) || jami, y = []; for (let k = q; k <= jami; k += q) if (k / jami > 0.1 || jami / q < 5) y.push(`<em class="u-${(qism.filter(x => x[0] >= k).pop() || [0, ''])[1]}" style="left:${(k / jami * 100).toFixed(2)}%">${k >= 10000 ? k / 1000 + L(' ming', ' тыс') : k}</em>`); return `<div class="len" style="--q:${(q / jami * 100).toFixed(3)}%">${qism.map(x => `<i class="${x[1]}" style="width:${Math.min(100, x[0] / jami * 100).toFixed(2)}%"></i>`).join('')}<div class="m1"></div>${y.join('')}</div>`; }
const och1 = (u, s) => `<span class="och ${s || ''}"><i style="width:${Math.max(0, Math.min(100, Math.round(u * 100)))}%"></i></span>`;
function buyLenta(b, h) { h = h || Tizim.holat(H(), b); const j = Math.max(h.maqsad, h.kes); return lenta(j, [[h.kes, 'l1'], [h.foiz * h.maqsad, 'l2'], [h.tay, 'l3']]) + `<div class="lizo"><span style="--c:var(--l1)">${L('Bichildi', 'Раскроено')} <b>${P(h.kes)}</b></span><span style="--c:var(--l2)">${L('Tikuv ishi', 'Пошив')} <b>${Math.floor(h.foiz * 100 + 1e-9)}%</b></span><span style="--c:var(--l3)">${L('Tayyor', 'Готово')} <b>${P(h.tay)}</b></span></div>`; }
const HOL = { navbat: ['Navbatda', 'В очереди', ''], tikuv: ['Tikilyapti', 'Шьётся', 'b'], otk: ['OTK va qadoq', 'ОТК и упаковка', 'b'], tayyor: ['Tayyor', 'Готов', 'y'], bitdi: ['Topshirildi', 'Отгружен', 'y'], bekor: ['Bekor qilingan', 'Отменён', 'q'] };
const holTeg = b => { const x = HOL[Tizim.holat(H(), b).b]; return teg(L(x[0], x[1]), x[2]); };

/* ---------- matn yuborish, fayl, chop etish ---------- */
function nusxaOl(t) { const eski = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); xabar(ok ? L('Nusxa olindi', 'Скопировано') : L('Matnni qo‘lda belgilab oling', 'Выделите текст вручную'), !ok); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(() => xabar(L('Nusxa olindi', 'Скопировано')), eski); else eski(); }
function yuborish(sar, t, q) { U.f.yub = t; varaq(sar, () => `<textarea class="yub" data-f="yub" rows="9">${esc(U.f.yub)}</textarea><div class="tq">${navigator.share ? tb('ulash', L('Yuborish', 'Отправить'), {}, 't a') : ''}${tb('nus', L('Nusxa olish', 'Скопировать'), {}, 't' + (navigator.share ? '' : ' a'))}${q || ''}</div><small>${L('Yuborishdan oldin o‘z so‘zingiz bilan to‘g‘rilang.', 'Перед отправкой поправьте своими словами.')}</small>`); }
X.nus = () => nusxaOl(U.f.yub); X.ulash = () => navigator.share({ text: U.f.yub }).catch(() => {}); X.nusm = (el, d) => nusxaOl(d.v);
function yukla(nom, matn, tur) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([matn], { type: tur || 'text/plain' })); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
function chopEt(html) { $('#chop').innerHTML = html; setTimeout(() => window.print(), 80); }
function rasmOl(el, w, ok) { const f = el.files && el.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, w / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.7)); }; i.onerror = () => xabar(L('Rasm ochilmadi', 'Фото не открылось'), true); i.src = u; }
const rasmlar = (joy, qosh) => { const a = H().rasm.filter(r => r.joy === joy); return (a.length ? `<div class="rsm">${a.map(r => `<img src="${esc(r.r)}" alt="" loading="lazy">`).join('')}</div>` : '') + (qosh ? `<label class="t fayl">${B_.rasm}${L('Rasm qo‘shish', 'Добавить фото')}<input type="file" accept="image/*" data-a2="rasmq" data-joy="${joy}"></label>` : ''); };
X.rasmq = (el, d) => rasmOl(el, 1100, r => { if (r.length > 390000) return xabar(L('Rasm juda katta', 'Фото слишком большое'), true); yoz({ t: 'rasm', joy: d.joy, r }, L('Rasm qo‘shildi', 'Фото добавлено')); });
