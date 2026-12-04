/* views7d.js: Informasi Aplikasi */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.info = function () {
    var tasks = { 'Subbag Umum': ['Buat paket baru: pilih struktur anggaran level 1-5, akun 521211, isi kegiatan dan nilai.', 'Ubah data paket yang baru dibuat, lalu hapus paket latihan itu.', 'Di Antrian Verifikasi, centang Terima lalu Sesuai pada satu dokumen.', 'Kembalikan satu dokumen dengan catatan.', 'Buka lonceng di kanan atas dan lihat dokumen yang melewati tenggat 24 jam; ubah tenggat di Pengaturan Tenggat.', 'Unggah PDF gabungan satu paket selesai, lalu arsipkan di Arsip per Akun dan unduh rekap Excel.'],
      'Bidang teknis (PJ)': ['Dari Tugas Saya, cari dokumen dengan kolom cari dan centang satu atau beberapa SPJ pada penyaring.', 'Serahkan dokumen fisik lalu centang Serah.', 'Batalkan centang Serah yang keliru (sebelum diterima Umum).', 'Perbaiki dokumen yang dikembalikan dan centang Serah lagi.', 'Ajukan "tidak berlaku" untuk satu item bersyarat.'],
      'Pimpinan': ['Saring dashboard menurut tim atau Program lewat panel Filter, lepas saringannya lewat chip, lalu telusuri item yang tertahan.', 'Lihat Arsip per Akun dan unduh rekap Excel.', 'Coba ubah status (tidak ada tombolnya).'], 'Administrator': ['Tambah, ubah, dan hapus satu simpul di Struktur Anggaran.', 'Ubah peran PJ satu item di Template.', 'Lihat log audit.'] };
    var t = Object.keys(tasks).map(function (k) {
      return '<h4 style="margin:16px 0 4px">' + k + '</h4><ol style="margin:0;padding-left:20px">' + tasks[k].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    }).join('');
    var akun = ['UMUM', 'PJ', 'PIMPINAN', 'ADMIN'].map(function (k) { return E(C.ROLES[k]) + ': <b>' + E(C.nama(C.persona[k])) + '</b>'; }).join('; ');
    var st = C.ST_ORDER.map(function (k) { return '<div class="row" style="margin-bottom:6px">' + C.badge(k) + '<span class="sm muted">' + E(C.STATUS[k].label) + '</span></div>'; }).join('');
    return '<div class="page-h"><div><h2>Informasi Aplikasi</h2><p class="sub">CERDAS: Catatan Elektronik dan Rekam Dokumen Administrasi Keuangan</p></div><button class="btn danger" data-action="reset-data">Setel ulang data demo</button></div>' +
      '<div class="two"><div class="panel"><div class="panel-b"><dl class="kv"><dt>Nama aplikasi</dt><dd><b>CERDAS</b></dd><dt>Nama lengkap</dt><dd>Catatan Elektronik dan Rekam Dokumen Administrasi Keuangan</dd>' +
      '<dt>Satuan kerja</dt><dd>BPS Kabupaten Buleleng</dd><dt>Versi</dt><dd>Prototipe 0.2.3 (4 Des 2026)</dd><dt>Lingkungan</dt><dd><span class="tag warn">PROTOTIPE, dokumen fiktif</span></dd>' +
      '<dt>Rancangan</dt><dd>CERDAS-PLAN versi 0.3</dd><dt>Kontak</dt><dd>Admin satuan kerja (belum ditetapkan)</dd></dl><h4 style="margin:24px 0 8px">Cara mencoba</h4>' +
      '<p class="muted sm">Ganti peran lewat pilihan &ldquo;Peran demo&rdquo; di bilah atas. Pekerjaan Anda tersimpan otomatis di browser ini (juga setelah dimuat ulang) sampai Anda menekan <b>Setel ulang data demo</b>' + (C.simpan && C.simpan.terakhir ? '; terakhir disimpan ' + C.fmtTime(C.simpan.terakhir) : '') + '. Tutorial memakai data latihan sendiri dan tidak mengubah pekerjaan Anda. Untuk belajar sambil praktik, buka <a href="#/tutorial">Tutorial</a>.</p>' +
      '<p class="muted sm" style="margin-top:8px">Klik judul kolom untuk mengurutkan tabel (klik lagi untuk membalik). Ketik pada daftar pilihan untuk mencari. Semua penyaring boleh dipilih lebih dari satu (tanpa pilihan berarti semua). Setiap halaman yang menampilkan data paket punya panel <b>Filter</b> yang dapat dibuka-tutup: info SPJ, struktur anggaran dari Program sampai Akun, tim dan PJ, serta status dokumen dan arsip. Penyaring yang aktif tampil sebagai chip; klik chip untuk mengubahnya, klik x untuk melepasnya. Pada detail paket, saring checklist menurut PJ.</p>' +
      '<p class="muted sm" style="margin-top:8px">Nama, jabatan, dan tim kerja diambil dari daftar pegawai kantor agar terasa akrab. Dokumen, nilai, status, dan catatan seluruhnya fiktif dan tidak menggambarkan pekerjaan siapa pun. Akun demo per peran: ' + akun + '.</p>' + t + '</div></div>' +
      '<div class="stack g16"><div class="panel"><div class="panel-b"><h4 style="margin-bottom:8px">Lima status</h4>' + st + '</div></div>' +
      '<div class="panel"><div class="panel-b"><h4 style="margin-bottom:8px">Belum ada di prototipe</h4><ul class="sm" style="margin:0;padding-left:18px">' +
      '<li>Impor data (hanya tampilan)</li><li>Penyimpanan PDF gabungan sungguhan (hanya nama dan ukuran yang dicatat)</li><li>Sinkronisasi langsung ke SAKTI (baru lewat rekap Excel)</li>' +
      '<li>Struktur anggaran asli kantor (masih data contoh)</li><li>Basis data server, login sungguhan, dan cadangan (data tersimpan di browser ini saja)</li></ul></div></div></div></div>';
  };
})();
