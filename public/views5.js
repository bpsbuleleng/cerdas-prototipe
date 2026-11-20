/* views5.js: wizard Buat paket, langkah 1 (data dasar) dan 2 (penugasan peran) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  C.newWiz = function () {
    var r = C.role(), me = C.me();
    return { step: 1, akun: '', tplId: '', tim: '', pjUtama: r === 'PJ' ? me.id : '', tgl: C.todayISO(), kwt: '', keg: '', uraian: '', nilai: '', roleMap: {}, rmKey: '', tbOn: {}, tb: {}, extra: [], err: {} };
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
  V.wiz1 = function (w) {
    var ak = C.akunList(), cur = null;
    ak.forEach(function (a) { if (a.kode === w.akun) cur = a; });
    var timOpts = C.timList.filter(function (t) { return C.role() !== 'PJ' || t.anggota.indexOf(C.session.userId) >= 0; });
    var e = w.err;
    var inp = function (key, type, ph, extra) { return '<input class="inp' + (e[key] ? ' invalid' : '') + '" id="w-' + key + '" type="' + type + '" value="' + E(w[key]) + '" placeholder="' + (ph || '') + '" data-input="wiz" data-key="' + key + '" ' + (extra || '') + '>'; };
    var dup = '';
    if (e.kwt) dup = e.kwt;
    return '<div class="grid2">' +
      fld('akun', 'Akun', '<select class="sel' + (e.akun ? ' invalid' : '') + '" id="w-akun" data-change="wiz" data-key="akun"><option value="">Pilih akun</option>' + ak.map(function (a) { return opt(a.kode, a.kode + ' ' + a.nama, w.akun); }).join('') + '</select>', e.akun) +
      fld('tplId', 'Varian template', '<select class="sel' + (e.tplId ? ' invalid' : '') + '" id="w-tplId" data-change="wiz" data-key="tplId"' + (cur ? '' : ' disabled') + '><option value="">' + (cur ? 'Pilih varian' : 'Pilih akun lebih dulu') + '</option>' +
        (cur ? cur.tpls.map(function (t) { return opt(t.id, t.varian + ' (' + t.items.length + ' item)', w.tplId); }).join('') : '') + '</select>', e.tplId, 'Daftar kelengkapan yang disalin ke paket.') +
      fld('tim', 'Tim kerja (bidang)', '<select class="sel' + (e.tim ? ' invalid' : '') + '" id="w-tim" data-change="wiz" data-key="tim"><option value="">Pilih tim</option>' + timOpts.map(function (t) { return opt(t.id, C.timShort(t.nama), w.tim); }).join('') + '</select>', e.tim) +
      fld('pjUtama', 'PJ utama', '<select class="sel' + (e.pjUtama ? ' invalid' : '') + '" id="w-pjUtama" data-change="wiz" data-key="pjUtama"><option value="">Pilih PJ utama</option>' + C.userOptions(w.pjUtama) + '</select>', e.pjUtama) +
      fld('tgl', 'Tanggal transaksi', inp('tgl', 'date', '', 'max="' + C.todayISO() + '"'), e.tgl) +
      fld('kwt', 'No. KWT <span class="opt">(opsional)</span>', inp('kwt', 'text', 'mis. KWT-0101'), dup, 'Nomor yang sama pada tahun anggaran yang sama ditolak.') +
      '</div>' + fld('keg', 'Kegiatan <span class="opt">(opsional)</span>', inp('keg', 'text', 'mis. Pengadaan bahan survei'), '') +
      '<div class="grid2">' + fld('nilai', 'Nilai transaksi (Rp) <span class="opt">(opsional)</span>', inp('nilai', 'number', '0', 'min="0"'), '', 'Boleh dikosongkan.') +
      fld('uraian', 'Uraian <span class="opt">(opsional)</span>', '<textarea class="txa" id="w-uraian" rows="2" data-input="wiz" data-key="uraian">' + E(w.uraian) + '</textarea>', '') + '</div>' +
      '<div class="row" style="justify-content:flex-end;margin-top:8px"><a class="btn" href="#/paket">Batal</a><button class="btn primary" data-action="wiz-next">Lanjut' + C.ic('arrow', 'sm') + '</button></div>';
  };
  V.wiz2 = function (w) {
    var tpl = C.tplById(w.tplId), tim = C.timById(w.tim), used = V.rolesUsed(tpl);
    var rows = used.map(function (u) {
      var src = C.PERAN_SUMBER[u.r], cell, how;
      if (src === 'PJ_UTAMA') { cell = '<span class="muted">PJ utama mengumpulkan dari pihak terkait</span>'; how = 'PJ utama'; }
      else {
        var v = w.roleMap[u.r] || '';
        var pool = C.users.filter(function (x) { return x.roles.indexOf('PJ') >= 0; });
        cell = '<select class="sel" data-change="wiz-role" data-peran="' + u.r + '" aria-label="Pengguna untuk peran ' + E(C.PERAN[u.r]) + '"><option value="">Belum ditentukan (PJ utama)</option>' +
          pool.map(function (x) { return opt(x.id, x.nama, v); }).join('') + '</select>';
        how = src === 'KETUA_TIM' ? 'Ketua tim paket' : src === 'DEFAULT' ? 'Pejabat bawaan' : 'Dipilih per paket';
      }
      return '<tr><td data-l="Peran"><b>' + E(C.PERAN[u.r]) + '</b></td><td data-l="Cara terisi">' + how + '</td><td data-l="Pengguna" style="min-width:240px">' + cell + '</td><td data-l="Item" class="num">' + u.n + '</td></tr>';
    }).join('');
    return '<p class="muted" style="margin-bottom:12px">Peran pada template (' + E(tpl.sheet) + ') diterjemahkan menjadi orang. Item mewarisi penugasan ini dan PJ-nya dapat diganti per item sesudah paket dibuat.</p>' +
      '<div class="tblwrap"><table class="tbl rt"><thead><tr><th>Peran penugasan</th><th>Cara terisi</th><th class="nosort">Pengguna</th><th class="num">Item</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="hint" style="margin-top:8px">Tim: ' + E(C.timShort(tim.nama)) + '. Peran tanpa pengguna ditandai "belum ditentukan" dan sementara dipegang PJ utama.</p>' +
      '<div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-action="wiz-prev">Kembali</button><button class="btn primary" data-action="wiz-next">Lanjut' + C.ic('arrow', 'sm') + '</button></div>';
  };
})();
