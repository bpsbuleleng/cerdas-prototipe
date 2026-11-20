/* lessons2.js: pelajaran Bidang teknis (PJ): berkas bermasalah dan perbaikan */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  function ambil(el) { T.ctx.p = el.getAttribute('data-p'); T.ctx.i = el.getAttribute('data-i'); }
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  var SMP = function (id) { return '[data-u="sample"][data-id="' + id + '"]'; };
  var KEMBALI = function () { return S.klik('Pilih berkas lain', 'Klik <b>Pilih berkas lain</b>.', '[data-u="back"]', { ok: ADA('[data-u="sample"]') }); };
  T.daftar({
    id: 'berkas', judul: 'Berkas bermasalah: ditolak atau diperingatkan', peran: 'PJ', menit: 5, kelompok: 'Bidang teknis (PJ)', mulai: '#/tugas',
    ringkas: 'Coba berkas berpassword, foto, terlalu besar, dan bertanda tangan elektronik, lalu lihat tanggapan CERDAS.',
    penutup: 'CERDAS menolak berkas yang kelak tidak dapat digabung, dan memberi peringatan untuk yang diterima dengan syarat.',
    langkah: [
      S.klik('Buka dialog unggah', 'Klik <b>Unggah dan serahkan</b> pada baris pertama.', '[data-action="a-unggah"]', { ok: S.dlg }),
      S.klik('Berkas berpassword', 'Klik contoh <b>laporan-dilindungi-password.pdf</b>.', SMP('s4'), { ok: ADA('[data-u="back"]') }),
      S.info('Ditolak', 'PDF yang butuh password untuk dibuka <b>ditolak</b> karena tidak dapat digabung dengan berkas lain. Tidak ada tombol Lanjut. Mintalah PDF tanpa password.', '.dialog .db'),
      KEMBALI(),
      S.klik('Foto, bukan PDF', 'Sekarang klik contoh <b>foto-lokasi.jpg</b>.', SMP('s6'), { ok: ADA('[data-u="back"]') }),
      S.info('Ditolak', 'Isi berkas bukan PDF, jadi ditolak. Pada aplikasi sebenarnya, foto dapat diubah menjadi PDF di tahap lanjutan.', '.dialog .db'),
      KEMBALI(),
      S.klik('Terlalu besar', 'Klik contoh <b>rekap-besar.pdf</b>.', SMP('s7'), { ok: ADA('[data-u="back"]') }),
      S.info('Ditolak', 'Ukuran melebihi batas 20 MB. Batas ini dapat diatur Administrator.', '.dialog .db'),
      KEMBALI(),
      S.klik('Bertanda tangan elektronik', 'Klik contoh <b>sp2d-bertanda-tangan-elektronik.pdf</b>.', SMP('s3'), { ok: ADA('[data-u="next"]') }),
      S.info('Diterima dengan peringatan', 'Berkas bertanda tangan elektronik disimpan apa adanya, tanpa kompresi. Tanda tangannya tidak lagi sah pada berkas gabungan, jadi manifes menandainya dan menyebut berkas asli.', '.dialog .db'),
      S.klik('Tutup dialog', 'Berkas ini tidak kita serahkan. Klik tanda <b>X</b> untuk menutup.', '.dialog [data-dlg="close"]', { ok: S.tanpaDlg })
    ]
  });
  T.daftar({
    id: 'perbaikan', judul: 'Dokumen dikembalikan: perbaiki dan serahkan ulang', peran: 'PJ', menit: 4, kelompok: 'Bidang teknis (PJ)', mulai: '#/tugas',
    ringkas: 'Baca catatan Subbag Umum, unggah versi baru, dan serahkan kembali.',
    penutup: 'Penyerahan ulang membuka siklus baru. Versi dan tanggal lama tetap tersimpan di riwayat.',
    langkah: [
      S.info('Dokumen yang dikembalikan', 'Baris berstatus <b>Perlu perbaikan</b> memuat catatan dari Subbag Umum di kolom Catatan. Perbaiki sesuai catatan itu.', S.pertama('tbody tr', function (tr) { return /Perlu perbaikan/.test(tr.textContent); })),
      S.klik('Perbaiki dan serahkan', 'Klik <b>Perbaiki dan serahkan</b> pada dokumen itu.', S.pertama('[data-action="a-unggah"]', function (b) { return /Perbaiki/.test(b.textContent); }), { ok: S.dlg, pas: ambil }),
      S.klik('Pilih versi baru', 'Klik contoh <b>kuitansi-2-halaman.pdf</b> sebagai versi baru.', SMP('s1'), { ok: ADA('[data-u="next"]') }),
      S.klik('Lanjut', 'Klik <b>Lanjut</b>.', '[data-u="next"]', { ok: ADA('input[name="profil"]') }),
      S.klik('Lanjut lagi', 'Klik <b>Lanjut</b>.', '[data-u="next"]', { ok: ADA('#u-tg') }),
      S.info('Catatan perbaikan', 'Anda dapat menulis apa yang sudah diperbaiki. Catatan ini ikut tercatat di riwayat.', '#u-ct'),
      S.klik('Simpan dan serahkan', 'Klik <b>Simpan dan serahkan</b>.', '[data-u="simpan"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'MV' && it.siklus >= 2; } }),
      S.info('Siklus baru', 'Item kembali <b>Menunggu verifikasi</b>. Penyerahan ulang membuka siklus serah-terima baru; tanggal serah dan terima yang lama tetap ada di riwayat.')
    ]
  });
})();
