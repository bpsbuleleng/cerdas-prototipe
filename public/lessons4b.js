/* lessons4b.js: pelajaran Pimpinan (memantau) dan Administrator (data induk) */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var BARIS = '#paket-table tbody tr.click';
  var KE_PAKET = function () { return /^#[/]paket[/]p[0-9]+/.test(location.hash); };
  T.daftar({
    id: 'pimpinan', judul: 'Memantau sebagai Pimpinan', peran: 'PIMPINAN', menit: 5, kelompok: 'Pimpinan',
    ringkas: 'Dasbor, penelusuran per tim dan akun, dokumen yang tertahan, dan laporan. Peran ini hanya membaca.',
    penutup: 'Pimpinan memantau tanpa mengubah. Dokumen yang tertahan dan laporan selalu tersedia dari menu.',
    langkah: [
      S.info('Dasbor pimpinan', 'Kartu di atas merangkum kelengkapan seluruh paket menurut lima status. Pimpinan memantau dan tidak mengubah data.', '.kpis'),
      S.klik('Telusuri per tim', 'Klik nama sebuah tim pada daftar progres. Seluruh dasbor langsung menyaring ke tim itu.', '[data-action="drill"]', { ok: function () { return C.filters.tim.length > 0; } }),
      S.klik('Lihat per akun', 'Klik tab <b>Per akun</b> untuk melihat kemajuan menurut akun belanja.', '[data-action="tab"][data-tab="akun"]', { ok: function () { return C.state.tab === 'akun'; } }),
      S.klik('Setel ulang filter', 'Saringan tim tampil sebagai chip di samping tombol Filter. Klik <b>Setel ulang</b> untuk menghapus semua saringan.', '[data-action="filter-reset"]', { ok: function () { return !C.filters.tim.length; } }),
      S.nav('Perlu Tindak Lanjut', 'Klik <b>Perlu Tindak Lanjut</b>.', '#/tindak-lanjut'),
      S.info('Dokumen tertahan', 'Daftar ini memuat dokumen yang melewati tenggat: belum diserahkan 24 jam sejak paket dibuat, belum diperbaiki 24 jam sejak dikembalikan, atau terlalu lama menunggu Umum. Lonceng di kanan atas menampilkan daftar yang sama.', '.tblwrap'),
      S.nav('Laporan dan Ekspor', 'Klik <b>Laporan dan Ekspor</b>.', '#/laporan'),
      S.info('Ekspor', 'Rekap Excel memuat struktur anggaran level 1-6 untuk dicocokkan dengan SAKTI, dan CSV tetap tersedia. Saat Putar demo, unduhan tidak dijalankan.', '.page-h'),
      S.nav('Paket SPJ', 'Klik <b>Paket SPJ</b>.', '#/paket'),
      S.klik('Buka satu paket', 'Klik baris paket mana saja.', BARIS, { ok: KE_PAKET }),
      S.klik('Pilih satu item', 'Klik salah satu item checklist.', '[data-action="item"]', { ok: function () { return !!C.state.detail.item; } }),
      S.info('Hanya baca', 'Pimpinan dapat melihat status, centang, dan riwayat, tetapi kotak centang terkunci dan tidak ada tombol untuk mengubah apa pun.', '.ipanel')
    ]
  });
  T.daftar({
    id: 'admin', judul: 'Administrasi: pengguna, template, pengaturan, dan log', peran: 'ADMIN', menit: 6, kelompok: 'Administrator', mulai: '#/admin/pengguna',
    ringkas: 'Mengenal data induk (termasuk struktur anggaran SAKTI) yang dipelihara Administrator dan batas kewenangannya.',
    penutup: 'Administrator menyiapkan dan memelihara data induk, tetapi tidak mengubah status dokumen.',
    langkah: [
      S.info('Peran Administrator', 'Administrator menyiapkan data induk: pengguna, tim, struktur anggaran, template, jenis dokumen, dan pengaturan. Satu akun admin awal dipakai untuk penyiapan dan keadaan darurat; pekerjaan harian sebaiknya memakai akun bernama.'),
      S.info('Pengguna', 'Satu pengguna dapat memiliki beberapa peran akses. Pada aplikasi sebenarnya akun dibuat dari impor data pegawai dan diaktifkan lewat tautan sekali pakai.', '.tblwrap'),
      S.nav('Tim dan Anggota', 'Klik <b>Tim dan Anggota</b>. Tim kerja per tahun menjadi dasar &ldquo;bidang&rdquo; pada filter dan hak melihat paket.', '#/admin/tim'),
      S.nav('Impor Data', 'Klik <b>Impor Data</b>. Pada aplikasi sebenarnya Anda mengunggah ekspor xlsx pegawai dan tim, melihat pratinjau perubahan, lalu menerapkannya.', '#/admin/impor'),
      S.nav('Struktur Anggaran', 'Klik <b>Struktur Anggaran</b>. Level 1-5 (Program, Kegiatan, KRO, RO, Komponen) di atas akun dipakai untuk kode SAKTI. Isinya dapat ditambah, diubah, dan dihapus.', '#/admin/anggaran'),
      S.nav('Akun', 'Klik <b>Akun</b> untuk melihat daftar kode akun belanja (level 6).', '#/admin/akun'),
      S.nav('Template', 'Klik <b>Template</b>. Daftar kelengkapan per akun dan varian berasal dari berkas xlsx dan dapat diubah; setiap perubahan membuat versi baru.', '#/template'),
      S.klik('Buka satu template', 'Klik satu baris template untuk melihat item kelengkapannya.', 'tbody tr.click', { ok: function () { return location.hash.indexOf('#/template/') === 0; } }),
      S.info('Isi template', 'Setiap item punya peran PJ yang dapat diubah langsung dari daftar pilihan, tanda bersyarat, dan jumlah lembar. Paket baru menyalin item-item ini; paket lama tidak berubah.', '.tblwrap'),
      S.nav('Jenis Dokumen dan Peran', 'Klik <b>Jenis Dokumen dan Peran</b>.', '#/admin/jenis'),
      S.nav('Pengaturan', 'Klik <b>Pengaturan</b>. Tenggat tindak lanjut (bawaan 24 jam), ambang menunggu Umum, dan aturan verifikasi diatur di sini.', '#/pengaturan'),
      S.nav('Log Audit', 'Klik <b>Log Audit</b>. Perubahan data induk, impor, pengaturan, dan kegiatan penting tercatat dan tidak dapat diubah.', '#/admin/log'),
      S.nav('Paket SPJ', 'Klik <b>Paket SPJ</b>.', '#/paket'),
      S.klik('Buka satu paket', 'Klik baris paket mana saja.', BARIS, { ok: KE_PAKET }),
      S.klik('Pilih satu item', 'Klik salah satu item checklist.', '[data-action="item"]', { ok: function () { return !!C.state.detail.item; } }),
      S.info('Tanpa ubah status', 'Administrator melihat status dan riwayat, tetapi kotak centang terkunci dan tidak ada tombol untuk mengubah status dokumen.', '.ipanel')
    ]
  });
})();
