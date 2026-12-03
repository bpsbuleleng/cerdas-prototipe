/* views2.js: filter bersama dan bagian dashboard (indikator, progres) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  var COLL = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true, sensitivity: 'base' }) : null;
  var NAMA_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var PER = [['all', 'Semua periode'], ['T1', 'Triwulan I'], ['T2', 'Triwulan II'], ['T3', 'Triwulan III'], ['T4', 'Triwulan IV']];
  NAMA_BLN.forEach(function (n, i) { PER.push(['M' + C.pad(i + 1), n]); });
  V.selectField = function (id, label, value, options, attrs) {
    return '<div class="field"><label class="lbl" for="' + id + '">' + label + '</label><select class="sel" id="' + id + '" ' + (attrs || '') + '>' +
      options.map(function (o) { return '<option value="' + E(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select></div>';
  };
  V.filterBar = function () {
    /* pilihan penyaring hanya dari data yang terlihat oleh pengguna ini (paket dan item dalam lingkupnya) */
    var f = C.filters, akun = {}, tim = {}, pj = {};
    C.visiblePaket().forEach(function (p) {
      akun[p.akun] = C.tplById(p.tplId).akun; tim[p.tim] = 1;
      p.items.forEach(function (it) { if (C.itemVisible(p, it)) pj[it.pj] = 1; });
    });
    var nm = function (a, b) { return COLL ? COLL.compare(a[1], b[1]) : (a[1] < b[1] ? -1 : 1); };
    ['akun', 'tim', 'pj'].forEach(function (k) { var src = k === 'akun' ? akun : k === 'tim' ? tim : pj; if (f[k] !== 'all' && !src[f[k]]) f[k] = 'all'; });
    var akunOpts = [['all', 'Semua akun']].concat(Object.keys(akun).sort().map(function (k) { return [k, k + ' ' + akun[k]]; }));
    var timOpts = [['all', 'Semua tim']].concat(C.timList.filter(function (t) { return tim[t.id]; }).map(function (t) { return [t.id, C.timShort(t.nama)]; }));
    var pjOpts = [['all', 'Semua PJ']].concat(Object.keys(pj).map(function (id) { return [id, C.nama(id)]; }).sort(nm));
    var stOpts = [['all', 'Semua status']].concat(C.ST_ORDER.map(function (k) { return [k, C.STATUS[k].short]; }));
    function fs(key, label, opts) { return V.selectField('f-' + key, label, f[key], opts, 'data-change="filter" data-key="' + key + '"'); }
    return '<div class="filters" role="group" aria-label="Filter dashboard">' + fs('periode', 'Periode', PER) + fs('akun', 'Kode dan nama akun', akunOpts) + fs('tim', 'Tim (bidang)', timOpts) +
      fs('pj', 'PJ', pjOpts) + fs('status', 'Status dokumen', stOpts) + '<button class="btn" data-action="filter-reset">Setel ulang</button></div>';
  };
  V.dashKpi = function (c, items) {
    var bt = items.filter(function (it) { return it.status === 'MV' && it.jenisPengajuan === 'DOKUMEN' && !it.tglTerima; }).length;
    return '<div class="kpis">' +
      C.kpi({ label: 'Kelengkapan', ic: 'check', cls: 'primary', v: c.pct, unit: '%', sub: c.TV + ' dari ' + c.berlaku + ' item berlaku terverifikasi', bar: C.segBar(c, 'lg') }) +
      C.kpi({ label: 'Belum disampaikan', ic: 'dashed', v: c.BD, sub: 'item belum diserahkan PJ' }) +
      C.kpi({ label: 'Menunggu verifikasi', ic: 'clock', v: c.MV, sub: bt + ' belum diterima Umum' }) +
      C.kpi({ label: 'Perlu perbaikan', ic: 'undo', v: c.PP, sub: 'dikembalikan ke PJ' }) +
      C.kpi({ label: 'Terverifikasi', ic: 'check', v: c.TV, sub: c.TB + ' item tidak berlaku' }) + '</div>';
  };
  /* Progres per tim, akun, atau PJ. Urutan bawaan: jumlah item terbanyak. Judul Nama, Jumlah item, dan Kelengkapan dapat diklik
     untuk mengurutkan (keadaan di C.state.dsort); pada layar kecil dipakai daftar Urutkan. */
  var URUT = [['nama', 'Nama'], ['total', 'Jumlah item'], ['pct', 'Kelengkapan']];
  V.dashProgres = function (list) {
    var tab = C.state.tab, tabs = [['tim', 'Per tim (bidang)'], ['akun', 'Per akun'], ['pj', 'Per PJ']], ds = C.state.dsort;
    var groups = tab === 'akun' ? C.groupBy(list, function (x) { return x.p.akun; }, function (x) { return x.p.akun + ' ' + C.tplById(x.p.tplId).akun; })
      : tab === 'pj' ? C.groupBy(list, function (x) { return x.it.pj; }, function (x) { return C.nama(x.it.pj); })
      : C.groupBy(list, function (x) { return x.p.tim; }, function (x) { return C.timShort(C.timById(x.p.tim).nama); });
    function byName(a, b) { return COLL ? COLL.compare(a.name, b.name) : (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); }
    if (ds) {
      var sg = ds.dir === 'desc' ? -1 : 1;
      groups = groups.slice().sort(function (a, b) {
        var c = ds.key === 'nama' ? byName(a, b) : ds.key === 'total' ? a.c.total - b.c.total : a.c.pct - b.c.pct;
        return c * sg || byName(a, b);
      });
    }
    function hb(k, label) {
      var on = !!ds && ds.key === k;
      return '<button type="button" class="thbtn" data-action="dash-sort" data-key="' + k + '" aria-pressed="' + on + '">' + label + '<span class="sort-ind' + (on ? (ds.dir === 'asc' ? ' asc' : ' desc') : '') + '" aria-hidden="true"></span></button>';
    }
    var head = groups.length ? '<div class="brow bhead" role="group" aria-label="Urutkan progres kelengkapan"><div>' + hb('nama', 'Nama') + '<span class="clsep" aria-hidden="true">/</span>' + hb('total', 'Jumlah item') + '</div><div></div><div class="n2">' + hb('pct', 'Kelengkapan') + '</div></div>' : '';
    var bar = groups.length ? '<div class="sortbar"><label class="lbl" for="d-sort">Urutkan</label><select class="sel" id="d-sort" data-change="dash-sort-sel"><option value=""' + (ds ? '' : ' selected') + '>Jumlah item terbanyak</option>' +
      URUT.map(function (u) { return '<option value="' + u[0] + '"' + (ds && ds.key === u[0] ? ' selected' : '') + '>' + u[1] + '</option>'; }).join('') + '</select><button type="button" class="btn sm icon" data-action="dash-dir" aria-label="Balik arah urutan" title="Balik arah urutan"' + (ds ? '' : ' disabled') + '>' +
      (ds && ds.dir === 'desc' ? '↓' : '↑') + '</button></div>' : '';
    var rows = groups.length ? groups.map(function (g) {
      return '<div class="brow"><div class="nm"><button class="linkbtn" data-action="drill" data-key="' + tab + '" data-val="' + E(g.key) + '" title="Saring seluruh dashboard">' + E(g.name) +
        '</button><div class="xs muted">' + g.c.total + ' item</div></div>' + C.segBar(g.c) + '<div class="n2"><b>' + g.c.TV + '/' + g.c.berlaku + '</b> <span class="muted">&middot; ' + g.c.pct + '%</span></div></div>';
    }).join('') : C.empty('search', 'Tidak ada data', 'Ubah filter untuk melihat data.');
    return '<section class="panel"><div class="panel-h"><h3 style="font-size:16px;line-height:24px">Progres kelengkapan</h3>' + C.legend() + '</div><div class="panel-b"><div class="tabs" role="tablist">' +
      tabs.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-action="tab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + bar + head + rows + '</div></section>';
  };
})();
