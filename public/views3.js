/* views3.js: Beranda (dashboard) gabungan */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  function d(v) { return v == null ? '-' : String(v).replace('.', ','); }
  V.dashKanan = function (list) {
    var tin = C.tindak(list), top = tin.slice(0, 6);
    var tinHTML = top.length ? top.map(function (x) {
      return '<a class="trow" href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><div class="grow"><div class="ellipsis"><b>' + E(C.short(x.it.nama)) + '</b></div><div class="xs muted ellipsis">' + E(x.p.kode) + ' &middot; ' + E(C.nama(x.it.pj)) +
        '</div></div>' + C.badge(x.it.status) + '<span class="nowrap bad-t xs">' + E(x.label) + '</span></a>';
    }).join('') : C.empty('check', 'Tidak ada yang tertahan', 'Semua item masih dalam tenggat.');
    var byTim = {};
    list.forEach(function (x) { (byTim[x.p.tim] = byTim[x.p.tim] || []).push(x); });
    var lp = Object.keys(byTim).map(function (k) { return { n: C.timShort(C.timById(k).nama), l: C.lamaProses(byTim[k]), c: byTim[k].length }; })
      .sort(function (a, b) { return b.c - a.c; }).slice(0, 6);
    var lama = '<section class="panel" style="margin-top:16px"><div class="panel-h"><h3 style="font-size:16px;line-height:24px">Lama proses (rata-rata hari)</h3></div><div class="tblwrap" style="border:0"><table class="tbl"><thead><tr><th>Tim</th>' +
      '<th class="num" title="Dari paket dibuat sampai diserahkan">Di bidang</th><th class="num" title="Dari diserahkan sampai diterima Umum">Diterima</th><th class="num" title="Dari diterima sampai diverifikasi">Verifikasi</th></tr></thead><tbody>' +
      lp.map(function (r) { return '<tr><td class="ellipsis" style="max-width:150px">' + E(r.n) + '</td><td class="num">' + d(r.l.serah) + '</td><td class="num">' + d(r.l.terima) + '</td><td class="num">' + d(r.l.verif) + '</td></tr>'; }).join('') +
      '</tbody></table></div></section>';
    return '<section class="panel"><div class="panel-h"><h3 style="font-size:16px;line-height:24px">Perlu tindak lanjut</h3><span class="tag ' + (tin.length ? 'bad' : 'ok') + '">' + tin.length + ' item</span></div><div>' + tinHTML + '</div>' +
      (tin.length > 6 ? '<div class="panel-b" style="border-top:1px solid var(--kertas-200)"><a href="#/tindak-lanjut">Lihat semua ' + tin.length + ' item</a></div>' : '') + '</section>' + lama;
  };
  V.beranda = function () {
    var list = C.flatItems(C.fHal('dash')), items = list.map(function (x) { return x.it; }), c = C.count(items), pk = {}, ak = {};
    list.forEach(function (x) { pk[x.p.id] = 1; ak[x.p.akun] = 1; });
    var r = C.role();
    var note = r === 'PJ' ? '<div class="note info" style="margin-bottom:16px">Menampilkan paket dalam lingkup Anda: paket yang Anda pimpin, paket timnya, dan paket yang memuat item Anda.</div>'
      : r === 'ADMIN' ? '<div class="note info" style="margin-bottom:16px">Peran Administrator melihat angka agregat. Isi dokumen tidak dapat dibuka.</div>' : '';
    return '<div class="page-h"><div><h2>Beranda</h2><p class="sub">' + Object.keys(pk).length + ' paket &middot; ' + Object.keys(ak).length + ' akun &middot; ' + c.total + ' item &middot; Tahun anggaran ' + C.YEAR + '</p></div>' +
      '<button class="btn" data-action="ekspor-csv">' + C.ic('download', 'sm') + 'Ekspor CSV</button></div>' + note + V.filterBar() + V.dashKpi(c, items) +
      '<div class="two">' + V.dashProgres(list) + '<div>' + V.dashKanan(list) + '</div></div>';
  };
})();
