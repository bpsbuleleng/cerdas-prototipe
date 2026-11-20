/* views7a.js: Tugas Saya (PJ) dan Perlu Tindak Lanjut */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.tugas = function () {
    var f = C.state.tugas, me = C.session.userId, rows = [];
    C.visiblePaket().forEach(function (p) {
      if (p.status !== 'BERJALAN') return;
      p.items.forEach(function (it) { if (it.pj === me) rows.push({ p: p, it: it, umur: C.umurItem(p, it) }); });
    });
    var perlu = rows.filter(function (x) { return x.it.status === 'BD' || x.it.status === 'PP'; });
    var show = f === 'perlu' ? perlu : f === 'umum' ? rows.filter(function (x) { return x.it.status === 'MV'; }) : rows;
    show = show.slice().sort(function (a, b) { return b.umur - a.umur; });
    var body = show.length ? '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Dokumen</th><th>Paket</th><th>Status</th><th class="num">Umur</th><th>Catatan</th><th class="nosort">Aksi</th></tr></thead><tbody>' + show.map(function (x) {
      var can = C.can('unggah', x.p, x.it);
      return '<tr><td data-l="Dokumen"><a href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><b>' + E(C.short(x.it.nama)) + '</b></a><div class="xs muted">' + C.peranTag(x.it) + '</div></td>' +
        '<td data-l="Paket"><span class="mono">' + E(x.p.kode) + '</span><div class="xs muted">' + E(x.p.keg) + '</div></td><td data-l="Status" data-sort="' + C.STATUS_URUT[x.it.status] + '">' + C.badge(x.it.status) + '</td>' +
        '<td data-l="Umur" class="num ' + (x.umur >= 7 ? 'bad-t' : '') + '">' + x.umur + ' hr</td><td data-l="Catatan" class="sm">' + (x.it.status === 'PP' ? '<span style="color:var(--pp-fg)">' + E(x.it.catatanVerif) + '</span>' : '<span class="muted">-</span>') + '</td>' +
        '<td data-l="Aksi">' + (can ? V.ab('a-unggah', x.it.wajibPdf ? (x.it.status === 'PP' ? 'Perbaiki dan serahkan' : 'Unggah dan serahkan') : 'Serahkan', 'primary', x) : '<a class="btn sm" href="#/paket/' + x.p.id + '?item=' + x.it.id + '">Buka</a>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : C.empty('check', 'Tidak ada tugas', 'Tidak ada item pada pilihan ini.');
    return '<div class="page-h"><div><h2>Tugas Saya</h2><p class="sub">' + perlu.length + ' item menunggu tindakan Anda sebagai PJ.</p></div></div>' +
      V.chips(f, [['perlu', 'Perlu tindakan'], ['umum', 'Menunggu Umum'], ['semua', 'Semua']], 'tugas') + body;
  };
  V.tindak = function () {
    var list = C.tindak(C.flatItems({ periode: 'all', akun: 'all', tim: 'all', pj: 'all', status: 'all' })), S = C.SET;
    var body = list.length ? '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>Dokumen</th><th>Paket</th><th data-filter="PJ">PJ</th><th>Status</th><th class="num">Umur</th></tr></thead><tbody>' + list.map(function (x) {
      return '<tr class="click" data-href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><td data-l="Dokumen"><b>' + E(C.short(x.it.nama)) + '</b></td><td data-l="Paket"><span class="mono">' + E(x.p.kode) + '</span><div class="xs muted">' + E(C.timShort(C.timById(x.p.tim).nama)) + '</div></td>' +
        '<td data-l="PJ">' + E(C.nama(x.it.pj)) + '</td><td data-l="Status" data-sort="' + C.STATUS_URUT[x.it.status] + '">' + C.badge(x.it.status) + '</td><td data-l="Umur" class="num ' + (x.umur >= 14 ? 'bad-t' : '') + '">' + x.umur + ' hr</td></tr>';
    }).join('') + '</tbody></table></div>' : C.empty('check', 'Tidak ada yang tertahan', 'Semua item masih dalam batas umur.');
    return '<div class="page-h"><div><h2>Perlu Tindak Lanjut</h2><p class="sub">Ambang umur (dapat diatur admin): menunggu diterima ' + S.hariBelumTerima + ' hari, menunggu verifikasi ' + S.hariMV + ' hari, perlu perbaikan ' + S.hariPP + ' hari, belum disampaikan ' + S.hariBD + ' hari.</p></div></div>' + body;
  };
})();
