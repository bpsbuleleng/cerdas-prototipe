/* lessons3.js: pelajaran Subbag Umum: antrian verifikasi (centang Terima dan Sesuai) dan aturan pemisahan tugas */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  function ambil(el) { T.ctx.p = el.getAttribute('data-p'); T.ctx.i = el.getAttribute('data-i'); }
  function ambilCek(el) { var i = el && el.querySelector('input'); if (i) ambil(i); }
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  var BUKAN = function (b) {
    var p = C.paket(b.getAttribute('data-p')), it = p && C.item(p, b.getAttribute('data-i'));
    return !!it && it.serahOleh !== C.session.userId && it.pj !== C.session.userId;
  };
  function cek(k, tes) {
    return S.pertama('#page label.cl-chk', function (x) { var i = x.querySelector('input'); return i.getAttribute('data-k') === k && !i.disabled && !i.checked && (!tes || tes(i)); });
  }
  function cekCtx(k, root) { return function () { var i = document.querySelector((root || '#page') + ' input[data-k="' + k + '"][data-i="' + T.ctx.i + '"]'); return i ? i.closest('label') : null; }; }
  T.daftar({
    id: 'antrian', judul: 'Antrian verifikasi: terima, sesuai, kembalikan', peran: 'UMUM', menit: 6, kelompok: 'Subbag Umum', mulai: '#/antrian',
    ringkas: 'Mencentang Terima saat dokumen fisik sampai, Sesuai setelah diperiksa, dan mengembalikan yang kurang beserta catatannya.',
    penutup: 'Dokumen yang dikembalikan muncul di Tugas Saya milik PJ dengan catatan Anda dan tenggat perbaikan 24 jam.',
    langkah: [
      S.info('Antrian verifikasi', 'Di sini Subbag Umum melihat dokumen yang sudah diserahkan PJ. Kolom <b>Keadaan</b> menunjukkan apakah sudah diterima, dan <b>Umur</b> menghitung hari sejak diserahkan.', '.tblwrap'),
      S.klik('Saring: menunggu diterima', 'Klik <b>Menunggu diterima</b> untuk melihat dokumen yang fisiknya belum Anda terima.', '[data-action="antrian"][data-val="belum"]', { ok: function () { return C.state.antrian.indexOf('belum') >= 0; } }),
      S.klik('Centang Terima', 'Dokumen fisik sudah di tangan Anda? Centang <b>Terima</b> pada salah satu baris. TGL DITERIMA tercatat hari ini.', cek('terima', BUKAN), { pas: ambilCek, ok: function () { var it = S.item(); return !!it && !!it.tglTerima; } }),
      S.klik('Saring: sudah diterima', 'Dokumen tadi kini tergolong <b>Sudah diterima</b>. Klik tombol itu juga: saringan boleh lebih dari satu.', '[data-action="antrian"][data-val="sudah"]', { ok: function () { return C.state.antrian.indexOf('sudah') >= 0; } }),
      S.klik('Centang Sesuai', 'Setelah isinya diperiksa lengkap dan benar, centang <b>Sesuai</b> pada dokumen tadi.', cekCtx('sesuai'), { ok: function () { var it = S.item(); return !!it && it.status === 'TV'; } }),
      S.klik('Lihat semua', 'Klik <b>Semua</b> untuk melepas semua saringan.', '[data-action="antrian"][data-val="semua"]', { ok: function () { return !C.state.antrian.length; } }),
      S.klik('Kembalikan untuk perbaikan', 'Bila ada yang kurang, klik <b>Kembalikan</b> pada salah satu baris.', '[data-action="a-kembalikan"]', { ok: ADA('#rs-t'), pas: ambil }),
      S.isi('Tulis catatan', 'Catatan wajib diisi dan langsung terlihat oleh PJ pada item itu.', '#rs-t', 'Tanda tangan bendahara belum ada.'),
      S.klik('Kembalikan', 'Klik <b>Kembalikan</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'PP'; } }),
      S.info('Kembali ke PJ', 'Item berstatus <b>Perlu perbaikan</b> dan muncul di Tugas Saya milik PJ lengkap dengan catatan Anda. Tenggat perbaikannya 24 jam (dapat diatur di Pengaturan Tenggat).')
    ]
  });
  T.daftar({
    id: 'sendiri', judul: 'Aturan: tidak boleh memverifikasi dokumen sendiri', peran: 'UMUM', menit: 3, kelompok: 'Subbag Umum',
    ringkas: 'Coba mencentang Sesuai pada dokumen yang Anda serahkan sendiri dan lihat bagaimana CERDAS menolaknya.',
    penutup: 'Pemisahan tugas ini menjaga agar satu orang tidak menyerahkan sekaligus memverifikasi dokumen yang sama.',
    siap: function () {
      T.reset('UMUM', '#/beranda');
      var tg = null;
      C.db.paket.forEach(function (p) { p.items.forEach(function (it) { if (!tg && p.status === 'BERJALAN' && it.status === 'MV' && !it.tglTerima && it.serahOleh === C.session.userId) tg = { p: p, it: it }; }); });
      if (!tg) return;
      T.ctx.p = tg.p.id; T.ctx.i = tg.it.id;
      T.ke('#/paket/' + tg.p.id + '?item=' + tg.it.id);
    },
    langkah: [
      S.info('Pemisahan tugas', 'Dokumen ini diserahkan oleh <b>Anda sendiri</b> saat bertugas sebagai PJ. Aturan CERDAS: penyerah tidak boleh memverifikasi dokumennya sendiri.', '.ipanel'),
      S.klik('Centang Terima', 'Centang <b>Diterima Umum</b>. Menerima masih boleh.', cekCtx('terima', '.ipanel'), { ok: function () { var it = S.item(); return !!it && !!it.tglTerima; } }),
      S.klik('Coba centang Sesuai', 'Sekarang centang <b>Sesuai</b>.', cekCtx('sesuai', '.ipanel')),
      S.info('Ditolak', 'Centangnya batal dan pemberitahuan di kiri bawah menyebut aturannya. Dokumen tetap <b>Menunggu verifikasi</b>.', '.ipanel'),
      S.info('Solusinya', 'Rekan Subbag Umum yang lain yang mencentang Sesuai. Administrator dapat mematikan aturan ini di Pengaturan bila kantor memutuskan lain.')
    ]
  });
})();
