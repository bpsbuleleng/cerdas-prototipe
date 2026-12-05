/* views5.js: wizard Buat paket, langkah 1 (data dasar). Langkah penugasan peran dihapus 5 Des 2026 atas permintaan pengguna: PJ item
   terisi otomatis dari kolom PJ template (lihat seed2.js C.defaultPenugasan dan C.resolvePJ). */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  C.newWiz = function () {
    var r = C.role(), me = C.me();
    return { step: 1, ang: ['', '', '', '', ''], akun: '', tplId: '', tim: '', pjUtama: r === 'PJ' ? me.id : '', tgl: C.todayISO(), keg: '', uraian: '', nilai: '', roleMap: {}, rmKey: '', tbOn: {}, tb: {}, extra: [], err: {} };
  };
  /* Pilihan PJ utama (permintaan pengguna 5 Des 2026): hanya ketua tim atau PJK (penanggung jawab kegiatan). Data pegawai belum
     menandai PJK, jadi di prototipe PJK = pegawai teknis yang membuat paket (dirinya sendiri); Subbag Umum yang membuat paket
     memilih PJK dari anggota tim. PJ utama yang sudah tersimpan selalu ikut ditampilkan. */
  C.pjUtamaOpsi = function (timId, cur) {
    var t = C.timById(+timId), out = [], ada = {}, me = C.session.userId;
    function add(id, ket) { if (!id || ada[id] || !C.userById(id)) return; ada[id] = 1; out.push({ id: id, ket: ket }); }
    if (t) {
      add(t.ketua, 'Ketua tim');
      if (C.role() === 'PJ') { if (t.anggota.indexOf(me) >= 0) add(me, 'PJK, Anda'); }
      else t.anggota.forEach(function (u) { add(u, 'PJK'); });
    }
    if (cur) add(cur, 'PJ utama sekarang');
    return out;
  };
  C.pjUtamaAwal = function (timId) {
    var o = C.pjUtamaOpsi(timId), me = C.session.userId;
    if (C.role() === 'PJ') for (var i = 0; i < o.length; i++) if (o[i].id === me) return me;
    return o.length ? o[0].id : '';
  };
  C.pjUtamaOptions = function (timId, sel) {
    return C.pjUtamaOpsi(timId, sel).map(function (o) { return '<option value="' + E(o.id) + '"' + (o.id === sel ? ' selected' : '') + '>' + E(C.nama(o.id)) + ' (' + E(o.ket) + ')</option>'; }).join('');
  };
  C.akunList = function () {
    var m = {};
    window.CERDAS_DATA.templates.forEach(function (t) { if (!m[t.kode]) m[t.kode] = { kode: t.kode, nama: t.akun, tpls: [] }; m[t.kode].tpls.push(t); });
    return Object.keys(m).sort().map(function (k) { return m[k]; });
  };
  V.rolesUsed = function (tpl) {
    var m = {}, out = [];
    tpl.items.forEach(function (it) { if (it.r) { if (!m[it.r]) { m[it.r] = 0; out.push(it.r); } m[it.r] += 1; } });
    return out.map(function (r) { return { r: r, n: m[r] }; });
  };
  function opt(v, t, sel) { return '<option value="' + E(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + E(t) + '</option>'; }
  function fld(key, label, inner, err, hint) {
    return '<div class="field"><label class="lbl" for="w-' + key + '">' + label + '</label>' + inner + (err ? '<div class="err">' + E(err) + '</div>' : (hint ? '<div class="hint">' + hint + '</div>' : '')) + '</div>';
  }
  C.MK_WAJIB = ' <span class="mk-wajib">wajib</span>';
  C.MK_OPSI = ' <span class="mk-opsi">opsional</span>';
  /* pilihan bertingkat level 1-5 struktur anggaran (dipakai wizard dan dialog Ubah paket) */
  V.angFields = function (ang, err, attr) {
    var W = C.MK_WAJIB;
    return '<div class="grid3">' + C.LEVEL.map(function (L, i) {
      var parent = i ? ang[i - 1] : null, ok = !i || !!parent, id = 'w-l' + (i + 1), e = err['l' + (i + 1)];
      var opts = ok ? C.angPilihan(parent, i + 1) : [], cur = ang[i] ? C.angNode(ang[i]) : null;
      if (cur && opts.indexOf(cur) < 0) opts.push(cur);
      var kosong = ok && !opts.length; /* struktur belum dilengkapi Administrator sampai Komponen */
      return '<div class="field"><label class="lbl" for="' + id + '">' + (i + 1) + '. ' + E(L.n) + W + '</label><select class="sel' + (e ? ' invalid' : '') + '" id="' + id + '" ' + attr + ' data-lv="' + i + '"' + (ok && !kosong ? '' : ' disabled') + '>' +
        '<option value="">' + (kosong ? 'Belum ada ' + E(L.n) + ' yang lengkap sampai Komponen' : ok ? 'Pilih ' + E(L.n) : 'Pilih ' + E(C.LEVEL[i - 1].n) + ' lebih dulu') + '</option>' +
        opts.map(function (n) { return opt(n.id, n.kode + ' ' + n.uraian, ang[i]); }).join('') + '</select>' + (e ? '<div class="err">' + E(e) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  };
  V.wiz1 = function (w) {
    var ak = C.akunList(), cur = null, W = C.MK_WAJIB, O = C.MK_OPSI;
    ak.forEach(function (a) { if (a.kode === w.akun) cur = a; });
    var timOpts = C.timList.filter(function (t) { return C.role() !== 'PJ' || t.anggota.indexOf(C.session.userId) >= 0 || t.ketua === C.session.userId; });
    var e = w.err;
    var inp = function (key, type, ph, extra) { return '<input class="inp' + (e[key] ? ' invalid' : '') + '" id="w-' + key + '" type="' + type + '" value="' + E(w[key]) + '" placeholder="' + (ph || '') + '" data-input="wiz" data-key="' + key + '" ' + (extra || '') + '>'; };
    var multi = cur && cur.tpls.length > 1;
    return '<h4 class="wz-h">Struktur anggaran (SAKTI)</h4><p class="hint" style="margin:-4px 0 12px">Level 1 sampai 5 di atas akun. Kode lengkapnya dipakai untuk sinkronisasi ke SAKTI dan arsip per akun.</p>' +
      V.angFields(w.ang, e, 'data-change="wiz-ang"') +
      '<h4 class="wz-h">Akun (level 6) dan data transaksi</h4><div class="grid2">' +
      fld('akun', '6. Akun' + W, '<select class="sel' + (e.akun ? ' invalid' : '') + '" id="w-akun" data-change="wiz" data-key="akun"><option value="">Pilih akun</option>' + ak.map(function (a) { return opt(a.kode, a.kode + ' ' + a.nama, w.akun); }).join('') + '</select>', e.akun) +
      fld('tplId', 'Varian template' + W, '<select class="sel' + (e.tplId ? ' invalid' : '') + '" id="w-tplId" data-change="wiz" data-key="tplId"' + (cur ? '' : ' disabled') + '><option value="">' + (cur ? 'Pilih varian' : 'Pilih akun lebih dulu') + '</option>' +
        (cur ? cur.tpls.map(function (t) { return opt(t.id, t.varian + ' (' + t.items.length + ' item)', w.tplId); }).join('') : '') + '</select>', e.tplId,
        multi ? 'Akun ini punya ' + cur.tpls.length + ' daftar kelengkapan (varian). Pilih yang sesuai jenis transaksinya.' : 'Varian = daftar kelengkapan yang disalin ke paket. Satu akun bisa punya beberapa, mis. 521213 Honor Petugas atau Honor Inda.') +
      fld('tim', 'Tim kerja (bidang)' + W, '<select class="sel' + (e.tim ? ' invalid' : '') + '" id="w-tim" data-change="wiz" data-key="tim"><option value="">Pilih tim</option>' + timOpts.map(function (t) { return opt(t.id, C.timShort(t.nama), w.tim); }).join('') + '</select>', e.tim) +
      fld('pjUtama', 'PJ utama' + W, '<select class="sel' + (e.pjUtama ? ' invalid' : '') + '" id="w-pjUtama" data-change="wiz" data-key="pjUtama"' + (w.tim ? '' : ' disabled') + '><option value="">' + (w.tim ? 'Pilih PJ utama' : 'Pilih tim lebih dulu') + '</option>' +
        (w.tim ? C.pjUtamaOptions(w.tim, w.pjUtama) : '') + '</select>', e.pjUtama, 'Ketua tim atau PJK. Item berperan Katim pada template menjadi tugas PJ utama.') +
      fld('tgl', 'Tanggal transaksi' + W, inp('tgl', 'date', '', 'max="' + C.todayISO() + '"'), e.tgl) +
      fld('nilai', 'Nilai transaksi (Rp)' + W, inp('nilai', 'number', 'mis. 1250000', 'min="1" step="1"'), e.nilai) +
      '</div>' + fld('keg', 'Kegiatan' + W, inp('keg', 'text', 'mis. Pengadaan bahan survei harga'), e.keg) +
      fld('uraian', 'Uraian' + O, '<textarea class="txa" id="w-uraian" rows="2" data-input="wiz" data-key="uraian">' + E(w.uraian) + '</textarea>', '') +
      '<div class="row" style="justify-content:flex-end;margin-top:8px"><a class="btn" href="#/paket">Batal</a><button class="btn primary" data-action="wiz-next">Lanjut' + C.ic('arrow', 'sm') + '</button></div>';
  };
})();
