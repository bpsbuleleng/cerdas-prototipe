/* views6b.js: panel detail item (ringkasan, serah-terima, berkas, riwayat, aksi sesuai peran) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  function btn(act, label, cls, ic, p, it) {
    return '<button class="btn ' + (cls || '') + '" data-action="' + act + '" data-p="' + p.id + '" data-i="' + it.id + '">' + (ic ? C.ic(ic, 'sm') : '') + label + '</button>';
  }
  V.itemActions = function (p, it) {
    var a = '';
    if (C.can('unggah', p, it)) a += btn('a-unggah', it.wajibPdf ? (it.status === 'PP' ? 'Unggah versi baru dan serahkan ulang' : 'Unggah dan serahkan') : 'Serahkan dokumen fisik', 'primary', 'upload', p, it);
    if (C.can('ajukan_tb', p, it)) a += btn('a-ajukan-tb', 'Ajukan tidak berlaku', '', 'slash', p, it);
    if (C.can('tetapkan_tb', p, it)) a += btn('a-tetapkan-tb', 'Tetapkan tidak berlaku', '', 'slash', p, it);
    if (C.can('terima', p, it)) a += btn('a-terima', 'Terima dan verifikasi', 'primary', 'check', p, it) + btn('a-terima-saja', 'Terima', '', 'inbox', p, it);
    if (C.can('verifikasi', p, it)) a += btn('a-verifikasi', 'Verifikasi', 'ok', 'check', p, it);
    if (C.can('kembalikan', p, it)) a += btn('a-kembalikan', 'Kembalikan', 'danger', 'undo', p, it);
    if (C.can('setuju_tb', p, it)) a += btn('a-setuju-tb', 'Setujui tidak berlaku', 'ok', 'check', p, it);
    if (C.can('tolak_tb', p, it)) a += btn('a-tolak-tb', 'Tolak pengajuan', 'danger', 'undo', p, it);
    if (C.can('buka_kembali', p, it)) a += btn('a-buka', 'Buka kembali', '', 'undo', p, it);
    return a;
  };
  function link(act, label, p, it) { return ' <button class="linkbtn xs" data-action="' + act + '" data-p="' + p.id + '" data-i="' + it.id + '">' + label + '</button>'; }
  V.itemPanel = function (p, it) {
    var st = C.state.detail, notes = '';
    if (it.status === 'PP') notes += '<div class="note"><b>Perlu perbaikan' + (it.tglKembali ? ' (' + C.fmtDate(it.tglKembali) + ')' : '') + ':</b> ' + E(it.catatanVerif) + '</div>';
    if (it.status === 'MV' && it.jenisPengajuan === 'TIDAK_BERLAKU') notes += '<div class="note warn"><b>Pengajuan tidak berlaku:</b> ' + E(it.alasanTB) + '</div>';
    if (it.status === 'TB') notes += '<div class="note info"><b>Tidak berlaku:</b> ' + E(it.alasanTB || '-') + '</div>';
    if (it.kond && it.kt) notes += '<div class="note info" style="margin-top:8px"><b>Syarat:</b> ' + E(it.kt) + '</div>';
    var oleh = function (id) { return id ? ' oleh ' + E(C.nama(id)) : ''; };
    var ks = !it.tglSerah ? 'Belum diserahkan' : (!it.tglTerima ? 'Diserahkan, menunggu diterima' : 'Diterima');
    var ring = '<dl class="kv"><dt>PJ item</dt><dd>' + E(C.nama(it.pj)) + (C.can('ganti_pj', p, it) ? link('a-ganti-pj', 'Ganti', p, it) : '') + '</dd><dt>Peran</dt><dd>' + C.peranTag(it) + '</dd>' +
      '<dt>Nomor dokumen</dt><dd class="mono">' + (it.nomor ? E(it.nomor) : '-') + '</dd><dt>Catatan PJ</dt><dd>' + (it.catatanPJ ? E(it.catatanPJ) : '-') + (C.can('ubah_data', p, it) ? link('a-ubah-data', 'Ubah', p, it) : '') + '</dd>' +
      '<dt>Wajib PDF</dt><dd>' + (it.wajibPdf ? 'Ya' : 'Tidak, cukup fisik') + '</dd></dl>';
    var sr = '<p style="margin-bottom:8px"><span class="tag ' + (it.tglTerima ? 'ok' : it.tglSerah ? 'warn' : '') + '">' + ks + '</span></p><dl class="kv"><dt>Diserahkan ke Umum</dt><dd>' + (it.tglSerah ? '<b>' + C.fmtDate(it.tglSerah) + '</b>' + oleh(it.serahOleh) : '<span class="muted">belum</span>') + '</dd>' +
      '<dt>Diterima</dt><dd>' + (it.tglTerima ? '<b>' + C.fmtDate(it.tglTerima) + '</b>' + oleh(it.terimaOleh) : '<span class="muted">belum</span>') + '</dd>' +
      '<dt>Diverifikasi</dt><dd>' + (it.status === 'TV' && it.diverifPada ? '<b>' + C.fmtDate(C.iso(new Date(it.diverifPada))) + '</b>' + oleh(it.diverifOleh) : '<span class="muted">belum</span>') + '</dd><dt>Siklus</dt><dd>' + it.siklus + '</dd></dl>' +
      (C.can('koreksi', p, it) ? '<button class="btn sm" style="margin-top:8px" data-action="a-koreksi" data-p="' + p.id + '" data-i="' + it.id + '">' + C.ic('edit', 'sm') + 'Koreksi tanggal</button>' : '');
    var acts = V.itemActions(p, it), why = C.readOnlyReason(p, it);
    var bar = acts ? '<div class="actbar">' + acts + '</div>' : (why ? '<div class="actbar"><div class="note info" style="width:100%">' + E(why) + '</div></div>' : '');
    return '<aside class="ipanel" aria-label="Detail item"><div class="ph"><div><div class="xs muted">Item ' + it.urut + ' dari ' + p.items.length + '</div><h4 style="margin-top:2px">' + E(it.nama) + '</h4><div class="row wrap" style="margin-top:8px">' +
      C.badge(it.status, C.lastStamp === it.id ? 'stamp' : '') + C.itemFlags(it) + '</div></div><button class="btn ghost icon sm" data-action="item-close" aria-label="Tutup panel">' + C.ic('x') + '</button></div>' +
      (notes ? '<div class="sec">' + notes + '</div>' : '') + '<div class="sec"><h5>Ringkasan</h5>' + ring + '</div><div class="sec"><h5>Serah-terima</h5>' + sr + '</div>' +
      '<div class="sec"><h5>Berkas</h5>' + C.viewerHTML(p, it, st) + '</div><div class="sec"><h5>Riwayat item</h5>' + C.timelineHTML(it.riwayat.slice().reverse()) + '</div>' + bar + '</aside>';
  };
})();
