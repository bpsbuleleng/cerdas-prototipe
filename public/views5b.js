/* views5b.js: wizard Buat paket, langkah 2 (item dan tidak berlaku) dan perakit halaman. Sejak 5 Des 2026 wizard dua langkah:
   PJ item terisi otomatis dari kolom PJ template, tanpa langkah penugasan peran dan tanpa penyaring PJ. */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  V.wiz3 = function (w) {
    var tpl = C.tplById(w.tplId), tmp = { pjUtama: w.pjUtama, penugasan: w.roleMap };
    var rows = tpl.items.map(function (t, i) {
      var r = C.resolvePJ(tmp, t.r), on = !!w.tbOn[i], err = w.err['tb' + i];
      var tb = t.k ? '<label class="chk"><input type="checkbox" data-change="wiz-tb" data-idx="' + i + '"' + (on ? ' checked' : '') + '><span>' + (C.role() === 'UMUM' ? 'Tidak berlaku' : 'Ajukan tidak berlaku') + '</span></label>' +
        (on ? '<input class="inp' + (err ? ' invalid' : '') + '" style="margin-top:6px" placeholder="Alasan wajib diisi" value="' + E(w.tb[i] || '') + '" data-input="wiz-tbtext" data-idx="' + i + '" aria-label="Alasan tidak berlaku item ' + (i + 1) + '">' + (err ? '<div class="err">' + E(err) + '</div>' : '') : '') : '<span class="muted xs">-</span>';
      return '<tr><td data-l="No" class="muted">' + (i + 1) + '</td><td data-l="Dokumen"><div style="font-weight:500">' + E(t.t) + '</div><div class="row wrap" style="gap:4px;margin-top:2px">' +
        (t.k ? '<span class="tag warn">Bersyarat</span>' : '') + (t.f ? '<span class="tag">Cukup fisik</span>' : '') + '</div></td><td data-l="PJ" data-v="' + E(C.nama(r.id)) + '">' + E(C.nama(r.id)) + (r.belum ? ' <span class="tag warn">belum ditentukan</span>' : '') +
        '<div class="xs muted">' + E(t.r ? C.PERAN[t.r] : 'PJ utama') + '</div></td><td data-l="Tidak berlaku" style="min-width:200px">' + tb + '</td></tr>';
    }).join('');
    var ex = w.extra.map(function (n, i) { return '<li class="row between" style="padding:4px 0">' + E(n) + '<button class="btn sm ghost" data-action="wiz-delextra" data-idx="' + i + '" aria-label="Hapus item khusus">' + C.ic('x', 'sm') + '</button></li>'; }).join('');
    var nTb = Object.keys(w.tbOn).filter(function (k) { return w.tbOn[k]; }).length;
    /* ringkasan PJ item per orang, mis. "Rizq (PJ utama) 3 item, Kadek (Umum) 5 item, Ketut (PPK) 1 item" */
    var grup = {}, urut = [];
    tpl.items.forEach(function (t) {
      var r = C.resolvePJ(tmp, t.r);
      if (!grup[r.id]) { grup[r.id] = { n: 0, ket: r.id === w.pjUtama ? 'PJ utama' : (t.r ? C.PERAN[t.r] : 'PJ utama') }; urut.push(r.id); }
      grup[r.id].n += 1;
    });
    var ringkas = urut.map(function (id) { return '<b>' + E(C.nama(id)) + '</b> (' + E(grup[id].ket) + ') ' + grup[id].n + ' item'; }).join(', ');
    return '<p class="muted" style="margin-bottom:6px">' + tpl.items.length + ' item disalin dari template <b>' + E(tpl.varian) + '</b>. PJ item terisi otomatis dari kolom PJ template: ' + ringkas + '. PJ per item dapat diganti sesudah paket dibuat.</p>' +
      '<p class="muted" style="margin-bottom:12px">Item bersyarat dapat ditandai tidak berlaku dengan alasan' +
      (C.role() === 'UMUM' ? ' (langsung berlaku karena Anda Subbag Umum).' : '; Subbag Umum yang memutuskan.') + '</p>' +
      '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>No</th><th>Dokumen</th><th>PJ item</th><th class="nosort">Tidak berlaku</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="field" style="margin-top:16px"><label class="lbl" for="w-extra">Tambah item khusus paket <span class="mk-opsi">opsional, tidak ada di template</span></label><div class="row"><input class="inp" id="w-extra" placeholder="mis. Surat keterangan pengganti" value="' + E(w.extraDraft || '') + '" data-input="wiz-extra">' +
      '<button class="btn" data-action="wiz-addextra">' + C.ic('plus', 'sm') + 'Tambah</button></div>' + (ex ? '<ul style="margin:8px 0 0;padding-left:16px">' + ex + '</ul>' : '') + '</div>' +
      '<div class="row between wrap" style="margin-top:16px"><span class="muted sm">' + nTb + ' item ditandai tidak berlaku &middot; ' + w.extra.length + ' item khusus</span><div class="row"><button class="btn" data-action="wiz-prev">Kembali</button>' +
      '<button class="btn primary" data-action="wiz-create">' + C.ic('tick', 'sm') + 'Buat paket</button></div></div>';
  };
  V.wiz = function () {
    var w = C.state.wiz || (C.state.wiz = C.newWiz()), steps = ['Data dasar', 'Item dan tidak berlaku'];
    var head = '<ol class="steps" aria-label="Langkah pembuatan paket">' + steps.map(function (s, i) {
      var n = i + 1;
      return '<li class="' + (n === w.step ? 'on' : n < w.step ? 'done' : '') + '"' + (n === w.step ? ' aria-current="step"' : '') + '><span class="n">' + (n < w.step ? C.ic('tick', 'sm') : n) + '</span>' + s + '</li>';
    }).join('') + '</ol>';
    var body = w.step === 1 ? V.wiz1(w) : V.wiz3(w);
    return '<div class="crumb"><a href="#/paket">Paket SPJ</a>' + C.ic('chev-r', 'sm') + '<span>Buat paket</span></div><div class="page-h"><h2>Buat paket SPJ</h2></div>' + head + '<div class="panel"><div class="panel-b">' + body + '</div></div>';
  };
})();
