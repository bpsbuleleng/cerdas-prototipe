/* lessons4.js: pelajaran Subbag Umum: PDF gabungan, penyelesaian paket, arsip per akun, serta koreksi data */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  var X = '.dialog [data-dlg="close"]';
  T.daftar({
    id: 'gabung', judul: 'PDF gabungan, menyelesaikan paket, dan arsip per akun', peran: 'UMUM', menit: 7, kelompok: 'Subbag Umum',
    ringkas: 'Mengunggah PDF gabungan paket, mencetak checklist, menyelesaikan paket, lalu mengarsipkannya per akun.',
    penutup: 'Muara setiap paket adalah Arsip per Akun: selesai, punya PDF gabungan, dan tercatat lokasi berkas fisiknya. Rekap Excel per akun tersedia di sana.',
    siap: function () { T.reset('UMUM', '#/paket/p2'); T.ctx.p = 'p2'; },
    langkah: [
      S.info('Tombol tingkat paket', 'Di bagian atas halaman paket ada <b>Ubah paket</b>, <b>Unggah PDF gabungan</b>, <b>Cetak checklist</b>, <b>Tandai selesai</b>, <b>Batalkan</b>, dan <b>Hapus</b>. Tombol yang tampil bergantung pada peran Anda.', '.page-h'),
      S.klik('Unggah PDF gabungan', 'PJ menyerahkan dokumen fisik; Subbag Umum memindai dan menggabungkannya menjadi satu PDF. Klik <b>Unggah PDF gabungan</b>.', '[data-action="pdf-gab"]', { ok: S.dlg }),
      S.klik('Pilih berkas', 'Pada aplikasi sebenarnya Anda memilih PDF dari komputer. Di sini klik <b>Pakai contoh berkas</b>.', '[data-pg="contoh"]', { ok: ADA('[data-pg="simpan"]:not([disabled])') }),
      S.klik('Simpan', 'Klik <b>Simpan PDF gabungan</b>.', '[data-pg="simpan"]', { ok: function () { return S.tanpaDlg() && !!C.paket(T.ctx.p).pdfGabungan; } }),
      S.info('PDF gabungan tercatat', 'Nama berkas, ukuran, pengunggah, dan waktunya tampil di data paket. Unggahan berikutnya menggantikannya dan tercatat di riwayat.', '.meta'),
      S.klik('Cetak checklist', 'Klik <b>Cetak checklist</b> untuk lembar yang dapat ditempel pada berkas fisik.', '[data-action="cetak"]', { ok: S.dlg }),
      S.klik('Tutup', 'Klik tanda <b>X</b> untuk menutup.', X, { ok: S.tanpaDlg }),
      S.klik('Tandai selesai', 'Klik <b>Tandai selesai</b>.', '[data-action="paket-selesai"]', { ok: S.dlg }),
      S.info('Belum bisa selesai', 'Paket hanya dapat diselesaikan bila semua item <b>Terverifikasi</b> (centang Sesuai) atau <b>Tidak berlaku</b>. Daftar ini menunjukkan penghalangnya.', '.dialog .db'),
      S.klik('Tutup', 'Klik tanda <b>X</b> untuk menutup.', X, { ok: S.tanpaDlg }),
      S.klik('Siapkan latihan', 'Supaya Anda dapat mencoba menyelesaikan paket, tekan tombol <b>Verifikasi semua item</b> pada kartu ini. Ini hanya untuk latihan.', '.page-h', {
        tip: 'Tekan tombol Verifikasi semua item pada kartu ini.',
        aksi: { label: 'Verifikasi semua item', fn: function () {
          var p = C.paket(T.ctx.p);
          p.items.forEach(function (it) { if (it.status !== 'TB') { it.status = 'TV'; it.jenisPengajuan = null; it.tglSerah = it.tglSerah || C.todayISO(); it.tglTerima = it.tglTerima || C.todayISO(); it.diverifOleh = C.pejabat.UMUM; it.diverifPada = Date.now(); } });
          C.render();
        } },
        ok: function () { return C.paket(T.ctx.p).items.every(function (it) { return it.status === 'TV' || it.status === 'TB'; }); }
      }),
      S.klik('Tandai selesai', 'Sekarang klik <b>Tandai selesai</b>.', '[data-action="paket-selesai"]', { ok: function () { return C.paket(T.ctx.p).status === 'SELESAI'; } }),
      S.klik('Arsipkan', 'Paket yang selesai diarsipkan per akun. Klik <b>Arsipkan</b>.', '[data-action="arsipkan"]', { ok: ADA('#ar-lok') }),
      S.info('Lokasi arsip', 'Catat di mana berkas fisiknya disimpan. Sarannya memakai kode akun dan tahun, dan boleh diubah.', '#ar-lok'),
      S.klik('Konfirmasi', 'Klik <b>Arsipkan</b>.', '[data-dlg="ok"]', { ok: function () { return S.tanpaDlg() && !!C.paket(T.ctx.p).arsip; } }),
      S.nav('Arsip per Akun', 'Klik <b>Arsip per Akun</b> di menu.', '#/arsip'),
      S.info('Arsip per akun', 'Paket selesai dikelompokkan menurut akun. Setiap kelompok punya tombol <b>Rekap akun (Excel)</b>; tombol di kanan atas merekap semua arsip. Bila ada dokumen susulan, paket dapat dibuka kembali dan arsipnya ikut dibatalkan.', '.page-h')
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
