/* views6c.js: halaman detail paket */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.paketDetail = function (id) {
    var p = C.paket(id);
    if (!p || !C.inScope(p)) return '<div class="crumb"><a href="#/paket">Paket SPJ</a></div>' + C.empty('search', 'Paket tidak ditemukan', 'Paket tidak ada atau berada di luar lingkup peran Anda.', '<a class="btn" href="#/paket">Kembali ke daftar</a>');
    var st = C.state.detail, c = C.count(p.items), tpl = C.tplById(p.tplId), tim = C.timById(p.tim);
    var it = st.item ? C.item(p, st.item) : null;
    var acts = '';
    if (C.can('gabung', p)) acts += '<button class="btn" data-action="gabung" data-p="' + p.id + '">' + C.ic('files', 'sm') + 'Gabung PDF</button>';
    acts += '<button class="btn" data-action="cetak" data-p="' + p.id + '">' + C.ic('printer', 'sm') + 'Cetak checklist</button>';
    if (C.can('selesai', p)) acts += '<button class="btn ok" data-action="paket-selesai" data-p="' + p.id + '">' + C.ic('check', 'sm') + 'Tandai selesai</button><button class="btn danger" data-action="paket-batal" data-p="' + p.id + '">Batalkan</button>';
    if (C.can('buka_paket', p)) acts += '<button class="btn" data-action="paket-buka" data-p="' + p.id + '">Buka kembali paket</button>';
    var belum = p.items.filter(function (x) { return x.belumDitentukan; }).length;
    var warn = (p.status === 'DIBATALKAN' ? '<div class="note" style="margin-bottom:12px">Paket dibatalkan: ' + E(p.alasanBatal) + '</div>' : '') +
      (p.status === 'SELESAI' ? '<div class="note info" style="margin-bottom:12px">Paket sudah selesai. Semua item Terverifikasi atau Tidak berlaku dan hanya dapat dibaca.</div>' : '') +
      (belum && p.status === 'BERJALAN' ? '<div class="note warn" style="margin-bottom:12px">' + belum + ' item memakai PJ utama karena peran penugasannya belum ditentukan.</div>' : '');
    var meta = '<dl class="meta"><div><dt>Akun</dt><dd><b class="mono">' + p.akun + '</b> ' + E(tpl.akun) + '</dd></div><div><dt>Varian template</dt><dd>' + E(tpl.varian) + ' <span class="muted">v1</span></dd></div>' +
      '<div><dt>No. KWT</dt><dd class="mono">' + (p.kwt ? E(p.kwt) : '-') + '</dd></div><div><dt>Tanggal transaksi</dt><dd>' + C.fmtDate(p.tanggal) + '</dd></div>' +
      '<div><dt>Tim (bidang)</dt><dd>' + E(C.timShort(tim.nama)) + '</dd></div><div><dt>PJ utama</dt><dd>' + E(C.nama(p.pjUtama)) + '</dd></div><div><dt>Kegiatan</dt><dd>' + (p.keg ? E(p.keg) : '-') + '</dd></div>' +
      '<div><dt>Nilai transaksi</dt><dd>' + (p.nilai ? C.rupiah(p.nilai) : '-') + '</dd></div></dl>';
    var prog = '<div class="panel" style="margin-bottom:16px"><div class="panel-b"><div class="row between wrap" style="margin-bottom:8px"><div><b style="font-size:20px">' + c.pct + '%</b> <span class="muted">' + c.TV + ' dari ' + c.berlaku +
      ' item berlaku terverifikasi &middot; ' + c.TB + ' tidak berlaku</span></div>' + C.legend() + '</div>' + C.segBar(c, 'lg') + '</div></div>';
    var tabs = [['checklist', 'Checklist (' + p.items.length + ')'], ['riwayat', 'Riwayat paket'], ['penugasan', 'Penugasan peran']];
    var tb = '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (st.tab === t[0]) + '" data-action="dtab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var body;
    if (st.tab === 'riwayat') body = '<div class="panel"><div class="panel-b">' + C.timelineHTML(C.paketLog(p).slice(0, 60), true) + '</div></div>';
    else if (st.tab === 'penugasan') body = V.penugasan(p);
    else body = '<div class="split' + (it ? '' : ' nopanel') + '"><div>' + V.checklist(p) + '</div>' + (it ? V.itemPanel(p, it) : '') + '</div>';
    return '<div class="crumb"><a href="#/paket">Paket SPJ</a>' + C.ic('chev-r', 'sm') + '<span class="mono">' + E(p.kode) + '</span></div><div class="page-h"><div><div class="row wrap"><h2><span class="mono" style="font-size:22px">' + E(p.kode) + '</span></h2>' + C.statusPaket(p) +
      '</div><p class="sub">' + E(tpl.akun) + ' &middot; ' + E(tpl.varian) + '</p></div><div class="row wrap">' + acts + '</div></div>' + warn + meta + prog + tb + body;
  };
})();
