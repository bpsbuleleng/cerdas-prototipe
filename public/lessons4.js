/* lessons4.js: pelajaran Subbag Umum: gabung PDF dan penyelesaian paket, serta koreksi data */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  var X = '.dialog [data-dlg="close"]';
  T.daftar({
    id: 'gabung', judul: 'Gabung PDF, cetak checklist, dan menyelesaikan paket', peran: 'UMUM', menit: 7, kelompok: 'Subbag Umum',
    ringkas: 'Menggabungkan semua PDF paket, mencetak lembar checklist, lalu menyelesaikan atau membuka kembali paket.',
    penutup: 'Gabung PDF dapat dijalankan kapan saja. Paket yang selesai hanya dapat dibaca sampai dibuka kembali.',
    siap: function () { T.reset('UMUM', '#/paket/p2'); T.ctx.p = 'p2'; },
    langkah: [
      S.info('Tombol tingkat paket', 'Di bagian atas halaman paket ada <b>Gabung PDF</b>, <b>Cetak checklist</b>, <b>Tandai selesai</b>, dan <b>Batalkan</b>. Tombol yang tampil bergantung pada peran Anda.', '.page-h'),
      S.klik('Gabung PDF', 'Klik <b>Gabung PDF</b>. Semua PDF dalam paket dapat digabung menjadi satu berkas kapan pun dibutuhkan.', '[data-action="gabung"]', { ok: S.dlg }),
      S.info('Opsi gabungan', 'Berkas gabungan memuat sampul, daftar isi dengan SHA-256 tiap berkas asli, bookmark per item, dan halaman keterangan untuk item yang tidak punya PDF.', '.dialog .db'),
      S.klik('Buat berkas gabungan', 'Klik <b>Buat berkas gabungan</b>. Pada aplikasi sebenarnya proses ini berjalan di latar belakang dengan indikator kemajuan.', '[data-g="mulai"]', { ok: ADA('[data-g="unduh"]') }),
      S.info('Hasil gabungan', 'Tampil nama berkas, jumlah halaman, ukuran, SHA-256, dan masa berlaku unduhan (24 jam). Di prototipe berkasnya tidak benar-benar dibuat.', '.dialog .db'),
      S.klik('Tutup', 'Klik tanda <b>X</b> untuk menutup.', X, { ok: S.tanpaDlg }),
      S.klik('Cetak checklist', 'Klik <b>Cetak checklist</b> untuk lembar yang dapat dicetak dan ditandatangani.', '[data-action="cetak"]', { ok: S.dlg }),
      S.klik('Tutup', 'Klik tanda <b>X</b> untuk menutup.', X, { ok: S.tanpaDlg }),
      S.klik('Tandai selesai', 'Klik <b>Tandai selesai</b>.', '[data-action="paket-selesai"]', { ok: S.dlg }),
      S.info('Belum bisa selesai', 'Paket hanya dapat diselesaikan bila semua item <b>Terverifikasi</b> atau <b>Tidak berlaku</b>. Daftar ini menunjukkan penghalangnya.', '.dialog .db'),
      S.klik('Tutup', 'Klik tanda <b>X</b> untuk menutup.', X, { ok: S.tanpaDlg }),
      S.klik('Siapkan latihan', 'Supaya Anda dapat mencoba menyelesaikan paket, tekan tombol <b>Verifikasi semua item</b> pada kartu ini. Ini hanya untuk latihan.', '.page-h', {
        tip: 'Tekan tombol Verifikasi semua item pada kartu ini.',
        aksi: { label: 'Verifikasi semua item', fn: function () {
          var p = C.paket(T.ctx.p);
          p.items.forEach(function (it) { if (it.status !== 'TB') { it.status = 'TV'; it.tglSerah = it.tglSerah || C.todayISO(); it.tglTerima = it.tglTerima || C.todayISO(); it.diverifOleh = C.pejabat.UMUM; it.diverifPada = Date.now(); } });
          C.render();
        } },
        ok: function () { return C.paket(T.ctx.p).items.every(function (it) { return it.status === 'TV' || it.status === 'TB'; }); }
      }),
      S.klik('Tandai selesai', 'Sekarang klik <b>Tandai selesai</b>.', '[data-action="paket-selesai"]', { ok: function () { return C.paket(T.ctx.p).status === 'SELESAI'; } }),
      S.info('Paket selesai', 'Setelah selesai, semua item hanya dapat dibaca. Subbag Umum masih dapat <b>Buka kembali paket</b> dengan alasan bila ada dokumen susulan.', '.page-h'),
      S.klik('Buka kembali paket', 'Klik <b>Buka kembali paket</b>.', '[data-action="paket-buka"]', { ok: ADA('#rs-t') }),
      S.isi('Alasan', 'Alasan wajib diisi dan tercatat.', '#rs-t', 'Ada dokumen susulan.'),
      S.klik('Buka kembali', 'Klik <b>Buka kembali</b>.', '[data-dlg="ok"]', { ok: function () { return S.tanpaDlg() && C.paket(T.ctx.p).status === 'BERJALAN'; } })
    ]
  });
  T.daftar({
    id: 'koreksi', judul: 'Koreksi tanggal, ganti PJ, dan buka kembali item', peran: 'UMUM', menit: 5, kelompok: 'Subbag Umum',
    ringkas: 'Memperbaiki data pada item yang sudah berjalan. Semua perubahan tercatat beserta alasannya.',
    penutup: 'Semua perubahan tadi tercatat di riwayat item: siapa, kapan, dan alasannya.',
    siap: function () {
      T.reset('UMUM', '#/beranda');
      var tg = null;
      C.db.paket.forEach(function (p) { p.items.forEach(function (it) { if (!tg && p.status === 'BERJALAN' && it.status === 'TV' && it.tglSerah && it.tglTerima) tg = { p: p, it: it }; }); });
      if (!tg) return;
      T.ctx.p = tg.p.id; T.ctx.i = tg.it.id;
      T.ke('#/paket/' + tg.p.id + '?item=' + tg.it.id);
    },
    langkah: [
      S.info('Perbaikan setelah verifikasi', 'Subbag Umum dapat memperbaiki data pada item yang sudah berjalan. Setiap perubahan tercatat di riwayat dengan alasan.', '.ipanel'),
      S.klik('Koreksi tanggal', 'Salah ketik tanggal? Klik <b>Koreksi tanggal</b>.', '.ipanel [data-action="a-koreksi"]', { ok: ADA('#kr-a') }),
      S.isi('Alasan koreksi', 'Alasan wajib diisi. Tanggal tetap tidak boleh mendatang, dan TGL DITERIMA tidak boleh lebih awal dari TGL DISERAHKAN.', '#kr-a', 'Salah ketik tanggal.'),
      S.klik('Simpan koreksi', 'Klik <b>Simpan koreksi</b>.', '[data-dlg="ok"]', { ok: S.tanpaDlg }),
      S.klik('Ganti PJ', 'PJ item dapat diganti, misalnya bila pegawai pindah tugas. Klik <b>Ganti</b> pada baris PJ.', '.ipanel [data-action="a-ganti-pj"]', { ok: ADA('#gp-u') }),
      S.pilih('Pilih PJ baru', 'Pilih PJ pengganti.', '#gp-u', function () { var s = document.getElementById('gp-u'); return s && s.options[1] ? s.options[1].value : ''; }, { contoh: false }),
      S.klik('Ganti PJ', 'Klik <b>Ganti PJ</b>.', '[data-dlg="ok"]', { ok: S.tanpaDlg }),
      S.klik('Buka kembali item', 'Bila hasil verifikasi perlu ditinjau ulang, klik <b>Buka kembali</b>. Item kembali menjadi Perlu perbaikan.', '.ipanel [data-action="a-buka"]', { ok: ADA('#rs-t') }),
      S.isi('Alasan', 'Tulis alasan membuka kembali.', '#rs-t', 'Perlu dicek ulang.'),
      S.klik('Buka kembali', 'Klik <b>Buka kembali</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'PP'; } })
    ]
  });
})();
