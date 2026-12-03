/* views6.js: checklist kelengkapan (urut menurut kolom dan saring menurut PJ) dan tab penugasan peran pada detail paket */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  var COLL = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true, sensitivity: 'base' }) : null;
  /* urutan status menurut kebutuhan tindakan: yang paling perlu ditangani lebih dulu */
  C.STATUS_URUT = { BD: 0, PP: 1, MV: 2, TV: 3, TB: 4 };
  var KOLOM = [['urut', 'No'], ['nama', 'Dokumen'], ['pj', 'PJ'], ['status', 'Status'], ['tgl', 'Serah / terima'], ['cek', 'Centang']];
  var GET = {
    urut: function (it) { return it.urut; },
    nama: function (it) { return it.nama; },
    pj: function (it) { return C.nama(it.pj); },
    status: function (it) { return C.STATUS_URUT[it.status]; },
    tgl: function (it) { return it.tglTerima || it.tglSerah || ''; },
    cek: function (it) { return it.status === 'TV' ? 3 : it.tglTerima ? 2 : it.tglSerah && it.status === 'MV' ? 1 : 0; }
  };
  /* arah pertama saat sebuah kolom dipilih: tanggal dan ukuran dari yang terbesar, lainnya naik */
  C.clFirstDir = function (k) { return (k === 'tgl' || k === 'cek') ? 'desc' : 'asc'; };
  function cmp(a, b, dir) {
    var ea = a == null || a === '', eb = b == null || b === '';
    if (ea || eb) return ea && eb ? 0 : (ea ? 1 : -1); /* kosong selalu di akhir */
    var c = (typeof a === 'number' && typeof b === 'number') ? a - b : (COLL ? COLL.compare(String(a), String(b)) : (a < b ? -1 : a > b ? 1 : 0));
    return c * dir;
  }
  V.checklist = function (p) {
    var D = C.state.detail, sel = D.item, sk = GET[D.csort] ? D.csort : 'urut', dir = D.cdir === 'desc' ? -1 : 1, fpj = D.fpj || 'all', cnt = {};
    var vis = C.visibleItems(p), semua = vis.length === p.items.length;
    vis.forEach(function (it) { cnt[it.pj] = (cnt[it.pj] || 0) + 1; });
    if (fpj !== 'all' && !cnt[fpj]) fpj = D.fpj = 'all';
    var pjs = Object.keys(cnt).sort(function (a, b) { return COLL ? COLL.compare(C.nama(a), C.nama(b)) : 0; });
    var list = vis.filter(function (it) { return fpj === 'all' || it.pj === fpj; }).sort(function (a, b) { return cmp(GET[sk](a), GET[sk](b), dir) || a.urut - b.urut; });
    var rows = list.map(function (it) {
      var cls = 'cl-row' + (C.lastChanged === it.id ? ' flash' : '');
      return '<div class="' + cls + '" role="button" tabindex="0" data-action="item" data-p="' + p.id + '" data-i="' + it.id + '" aria-current="' + (sel === it.id) + '"><div class="c-no">' + it.urut + '</div>' +
        '<div class="c-nm"><div class="nm">' + E(it.nama) + '</div><div class="sb">' + C.peranTag(it) + '<span>' + E(C.nama(it.pj)) + '</span>' + C.itemFlags(it) + '</div></div>' +
        '<div class="c-st">' + C.badge(it.status, C.lastStamp === it.id ? 'stamp' : '') + (C.tenggatTag ? '<div style="margin-top:2px">' + C.tenggatTag(p, it) + '</div>' : '') + (it.status === 'MV' && it.jenisPengajuan === 'TIDAK_BERLAKU' ? '<div class="xs muted" style="margin-top:2px">pengajuan tidak berlaku</div>' : '') + '</div>' +
        '<div class="c-dt">' + C.datesCell(it) + '</div><div class="c-bk">' + C.cekGroup(p, it) + '</div><div class="c-go">' + C.ic('chev-r', 'sm') + '</div></div>';
    }).join('');
    var bar = '<div class="cl-bar"><div class="field"><label class="lbl" for="cl-pj">PJ</label><select class="sel" id="cl-pj" data-change="cl-pj"><option value="all">Semua PJ (' + vis.length + ' item)</option>' +
      pjs.map(function (u) { return '<option value="' + u + '"' + (u === fpj ? ' selected' : '') + '>' + E(C.nama(u)) + ' (' + cnt[u] + ')</option>'; }).join('') + '</select></div>' +
      '<span class="muted sm cl-n" role="status" aria-live="polite">' + (fpj === 'all' ? vis.length + ' item' + (semua ? '' : ' milik Anda (dari ' + p.items.length + ')') : list.length + ' dari ' + vis.length + ' item') + '</span>' +
      (fpj === 'all' ? '' : '<button type="button" class="btn sm" data-action="cl-reset">Setel ulang</button>') +
      '<div class="sortbar"><label class="lbl" for="cl-sort">Urutkan</label><select class="sel" id="cl-sort" data-change="cl-sort-sel">' + KOLOM.map(function (k) {
        return '<option value="' + k[0] + '"' + (sk === k[0] ? ' selected' : '') + '>' + k[1] + '</option>';
      }).join('') + '</select><button type="button" class="btn sm icon" data-action="cl-dir" aria-label="Balik arah urutan" title="Balik arah urutan">' + (dir === 1 ? '↑' : '↓') + '</button></div></div>';
    function hb(key, label) {
      var on = sk === key;
      return '<button type="button" class="thbtn" data-action="cl-sort" data-key="' + key + '" aria-pressed="' + on + '">' + label + '<span class="sort-ind' + (on ? (dir === 1 ? ' asc' : ' desc') : '') + '" aria-hidden="true"></span></button>';
    }
    var head = '<div class="cl-head" role="group" aria-label="Urutkan daftar kelengkapan"><span>' + hb('urut', 'No') + '</span><span>' + hb('nama', 'Dokumen') + ' <span class="clsep" aria-hidden="true">/</span> ' + hb('pj', 'PJ') + '</span><span>' +
      hb('status', 'Status') + '</span><span>' + hb('tgl', 'Serah / terima') + '</span><span>' + hb('cek', 'Centang') + '<span class="cek-cap" aria-hidden="true">Serah · Terima · Sesuai</span></span><span></span></div>';
    return bar + '<div class="cl">' + head + '<div role="list">' + rows + '</div></div>';
  };
  V.penugasan = function (p) {
    var tpl = C.tplById(p.tplId), used = V.rolesUsed(tpl);
    var rows = used.map(function (u) {
      var src = C.PERAN_SUMBER[u.r], who = src === 'PJ_UTAMA' ? 'PJ utama (' + C.nama(p.pjUtama) + ')' : (p.penugasan[u.r] ? C.nama(p.penugasan[u.r]) : 'Belum ditentukan, dipegang PJ utama');
      return '<tr><td data-l="Peran"><b>' + E(C.PERAN[u.r]) + '</b></td><td data-l="Pengguna">' + E(who) + '</td><td data-l="Item" class="num">' + u.n + '</td></tr>';
    }).join('');
    return '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Peran penugasan</th><th>Pengguna</th><th class="num">Item</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="hint" style="margin-top:8px">Penugasan peran disalin saat paket dibuat. PJ setiap item dapat diganti dari panel item dan tercatat di riwayat.</p>';
  };
})();
