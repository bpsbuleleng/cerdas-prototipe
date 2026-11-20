/* ui.js: komponen tampilan dasar (lencana status, batang progres, indikator, sel checklist) */
(function () {
  var C = window.CERDAS, E = C.esc;
  C.short = function (s) { return String(s).replace(/\s*\(.*$/, '').replace(/;\s*$/, '').slice(0, 70); };
  C.badge = function (st, extra) {
    var s = C.STATUS[st];
    return '<span class="st ' + s.cls + (extra ? ' ' + extra : '') + '">' + C.ic(s.ic) + '<span>' + s.short + '</span></span>';
  };
  C.segBar = function (c, cls) {
    var t = c.total || 1;
    var parts = C.ST_ORDER.map(function (k) {
      return c[k] ? '<i class="' + C.STATUS[k].seg + '" style="width:' + (c[k] * 100 / t) + '%" title="' + C.STATUS[k].short + ': ' + c[k] + '"></i>' : '';
    }).join('');
    var label = C.ST_ORDER.map(function (k) { return C.STATUS[k].short + ' ' + c[k]; }).join(', ');
    return '<div class="seg ' + (cls || '') + '" role="img" aria-label="' + E(label) + '">' + parts + '</div>';
  };
  C.legend = function () {
    return '<div class="legend">' + C.ST_ORDER.map(function (k) { return '<span><i class="' + C.STATUS[k].seg + '"></i>' + C.STATUS[k].short + '</span>'; }).join('') + '</div>';
  };
  C.kpi = function (o) {
    return '<div class="kpi ' + (o.cls || '') + '"><div class="l">' + (o.ic ? C.ic(o.ic, 'sm') : '') + E(o.label) + '</div><div class="v">' + o.v +
      (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div><div class="s">' + (o.sub || '') + '</div>' + (o.bar || '') + '</div>';
  };
  C.empty = function (ic, title, text, act) {
    return '<div class="empty">' + C.ic(ic || 'file', 'lg') + '<b>' + E(title) + '</b><span>' + (text || '') + '</span>' + (act || '') + '</div>';
  };
  C.userOptions = function (sel, filterFn) {
    return C.users.filter(function (u) { return u.roles.indexOf('PJ') >= 0 && (!filterFn || filterFn(u)); }).map(function (u) {
      return '<option value="' + u.id + '"' + (u.id === sel ? ' selected' : '') + '>' + E(u.nama) + ' (' + E(u.jabatan) + ')</option>';
    }).join('');
  };
  C.datesCell = function (it) {
    if (it.status === 'TB' || it.jenisPengajuan === 'TIDAK_BERLAKU') return '<div class="dates muted">-</div>';
    return '<div class="dates"><div><span class="muted">Serah</span> ' + (it.tglSerah ? C.fmtDate(it.tglSerah) : '-') + '</div><div><span class="muted">Terima</span> ' +
      (it.tglTerima ? C.fmtDate(it.tglTerima) : '-') + '</div></div>';
  };
  C.fileCell = function (it) {
    if (!it.wajibPdf) return '<span class="tag">' + C.ic('file') + 'Fisik</span>';
    var v = C.activeVer(it);
    if (!v) return '<span class="muted">-</span>';
    return '<div class="xs"><b>v' + v.n + '</b> <span class="muted">' + C.fmtSize(C.verSize(v)) + '</span>' + (v.tte ? '<div><span class="tag info">TTE</span></div>' : '') + '</div>';
  };
  C.peranTag = function (it) {
    var t = it.peran ? '<span class="tag">' + E(C.PERAN[it.peran]) + '</span>' : '<span class="tag">PJ utama</span>';
    return t + (it.belumDitentukan ? ' <span class="tag warn">belum ditentukan</span>' : '');
  };
  C.itemFlags = function (it) {
    var f = '';
    if (it.kond) f += '<span class="tag warn" title="' + E(it.kt) + '">Bersyarat</span>';
    if (it.fisik || !it.wajibPdf) f += '<span class="tag">Cukup fisik</span>';
    if (it.lembar) f += '<span class="tag">' + it.lembar + ' lembar</span>';
    if (it.khusus) f += '<span class="tag info">Item khusus</span>';
    if (it.siklus > 1) f += '<span class="tag">Siklus ' + it.siklus + '</span>';
    return f;
  };
  C.statusPaket = function (p) {
    var m = { BERJALAN: ['', 'Berjalan'], SELESAI: ['ok', 'Selesai'], DIBATALKAN: ['bad', 'Dibatalkan'] }[p.status];
    return '<span class="tag ' + m[0] + '">' + m[1] + '</span>';
  };
  C.paketCount = function (p) { return C.count(p.items); };
})();
