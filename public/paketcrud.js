/* paketcrud.js: ubah dan hapus paket (latihan CRUD), halaman Pengaturan yang dapat disunting (tenggat, ambang), dan Laporan */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V, A = C.act;
  function me() { return C.session.userId; }
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }

  A.ubahPaket = function (p, o) {
    if (!C.can('ubah_paket', p)) return fail('Anda tidak dapat mengubah paket ini.');
    var e = {};
    if (!o.tgl) e.tgl = 'Tanggal transaksi wajib diisi.'; else if (o.tgl > C.todayISO()) e.tgl = 'Tanggal tidak boleh mendatang.';
    if (!(o.keg || '').trim()) e.keg = 'Kegiatan wajib diisi.';
    if (!(+o.nilai > 0)) e.nilai = 'Nilai transaksi wajib diisi dan lebih dari 0.';
    if (!o.pjUtama) e.pjUtama = 'Pilih PJ utama.';
    C.LEVEL.forEach(function (L, i) { if (!o.ang[i]) e['l' + (i + 1)] = L.n + ' wajib dipilih.'; });
    if (Object.keys(e).length) return { ok: false, msg: 'Periksa isian yang ditandai.', err: e };
    var ubah = [];
    if (p.tanggal !== o.tgl) ubah.push('tanggal ' + C.fmtDate(p.tanggal) + ' menjadi ' + C.fmtDate(o.tgl));
    if (p.keg !== o.keg.trim()) ubah.push('kegiatan');
    if (+p.nilai !== +o.nilai) ubah.push('nilai ' + C.rupiah(p.nilai || 0) + ' menjadi ' + C.rupiah(+o.nilai));
    if ((p.uraian || '') !== (o.uraian || '').trim()) ubah.push('uraian');
    if ((p.ang || []).join() !== o.ang.join()) ubah.push('struktur anggaran menjadi ' + [0, 1, 2, 3, 4].map(function (i) { return C.angNode(o.ang[i]).kode; }).join('.') + '.' + p.akun);
    if (p.pjUtama !== o.pjUtama) {
      ubah.push('PJ utama ' + C.nama(p.pjUtama) + ' menjadi ' + C.nama(o.pjUtama));
      p.items.forEach(function (it) { if (it.pj === p.pjUtama && C.resolvePJ(p, it.peran).id === p.pjUtama && (it.status === 'BD' || it.status === 'PP')) it.pj = o.pjUtama; });
    }
    if (!ubah.length) return fail('Tidak ada perubahan.');
    p.tanggal = o.tgl; p.keg = o.keg.trim(); p.nilai = +o.nilai; p.uraian = (o.uraian || '').trim(); p.ang = o.ang.slice(); p.pjUtama = o.pjUtama;
    if (!p.log) p.log = [];
    p.log.push({ t: Date.now(), jenis: 'UBAH_PAKET', oleh: me(), catatan: ubah.join('; ') });
    return ok('Paket ' + p.kode + ' diperbarui.');
  };
  A.hapusPaket = function (p) {
    if (!C.can('hapus_paket', p)) return fail('Anda tidak dapat menghapus paket ini.');
    var i = C.db.paket.indexOf(p);
    if (i < 0) return fail('Paket tidak ditemukan.');
    C.db.paket.splice(i, 1);
    return ok('Paket ' + p.kode + ' dihapus.');
  };

  C.dlgUbahPaket = function (p) {
    var o = { tgl: p.tanggal, keg: p.keg || '', nilai: p.nilai || '', uraian: p.uraian || '', pjUtama: p.pjUtama, ang: (p.ang || ['', '', '', '', '']).slice() }, err = {};
    var d = C.dlg({ title: 'Ubah paket ' + p.kode, cls: 'wide', body: '', foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">Simpan perubahan</button>' });
    var body = d.q('.db'), W = C.MK_WAJIB;
    function f(id, label, inner) { return '<div class="field"><label class="lbl" for="' + id + '">' + label + '</label>' + inner + (err[id.slice(3)] ? '<div class="err">' + E(err[id.slice(3)]) + '</div>' : '') + '</div>'; }
    function draw() {
      var tpl = C.tplById(p.tplId);
      body.innerHTML = '<p class="muted" style="margin-bottom:12px">Akun <b class="mono">' + E(p.akun) + '</b> ' + E(tpl.akun) + ' &middot; ' + E(tpl.varian) + '. Akun dan varian tidak dapat diubah karena item sudah disalin; buat paket baru bila keliru. Setiap perubahan tercatat di riwayat paket.</p>' +
        '<h4 class="wz-h">Struktur anggaran (SAKTI)</h4>' + V.angFields(o.ang, err, 'data-dang="1"') +
        '<div class="grid2">' + f('up-tgl', 'Tanggal transaksi' + W, '<input class="inp" id="up-tgl" type="date" max="' + C.todayISO() + '" value="' + E(o.tgl) + '">') +
        f('up-nilai', 'Nilai transaksi (Rp)' + W, '<input class="inp" id="up-nilai" type="number" min="1" value="' + E(o.nilai) + '">') +
        f('up-pjUtama', 'PJ utama' + W, '<select class="sel" id="up-pjUtama"><option value="">Pilih PJ utama</option>' + C.pjUtamaOptions(p.tim, o.pjUtama) + '</select>') + '</div>' +
        f('up-keg', 'Kegiatan' + W, '<input class="inp" id="up-keg" value="' + E(o.keg) + '">') +
        f('up-uraian', 'Uraian' + C.MK_OPSI, '<textarea class="txa" id="up-uraian" rows="2">' + E(o.uraian) + '</textarea>') + '<div class="err" id="up-e" hidden></div>';
    }
    function baca() {
      ['tgl', 'nilai', 'keg', 'uraian', 'pjUtama'].forEach(function (k) { var x = body.querySelector('#up-' + k); if (x) o[k] = x.value; });
    }
    d.el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-dang')) {
        baca();
        var lv = +t.getAttribute('data-lv'); o.ang[lv] = t.value;
        for (var i = lv + 1; i < 5; i++) o.ang[i] = '';
        for (i = lv + 1; i < 5 && o.ang[i - 1]; i++) { var k = C.angPilihan(o.ang[i - 1], i + 1); if (k.length !== 1) break; o.ang[i] = k[0].id; }
        draw();
      }
    });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      baca();
      var r = A.ubahPaket(p, o);
      if (!r.ok) { err = r.err || {}; draw(); var er = body.querySelector('#up-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
    draw();
  };
  C.A['paket-ubah'] = function (el) { var p = C.paket(el.getAttribute('data-p')); if (p) C.dlgUbahPaket(p); };
  C.A['paket-hapus'] = function (el) {
    var p = C.paket(el.getAttribute('data-p'));
    if (!p) return;
    var d = C.dlg({ title: 'Hapus paket ' + p.kode, body: '<p style="margin-bottom:8px">Paket <b>' + E(p.keg) + '</b> beserta ' + p.items.length + ' item dan seluruh riwayatnya dihapus dari data prototipe.</p>' +
      '<div class="note">Tidak dapat dibatalkan. Bila paket hanya tidak jadi dilaksanakan, pakai <b>Batalkan</b> supaya riwayatnya tetap ada.</div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn danger" data-dlg="ok">' + C.ic('trash', 'sm') + 'Hapus paket</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = A.hapusPaket(p);
      d.close(); C.toast(r.msg, r.ok ? 'ok' : 'bad');
      if (r.ok) C.go('#/paket'); else C.render();
    });
  };

  /* Pengaturan: Subbag Umum mengatur tenggat dan ambang; Administrator mengatur semuanya */
  var FIELDS = [
    ['jamTenggatBaru', 'Tenggat item baru (jam sejak paket dibuat)', 1, 720, 'UMUM'], ['jamTenggatPerbaikan', 'Tenggat perbaikan (jam sejak dikembalikan)', 1, 720, 'UMUM'],
    ['hariBelumTerima', 'Ambang menunggu diterima Umum (hari)', 1, 60, 'UMUM'], ['hariMV', 'Ambang menunggu verifikasi (hari)', 1, 60, 'UMUM']
  ];
  A.simpanSet = function (v) {
    var r = C.role();
    if (r !== 'ADMIN' && r !== 'UMUM') return fail('Pengaturan hanya untuk Subbag Umum dan Administrator.');
    var ubah = [];
    for (var i = 0; i < FIELDS.length; i++) {
      var F = FIELDS[i], x = parseInt(v[F[0]], 10);
      if (!(x >= F[2] && x <= F[3])) return fail(F[1] + ' harus antara ' + F[2] + ' dan ' + F[3] + '.');
      if (C.SET[F[0]] !== x) { ubah.push(F[1] + ': ' + C.SET[F[0]] + ' menjadi ' + x); C.SET[F[0]] = x; }
    }
    if (r === 'ADMIN' && typeof v.larangSendiri === 'boolean' && v.larangSendiri !== C.SET.larangSendiri) { C.SET.larangSendiri = v.larangSendiri; ubah.push('Larang verifikasi sendiri: ' + (v.larangSendiri ? 'aktif' : 'mati')); }
    if (!ubah.length) return fail('Tidak ada perubahan.');
    (C.setLog = C.setLog || []).unshift({ t: Date.now(), oleh: me(), catatan: ubah.join('; ') });
    return ok('Pengaturan disimpan. ' + ubah.length + ' nilai berubah.');
  };
  V.pengaturan = function () {
    var S = C.SET, adm = C.role() === 'ADMIN';
    var rows = FIELDS.map(function (F) {
      return '<div class="field"><label class="lbl" for="st-' + F[0] + '">' + E(F[1]) + C.MK_WAJIB + '</label><input class="inp" style="max-width:160px" id="st-' + F[0] + '" type="number" min="' + F[2] + '" max="' + F[3] + '" value="' + S[F[0]] + '"></div>';
    }).join('');
    var log = (C.setLog || []).slice(0, 8).map(function (x) { return '<li><b>' + E(C.nama(x.oleh)) + '</b>, ' + C.fmtTime(x.t) + ': ' + E(x.catatan) + '</li>'; }).join('');
    var info = [['Sesi tidak aktif', '30 menit'], ['Jaringan yang diizinkan', 'subnet kantor']];
    return '<div class="page-h"><div><h2>Pengaturan</h2><p class="sub">Tenggat tindak lanjut dan ambang Perlu Tindak Lanjut dapat diatur Subbag Umum dan Administrator. Bawaan 24 jam: dokumen yang paketnya dibuat hari ini harus diserahkan paling lambat besok pada jam yang sama, begitu juga perbaikan.</p></div></div>' +
      '<div class="two"><section class="panel"><div class="panel-h"><h3 style="font-size:16px">Tenggat dan ambang</h3></div><div class="panel-b"><form data-form="set" novalidate>' + rows +
      (adm ? '<label class="chk" style="margin-bottom:16px"><input type="checkbox" id="st-larang"' + (S.larangSendiri ? ' checked' : '') + '><span>Larang Subbag Umum memverifikasi dokumen yang ia serahkan sendiri</span></label>' : '') +
      '<div class="err" id="st-e" hidden></div><button class="btn primary" type="button" data-action="set-simpan">Simpan pengaturan</button></form></div></section>' +
      '<section class="panel"><div class="panel-h"><h3 style="font-size:16px">Lainnya</h3></div><div class="panel-b"><dl class="kv">' + info.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') +
      '<dt>Larang verifikasi sendiri</dt><dd>' + (S.larangSendiri ? 'Aktif' : 'Mati') + (adm ? '' : ' <span class="muted">(diatur Administrator)</span>') + '</dd></dl>' +
      '<h4 style="margin:16px 0 8px;font-size:14px">Perubahan terakhir</h4>' + (log ? '<ul class="sm" style="margin:0;padding-left:18px">' + log + '</ul>' : '<p class="muted sm">Belum ada perubahan.</p>') + '</div></section></div>';
  };
  C.A['set-simpan'] = function () {
    var v = {};
    FIELDS.forEach(function (F) { var x = document.getElementById('st-' + F[0]); v[F[0]] = x ? x.value : C.SET[F[0]]; });
    var lg = document.getElementById('st-larang'); if (lg) v.larangSendiri = lg.checked;
    var r = A.simpanSet(v);
    if (!r.ok) { var er = document.getElementById('st-e'); if (er) { er.hidden = false; er.textContent = r.msg; } return; }
    C.toast(r.msg, 'ok'); C.render();
  };

  /* Laporan: rekap Excel di samping CSV */
  V.laporan = function () {
    var rep = [['paket', 'Rekap paket (CSV)', 'Satu baris per paket: kode, kode SAKTI, akun, tim, PJ utama, progres.'], ['item', 'Rekap item (CSV)', 'Satu baris per item: status, PJ, TGL DISERAHKAN KE UMUM, TGL DITERIMA, umur.'],
      ['tim', 'Progres per tim (CSV)', 'Jumlah item per status untuk setiap tim (bidang).']];
    var semua = C.visiblePaket(), n = C.fAktif('laporan') ? semua.filter(function (p) { return C.spjLolos('laporan', p); }).length : -1;
    return '<div class="page-h"><div><h2>Laporan dan Ekspor</h2><p class="sub">Rekap Excel memuat struktur anggaran level 1-6 untuk dicocokkan dengan SAKTI. CSV tetap tersedia untuk diolah lebih lanjut.</p></div></div>' + V.fpanel('laporan', semua) +
      (n >= 0 ? '<div class="note info" style="margin-bottom:16px">Unduhan Excel dan CSV di bawah hanya memuat <b>' + n + ' dari ' + semua.length + ' paket</b> yang cocok dengan penyaring.</div>' : '') +
      '<div class="panel" style="margin-bottom:16px"><div class="row between wrap" style="padding:16px"><div><b>Rekap Excel (.xlsx)</b><div class="muted sm">Empat lembar: Rekap Paket (kode Program, Kegiatan, KRO, RO, Komponen, Akun), Rekap Item, Rekap per Akun, dan Struktur Anggaran. Hanya paket dalam lingkup Anda.</div></div>' +
      '<div class="row wrap"><button class="btn primary" data-action="rekap-xlsx" data-k="semua">' + C.ic('download', 'sm') + 'Unduh rekap Excel</button><button class="btn" data-action="rekap-xlsx" data-k="arsip">Rekap arsip</button></div></div></div><div class="panel">' +
      rep.map(function (r) {
        return '<div class="row between wrap" style="padding:16px;border-bottom:1px solid var(--kertas-200)"><div><b>' + r[1] + '</b><div class="muted sm">' + r[2] + '</div></div><button class="btn" data-action="lap-csv" data-k="' + r[0] + '">' + C.ic('download', 'sm') + 'Unduh CSV</button></div>';
      }).join('') + '<div class="row between wrap" style="padding:16px"><div><b>Ringkasan progres (PDF)</b><div class="muted sm">Ringkasan satu halaman untuk pimpinan. Simulasi pada prototipe.</div></div>' +
      '<button class="btn" data-action="sim" data-what="Ringkasan PDF">' + C.ic('download', 'sm') + 'Unduh PDF</button></div></div>';
  };
})();
