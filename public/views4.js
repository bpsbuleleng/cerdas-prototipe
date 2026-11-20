/* views4.js: daftar Paket SPJ (filter, pencarian, pengurutan semua kolom, pilihan banyak paket) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V, PER_PAGE = 10;
  var COLL = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true, sensitivity: 'base' }) : null;
  function cmp(x, y) {
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    x = String(x); y = String(y);
    return COLL ? COLL.compare(x, y) : (x < y ? -1 : x > y ? 1 : 0);
  }
  /* kunci urut tiap kolom (daftar ini berhalaman, jadi diurutkan pada data, bukan pada baris yang tampak) */
  var GET = {
    kode: function (p) { return p.kode; },
    akun: function (p) { return p.akun; },
    keg: function (p) { return p.keg || ''; },
    tim: function (p) { return C.timShort(C.timById(p.tim).nama); },
    pj: function (p) { return C.nama(p.pjUtama); },
    progres: function (p) { return C.count(p.items).pct; },
    tanggal: function (p) { return p.tanggal; },
    status: function (p) { return { BERJALAN: 0, SELESAI: 1, DIBATALKAN: 2 }[p.status]; }
  };
  var KOLOM = [['kode', 'Kode paket'], ['akun', 'Akun'], ['keg', 'Kegiatan'], ['tim', 'Tim'], ['pj', 'PJ utama'], ['progres', 'Progres'], ['tanggal', 'Tanggal'], ['status', 'Status']];
  V.paketRows = function () {
    var s = C.state.paket, f = C.filters, q = (s.q || '').toLowerCase();
    var list = C.visiblePaket().filter(function (p) {
      if (!C.matchPaket(p, f)) return false;
      if (s.status !== 'all' && p.status !== s.status) return false;
      if (f.pj !== 'all' && !p.items.some(function (it) { return it.pj === f.pj; })) return false;
      if (f.status !== 'all' && !p.items.some(function (it) { return it.status === f.status; })) return false;
      if (q) {
        var hay = (p.kode + ' ' + p.kwt + ' ' + p.keg + ' ' + p.akun + ' ' + C.tplById(p.tplId).akun + ' ' + C.nama(p.pjUtama)).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var get = GET[s.sort] || GET.tanggal, dir = s.dir === 'asc' ? 1 : -1;
    list.sort(function (a, b) { return cmp(get(a), get(b)) * dir || cmp(a.kode, b.kode); });
    return list;
  };
  function th(label, key) {
    var s = C.state.paket, on = s.sort === key;
    return '<th class="sortable"' + (on ? ' aria-sort="' + (s.dir === 'asc' ? 'ascending' : 'descending') + '"' : '') + '><button type="button" class="thbtn" data-action="sort" data-key="' + key + '">' + label + '<span class="sort-ind" aria-hidden="true"></span></button></th>';
  }
  /* kendali urut untuk layar kecil (judul tabel disembunyikan di sana) */
  function sortbar() {
    var s = C.state.paket;
    return '<div class="sortbar"><label class="lbl" for="p-sort">Urutkan</label><select class="sel" id="p-sort" data-change="psort">' + KOLOM.map(function (k) {
      return '<option value="' + k[0] + '"' + (s.sort === k[0] ? ' selected' : '') + '>' + k[1] + '</option>';
    }).join('') + '</select><button type="button" class="btn sm icon" data-action="pdir" aria-label="Balik arah urutan" title="Balik arah urutan">' + (s.dir === 'asc' ? '↑' : '↓') + '</button></div>';
  }
  V.paketTable = function () {
    var s = C.state.paket, list = V.paketRows(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (s.page > pages) s.page = pages;
    if (!list.length) return C.empty('search', 'Tidak ada paket yang cocok', 'Ubah kata kunci atau filter.');
    var rows = list.slice((s.page - 1) * PER_PAGE, s.page * PER_PAGE).map(function (p) {
      var c = C.count(p.items), tpl = C.tplById(p.tplId);
      return '<tr class="click" data-href="#/paket/' + p.id + '"><td data-l="Pilih"><input type="checkbox" data-change="sel" data-id="' + p.id + '"' + (s.sel[p.id] ? ' checked' : '') + ' aria-label="Pilih ' + E(p.kode) + '"></td>' +
        '<td data-l="Kode paket"><span class="mono">' + E(p.kode) + '</span><div class="xs muted">' + (p.kwt ? E(p.kwt) : 'tanpa No. KWT') + '</div></td>' +
        '<td data-l="Akun"><b class="mono">' + p.akun + '</b> ' + E(tpl.akun) + '<div class="xs muted">' + E(tpl.varian) + '</div></td><td data-l="Kegiatan">' + E(p.keg) + '</td>' +
        '<td data-l="Tim">' + E(C.timShort(C.timById(p.tim).nama)) + '</td><td data-l="PJ utama">' + E(C.nama(p.pjUtama)) + '</td>' +
        '<td data-l="Progres" style="min-width:150px">' + C.segBar(c) + '<div class="xs muted" style="margin-top:2px">' + c.TV + '/' + c.berlaku + ' &middot; ' + c.pct + '%</div></td>' +
        '<td data-l="Tanggal" class="nowrap">' + C.fmtDate(p.tanggal) + '</td><td data-l="Status">' + C.statusPaket(p) + '</td></tr>';
    }).join('');
    return sortbar() + '<div class="tblwrap"><table class="tbl rt" data-sort-mode="data"><thead><tr><th style="width:32px"><span class="sr-only">Pilih</span></th>' + KOLOM.map(function (k) { return th(k[1], k[0]); }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="pg"><span>' + list.length + ' paket &middot; halaman ' + s.page + ' dari ' + pages + '</span><button class="btn sm" data-action="pg" data-dir="-1"' + (s.page <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' +
      '<button class="btn sm" data-action="pg" data-dir="1"' + (s.page >= pages ? ' disabled' : '') + '>Berikutnya</button></div>';
  };
  V.paketList = function () {
    var s = C.state.paket, nSel = Object.keys(s.sel).filter(function (k) { return s.sel[k]; }).length;
    var chips = [['all', 'Semua'], ['BERJALAN', 'Berjalan'], ['SELESAI', 'Selesai'], ['DIBATALKAN', 'Dibatalkan']].map(function (c) {
      return '<button class="btn sm' + (s.status === c[0] ? ' primary' : '') + '" data-action="pstatus" data-val="' + c[0] + '" aria-pressed="' + (s.status === c[0]) + '">' + c[1] + '</button>';
    }).join('');
    var act = (C.can('buat_paket') ? '<a class="btn primary" href="#/paket/baru">' + C.ic('plus', 'sm') + 'Buat paket</a>' : '') +
      '<button class="btn" data-action="gabung-pilih"' + (nSel ? '' : ' disabled') + '>' + C.ic('files', 'sm') + 'Gabung PDF' + (nSel ? ' (' + nSel + ')' : '') + '</button>';
    return '<div class="page-h"><div><h2>Paket SPJ</h2><p class="sub">Satu paket mewakili satu transaksi pada satu akun.</p></div><div class="row wrap">' + act + '</div></div>' +
      V.filterBar() + '<div class="row wrap between" style="margin-bottom:12px"><div class="row wrap">' + chips + '</div>' +
      '<div class="field" style="margin:0;min-width:240px"><label class="sr-only" for="pq">Cari paket</label><input class="inp" id="pq" type="search" placeholder="Cari kode, No. KWT, kegiatan, atau akun" value="' + E(s.q) + '" data-input="pq"></div></div>' +
      '<div id="paket-table">' + V.paketTable() + '</div>';
  };
})();
