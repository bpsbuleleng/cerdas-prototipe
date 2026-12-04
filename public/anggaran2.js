/* anggaran2.js: halaman admin Struktur Anggaran (tambah, ubah, hapus simpul level 1-5) dan penyuntingan peran item template */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V, A = C.act;
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }
  function dipakai(id) { return C.db.paket.filter(function (p) { return (p.ang || []).indexOf(id) >= 0; }).length; }
  function anak(id) { return C.ang.nodes.filter(function (n) { return n.parent === id; }).length; }
  C.angKodePenuh = function (n) { var k = []; while (n) { k.unshift(n.kode); n = n.parent ? C.angNode(n.parent) : null; } return k.join('.'); };

  A.angSimpan = function (o) {
    if (C.role() !== 'ADMIN') return fail('Hanya Administrator yang mengelola struktur anggaran.');
    var kode = String(o.kode || '').trim(), ur = String(o.uraian || '').trim();
    if (!kode) return fail('Kode wajib diisi.');
    if (!ur) return fail('Uraian wajib diisi.');
    var n = o.id ? C.angNode(o.id) : null, lv = n ? n.lv : o.lv, parent = n ? n.parent : (o.parent || null);
    if (/[\s.]/.test(kode) && lv !== 1) return fail('Kode level ini tidak boleh memuat spasi atau titik.');
    var kembar = C.ang.nodes.some(function (x) { return x.lv === lv && (x.parent || null) === parent && x.kode.toLowerCase() === kode.toLowerCase() && (!n || x.id !== n.id); });
    if (kembar) return fail('Kode ' + kode + ' sudah ada pada induk yang sama.');
    if (n) { n.kode = kode; n.uraian = ur; return ok(C.LEVEL[lv - 1].n + ' ' + kode + ' diperbarui.'); }
    C.ang.next = (C.ang.next || 100) + 1;
    C.ang.nodes.push({ id: 'n' + C.ang.next, lv: lv, parent: parent, kode: kode, uraian: ur });
    return ok(C.LEVEL[lv - 1].n + ' ' + kode + ' ditambahkan.');
  };
  A.angHapus = function (id) {
    if (C.role() !== 'ADMIN') return fail('Hanya Administrator yang mengelola struktur anggaran.');
    var n = C.angNode(id);
    if (!n) return fail('Data tidak ditemukan.');
    if (anak(id)) return fail('Hapus dulu ' + anak(id) + ' turunannya.');
    if (dipakai(id)) return fail('Dipakai ' + dipakai(id) + ' paket, jadi tidak dapat dihapus. Ubah uraiannya saja.');
    C.ang.nodes.splice(C.ang.nodes.indexOf(n), 1);
    return ok(C.LEVEL[n.lv - 1].n + ' ' + n.kode + ' dihapus.');
  };

  C.dlgAng = function (o) {
    var n = o.id ? C.angNode(o.id) : null, lv = n ? n.lv : o.lv, par = n ? (n.parent && C.angNode(n.parent)) : (o.parent && C.angNode(o.parent));
    var W = C.MK_WAJIB, d = C.dlg({ title: (n ? 'Ubah ' : 'Tambah ') + C.LEVEL[lv - 1].n + ' (level ' + lv + ')',
      body: (par ? '<p class="muted" style="margin-bottom:12px">Induk: <span class="mono">' + E(C.angKodePenuh(par)) + '</span> ' + E(par.uraian) + '</p>' : '') +
        '<div class="field"><label class="lbl" for="ag-k">Kode' + W + '</label><input class="inp mono" id="ag-k" value="' + E(n ? n.kode : '') + '" placeholder="' + (lv === 1 ? 'mis. 054.01.WA' : lv === 3 ? 'mis. EBA' : 'mis. 051') + '" autofocus></div>' +
        '<div class="field" style="margin:0"><label class="lbl" for="ag-u">Uraian' + W + '</label><input class="inp" id="ag-u" value="' + E(n ? n.uraian : '') + '"><div class="err" id="ag-e" hidden></div></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">Simpan</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = A.angSimpan({ id: n ? n.id : null, lv: lv, parent: o.parent, kode: d.q('#ag-k').value, uraian: d.q('#ag-u').value });
      if (!r.ok) { var er = d.q('#ag-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };
  C.A['ang-tambah'] = function (el) { C.dlgAng({ lv: +el.getAttribute('data-lv'), parent: el.getAttribute('data-parent') || null }); };
  C.A['ang-ubah'] = function (el) { C.dlgAng({ id: el.getAttribute('data-id') }); };
  C.A['ang-hapus'] = function (el) {
    var n = C.angNode(el.getAttribute('data-id'));
    if (!n) return;
    var d = C.dlg({ title: 'Hapus ' + C.LEVEL[n.lv - 1].n, body: '<p>Hapus <span class="mono">' + E(C.angKodePenuh(n)) + '</span> ' + E(n.uraian) + '?</p><div class="err" id="ah-e" hidden></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn danger" data-dlg="ok">Hapus</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = A.angHapus(n.id);
      if (!r.ok) { var er = d.q('#ah-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };

  V.anggaran = function () {
    var rows = [];
    function jalan(parent, lv) {
      C.angChildren(parent, lv).forEach(function (n) {
        var pk = dipakai(n.id), btn = function (a, t, x) { return '<button class="btn sm' + (x || '') + '" data-action="' + a + '" data-id="' + n.id + '" data-lv="' + (n.lv + 1) + '" data-parent="' + n.id + '">' + t + '</button>'; };
        rows.push('<tr><td data-l="Level" data-sort="' + n.lv + '"><span class="tag">' + n.lv + ' ' + E(C.LEVEL[n.lv - 1].n) + '</span></td><td data-l="Kode" class="mono nowrap">' + E(n.kode) + '</td>' +
          '<td data-l="Uraian"><span style="padding-left:' + ((n.lv - 1) * 16) + 'px;display:inline-block">' + E(n.uraian) +
          (C.angLengkap(n) ? '' : ' <span class="tag warn" title="Tambahkan turunan sampai Komponen supaya muncul di pilihan Buat paket">belum sampai Komponen</span>') + '</span></td><td data-l="Kode lengkap" class="mono xs nowrap">' + E(C.angKodePenuh(n)) + '</td>' +
          '<td data-l="Dipakai" class="num">' + pk + ' paket</td><td data-l="Aksi"><div class="row wrap">' + (n.lv < 5 ? btn('ang-tambah', C.ic('plus', 'sm') + C.LEVEL[n.lv].n) : '') +
          btn('ang-ubah', 'Ubah') + btn('ang-hapus', 'Hapus', ' danger') + '</div></td></tr>');
        if (n.lv < 5) jalan(n.id, n.lv + 1);
      });
    }
    jalan(null, 1);
    return '<div class="page-h"><div><h2>Struktur Anggaran</h2><p class="sub">Level 1-5 di atas akun (level 6): ' + C.LEVEL.map(function (l) { return l.n; }).join(', ') + '. Kode lengkap paket dipakai untuk sinkronisasi ke SAKTI.</p></div>' +
      '<button class="btn primary" data-action="ang-tambah" data-lv="1">' + C.ic('plus', 'sm') + 'Tambah Program</button></div>' +
      '<div class="note warn" style="margin-bottom:12px"><b>Data contoh.</b> Kode dan uraian ini hanya ilustrasi dan harus diganti dengan POK/DIPA kantor. Level Sub Komponen belum dipakai; bila perlu, kodenya dapat disisipkan sebelum akun. Simpul bertanda <b>belum sampai Komponen</b> tidak muncul di pilihan Buat paket sampai turunannya lengkap.</div>' +
      '<div class="tblwrap"><table class="tbl rt" data-unit="baris"><thead><tr><th data-filter="Level">Level</th><th>Kode</th><th>Uraian</th><th>Kode lengkap</th><th class="num">Dipakai</th><th class="nosort">Aksi</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  };
  var admin0 = V.admin;
  V.admin = function (slug) { return slug === 'anggaran' ? V.anggaran() : admin0(slug); };

  /* Template: peran item dapat diubah Administrator (berlaku untuk paket baru) */
  C.tplEdit = {};
  A.tplPeran = function (tplId, idx, r) {
    if (C.role() !== 'ADMIN') return fail('Hanya Administrator yang mengubah template.');
    var t = C.tplById(tplId), it = t && t.items[idx];
    if (!it) return fail('Item tidak ditemukan.');
    it.r = r || null; it.r2 = null; C.tplEdit[tplId + '|' + idx] = it.r;
    return ok('Peran "' + C.short(it.t) + '" menjadi ' + (it.r ? C.PERAN[it.r] : 'PJ utama') + '. Berlaku untuk paket baru.');
  };
  C.H['tpl-peran'] = function (t) {
    var r = A.tplPeran(t.getAttribute('data-t'), +t.getAttribute('data-idx'), t.value);
    C.toast(r.msg, r.ok ? 'ok' : 'bad'); C.render();
  };
  var tdet0 = V.templateDetail;
  V.templateDetail = function (id) {
    var h = tdet0(id), t = C.tplById(id);
    if (!t) return h;
    var adj = (window.CERDAS_PENYESUAIAN || []).filter(function (x) { return x.tpl === id; });
    var note = adj.length ? '<div class="note info" style="margin-bottom:12px"><b>Penyesuaian 23 Nov 2026:</b> ' + adj.map(function (x) { return E(C.short(x.item)) + ' (' + E(C.PERAN[x.dari] || x.dari) + ' menjadi PJ utama)'; }).join('; ') + '.</div>' : '';
    /* ganti sel Peran PJ menjadi daftar pilihan */
    var opsi = [['', 'PJ utama']].concat(Object.keys(C.PERAN).filter(function (k) { return k !== 'PJ_UTAMA'; }).map(function (k) { return [k, C.PERAN[k]]; }));
    var i = 0;
    h = h.replace(/<td data-l="Peran PJ" data-v="[^"]*">[\s\S]*?<\/td>/g, function () {
      var it = t.items[i], idx = i; i += 1;
      return '<td data-l="Peran PJ" data-v="' + E(it.r ? C.PERAN[it.r] : 'PJ utama') + '"><select class="sel" data-change="tpl-peran" data-t="' + E(id) + '" data-idx="' + idx + '" aria-label="Peran PJ untuk ' + E(C.short(it.t)) + '">' +
        opsi.map(function (o) { return '<option value="' + o[0] + '"' + ((it.r || '') === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select></td>';
    });
    h = h.replace('<th data-filter="Peran PJ">Peran PJ</th>', '<th data-filter="Peran PJ" class="nosort">Peran PJ</th>');
    return h.replace('<div class="note info" style="margin-bottom:12px">Template yang sudah dipakai', note + '<div class="note info" style="margin-bottom:12px">Peran PJ dapat diubah langsung di tabel dan tersimpan; paket yang sudah ada tidak berubah. Template yang sudah dipakai');
  };
})();
