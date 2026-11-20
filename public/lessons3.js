/* lessons3.js: pelajaran Subbag Umum: antrian verifikasi dan aturan pemisahan tugas */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  function ambil(el) { T.ctx.p = el.getAttribute('data-p'); T.ctx.i = el.getAttribute('data-i'); }
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  var BUKAN = function (b) {
    var p = C.paket(b.getAttribute('data-p')), it = p && C.item(p, b.getAttribute('data-i')), v = it && C.activeVer(it);
    return !!it && !(v && v.oleh === C.session.userId) && it.pj !== C.session.userId;
  };
  T.daftar({
    id: 'antrian', judul: 'Antrian verifikasi: terima, verifikasi, kembalikan', peran: 'UMUM', menit: 7, kelompok: 'Subbag Umum', mulai: '#/antrian',
    ringkas: 'Menerima dokumen, memverifikasi, dan mengembalikan yang kurang beserta catatannya.',
    penutup: 'Dokumen yang dikembalikan muncul di Tugas Saya milik PJ dengan catatan Anda.',
    langkah: [
      S.info('Antrian verifikasi', 'Di sini Subbag Umum melihat dokumen yang menunggu diterima dan diverifikasi. Kolom <b>Keadaan</b> menunjukkan apakah sudah diterima, dan <b>Umur</b> menghitung hari sejak diserahkan (merah bila terlalu lama).', '.tblwrap'),
      S.klik('Saring: menunggu diterima', 'Klik <b>Menunggu diterima</b> untuk melihat dokumen yang belum Anda konfirmasi terimanya.', '[data-action="antrian"][data-val="belum"]', { ok: function () { return C.state.antrian === 'belum'; } }),
      S.klik('Terima dan verifikasi', 'Klik <b>Terima dan verifikasi</b> pada salah satu baris.', S.pertama('[data-action="a-terima"]', BUKAN), { ok: ADA('#tt-d'), pas: ambil }),
      S.info('Dua langkah dalam satu', '<b>Terima dan verifikasi</b> = konfirmasi TGL DITERIMA lalu verifikasi. Bila Anda baru menerima berkas fisiknya dan belum memeriksa isinya, pakai <b>Terima</b> saja, lalu verifikasi kemudian.', '.dialog .db'),
      S.klik('Konfirmasi', 'Klik <b>Terima dan verifikasi</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'TV'; } }),
      S.klik('Saring: sudah diterima', 'Klik <b>Sudah diterima</b>. Dokumen di sini sudah ada TGL DITERIMA tetapi belum diverifikasi.', '[data-action="antrian"][data-val="sudah"]', { ok: function () { return C.state.antrian === 'sudah'; } }),
      S.klik('Kembalikan untuk perbaikan', 'Bila ada yang kurang, klik <b>Kembalikan</b> pada salah satu baris.', '[data-action="a-kembalikan"]', { ok: ADA('#rs-t'), pas: ambil }),
      S.isi('Tulis catatan', 'Catatan wajib diisi dan langsung terlihat oleh PJ pada item itu.', '#rs-t', 'Tanda tangan bendahara belum ada.'),
      S.klik('Kembalikan', 'Klik <b>Kembalikan</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'PP'; } }),
      S.info('Kembali ke PJ', 'Item berstatus <b>Perlu perbaikan</b> dan muncul di Tugas Saya milik PJ lengkap dengan catatan Anda.')
    ]
  });
  T.daftar({
    id: 'sendiri', judul: 'Aturan: tidak boleh memverifikasi dokumen sendiri', peran: 'UMUM', menit: 3, kelompok: 'Subbag Umum',
    ringkas: 'Coba memverifikasi dokumen yang Anda unggah sendiri dan lihat bagaimana CERDAS menolaknya.',
    penutup: 'Pemisahan tugas ini menjaga agar satu orang tidak menyerahkan sekaligus memverifikasi dokumen yang sama.',
    siap: function () {
      T.reset('UMUM', '#/beranda');
      var tg = null;
      C.db.paket.forEach(function (p) { p.items.forEach(function (it) { var v = C.activeVer(it); if (!tg && p.status === 'BERJALAN' && it.status === 'MV' && !it.tglTerima && v && v.oleh === C.session.userId) tg = { p: p, it: it }; }); });
      if (!tg) return;
      T.ctx.p = tg.p.id; T.ctx.i = tg.it.id;
      T.ke('#/paket/' + tg.p.id + '?item=' + tg.it.id);
    },
    langkah: [
      S.info('Pemisahan tugas', 'Dokumen ini diunggah oleh <b>Anda sendiri</b> saat bertugas sebagai PJ. Aturan CERDAS: pengunggah tidak boleh memverifikasi dokumennya sendiri.', '.ipanel'),
      S.klik('Coba verifikasi', 'Klik <b>Terima dan verifikasi</b>.', '.ipanel [data-action="a-terima"]', { ok: ADA('#tt-d') }),
      S.klik('Konfirmasi', 'Klik <b>Terima dan verifikasi</b> pada dialog.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && !!it.tglTerima; } }),
      S.info('Hasilnya', 'Dokumen tercatat <b>diterima</b> (TGL DITERIMA terisi) tetapi tetap <b>Menunggu verifikasi</b>. Pemberitahuan di kiri bawah menyebut aturannya.', '.ipanel'),
      S.klik('Coba verifikasi lagi', 'Klik <b>Verifikasi</b>. Hasilnya tetap ditolak.', '.ipanel [data-action="a-verifikasi"]'),
      S.info('Solusinya', 'Rekan Subbag Umum yang lain yang memverifikasi. Di aplikasi sebenarnya hanya pegawai Umum selain pengunggah yang dapat melakukannya.')
    ]
  });
})();
