/* Matnlar va sonlar: ikki til yonma-yon. L('o‘zbekcha', 'ruscha') */
'use strict';
var TIL = 'uz';
const L = (uz, ru) => (TIL === 'ru' ? ru : uz);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const Matn = (() => {
  const NB = '\u00a0';
  const N = {
    rol: { ega: ['Ega', 'Владелец'], menejer: ['Menejer', 'Менеджер'], brigadir: ['Brigadir', 'Бригадир'], bichuvchi: ['Bichuvchi', 'Закройщик'], tikuvchi: ['Tikuvchi', 'Швея'], otk: ['OTK va qadoq', 'ОТК и упаковка'] },
    tur: { futbolka: ['Futbolka', 'Футболка'], polo: ['Polo', 'Поло'], hudi: ['Hudi', 'Худи'], svitshot: ['Svitshot', 'Свитшот'], shim: ['Shim', 'Брюки'], jilet: ['Jilet', 'Жилет'], xalat: ['Xalat', 'Халат'], fartuk: ['Fartuk', 'Фартук'], koylak: ['Ko‘ylak', 'Рубашка'], sumka: ['Sumka', 'Сумка'] },
    mash: { ov: ['Overlok', 'Оверлок'], pr: ['To‘g‘ri chok', 'Прямострочка'], rs: ['Yassi chok', 'Распошивалка'], tg: ['Tugma, petlya', 'Петля, пуговица'], qo: ['Qo‘l ishi', 'Ручная'], dz: ['Dazmol', 'Утюг'] },
    rang: { oq: ['Oq', 'Белый', '#F7F7F4'], qora: ['Qora', 'Чёрный', '#22242B'], kul: ['Kulrang', 'Серый', '#A9ADB5'], kok: ['To‘q ko‘k', 'Тёмно-синий', '#27406F'], moviy: ['Moviy', 'Голубой', '#8DB8DE'], yashil: ['Yashil', 'Зелёный', '#2F6B4F'], zaytun: ['Zaytun', 'Оливковый', '#75784F'], qizil: ['Qizil', 'Красный', '#B8323A'], bordo: ['To‘q qizil', 'Бордовый', '#6E2433'], sariq: ['Sariq', 'Жёлтый', '#F0B429'], toq: ['To‘q sariq', 'Оранжевый', '#EE7A2B'], bej: ['Bej', 'Бежевый', '#D9C6A5'], pushti: ['Pushti', 'Розовый', '#E7A9B8'], jigar: ['Jigarrang', 'Коричневый', '#6B4A36'] },
    bosqich: [['Yangi so‘rov', 'Новая заявка'], ['Gaplashildi', 'Поговорили'], ['Narx berildi', 'Цена отправлена'], ['Namuna', 'Образец'], ['Kelishildi', 'Договорились']],
    manba: { sayt: ['Sayt', 'Сайт'], telegram: ['Telegram', 'Telegram'], instagram: ['Instagram', 'Instagram'], tavsiya: ['Tavsiya', 'Рекомендация'], olx: ['OLX', 'OLX'], xarita: ['Xarita', 'Карты'], bozor: ['Bozor', 'Рынок'], sovuq: ['O‘zimiz yozganmiz', 'Написали сами'], qayta: ['Qayta buyurtma', 'Повторный заказ'], boshqa: ['Boshqa', 'Другое'] },
    sabab: { qimmat: ['Qimmat dedi', 'Дорого'], muddat: ['Muddat to‘g‘ri kelmadi', 'Не подошёл срок'], kam: ['Soni juda kam', 'Слишком мало'], javobsiz: ['Javob bermay qo‘ydi', 'Перестал отвечать'], boshqa: ['Boshqa sexga berdi', 'Отдал другому цеху'], bizemas: ['Biz tikmaydigan narsa', 'Мы такое не шьём'] },
    aloqa: { qong: ['Qo‘ng‘iroq', 'Звонок'], xabar: ['Xabar', 'Сообщение'], uchr: ['Uchrashuv', 'Встреча'], narx: ['Narx yuborish', 'Отправить цену'], namuna: ['Namuna', 'Образец'], fikr: ['Fikr so‘rash', 'Спросить отзыв'], qayta: ['Qayta taklif', 'Повторное предложение'] },
    brak: { chok: ['Chok qiyshiq', 'Кривой шов'], uzuq: ['Chok uzilgan', 'Пропуск, обрыв шва'], ip: ['Ip chiqib qolgan', 'Торчат нитки'], doq: ['Dog‘', 'Пятно'], razmer: ['Razmer to‘g‘ri emas', 'Не тот размер'], mato: ['Mato nuqsoni', 'Дефект ткани'], teshik: ['Teshik', 'Дырка'] },
    namuna: { tikilyapti: ['Tikilyapti', 'Шьётся'], yuborildi: ['Mijozda', 'У клиента'], maqul: ['Ma’qul', 'Утверждён'], qayta: ['Qayta tikiladi', 'Переделать'] },
    kat: { mato: ['Mato va furnitura', 'Ткань и фурнитура'], oylik: ['Ish haqi', 'Зарплата'], ijara: ['Ijara', 'Аренда'], svet: ['Svet, gaz, suv', 'Свет, газ, вода'], reklama: ['Reklama', 'Реклама'], bosma: ['Bosma va kashta', 'Печать и вышивка'], yol: ['Yo‘l, yetkazish', 'Доставка'], stanok: ['Mashina, ta’mir', 'Станки, ремонт'], soliq: ['Soliq', 'Налоги'], ega: ['Ega oldi', 'Взял владелец'], boshqa: ['Boshqa', 'Прочее'], tolov: ['Mijoz to‘lovi', 'Оплата клиента'] },
    xato: {
      kopish: ['Bu pachkada shu operatsiya yozib bo‘lingan', 'Эта операция на пачке уже записана'], otkoldin: ['Avval OTK dan o‘tishi kerak', 'Сначала пачка должна пройти ОТК'], tikilmagan: ['Hamma operatsiyasi yozilmagan', 'Записаны не все операции'], kopyubor: ['Tayyoridan ko‘p yuborib bo‘lmaydi', 'Нельзя отправить больше, чем готово'],
      koptolov: ['Summa qarzdan katta', 'Сумма больше долга'], otkdan: ['Bu ish OTK dan o‘tib bo‘lgan', 'Эта работа уже прошла ОТК'], ruxsat: ['Bunga ruxsat yo‘q', 'Нет доступа'], yoq: ['Topilmadi', 'Не найдено'], son: ['Son noto‘g‘ri', 'Неверное число'], bichilgan: ['Bichilgan buyurtmani o‘chirib bo‘lmaydi', 'Раскроенный заказ нельзя удалить'], bosh: ['To‘ldirilmagan joy bor', 'Заполнены не все поля'], yopiq: ['Bu buyurtma yopilgan', 'Этот заказ закрыт'], summa: ['Summa noto‘g‘ri', 'Неверная сумма'], begona: ['Bu ish sizniki emas', 'Это не ваша работа']
    }
  };
  const n = (g, k) => { const x = N[g] && N[g][k]; return x ? x[TIL === 'ru' ? 1 : 0] : String(k == null ? '' : k); };
  const pul = x => { const m = Math.round(Math.abs(x || 0)); return (x < 0 && m ? '−' : '') + String(m).replace(/\B(?=(\d{3})+(?!\d))/g, NB); };
  const son = (x, k = 1) => { const p = Math.pow(10, k), v = Math.round((x || 0) * p) / p, a = String(Math.abs(v)).split('.'); return (v < 0 ? '−' : '') + a[0].replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (a[1] ? ',' + a[1] : ''); };
  const som = x => pul(x) + NB + L('so‘m', 'сум');
  const mln = x => Math.abs(x) >= 1e6 ? son(x / 1e6, Math.abs(x) >= 1e8 ? 0 : 1) + NB + L('mln', 'млн') : Math.abs(x) >= 1e4 ? son(x / 1e3, 0) + NB + L('ming', 'тыс.') : pul(x);
  const ruson = (q, a, b, c) => { q = Math.abs(q) % 100; const o = q % 10; return q > 10 && q < 20 ? c : o === 1 ? a : o > 1 && o < 5 ? b : c; };
  const dona = q => son(q, 0) + NB + L('dona', 'шт.');
  const kunS = q => q + NB + L('kun', ruson(q, 'день', 'дня', 'дней'));

  /* sana: kun raqami (1970 dan), telefonning o'z vaqti bo'yicha */
  const OY = [['yanvar', 'января', 'январь'], ['fevral', 'февраля', 'февраль'], ['mart', 'марта', 'март'], ['aprel', 'апреля', 'апрель'], ['may', 'мая', 'май'], ['iyun', 'июня', 'июнь'], ['iyul', 'июля', 'июль'], ['avgust', 'августа', 'август'], ['sentabr', 'сентября', 'сентябрь'], ['oktabr', 'октября', 'октябрь'], ['noyabr', 'ноября', 'ноябрь'], ['dekabr', 'декабря', 'декабрь']];
  const HAF = [['Yakshanba', 'Воскресенье'], ['Dushanba', 'Понедельник'], ['Seshanba', 'Вторник'], ['Chorshanba', 'Среда'], ['Payshanba', 'Четверг'], ['Juma', 'Пятница'], ['Shanba', 'Суббота']];
  const HQ = [['Ya', 'Вс'], ['Du', 'Пн'], ['Se', 'Вт'], ['Ch', 'Ср'], ['Pa', 'Чт'], ['Ju', 'Пт'], ['Sh', 'Сб']];
  const d = k => new Date(k * 864e5);
  const sana = k => { const x = d(k); return x.getUTCDate() + (TIL === 'ru' ? ' ' : '-') + OY[x.getUTCMonth()][TIL === 'ru' ? 1 : 0]; };
  const oyNomi = i => OY[((i % 12) + 12) % 12][TIL === 'ru' ? 2 : 0];
  const haftaK = k => d(k).getUTCDay();
  const hafta = k => HAF[haftaK(k)][TIL === 'ru' ? 1 : 0], haftaQ = k => HQ[haftaK(k)][TIL === 'ru' ? 1 : 0];
  const oyBoshi = (k, suril = 0) => { const x = d(k); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + suril, 1) / 864e5; };
  const nisbiy = (k, b) => { const f = k - b; return f === 0 ? L('bugun', 'сегодня') : f === 1 ? L('ertaga', 'завтра') : f === -1 ? L('kecha', 'вчера') : sana(k); };
  const iso = k => d(k).toISOString().slice(0, 10), isodan = s => { const t = Date.parse(s + 'T00:00:00Z'); return isFinite(t) ? Math.round(t / 864e5) : null; };
  const vaqtF = daq => daq < 1 ? L('hozir', 'только что') : daq < 60 ? L(daq + ' daqiqa', daq + ' мин') : daq < 1440 ? L(Math.floor(daq / 60) + ' soat', Math.floor(daq / 60) + ' ч') : kunS(Math.floor(daq / 1440));
  return { N, n, pul, son, som, mln, ruson, dona, kunS, sana, hafta, haftaQ, haftaK, oyNomi, oyBoshi, nisbiy, iso, isodan, vaqtF, d, NB };
})();
// Tayyor texkarta nomlari til bilan almashadi, odam o'zi yozgan nom o'zgarmaydi
const TAYYOR = [['Futbolka, klassik', 'Футболка, классика'], ['Polo, uchta tugma', 'Поло, три пуговицы'], ['Hudi, uch ipli', 'Худи, трёхнитка'], ['Svitshot', 'Свитшот'], ['Sport shim', 'Спортивные брюки'], ['Signal jilet', 'Сигнальный жилет'], ['Tibbiy xalat', 'Медицинский халат'], ['Fartuk, ko‘krakli', 'Фартук с нагрудником']];
const modN = s => { const x = TAYYOR.find(q => q[0] === s || q[1] === s); return x ? L(x[0], x[1]) : String(s || ''); };
const P = Matn.pul, som = Matn.som, N_ = Matn.n;
