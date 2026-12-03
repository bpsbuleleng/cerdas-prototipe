/* views8.js: halaman Tutorial (alur status, peran, daftar pelajaran, dan tanya jawab) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  var KELOMPOK = ['Mulai di sini', 'Bidang teknis (PJ)', 'Subbag Umum', 'Pimpinan', 'Administrator'];
  var PERAN = [
    ['Subbag Umum', 'Membuat, mengubah, dan menghapus paket; mencentang Terima dan Sesuai; mengembalikan untuk perbaikan; memutuskan tidak berlaku; mengunggah PDF gabungan; mengarsipkan per akun; mengatur tenggat; menyelesaikan atau membatalkan paket.', 'Mencentang Sesuai untuk dokumen yang ia serahkan sendiri.'],
    ['Bidang teknis (PJ)', 'Membuat paket untuk timnya; menyerahkan dokumen fisik dan mencentang Serah; memperbaiki dokumen yang dikembalikan; mengajukan item tidak berlaku. Hanya melihat paket dan item yang berhubungan dengannya.', 'Mencentang Terima atau Sesuai; melihat paket orang lain.'],
    ['Pimpinan', 'Memantau dasbor, tenggat, dokumen tertahan, arsip, dan laporan.', 'Mengubah apa pun (hanya baca).'],
    ['Administrator', 'Mengelola pengguna, tim, struktur anggaran, template, impor, pengaturan, dan melihat log audit.', 'Mengubah status dokumen.']
  ];
  var FAQ = [
    ['Apakah PJ perlu mengunggah PDF?', 'Tidak. PJ menyerahkan dokumen fisik langsung ke Subbag Umum lalu mencentang Serah. Subbag Umum memindai, menggabungkan, dan mengunggah satu PDF gabungan per paket.'],
    ['Apa bedanya Terima dan Sesuai?', 'Terima mencatat TGL DITERIMA saat dokumen fisik sampai ke Subbag Umum. Sesuai menyatakan isinya lengkap dan benar (terverifikasi). Bila ada yang kurang, pakai Kembalikan dengan catatan.'],
    ['Saya salah centang. Bagaimana membatalkannya?', 'Hapus lagi centangnya. Centang Serah dapat dibatalkan penyerahnya selama belum diterima. Centang Terima dapat dibatalkan Subbag Umum sebelum Sesuai. Membatalkan Sesuai meminta alasan dan item menjadi Perlu perbaikan.'],
    ['Siapa yang mengisi tanggalnya?', 'Centang mencatat tanggal hari ini. Untuk tanggal mundur, PJ memakai Catat penyerahan dan Subbag Umum memakai Terima di panel item atau Koreksi tanggal.'],
    ['Apa itu tenggat 24 jam?', 'Dokumen paket baru harus diserahkan paling lambat 24 jam sejak paket dibuat, dan dokumen yang dikembalikan paling lambat 24 jam sejak dikembalikan. Lewat dari itu muncul di lonceng dan Perlu Tindak Lanjut. Subbag Umum dan Administrator dapat mengubah jamnya.'],
    ['Apakah pekerjaan di prototipe tersimpan?', 'Ya, di browser ini saja, sampai Anda menekan Setel ulang data demo di Informasi Aplikasi. Tutorial memakai data latihan sendiri dan mengembalikan pekerjaan Anda setelah pelajaran ditutup.']
  ];
  V.tutorial = function () {
    var T = C.tut, done = T.selesai(), n = T.urut.length, k = T.urut.filter(function (id) { return done[id]; }).length, pct = n ? Math.round(k * 100 / n) : 0, a = C.ic('arrow', 'sm');
    function fl(x) { return '<div class="fl">' + x.join(a) + '</div>'; }
    var alur = '<div class="tl-flow">' +
      fl([C.badge('BD'), '<span class="who">PJ serahkan fisik, centang Serah</span>', C.badge('MV'), '<span class="who">Umum centang Terima lalu Sesuai</span>', C.badge('TV')]) +
      fl([C.badge('MV'), '<span class="who">Umum kembalikan dengan catatan</span>', C.badge('PP'), '<span class="who">PJ perbaiki, centang Serah lagi</span>', C.badge('MV')]) +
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
