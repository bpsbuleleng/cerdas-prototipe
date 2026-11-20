/* lessons3b.js: pelajaran membuat paket baru (wizard tiga langkah) */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var langkahKe = function (n) { return function () { return !!C.state.wiz && C.state.wiz.step === n; }; };
  var opsi1 = function (id) { return function () { var s = document.getElementById(id); return s && s.options[1] ? s.options[1].value : ''; }; };
  T.daftar({
    id: 'paketbaru', judul: 'Membuat paket baru dalam tiga langkah', peran: 'UMUM', menit: 8, kelompok: 'Subbag Umum', mulai: '#/paket',
    ringkas: 'Data dasar, penugasan peran, lalu item dan tidak berlaku. Subbag Umum dan PJ dapat membuat paket.',
    penutup: 'Paket baru memuat item salinan dari template. Perubahan template di kemudian hari tidak mengubah paket yang sudah dibuat.',
    langkah: [
      S.klik('Mulai membuat paket', 'Klik <b>Buat paket</b>. Subbag Umum dan PJ dapat membuat paket untuk timnya.', 'a[href="#/paket/baru"]', { ok: function () { return location.hash === '#/paket/baru'; } }),
      S.info('Tiga langkah', 'Pembuatan paket terdiri dari <b>Data dasar</b>, <b>Penugasan peran</b>, dan <b>Item dan tidak berlaku</b>.', '.steps'),
      S.pilih('Pilih akun', 'Pilih akun <b>521111</b>. Item kelengkapan akan disalin dari template akun ini. Bila sebuah akun punya beberapa varian, pilih juga varian template-nya.', '#w-akun', '521111', { contoh: false, ok: function (el) { return !!el && el.value === '521111'; } }),
      S.pilih('Pilih tim kerja', 'Tim kerja menentukan siapa yang dapat melihat paket ini. Pilih tim mana saja.', '#w-tim', opsi1('w-tim')),
      S.pilih('Pilih PJ utama', 'PJ utama bertanggung jawab mengumpulkan dokumen paket ini. Pilih siapa saja.', '#w-pjUtama', opsi1('w-pjUtama')),
      S.info('Tanggal dan nomor', 'Tanggal transaksi bawaannya hari ini. No. KWT, kegiatan, nilai, dan uraian bersifat opsional. No. KWT yang sama pada tahun yang sama akan ditolak.', '#w-kwt'),
      S.isi('Tulis kegiatan', 'Kegiatan membantu mengenali paket di daftar.', '#w-keg', 'Latihan belanja keperluan kantor'),
      S.klik('Ke langkah 2', 'Klik <b>Lanjut</b>.', '[data-action="wiz-next"]', { ok: langkahKe(2) }),
      S.info('Penugasan peran', 'Template menulis siapa yang bertanggung jawab per dokumen sebagai <b>peran</b> (Katim, PPK, PBJ, Panitia, dan seterusnya). Di sini peran diterjemahkan menjadi orang. Katim, PPK, dan PBJ terisi otomatis; yang lain dapat Anda pilih.', '.tblwrap'),
      S.klik('Ke langkah 3', 'Klik <b>Lanjut</b>.', '[data-action="wiz-next"]', { ok: langkahKe(3) }),
      S.info('Item bersyarat', 'Dokumen bersyarat dapat ditandai <b>tidak berlaku</b> dengan alasan. Karena Anda Subbag Umum, keputusannya langsung berlaku; bila PJ yang menandai, statusnya menjadi pengajuan.', '.tblwrap'),
      S.klik('Tandai tidak berlaku', 'Centang satu item bersyarat.', '[data-change="wiz-tb"]', { ok: function () { var w = C.state.wiz; return !!w && Object.keys(w.tbOn).some(function (k) { return w.tbOn[k]; }); } }),
      S.isi('Alasan', 'Isi alasannya.', '[data-input="wiz-tbtext"]', 'Tidak ada transaksi.'),
      S.isi('Item khusus', 'Anda juga dapat menambah item yang tidak ada di template. Tulis namanya.', '#w-extra', 'Surat keterangan khusus'),
      S.klik('Tambahkan', 'Klik <b>Tambah</b>.', '[data-action="wiz-addextra"]', { ok: function () { return !!C.state.wiz && C.state.wiz.extra.length === 1; } }),
      S.klik('Buat paket', 'Klik <b>Buat paket</b>.', '[data-action="wiz-create"]', { ok: function () { return /^#[/]paket[/]p[0-9]+/.test(location.hash) && !C.state.wiz; } }),
      S.info('Paket dibuat', 'Item disalin dari template sebagai <b>salinan tetap</b>. Bila template berubah kelak, paket ini tidak ikut berubah.', '.page-h')
    ]
  });
})();
