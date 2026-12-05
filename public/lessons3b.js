/* lessons3b.js: pelajaran membuat paket baru (wizard dua langkah sejak 5 Des 2026) */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var langkahKe = function (n) { return function () { return !!C.state.wiz && C.state.wiz.step === n; }; };
  var opsiKe = function (id, n) { return function () { var s = document.getElementById(id); return s && s.options[n] ? s.options[n].value : ''; }; };
  var opsi1 = function (id) { return opsiKe(id, 1); };
  T.daftar({
    id: 'paketbaru', judul: 'Membuat paket baru dalam dua langkah', peran: 'UMUM', menit: 9, kelompok: 'Subbag Umum', mulai: '#/paket',
    ringkas: 'Struktur anggaran dan data dasar, lalu item dan tidak berlaku. PJ item terisi otomatis dari template. Subbag Umum dan PJ dapat membuat paket.',
    penutup: 'Paket baru memuat item salinan dari template. Perubahan template di kemudian hari tidak mengubah paket yang sudah dibuat.',
    langkah: [
      S.klik('Mulai membuat paket', 'Klik <b>Buat paket</b>. Subbag Umum dan PJ dapat membuat paket untuk timnya.', 'a[href="#/paket/baru"]', { ok: function () { return location.hash === '#/paket/baru'; } }),
      S.info('Dua langkah', 'Pembuatan paket terdiri dari <b>Data dasar</b> dan <b>Item dan tidak berlaku</b>. PJ setiap item terisi otomatis dari kolom PJ template, jadi tidak perlu dipilih satu per satu.', '.steps'),
      S.info('Struktur anggaran', 'Pilih level 1 sampai 5 secara berurutan: Program, Kegiatan, KRO, RO, dan Komponen. Level yang hanya punya satu pilihan terisi otomatis. Bersama akun (level 6), kodenya membentuk kode SAKTI lengkap.', '.grid3'),
      S.pilih('Program', 'Pilih <b>Program</b>.', '#w-l1', opsi1('w-l1')),
      S.pilih('Kegiatan', 'Pilih <b>Kegiatan</b>.', '#w-l2', opsi1('w-l2')),
      S.pilih('KRO', 'Pilih <b>KRO</b>.', '#w-l3', opsi1('w-l3')),
      S.pilih('RO', 'Pilih <b>RO</b>.', '#w-l4', opsi1('w-l4')),
      S.pilih('Komponen', 'Pilih <b>Komponen</b>.', '#w-l5', opsi1('w-l5')),
      S.pilih('Pilih akun', 'Pilih akun <b>521211</b> (level 6). Item kelengkapan akan disalin dari template akun ini.', '#w-akun', '521211', { contoh: false, ok: function (el) { return !!el && el.value === '521211'; } }),
      S.pilih('Pilih varian', 'Akun ini punya dua daftar kelengkapan (varian). Pilih <b>Belanja Bahan</b>.', '#w-tplId', '521211-bb', { contoh: false, ok: function (el) { return !!el && el.value === '521211-bb'; } }),
      S.pilih('Pilih tim kerja', 'Tim kerja menunjukkan bidang pemilik paket. Pilih tim mana saja.', '#w-tim', opsi1('w-tim')),
      S.pilih('PJ utama', 'PJ utama terisi otomatis dengan <b>ketua tim</b>. Pilihannya hanya ketua tim atau <b>PJK</b> (penanggung jawab kegiatan). Item berperan Katim pada template, mis. KAK dan SP3, menjadi tugas PJ utama. Ganti dengan PJK mana saja.', '#w-pjUtama', opsiKe('w-pjUtama', 2), { ok: function (el) { return !!el && el.selectedIndex === 2; } }),
      S.isi('Nilai transaksi', 'Nilai transaksi <b>wajib</b> diisi.', '#w-nilai', '1250000'),
      S.isi('Tulis kegiatan', 'Kegiatan juga <b>wajib</b>. Penanda merah berarti wajib, oranye berarti opsional.', '#w-keg', 'Latihan belanja keperluan kantor'),
      S.klik('Ke langkah 2', 'Klik <b>Lanjut</b>.', '[data-action="wiz-next"]', { ok: langkahKe(2) }),
      S.info('PJ item otomatis', 'Kolom PJ pada template menentukan siapa yang melengkapi setiap dokumen dan berbeda tiap akun: Katim menjadi tugas PJ utama, Umum dipegang Subbag Umum, PPK dipegang PPK. Ringkasannya ada di atas tabel; PJ per item dapat diganti sesudah paket dibuat.', '.tblwrap'),
      S.info('Item bersyarat', 'Dokumen bersyarat dapat ditandai <b>tidak berlaku</b> dengan alasan. Karena Anda Subbag Umum, keputusannya langsung berlaku; bila PJ yang menandai, statusnya menjadi pengajuan.', '.tblwrap'),
      S.klik('Tandai tidak berlaku', 'Centang satu item bersyarat.', '[data-change="wiz-tb"]', { ok: function () { var w = C.state.wiz; return !!w && Object.keys(w.tbOn).some(function (k) { return w.tbOn[k]; }); } }),
      S.isi('Alasan', 'Isi alasannya.', '[data-input="wiz-tbtext"]', 'Tidak ada transaksi.'),
      S.isi('Item khusus', 'Anda juga dapat menambah item yang tidak ada di template. Tulis namanya.', '#w-extra', 'Surat keterangan khusus'),
      S.klik('Tambahkan', 'Klik <b>Tambah</b>.', '[data-action="wiz-addextra"]', { ok: function () { return !!C.state.wiz && C.state.wiz.extra.length === 1; } }),
      S.klik('Buat paket', 'Klik <b>Buat paket</b>.', '[data-action="wiz-create"]', { ok: function () { return /^#[/]paket[/]p[0-9]+/.test(location.hash) && !C.state.wiz; } }),
      S.info('Paket dibuat', 'Item disalin dari template sebagai <b>salinan tetap</b>. Data paket dapat diperbaiki lewat <b>Ubah paket</b>, dan paket latihan dapat dihapus lewat <b>Hapus</b>. Tenggat 24 jam mulai berjalan sekarang.', '.page-h')
    ]
  });
})();
