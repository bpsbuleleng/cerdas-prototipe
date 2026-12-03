/* lessons2.js: pelajaran Bidang teknis (PJ): dokumen dikembalikan, perbaiki, lalu centang Serah lagi. Pelajaran "Berkas
   bermasalah" dihapus 23 Nov 2026 karena PJ tidak lagi mengunggah PDF. */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  function ambilCek(el) { var i = el && el.querySelector('input'); if (i) { T.ctx.p = i.getAttribute('data-p'); T.ctx.i = i.getAttribute('data-i'); } }
  T.daftar({
    id: 'perbaikan', judul: 'Dokumen dikembalikan: perbaiki dan serahkan ulang', peran: 'PJ', menit: 3, kelompok: 'Bidang teknis (PJ)', mulai: '#/tugas',
    ringkas: 'Baca catatan Subbag Umum, perbaiki dokumen fisiknya, lalu centang Serah lagi sebelum tenggat.',
    penutup: 'Penyerahan ulang membuka siklus baru. Tanggal serah dan terima yang lama tetap tersimpan di riwayat.',
    langkah: [
      S.info('Dokumen yang dikembalikan', 'Baris berstatus <b>Perlu perbaikan</b> memuat catatan dari Subbag Umum di kolom Catatan. Kolom <b>Tenggat</b> menunjukkan sisa waktu: bawaannya 24 jam sejak dikembalikan.', S.pertama('#page tbody tr', function (tr) { return /Perlu perbaikan/.test(tr.textContent); })),
      S.klik('Centang Serah lagi', 'Setelah dokumen diperbaiki dan diserahkan kembali, centang <b>Serah</b> pada baris itu.', S.pertama('#page label.cl-chk', function (x) {
        var i = x.querySelector('input'), tr = x.closest('tr');
        return i.getAttribute('data-k') === 'serah' && !i.disabled && !i.checked && !!tr && /Perlu perbaikan/.test(tr.textContent);
      }), { pas: ambilCek, ok: function () { var it = S.item(); return !!it && it.status === 'MV' && it.siklus >= 2; } }),
      S.info('Siklus baru', 'Item kembali <b>Menunggu verifikasi</b>. Penyerahan ulang membuka siklus serah-terima baru; tanggal serah dan terima yang lama tetap ada di riwayat. Untuk menulis catatan perbaikan atau tanggal mundur, buka item lalu pakai <b>Catat penyerahan ulang</b>.')
    ]
  });
})();
