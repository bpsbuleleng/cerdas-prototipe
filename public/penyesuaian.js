/* penyesuaian.js: penyesuaian template atas permintaan pengguna. Dimuat tepat setelah data.js, sebelum paket contoh dibuat.
   (1) 5 Des 2026: nama varian memakai "Uraian Akun" pada sheet xlsx (mis. HP menjadi Honor Petugas). HI ditulis Honor Inda atas
       permintaan pengguna (xlsx 18 Nov menulis Honor Mengajar). Kode singkat aslinya disimpan di kodeVarian.
   (2) 5 Des 2026: susunan PJ item mengikuti kolom PJ pada sheet akun masing-masing (berbeda tiap akun). Sheet 521213 HP belum punya
       kolom PJ di xlsx 18 Nov; isinya diambil dari xlsx terbaru yang ditunjukkan pengguna. Penyesuaian 23 Nov 2026 (KAK, SP3, dan
       Rekap Kuitansi BOS selalu dipegang PJ utama) tidak dipakai lagi; item berperan Katim kini dipegang PJ utama (seed.js).
   Hasilnya tercatat di CERDAS_PENYESUAIAN untuk ditampilkan di halaman Template. */
(function () {
  var D = window.CERDAS_DATA, out = [];
  var NAMA = { '521213 HI': 'Honor Inda' };
  var PERAN = { '521213 HP': ['UMUM', 'UMUM', 'UMUM', 'UMUM', 'KATIM', 'KATIM', 'KATIM', 'UMUM', 'PPK'] };
  D.templates.forEach(function (t) {
    t.kodeVarian = t.varian;
    if (NAMA[t.sheet]) t.nama = NAMA[t.sheet];
    t.varian = String(t.nama || t.varian).trim();
    var pr = PERAN[t.sheet];
    if (!pr || pr.length !== t.items.length) return;
    t.items.forEach(function (it, i) {
      if ((it.r || null) === pr[i]) return;
      out.push({ tpl: t.id, sheet: t.sheet, no: i + 1, item: String(it.t).trim(), dari: it.r || null, ke: pr[i] });
      it.r = pr[i]; it.r2 = null;
    });
  });
  window.CERDAS_PENYESUAIAN = out;
})();
