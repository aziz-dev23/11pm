/* Zamer va o'lcham tekshiruvi: xato kesishdan oldin topiladi. d: 'xato' | 'etibor' | 'joyida' */
'use strict';
var Tekshiruv = (function () {
  var SUV = 30, ZAZOR = { kuxnya: 5, kupe: 5, shkaf: 10, komod: 10 }; // suvoq yoki kafel hali qilinmagan bo'lsa har devordan
  function bor(a) { return (a || []).map(Number).filter(function (x) { return x > 0; }); }
  // zamer: {w: [3 nuqta], h: [3], w2: [3], suvoq: true (tayyor), kafel: true, devor: 0|1|2 (nechta yon devor), pol: true, joy: [{t: rozetka|suv|gaz|deraza, r: 'A', x, y, w}], imzo}
  function taklif(tur, z) {
    var w = bor(z.w), h = bor(z.h), w2 = bor(z.w2), o = {}, n = z.devor == null ? 2 : z.devor, k = ZAZOR[tur] * n + (z.tayyor === false ? SUV * n : 0);
    if (w.length) { o.W = Math.floor((Math.min.apply(null, w) - k) / 10) * 10; o.wf = Math.max.apply(null, w) - Math.min.apply(null, w); }
    if (w2.length) o.W2 = Math.floor((Math.min.apply(null, w2) - (z.tayyor === false ? SUV : ZAZOR[tur])) / 10) * 10;
    if (h.length) { o.Hmax = Math.floor((Math.min.apply(null, h) - (tur === 'kuxnya' ? 0 : 20) - (z.tayyor === false ? SUV : 0)) / 10) * 10; o.hf = Math.max.apply(null, h) - Math.min.apply(null, h); }
    o.toliq = w.length >= 3 && h.length >= 3; return o;
  }
  function boyga(boy) { return boy < 165 ? 858 : boy < 175 ? 880 : 908; }
  function tekshir(M, z, soz) {
    var a = [], p = M.p, O = M.olcham, tur = M.tur; function q(d, uz, ru) { a.push({ d: d, uz: uz, ru: ru }); }
    if (M.sigmadi.length) M.sigmadi.forEach(function (d) { q('xato', 'Detal №' + d.no + ' listga sig‘maydi: ' + d.cL + ' × ' + d.cW, 'Деталь №' + d.no + ' не помещается на лист: ' + d.cL + ' × ' + d.cW); }); else q('joyida', 'Hamma detal listga sig‘adi', 'Все детали помещаются на лист');
    if (z) {
      var t = taklif(tur, z); if (!t.toliq) q('etibor', 'Zamer to‘liq emas: eni va balandligi 3 nuqtadan olinsin', 'Замер неполный: ширину и высоту снимают в 3 точках');
      if (t.W) { if (O.W > t.W) q('xato', 'Mebel ' + O.W + ' mm, devor orasiga eng ko‘pi ' + t.W + ' mm sig‘adi', 'Мебель ' + O.W + ' мм, между стенами помещается не больше ' + t.W + ' мм'); else q('joyida', 'Eni devor orasiga sig‘adi, zaxira ' + (t.W - O.W) + ' mm', 'По ширине помещается, запас ' + (t.W - O.W) + ' мм'); if (t.wf > 10) q('etibor', 'Devor qiyshiq: 3 nuqtada farq ' + t.wf + ' mm. Yoniga falsh-planka qo‘ying', 'Стена неровная: разница в 3 точках ' + t.wf + ' мм. Нужна фальш-планка сбоку'); }
      if (O.burchak && t.W2 && O.W2 > t.W2) q('xato', 'Ikkinchi devor: mebel ' + O.W2 + ', joy ' + t.W2 + ' mm', 'Вторая стена: мебель ' + O.W2 + ', место ' + t.W2 + ' мм');
      if (t.Hmax) { if (O.H > t.Hmax) q('xato', 'Balandlik ' + O.H + ' mm, shiftgacha ' + t.Hmax + ' mm', 'Высота ' + O.H + ' мм, до потолка ' + t.Hmax + ' мм'); if (t.hf > 15) q('etibor', 'Pol yoki shift qiyshiq: farq ' + t.hf + ' mm, nojkani zamerdagi baland nuqtadan boshlang', 'Пол или потолок неровный: разница ' + t.hf + ' мм, начинайте с высокой точки'); }
      if (z.tayyor === false) q('etibor', 'Suvoq yoki kafel hali qilinmagan: har devordan ' + SUV + ' mm qoldirildi. Kesishdan oldin qayta o‘lchang', 'Штукатурка или плитка ещё не готовы: оставлено ' + SUV + ' мм от стены. Перемерьте до раскроя');
      if (!z.imzo) q('etibor', 'Zamer varaqasida mijoz imzosi yo‘q', 'На листе замера нет подписи клиента');
      (z.joy || []).forEach(function (j) { joyTek(j); });
    } else q('etibor', 'Zamer kiritilmagan. Kesishdan oldin 3 nuqtadan o‘lchang', 'Замер не внесён. До раскроя снимите размеры в 3 точках');
    if (tur === 'kuxnya') kuxnya(); else {
      M.modullar.forEach(function (m) { if (m.ich > 800 || (m.qator === 'shkaf' && m.w - 32 > 800 && (m.polka.length > 1))) q('etibor', (m.i + 1) + '-seksiya polkasi ' + ((m.ich || m.w - 32)) + ' mm: 16 mm LDSP og‘ir yukda egiladi', 'Полка секции ' + (m.i + 1) + ' — ' + (m.ich || m.w - 32) + ' мм: ЛДСП 16 мм прогнётся под нагрузкой'); });
      if (tur === 'shkaf' && O.D < 550 && M.modullar.some(function (m) { return m.shtanga; })) q('etibor', 'Chuqurligi ' + O.D + ' mm: yelkali ilgich ko‘ndalang sig‘maydi, 550 mm dan qiling', 'Глубина ' + O.D + ' мм: плечики не помещаются, делайте от 550 мм');
      if (tur === 'kupe') { var s = M.modullar[0].sek; if (s.some(function (k) { return k.w > 900 && k.polka.length > 1; })) q('etibor', 'Polka 900 mm dan uzun: egilmasligi uchun o‘rtasiga stoyka yaxshi', 'Полка длиннее 900 мм: лучше добавить стойку'); if (O.stik) q('joyida', 'Shkaf ikki seksiyadan: krisha va dno listga sig‘adi, liftga ham oson', 'Шкаф из двух секций: крыша и дно помещаются на лист'); }
      if (O.H > 2100 && tur === 'shkaf') q('joyida', 'Har seksiya alohida korpus: eshik va liftdan o‘tadi', 'Каждая секция — отдельный корпус: проходит в дверь и лифт');
    }
    function modulda(r, x) { return M.modullar.filter(function (m) { return m.run === r && (m.qator === 'past' || m.qator === 'baland') && x >= m.x && x <= m.x + m.w; })[0]; }
    function joyTek(j) {
      if (tur !== 'kuxnya') { if (j.t === 'rozetka' && j.x < O.W && j.y < O.H) q('etibor', 'Rozetka mebel orqasida qoladi: ' + j.x + ' / ' + j.y + ' mm', 'Розетка окажется за мебелью: ' + j.x + ' / ' + j.y + ' мм'); return; }
      var r = O.burchak && j.r === 'B' ? 'B' : 'A', m = modulda(r, j.x);
      if (j.t === 'rozetka') { if (j.y > O.past + 20 && j.y < O.yuqY - 20) { var mo = topil('moyka')[0], d = mo && mo.run === r ? Math.max(mo.x - j.x, j.x - mo.x - mo.w, 0) : 9999; if (d < 600) q('etibor', 'Rozetka moykadan ' + d + ' mm: kamida 600 mm bo‘lsin', 'Розетка в ' + d + ' мм от мойки: нужно не меньше 600 мм'); else q('joyida', 'Rozetka fartukda, ' + j.y + ' mm', 'Розетка на фартуке, ' + j.y + ' мм'); } else if (m && !(m.tur === 'xolod' || m.tur === 'moyka')) q('etibor', 'Rozetka (' + j.x + ' / ' + j.y + ') shkaf orqasida: orqa devorga teshik oching', 'Розетка (' + j.x + ' / ' + j.y + ') за шкафом: сделайте вырез в задней стенке'); }
      if (j.t === 'suv') { var s = topil('moyka')[0]; if (s.run !== r || j.x < s.x - 300 || j.x > s.x + s.w + 300) q('etibor', 'Suv chiqishi moyka shkafidan uzoqda (' + j.x + ' mm). Moykani suring yoki truba uzaytiring', 'Вывод воды далеко от мойки (' + j.x + ' мм). Сдвиньте мойку или удлините трубы'); else q('joyida', 'Moyka suv chiqishi ustida', 'Мойка над выводом воды'); }
      if (j.t === 'gaz') { var g = topil(null)[0]; if (g.run !== r || j.x < g.x - 1000 || j.x > g.x + g.w + 1000) q('etibor', 'Gaz quvuri plitadan uzoqda (' + j.x + ' mm)', 'Газовая труба далеко от плиты (' + j.x + ' мм)'); else q('joyida', 'Plita gaz quvuriga yaqin', 'Плита рядом с газовой трубой'); }
      if (j.t === 'deraza') { var w = j.w || 1200, u = M.modullar.filter(function (m) { return m.run === r && (m.qator === 'yuqori' || m.qator === 'ant' || m.qator === 'baland') && m.x < j.x + w && m.x + m.w > j.x; }); if (u.length) q('xato', 'Deraza ustiga ' + u.length + ' ta shkaf tushyapti (' + j.x + '–' + (j.x + w) + ' mm). O‘sha joyda «Bo‘sh devor» tanlang', 'На окно попадают шкафы: ' + u.length + ' шт. (' + j.x + '–' + (j.x + w) + ' мм). Выберите там «Без шкафа»'); else q('joyida', 'Deraza ochiq qoladi', 'Окно остаётся открытым'); }
    }
    function topil(t) { return M.modullar.filter(function (m) { return t ? m.tur === t : m.tur === 'duxovka' || m.tur === 'plita'; }); }
    function kuxnya() {
      var mo = topil('moyka')[0], pl = topil(null)[0], d;
      if (mo.run === pl.run) d = Math.max(pl.x - mo.x - mo.w, mo.x - pl.x - pl.w); else d = O.W - mo.x - mo.w + pl.x - 600;
      if (d < 400) q('etibor', 'Moyka bilan plita orasi ' + d + ' mm. Kamida 400 mm kerak: suv sachraydi, ish joyi yo‘q', 'Между мойкой и плитой ' + d + ' мм. Нужно от 400 мм: брызги и нет места для работы'); else q('joyida', 'Moyka bilan plita orasi ' + d + ' mm', 'Между мойкой и плитой ' + d + ' мм');
      q('joyida', 'Vytyajka plitadan ' + (O.vytY - O.past) + ' mm baland (' + (p.plita === 'gaz' ? 'gaz' : 'elektr') + ')', 'Вытяжка на ' + (O.vytY - O.past) + ' мм выше плиты (' + (p.plita === 'gaz' ? 'газ' : 'электро') + ')');
      if (p.fartuk && !M.stol.tosh && O.vytY - O.past > O.fartuk) q('etibor', 'Plita ortida fartuk ' + (O.vytY - O.past) + ' mm: ' + O.fartuk + ' lik fartuk ustiga bo‘lak qo‘yiladi', 'За плитой фартук ' + (O.vytY - O.past) + ' мм: к фартуку ' + O.fartuk + ' нужна вставка');
      var chap = M.modullar.filter(function (m) { return m.run === pl.run && m !== pl && (m.qator === 'past' || m.qator === 'baland') && m.x + m.w === pl.x; })[0], ong = M.modullar.filter(function (m) { return m.run === pl.run && (m.qator === 'past' || m.qator === 'baland') && m.x === pl.x + pl.w; })[0];
      if ((!chap && !(pl.run === 'B')) || !ong) q('etibor', 'Plita chetda qoldi: yonida kamida 200 mm stoleshnitsa bo‘lsin', 'Плита с краю: рядом нужно хотя бы 200 мм столешницы'); [chap, ong].forEach(function (m) { if (m && m.qator === 'baland') q('etibor', m.tur === 'xolod' ? 'Plita muzlatgich yonida: orasiga shkaf qo‘ying' : 'Plita penalga tegib turibdi: orasiga shkaf qo‘ying', m.tur === 'xolod' ? 'Плита рядом с холодильником: поставьте между ними шкаф' : 'Плита вплотную к пеналу: поставьте между ними шкаф'); });
      topil('posuda').forEach(function (m) { if (m.run !== mo.run || Math.min(Math.abs(m.x - mo.x - mo.w), Math.abs(mo.x - m.x - m.w)) > 600) q('etibor', 'Posudomoyka moykadan uzoqda: shlang yetmasligi mumkin', 'Посудомойка далеко от мойки: может не хватить шланга'); else q('joyida', 'Posudomoyka moyka yonida', 'Посудомойка рядом с мойкой'); });
      if (p.boy) { var k = boyga(p.boy); if (Math.abs(k - O.past) > 15) q('etibor', 'Bo‘yi ' + p.boy + ' sm ga stoleshnitsa ' + k + ' mm qulay, hozir ' + O.past, 'Для роста ' + p.boy + ' см удобна высота ' + k + ' мм, сейчас ' + O.past); else q('joyida', 'Stoleshnitsa ' + O.past + ' mm, bo‘yi ' + p.boy + ' sm ga mos', 'Столешница ' + O.past + ' мм подходит для роста ' + p.boy + ' см'); }
      if (M.stol.stik.length) q('joyida', 'Stoleshnitsa stigi shkaf chegarasida: ' + M.stol.stik.map(function (s) { return s.x; }).join(', ') + ' mm', 'Стык столешницы на границе шкафов: ' + M.stol.stik.map(function (s) { return s.x; }).join(', ') + ' мм');
      if (O.burchak) q('etibor', 'Burchak falsh-plankasi 50 mm: ruchka va eshik ochilishini joyida tekshiring', 'Угловая фальш-планка 50 мм: проверьте открывание дверей с ручками');
    }
    var T = { xato: 0, etibor: 1, joyida: 2 }; return a.sort(function (x, y) { return T[x.d] - T[y.d]; });
  }
  return { taklif: taklif, tekshir: tekshir, boyga: boyga };
})();
