/* views8.js: halaman Tutorial (alur status, peran, daftar pelajaran, dan tanya jawab) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  var KELOMPOK = ['Mulai di sini', 'Bidang teknis (PJ)', 'Subbag Umum', 'Pimpinan', 'Administrator'];
  var PERAN = [
    ['Subbag Umum', 'Membuat paket; menerima dan memverifikasi dokumen; mengembalikan untuk perbaikan; memutuskan tidak berlaku; menggabungkan PDF; mengoreksi data; menyelesaikan atau membatalkan paket.', 'Memverifikasi dokumen yang diunggah sendiri.'],
    ['Bidang teknis (PJ)', 'Membuat paket untuk timnya; mengunggah dan menyerahkan dokumen (mengisi TGL DISERAHKAN); memperbaiki dokumen yang dikembalikan; mengajukan item tidak berlaku.', 'Memverifikasi dokumen; membuka isi PDF yang bukan miliknya.'],
    ['Pimpinan', 'Memantau dasbor, dokumen tertahan, dan laporan; melihat isi PDF.', 'Mengubah apa pun (hanya baca).'],
    ['Administrator', 'Mengelola pengguna, tim, template, impor, pengaturan, dan melihat log audit.', 'Membuka isi PDF; mengubah status dokumen.']
  ];
  var FAQ = [
    ['Mengapa tombol Verifikasi tidak muncul?', 'Tombol itu hanya muncul untuk Subbag Umum, pada item yang sudah diserahkan dan belum terverifikasi. Pengunggah juga tidak dapat memverifikasi dokumennya sendiri.'],
    ['Apa bedanya Terima dan Verifikasi?', 'Terima mencatat TGL DITERIMA saat berkas sampai ke Subbag Umum. Verifikasi menyatakan isinya lengkap dan benar. Tombol Terima dan verifikasi melakukan keduanya sekaligus.'],
    ['Siapa yang mengisi tanggalnya?', 'TGL DISERAHKAN KE UMUM diisi PJ saat menyerahkan. TGL DITERIMA diisi Subbag Umum saat menerima. Keduanya tercatat per item.'],
    ['Apa yang terjadi bila PDF saya ditolak?', 'Berkas yang berpassword, bukan PDF, atau melebihi batas ditolak saat unggah dan tidak disimpan. Perbaiki berkasnya lalu unggah ulang.'],
    ['Apakah berkas asli tetap ada setelah dikompres?', 'Ya. Kompresi opsional dan berkas asli selalu disimpan sebagai arsip.'],
    ['Apakah perubahan di prototipe tersimpan?', 'Tidak. Data hilang saat halaman dimuat ulang. Setiap pelajaran juga menyetel ulang data demo sebelum dimulai.']
  ];
  V.tutorial = function () {
    var T = C.tut, done = T.selesai(), n = T.urut.length, k = T.urut.filter(function (id) { return done[id]; }).length, pct = n ? Math.round(k * 100 / n) : 0, a = C.ic('arrow', 'sm');
    function fl(x) { return '<div class="fl">' + x.join(a) + '</div>'; }
    var alur = '<div class="tl-flow">' +
      fl([C.badge('BD'), '<span class="who">PJ unggah dan serahkan</span>', C.badge('MV'), '<span class="who">Subbag Umum terima dan verifikasi</span>', C.badge('TV')]) +
      fl([C.badge('MV'), '<span class="who">Umum kembalikan dengan catatan</span>', C.badge('PP'), '<span class="who">PJ perbaiki dan serahkan ulang</span>', C.badge('MV')]) +
      fl([C.badge('BD'), '<span class="who">PJ ajukan, Umum setujui</span>', C.badge('TB')]) + '</div>';
    var peran = '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Peran</th><th>Mengerjakan</th><th>Tidak dapat</th></tr></thead><tbody>' + PERAN.map(function (r) {
      return '<tr><td data-l="Peran"><b>' + E(r[0]) + '</b></td><td data-l="Mengerjakan">' + E(r[1]) + '</td><td data-l="Tidak dapat">' + E(r[2]) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    var pel = KELOMPOK.map(function (g) {
      var ls = T.urut.filter(function (id) { return T.pel[id].kelompok === g; });
      if (!ls.length) return '';
      return '<h3 class="tl-g">' + E(g) + '</h3><div class="tl-grid">' + ls.map(function (id) {
        var l = T.pel[id], ok = !!done[id];
        return '<article class="tl-c"><div class="row between"><span class="tag info">' + E(C.ROLES[l.peran]) + '</span>' + (ok ? '<span class="tag ok">' + C.ic('tick') + 'Selesai</span>' : '<span class="muted xs">' + l.menit + ' menit</span>') + '</div>' +
          '<h4>' + E(l.judul) + '</h4><p class="muted sm">' + E(l.ringkas) + '</p><div class="row wrap"><button class="btn sm primary" data-action="tut-mulai" data-id="' + id + '" data-mode="praktik">' + C.ic('play', 'sm') + 'Praktik langsung</button>' +
          '<button class="btn sm" data-action="tut-mulai" data-id="' + id + '" data-mode="putar">Putar demo</button></div></article>';
      }).join('') + '</div>';
    }).join('');
    var faq = FAQ.map(function (f) { return '<details class="faq"><summary>' + E(f[0]) + '</summary><p>' + E(f[1]) + '</p></details>'; }).join('');
    return '<div class="page-h"><div><h2>Tutorial</h2><p class="sub">Pelajari CERDAS sambil mencoba langsung dengan akun demo. Semua dokumen dan transaksi fiktif.</p></div><div class="tl-prog" aria-label="Kemajuan"><b>' + k + ' dari ' + n + '</b> pelajaran selesai<div class="bar"><i style="width:' + pct + '%"></i></div></div></div>' +
      '<div class="note info" style="margin-bottom:16px"><b>Cara memakai.</b> <b>Praktik langsung</b>: Anda mengklik sendiri bagian yang disorot; tekan <b>Tunjukkan</b> untuk melihat caranya atau <b>Lewati</b> untuk meloncat. <b>Putar demo</b>: tutorial berjalan sendiri dengan penunjuk; <b>Jeda</b> atau <b>Ambil alih</b> kapan saja. Setiap pelajaran menyetel ulang data demo sebelum dimulai.</div>' +
      '<div class="two"><section class="panel"><div class="panel-h"><h3 style="font-size:16px">Alur satu dokumen</h3></div><div class="panel-b">' + alur + '</div></section>' +
      '<section class="panel"><div class="panel-h"><h3 style="font-size:16px">Siapa mengerjakan apa</h3></div><div class="panel-b">' + peran + '</div></section></div>' +
      '<h3 class="tl-g" style="margin-top:24px">Pelajaran</h3>' + pel + '<h3 class="tl-g" style="margin-top:24px">Pertanyaan yang sering muncul</h3><div class="panel"><div class="panel-b">' + faq + '</div></div>';
  };
})();
