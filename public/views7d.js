/* views7d.js: Informasi Aplikasi */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.info = function () {
    var tasks = { 'Subbag Umum': ['Buat paket baru untuk akun 521211 dan ubah penugasan peran.', 'Di Antrian Verifikasi, terima dan verifikasi satu dokumen.', 'Kembalikan satu dokumen dengan catatan.', 'Di Antrian, buka "Pengajuan tidak berlaku", lalu setujui satu dan tolak satu.', 'Coba verifikasi dokumen yang Anda unggah sendiri (akan ditolak).', 'Gabung PDF satu paket, lalu tandai paket selesai.'],
      'Bidang teknis (PJ)': ['Dari Tugas Saya, unggah dokumen dan isi TGL DISERAHKAN.', 'Coba berkas dilindungi password, foto, dan berkas terlalu besar.', 'Kompres PDF pindai dan bandingkan hasilnya.', 'Perbaiki dokumen yang dikembalikan dan serahkan ulang.', 'Ajukan "tidak berlaku" untuk satu item bersyarat.'],
      'Pimpinan': ['Saring dashboard per tim dan telusuri item yang tertahan.', 'Coba ubah status (tidak ada tombolnya).'], 'Administrator': ['Lihat template dari xlsx dan log audit.', 'Coba buka isi PDF (tidak diizinkan).'] };
    var t = Object.keys(tasks).map(function (k) {
      return '<h4 style="margin:16px 0 4px">' + k + '</h4><ol style="margin:0;padding-left:20px">' + tasks[k].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    }).join('');
    var akun = ['UMUM', 'PJ', 'PIMPINAN', 'ADMIN'].map(function (k) { return E(C.ROLES[k]) + ': <b>' + E(C.nama(C.persona[k])) + '</b>'; }).join('; ');
    var st = C.ST_ORDER.map(function (k) { return '<div class="row" style="margin-bottom:6px">' + C.badge(k) + '<span class="sm muted">' + E(C.STATUS[k].label) + '</span></div>'; }).join('');
    return '<div class="page-h"><div><h2>Informasi Aplikasi</h2><p class="sub">CERDAS: Catatan Elektronik dan Rekam Dokumen Administrasi Keuangan</p></div><button class="btn danger" data-action="reset-data">Setel ulang data demo</button></div>' +
      '<div class="two"><div class="panel"><div class="panel-b"><dl class="kv"><dt>Nama aplikasi</dt><dd><b>CERDAS</b></dd><dt>Nama lengkap</dt><dd>Catatan Elektronik dan Rekam Dokumen Administrasi Keuangan</dd>' +
      '<dt>Satuan kerja</dt><dd>BPS Kabupaten Buleleng</dd><dt>Versi</dt><dd>Prototipe 0.1 (Tahap 1)</dd><dt>Lingkungan</dt><dd><span class="tag warn">PROTOTIPE, dokumen fiktif</span></dd>' +
      '<dt>Rancangan</dt><dd>CERDAS-PLAN versi 0.3</dd><dt>Kontak</dt><dd>Admin satuan kerja (belum ditetapkan)</dd></dl><h4 style="margin:24px 0 8px">Cara mencoba</h4>' +
      '<p class="muted sm">Ganti peran lewat pilihan &ldquo;Peran demo&rdquo; di bilah atas. Perubahan hilang saat halaman dimuat ulang atau data disetel ulang. Untuk belajar sambil praktik, buka <a href="#/tutorial">Tutorial</a>.</p>' +
      '<p class="muted sm" style="margin-top:8px">Klik judul kolom untuk mengurutkan tabel (klik lagi untuk membalik). Ketik pada daftar pilihan untuk mencari. Pada detail paket, saring checklist menurut PJ.</p>' +
      '<p class="muted sm" style="margin-top:8px">Nama, jabatan, dan tim kerja diambil dari daftar pegawai kantor agar terasa akrab. Dokumen, nilai, status, dan catatan seluruhnya fiktif dan tidak menggambarkan pekerjaan siapa pun. Akun demo per peran: ' + akun + '.</p>' + t + '</div></div>' +
      '<div class="stack g16"><div class="panel"><div class="panel-b"><h4 style="margin-bottom:8px">Lima status</h4>' + st + '</div></div>' +
      '<div class="panel"><div class="panel-b"><h4 style="margin-bottom:8px">Belum ada di prototipe</h4><ul class="sm" style="margin:0;padding-left:18px">' +
      '<li>Penyuntingan template, impor data, dan pengaturan (hanya tampilan)</li><li>Pratinjau PDF sungguhan (halaman tiruan)</li><li>Kompresi dan gabung PDF sungguhan (angka contoh)</li>' +
      '<li>Basis data, login sungguhan, dan cadangan</li></ul></div></div></div></div>';
  };
})();
