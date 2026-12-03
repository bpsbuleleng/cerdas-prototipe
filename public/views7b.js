/* views7b.js: Laporan dan Ekspor (CSV sungguhan) dan hasil pencarian */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  /* kind 'filter': mengikuti filter Beranda; selain itu mengikuti Filter SPJ halaman Laporan */
  C.exportCSV = function (kind) {
    var rows, f = kind === 'filter' ? C.filters : { spj: C.spjSel('laporan') };
    if (kind === 'paket') {
      rows = [['Kode paket', 'Kode SAKTI', 'Akun', 'Nama akun', 'Varian', 'Tim', 'PJ utama', 'Tanggal transaksi', 'Status paket', 'Item', 'Terverifikasi', 'Kelengkapan (%)']];
      C.visiblePaket().filter(function (p) { return C.matchPaket(p, f); }).forEach(function (p) {
        var c = C.count(p.items), t = C.tplById(p.tplId);
        rows.push([p.kode, C.kodeLengkap(p), p.akun, t.akun, t.varian, C.timShort(C.timById(p.tim).nama), C.nama(p.pjUtama), p.tanggal, p.status, c.total, c.TV, c.pct]);
      });
    } else if (kind === 'tim') {
      rows = [['Tim', 'Item', 'Terverifikasi', 'Menunggu verifikasi', 'Perlu perbaikan', 'Belum disampaikan', 'Tidak berlaku', 'Kelengkapan (%)']];
      C.groupBy(C.flatItems(f), function (x) { return x.p.tim; }, function (x) { return C.timShort(C.timById(x.p.tim).nama); }).forEach(function (g) {
        rows.push([g.name, g.c.total, g.c.TV, g.c.MV, g.c.PP, g.c.BD, g.c.TB, g.c.pct]);
      });
    } else {
      rows = [['Kode paket', 'No', 'Dokumen', 'PJ', 'Status', 'TGL DISERAHKAN KE UMUM', 'TGL DITERIMA', 'Umur (hari)']];
      C.flatItems(f).forEach(function (x) {
        rows.push([x.p.kode, x.it.urut, x.it.nama, C.nama(x.it.pj), C.STATUS[x.it.status].short, x.it.tglSerah || '', x.it.tglTerima || '', C.umurItem(x.p, x.it)]);
      });
    }
    C.csv('cerdas-' + kind + '-' + C.todayISO() + '.csv', rows);
    C.toast('Berkas CSV dibuat (' + (rows.length - 1) + ' baris).', 'ok');
  };
  V.laporan = function () {
    var rep = [['paket', 'Rekap paket', 'Satu baris per paket: kode, akun, tim, PJ utama, progres.'], ['item', 'Rekap item', 'Satu baris per item: status, PJ, TGL DISERAHKAN KE UMUM, TGL DITERIMA, umur.'],
      ['tim', 'Progres per tim', 'Jumlah item per status untuk setiap tim (bidang).']];
    return '<div class="page-h"><div><h2>Laporan dan Ekspor</h2><p class="sub">Pada prototipe ekspor berbentuk CSV yang dapat dibuka di Excel. Aplikasi sebenarnya menghasilkan berkas Excel dan PDF.</p></div></div><div class="panel">' +
      rep.map(function (r) {
        return '<div class="row between wrap" style="padding:16px;border-bottom:1px solid var(--kertas-200)"><div><b>' + r[1] + '</b><div class="muted sm">' + r[2] + '</div></div><button class="btn" data-action="lap-csv" data-k="' + r[0] + '">' + C.ic('download', 'sm') + 'Unduh CSV</button></div>';
      }).join('') + '<div class="row between wrap" style="padding:16px"><div><b>Ringkasan progres (PDF)</b><div class="muted sm">Ringkasan satu halaman untuk pimpinan. Simulasi pada prototipe.</div></div>' +
      '<button class="btn" data-action="sim" data-what="Ringkasan PDF">' + C.ic('download', 'sm') + 'Unduh PDF</button></div></div>';
  };
  V.cari = function (q) {
    var s = String(q || '').toLowerCase().trim();
    if (!s) return '<div class="page-h"><h2>Pencarian</h2></div>' + C.empty('search', 'Ketik kata kunci', 'Cari kode paket, kegiatan, akun, atau nama dokumen.');
    var pk = C.visiblePaket().filter(function (p) { return (p.kode + ' ' + p.keg + ' ' + p.akun + ' ' + C.tplById(p.tplId).akun).toLowerCase().indexOf(s) >= 0; });
    var it = [];
    C.visiblePaket().forEach(function (p) { p.items.forEach(function (i) { if ((i.nama + ' ' + i.nomor).toLowerCase().indexOf(s) >= 0) it.push({ p: p, it: i }); }); });
    /* kata kunci baru memulai Filter SPJ dari kosong */
    if (C.state.cariQ !== s) { C.state.cariQ = s; C.state.spj.cari = []; }
    var bar = pk.length || it.length ? V.spjBar('cari', pk.concat(it.map(function (x) { return x.p; }))) : '';
    pk = pk.filter(function (p) { return C.spjLolos('cari', p); });
    it = it.filter(function (x) { return C.spjLolos('cari', x.p); });
    var h1 = pk.length ? '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Kode paket</th><th>Kegiatan</th><th>Akun</th><th>Status</th></tr></thead><tbody>' + pk.slice(0, 20).map(function (p) {
      return '<tr class="click" data-href="#/paket/' + p.id + '"><td data-l="Kode paket"><span class="mono">' + E(p.kode) + '</span></td><td data-l="Kegiatan">' + E(p.keg) + '</td><td data-l="Akun"><b class="mono">' + p.akun + '</b> ' + E(C.tplById(p.tplId).akun) + '</td><td data-l="Status">' + C.statusPaket(p) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada paket yang cocok.</p>';
    var h2 = it.length ? '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Dokumen</th><th>Paket</th><th>PJ</th><th>Status</th></tr></thead><tbody>' + it.slice(0, 20).map(function (x) {
      return '<tr class="click" data-href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><td data-l="Dokumen"><b>' + E(C.short(x.it.nama)) + '</b></td><td data-l="Paket"><span class="mono">' + E(x.p.kode) + '</span></td><td data-l="PJ">' + E(C.nama(x.it.pj)) + '</td><td data-l="Status" data-sort="' + C.STATUS_URUT[x.it.status] + '">' + C.badge(x.it.status) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada dokumen yang cocok.</p>';
    return '<div class="page-h"><div><h2>Hasil pencarian</h2><p class="sub">Kata kunci: &ldquo;' + E(q) + '&rdquo;</p></div></div>' + bar + '<h4 style="margin:0 0 8px">Paket (' + pk.length + ')</h4>' + h1 + '<h4 style="margin:24px 0 8px">Dokumen (' + it.length + ')</h4>' + h2;
  };
})();
