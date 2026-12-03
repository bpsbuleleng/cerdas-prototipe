/* penyesuaian.js: penyesuaian template atas permintaan pengguna (23 Nov 2026). Dimuat tepat setelah data.js, sebelum paket contoh
   dibuat. Item KAK, SP3, dan Rekap Kuitansi BOS diurus PJ (PJ utama paket), jadi peran penugasannya dikosongkan (r = null
   berarti PJ utama). Daftar lengkapnya ada di ../PENYESUAIAN-PERAN-PJ.md. Hasilnya tercatat di CERDAS_PENYESUAIAN untuk
   ditampilkan di halaman Template. */
(function () {
  var D = window.CERDAS_DATA, out = [];
  var POLA = [/^KAK\b/i, /^SP3\b/i, /^Rekap Kuitansi BOS\b/i];
  D.templates.forEach(function (t) {
    t.items.forEach(function (it, i) {
      var nama = String(it.t).trim();
      if (!POLA.some(function (re) { return re.test(nama); })) return;
      if (!it.r && !it.r2) return;
      out.push({ tpl: t.id, sheet: t.sheet, no: i + 1, item: nama, dari: it.r, dari2: it.r2 || null });
      it.r = null; it.r2 = null;
    });
  });
  window.CERDAS_PENYESUAIAN = out;
})();
