/* Narxlar va sozlamalar. Hammasi so'mda. Manbalar README.md da.
   manba: 'taxminiy' — Toshkent narxi topilmadi, ega o'zi to'g'rilaydi. */
'use strict';
var Narx = (function () {
  var royxat = [
    // material
    { k: 'ldspOq',     g: 'material', b: 'list', v: 570000, manba: 'KS Lux, Prom.uz' },
    { k: 'ldspDekor',  g: 'material', b: 'list', v: 630000, manba: 'KS Lux' },
    { k: 'ldsp10',     g: 'material', b: 'list', v: 480000, manba: 'taxminiy' },
    { k: 'hdf',        g: 'material', b: 'list', v: 140000, manba: 'KS Lux' },
    { k: 'raskroy',    g: 'material', b: 'list', v: 30000,  manba: 'OLX' },
    { k: 'kromka2',    g: 'material', b: 'm',    v: 4200,   manba: 'KS Lux' },
    { k: 'kromka04',   g: 'material', b: 'm',    v: 1200,   manba: 'taxminiy' },
    { k: 'kromkalash', g: 'material', b: 'm',    v: 1500,   manba: 'taxminiy' },
    { k: 'mdf',        g: 'material', b: 'm2',   v: 400000, manba: 'Lux Home Mebel' },
    { k: 'oyna',       g: 'material', b: 'm2',   v: 250000, manba: 'taxminiy' },
    { k: 'stol',       g: 'material', b: 'dona', v: 850000, manba: 'taxminiy' },
    { k: 'stolTosh',   g: 'material', b: 'm',    v: 2000000, manba: 'Ustabor.uz' },
    { k: 'fartuk',     g: 'material', b: 'dona', v: 350000, manba: 'taxminiy' },
    { k: 'fartukTosh', g: 'material', b: 'm',    v: 1000000, manba: 'taxminiy' },
    { k: 'stik',       g: 'material', b: 'dona', v: 40000,  manba: 'taxminiy' },
    { k: 'burchakStik', g: 'material', b: 'dona', v: 120000, manba: 'taxminiy' },
    { k: 'plintus',    g: 'material', b: 'dona', v: 90000,  manba: 'taxminiy' },
    { k: 'teshik',     g: 'material', b: 'dona', v: 50000,  manba: 'taxminiy' },
    // furnitura
    { k: 'petlya',          g: 'furnitura', b: 'dona', v: 30000,  manba: 'OLX' },
    { k: 'petlyaOddiy',     g: 'furnitura', b: 'dona', v: 10000,  manba: 'taxminiy' },
    { k: 'petlyaBlum',      g: 'furnitura', b: 'dona', v: 60000,  manba: 'taxminiy' },
    { k: 'napravlyayushchiy', g: 'furnitura', b: 'juft', v: 45000, manba: 'taxminiy' },
    { k: 'napOddiy',        g: 'furnitura', b: 'juft', v: 25000,  manba: 'taxminiy' },
    { k: 'napBlum',         g: 'furnitura', b: 'juft', v: 350000, manba: 'taxminiy' },
    { k: 'ruchka',          g: 'furnitura', b: 'dona', v: 25000,  manba: 'taxminiy' },
    { k: 'nojka',           g: 'furnitura', b: 'dona', v: 5000,   manba: 'taxminiy' },
    { k: 'tsokol',          g: 'furnitura', b: 'dona', v: 60000,  manba: 'taxminiy' },
    { k: 'polkaderjatel',   g: 'furnitura', b: 'dona', v: 500,    manba: 'taxminiy' },
    { k: 'naves',           g: 'furnitura', b: 'juft', v: 15000,  manba: 'taxminiy' },
    { k: 'gazlift',         g: 'furnitura', b: 'dona', v: 30000,  manba: 'taxminiy' },
    { k: 'liftBlum',        g: 'furnitura', b: 'dona', v: 350000, manba: 'taxminiy' },
    { k: 'gola',            g: 'furnitura', b: 'm',    v: 90000,  manba: 'taxminiy' },
    { k: 'butilka',         g: 'furnitura', b: 'dona', v: 350000, manba: 'taxminiy' },
    { k: 'ugolok',          g: 'furnitura', b: 'dona', v: 1000,   manba: 'taxminiy' },
    { k: 'sushka',          g: 'furnitura', b: 'dona', v: 300000, manba: 'Ustabor.uz' },
    { k: 'konfirmat',       g: 'furnitura', b: 'dona', v: 400,    manba: 'taxminiy' },
    { k: 'styajka',         g: 'furnitura', b: 'dona', v: 3000,   manba: 'taxminiy' },
    { k: 'krepej',          g: 'furnitura', b: 'modul', v: 5000,  manba: 'taxminiy' },
    { k: 'kupeOddiy',       g: 'furnitura', b: 'eshik', v: 250000, manba: 'taxminiy' },
    { k: 'kupeYumshoq',     g: 'furnitura', b: 'eshik', v: 550000, manba: 'taxminiy' },
    { k: 'kupeEshik',       g: 'furnitura', b: 'eshik', v: 350000, manba: 'taxminiy' },
    { k: 'rels',            g: 'furnitura', b: 'm',    v: 45000,  manba: 'taxminiy' },
    { k: 'shtanga',         g: 'furnitura', b: 'm',    v: 25000,  manba: 'taxminiy' },
    { k: 'shtangaderjatel', g: 'furnitura', b: 'dona', v: 5000,   manba: 'taxminiy' }
  ];
  function yangi() {
    var n = {};
    royxat.forEach(function (r) { n[r.k] = r.v; });
    return {
      narx: n,
      list: { L: 2800, W: 2070, chet: 10, arra: 4 },
      stolUzun: 3000,       // sotiladigan stoleshnitsa uzunligi, mm
      kromkaAyir: true,     // 2 mm kromka kesish o'lchamidan ayiriladi
      usta: 15,             // % zakaz summasidan
      ustama: 45,           // % material + furnituraga
      avans: 50,            // %
      kuryer: 150000,       // bitta yetkazish uchun, taxminiy
      kurs: 12064.88,       // cbu.uz, 24.12.2026
      yangilandi: '2026-12-24' // narxlar oxirgi marta qachon ko'rilgan
    };
  }
  return { royxat: royxat, yangi: yangi };
})();
