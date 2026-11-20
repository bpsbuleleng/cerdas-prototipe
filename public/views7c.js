/* views7c.js: halaman admin Template (data xlsx sungguhan) dan Pengguna */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.templateList = function () {
    var T = window.CERDAS_DATA.templates, n = T.reduce(function (a, t) { return a + t.items.length; }, 0);
    var rows = T.map(function (t) {
      var k = t.items.filter(function (i) { return i.k; }).length, f = t.items.filter(function (i) { return i.f; }).length;
      return '<tr class="click" data-href="#/template/' + t.id + '"><td data-l="Akun"><b class="mono">' + t.kode + '</b> ' + E(t.akun) + '</td><td data-l="Varian">' + E(t.varian) + '</td><td data-l="Sheet xlsx" class="mono sm">' + E(t.sheet) + '</td>' +
        '<td data-l="Item" class="num">' + t.items.length + '</td><td data-l="Bersyarat" class="num">' + k + '</td><td data-l="Cukup fisik" class="num">' + f + '</td><td data-l="Versi"><span class="tag ok">v1 AKTIF</span></td></tr>';
    }).join('');
    return '<div class="page-h"><div><h2>Template kelengkapan</h2><p class="sub">' + T.length + ' template, ' + n + ' item. Data awal dari Ceklist Kelengkapan SPJ.xlsx dan dapat diubah admin.</p></div><div class="row wrap">' +
      '<button class="btn" data-action="sim" data-what="Impor ulang xlsx">' + C.ic('upload', 'sm') + 'Impor ulang dari xlsx</button></div></div><div class="tblwrap"><table class="tbl rt"><thead><tr><th>Akun</th><th>Varian</th><th>Sheet xlsx</th><th class="num">Item</th><th class="num">Bersyarat</th><th class="num">Cukup fisik</th><th>Versi</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  };
  V.templateDetail = function (id) {
    var t = C.tplById(id);
    if (!t) return C.empty('search', 'Template tidak ditemukan', '', '<a class="btn" href="#/template">Kembali</a>');
    var rows = t.items.map(function (i, x) {
      return '<tr><td data-l="No" class="muted nowrap">' + C.ic('menu', 'sm') + ' ' + (x + 1) + '</td><td data-l="Dokumen">' + E(i.t) + '</td><td data-l="Peran PJ" data-v="' + E((i.r ? C.PERAN[i.r] : 'PJ utama') + (i.r2 ? '|' + C.PERAN[i.r2] : '')) + '">' + (i.r ?'<span class="tag">' + E(C.PERAN[i.r]) + '</span>' : '<span class="muted">PJ utama</span>') + (i.r2 ? ' <span class="tag">+ ' + E(C.PERAN[i.r2]) + '</span>' : '') +
        '</td><td data-l="Tanda">' + (i.k ? '<span class="tag warn" title="' + E(i.kt) + '">Bersyarat</span> ' : '') + (i.f ? '<span class="tag">Cukup fisik</span> ' : '') + (i.l ? '<span class="tag">' + i.l + ' lembar</span>' : '') + '</td></tr>';
    }).join('');
    return '<div class="crumb"><a href="#/template">Template</a>' + C.ic('chev-r', 'sm') + '<span class="mono">' + E(t.sheet) + '</span></div><div class="page-h"><div><h2>' + E(t.akun) + ' &middot; ' + E(t.varian) + '</h2><p class="sub"><span class="mono">' + t.kode +
      '</span> &middot; ' + t.items.length + ' item &middot; versi 1 aktif</p></div><div class="row wrap"><button class="btn" data-action="sim" data-what="Buat versi baru">Buat versi baru</button><button class="btn" data-action="sim" data-what="Tambah item">' + C.ic('plus', 'sm') + 'Tambah item</button></div></div>' +
      '<div class="note info" style="margin-bottom:12px">Template yang sudah dipakai paket tidak disunting langsung: perubahan menjadi versi baru dan paket lama tidak berubah (Bagian 10.4). Pada prototipe, penyuntingan hanya disimulasikan.</div>' +
      '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>Urutan</th><th>Kelengkapan</th><th data-filter="Peran PJ">Peran PJ</th><th>Tanda</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  };
  V.pengguna = function () {
    var rows = C.users.map(function (u) {
      var tim = C.timList.filter(function (t) { return t.anggota.indexOf(u.id) >= 0; }).length;
      return '<tr><td data-l="Nama"><b>' + E(u.nama) + '</b><div class="xs muted">' + E(u.jabatan) + '</div></td><td data-l="Peran akses">' + u.roles.map(function (r) { return '<span class="tag info">' + E(r) + '</span>'; }).join(' ') + '</td>' +
        '<td data-l="Tim" class="num">' + tim + '</td><td data-l="Status"><span class="tag ok">Aktif</span></td><td data-l="Aksi"><button class="btn sm" data-action="sim" data-what="Tautan aktivasi sekali pakai">Buat tautan aktivasi</button></td></tr>';
    }).join('');
    return '<div class="page-h"><div><h2>Pengguna</h2><p class="sub">Nama dan jabatan dari daftar pegawai kantor; peran akses adalah usulan. Satu pengguna dapat memiliki beberapa peran akses. Pada aplikasi sebenarnya data diimpor dari daftar pegawai.</p></div></div>' +
      '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Nama</th><th>Peran akses</th><th class="num">Tim</th><th>Status</th><th class="nosort">Aksi</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  };
})();
