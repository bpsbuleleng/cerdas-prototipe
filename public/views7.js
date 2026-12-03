/* views7.js: Antrian Verifikasi (Umum) dan fungsi bantu antrian */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  /* tombol saring yang boleh dipilih lebih dari satu (cur: daftar nilai terpilih); "semua" menyala bila tidak ada yang dipilih.
     Unsur ketiga pada sebuah pilihan memberi garis pemisah di depannya (kelompok saringan lain). */
  V.chips = function (cur, opts, act) {
    return '<div class="row wrap" style="margin-bottom:12px" role="group" aria-label="Saring, boleh lebih dari satu">' + opts.map(function (o) {
      var on = o[0] === 'semua' ? !cur.length : cur.indexOf(o[0]) >= 0;
      return (o[2] ? '<span class="chip-sep" aria-hidden="true"></span>' : '') + '<button class="btn sm' + (on ? ' primary' : '') + '" data-action="' + act + '" data-val="' + o[0] + '" aria-pressed="' + on + '">' + (on && o[0] !== 'semua' ? C.ic('tick', 'sm') : '') + o[1] + '</button>';
    }).join('') + '</div>';
  };
  V.ab = function (act, label, cls, x) { return '<button class="btn sm ' + (cls || '') + '" data-action="' + act + '" data-p="' + x.p.id + '" data-i="' + x.it.id + '">' + label + '</button>'; };
  V.antrian = function () {
    var f = C.state.antrian, rows = [];
    C.visiblePaket().forEach(function (p) {
      if (p.status !== 'BERJALAN') return;
      p.items.forEach(function (it) { if (it.status === 'MV') rows.push({ p: p, it: it, umur: C.umurItem(p, it) }); });
    });
    var bar = V.spjBar('antrian', rows.map(function (x) { return x.p; }));
    rows = rows.filter(function (x) { return C.spjLolos('antrian', x.p); });
    var all = rows.length;
    rows = rows.filter(function (x) {
      return C.cocok(f, x.it.jenisPengajuan !== 'DOKUMEN' ? 'tb' : x.it.tglTerima ? 'sudah' : 'belum');
    }).sort(function (a, b) { return b.umur - a.umur; });
    var body = rows.length ? '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>Dokumen</th><th data-filter="PJ">PJ</th><th>Diserahkan</th><th data-filter="Keadaan">Keadaan</th><th class="num">Umur</th><th class="nosort">Centang dan aksi</th></tr></thead><tbody>' + rows.map(function (x) {
      var d = x.it.jenisPengajuan === 'DOKUMEN', ks = !d ? 'Pengajuan tidak berlaku' : x.it.tglTerima ? 'Diterima, menunggu verifikasi' : 'Diserahkan, menunggu diterima';
      var act = !d ? V.ab('a-setuju-tb', 'Setujui', 'ok', x) + V.ab('a-tolak-tb', 'Tolak', 'danger', x) : C.cekHTML(x.p, x.it, 'terima') + C.cekHTML(x.p, x.it, 'sesuai') + V.ab('a-kembalikan', 'Kembalikan', 'danger', x);
      return '<tr><td data-l="Dokumen"><a href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><b>' + E(C.short(x.it.nama)) + '</b></a><div class="xs muted mono">' + E(x.p.kode) + '</div></td><td data-l="PJ">' + E(C.nama(x.it.pj)) + '</td>' +
        '<td data-l="Diserahkan" class="nowrap" data-sort="' + (x.it.tglSerah || '') + '">' + (x.it.tglSerah ? C.fmtDate(x.it.tglSerah) : '-') + '</td><td data-l="Keadaan">' + ks + '</td><td data-l="Umur" class="num ' + (x.umur >= 3 ? 'bad-t' : '') + '">' + x.umur + ' hr</td><td data-l="Aksi"><div class="row wrap" style="gap:4px">' + act + '</div></td></tr>';
    }).join('') + '</tbody></table></div>' : C.empty('inbox', 'Antrian kosong', 'Tidak ada item yang menunggu pada pilihan ini.');
    return '<div class="page-h"><div><h2>Antrian Verifikasi</h2><p class="sub">' + all + ' item menunggu Subbag Umum. Terima dokumen fisik lalu centang <b>Terima</b>; setelah diperiksa centang <b>Sesuai</b>. Urut dari yang paling lama.</p></div></div>' + bar +
      V.chips(f, [['semua', 'Semua'], ['belum', 'Menunggu diterima'], ['sudah', 'Sudah diterima'], ['tb', 'Pengajuan tidak berlaku']], 'antrian') + body;
  };
})();
