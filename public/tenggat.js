/* tenggat.js: tenggat tindak lanjut dan notifikasi (permintaan pengguna 23 Nov 2026). Setiap item yang belum disampaikan harus
   ditindaklanjuti paling lambat jamTenggatBaru jam sejak paket dibuat, dan item yang dikembalikan paling lambat jamTenggatPerbaikan
   jam sejak dikembalikan (bawaan 24 jam, jadi tenggatnya besok pada jam yang sama). Nilainya diatur Subbag Umum dan Administrator. */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V, JAM = 3600000;
  C.SET.jamTenggatBaru = 24;
  C.SET.jamTenggatPerbaikan = 24;
  var MULAI_PP = { KEMBALIKAN: 1, TOLAK_PENGAJUAN: 1, BUKA_KEMBALI: 1 };

  C.tenggat = function (p, it) {
    if (p.status !== 'BERJALAN') return null;
    var mulai, jam, jenis;
    if (it.status === 'BD') { mulai = p.dibuat; jam = C.SET.jamTenggatBaru; jenis = 'baru'; }
    else if (it.status === 'PP') {
      mulai = null;
      for (var i = it.riwayat.length - 1; i >= 0; i--) { if (MULAI_PP[it.riwayat[i].jenis]) { mulai = it.riwayat[i].t; break; } }
      if (mulai == null) mulai = it.tglKembali ? C.parseISO(it.tglKembali).getTime() + 8 * JAM : p.dibuat;
      jam = C.SET.jamTenggatPerbaikan; jenis = 'perbaikan';
    } else return null;
    var batas = mulai + jam * JAM, sisa = batas - Date.now();
    return { mulai: mulai, batas: batas, sisa: sisa, lewat: sisa < 0, jenis: jenis, jam: jam };
  };
  C.durasi = function (ms) {
    ms = Math.abs(ms);
    var h = Math.floor(ms / 86400000), j = Math.floor((ms % 86400000) / JAM), m = Math.floor((ms % JAM) / 60000);
    if (h) return h + ' hari' + (j ? ' ' + j + ' jam' : '');
    if (j) return j + ' jam' + (m && j < 3 ? ' ' + m + ' menit' : '');
    return Math.max(1, m) + ' menit';
  };
  C.tenggatTeks = function (t) {
    if (!t) return '';
    return t.lewat ? 'Terlambat ' + C.durasi(t.sisa) : 'Tenggat ' + C.durasi(t.sisa) + ' lagi';
  };
  C.tenggatTag = function (p, it) {
    var t = C.tenggat(p, it);
    if (!t) return '';
    return '<span class="tg ' + (t.lewat ? 'lewat' : t.sisa < 6 * JAM ? 'dekat' : '') + '" title="Batas ' + E(C.fmtTime(t.batas)) + '">' + C.ic('clock', 'sm') + E(C.tenggatTeks(t)) + '</span>';
  };
  C.tenggatNote = function (p, it) {
    var t = C.tenggat(p, it);
    if (!t) return '';
    var dari = t.jenis === 'baru' ? 'paket dibuat' : 'dokumen dikembalikan';
    return '<div class="note ' + (t.lewat ? '' : 'warn') + '" style="margin-top:8px"><b>' + E(C.tenggatTeks(t)) + '.</b> Tenggat ' + t.jam + ' jam sejak ' + dari + ': ' + E(C.fmtTime(t.batas)) + '.</div>';
  };

  /* daftar notifikasi: PJ melihat item miliknya, Subbag Umum dan Pimpinan melihat semua; Administrator tidak menerima */
  C.notifList = function () {
    var r = C.role(), me = C.session.userId, out = [];
    if (r === 'ADMIN') return out;
    C.visiblePaket().forEach(function (p) {
      if (p.status !== 'BERJALAN') return;
      p.items.forEach(function (it) {
        if (r === 'PJ' && it.pj !== me) return;
        var t = C.tenggat(p, it);
        if (t && (t.lewat || t.sisa < 6 * JAM)) out.push({ p: p, it: it, t: t });
      });
    });
    return out.sort(function (a, b) { return a.t.sisa - b.t.sisa; });
  };

  /* Perlu Tindak Lanjut: belum disampaikan dan perlu perbaikan memakai tenggat jam; menunggu Umum tetap memakai ambang hari */
  C.tindak = function (list) {
    var S = C.SET;
    return list.filter(function (x) { return x.p.status === 'BERJALAN'; }).map(function (x) {
      var it = x.it, t = C.tenggat(x.p, it), a = C.umurItem(x.p, it), on = false, label = '';
      if (t) { on = t.lewat; label = C.tenggatTeks(t); }
      else if (it.status === 'MV') {
        on = (it.tglTerima || it.jenisPengajuan === 'TIDAK_BERLAKU') ? a >= S.hariMV : a >= S.hariBelumTerima;
        label = a + ' hari menunggu Umum';
      }
      return on ? { p: x.p, it: it, umur: a, t: t, label: label, kunci: t ? -t.sisa : a * 86400000 } : null;
    }).filter(Boolean).sort(function (a, b) { return b.kunci - a.kunci; });
  };

  V.tindak = function () {
    var semua = C.tindak(C.flatItems({})), S = C.SET;
    var bar = V.spjBar('tindak', semua.map(function (x) { return x.p; }));
    var list = semua.filter(function (x) { return C.spjLolos('tindak', x.p); });
    var body = list.length ? '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>Dokumen</th><th>Paket</th><th data-filter="PJ">PJ</th><th data-filter="Status">Status</th><th class="num">Keterlambatan</th></tr></thead><tbody>' + list.map(function (x) {
      return '<tr class="click" data-href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><td data-l="Dokumen"><b>' + E(C.short(x.it.nama)) + '</b></td><td data-l="Paket"><span class="mono">' + E(x.p.kode) + '</span><div class="xs muted">' + E(C.timShort(C.timById(x.p.tim).nama)) + '</div></td>' +
        '<td data-l="PJ">' + E(C.nama(x.it.pj)) + '</td><td data-l="Status" data-v="' + E(C.STATUS[x.it.status].short) + '" data-sort="' + C.STATUS_URUT[x.it.status] + '">' + C.badge(x.it.status) + '</td><td data-l="Keterlambatan" class="num bad-t" data-sort="' + x.kunci + '">' + E(x.label) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : C.empty('check', 'Tidak ada yang tertahan', semua.length ? 'Tidak ada pada SPJ yang dipilih.' : 'Semua item masih dalam tenggat.');
    var atur = (C.role() === 'UMUM' || C.role() === 'ADMIN') ? ' <a href="#/pengaturan">Ubah tenggat</a>' : '';
    return '<div class="page-h"><div><h2>Perlu Tindak Lanjut</h2><p class="sub">Tenggat: belum disampaikan ' + S.jamTenggatBaru + ' jam sejak paket dibuat, perlu perbaikan ' + S.jamTenggatPerbaikan + ' jam sejak dikembalikan. Menunggu Umum: belum diterima ' + S.hariBelumTerima + ' hari, belum diverifikasi ' + S.hariMV + ' hari.' + atur + '</p></div></div>' + bar + body;
  };

  /* lonceng notifikasi di bilah atas */
  C.notifOpen = false;
  C.notifHTML = function () {
    if (C.role() === 'ADMIN') return '';
    if (C.notifOpen && C.notifHash !== location.hash) C.notifOpen = false; /* tutup saat pindah halaman */
    var L = C.notifList(), n = L.filter(function (x) { return x.t.lewat; }).length;
    var btn = '<button class="btn ghost icon notif-btn" data-action="notif" aria-expanded="' + C.notifOpen + '" aria-label="Notifikasi tenggat: ' + n + ' terlambat">' + C.ic('bell') + (n ? '<span class="nb">' + (n > 99 ? '99+' : n) + '</span>' : '') + '</button>';
    if (!C.notifOpen) return '<div class="notif">' + btn + '</div>';
    var rows = L.slice(0, 40).map(function (x) {
      return '<a class="nrow" href="#/paket/' + x.p.id + '?item=' + x.it.id + '" data-action="notif-go"><span class="nd ' + (x.t.lewat ? 'lewat' : 'dekat') + '" aria-hidden="true"></span><span class="grow"><b class="ellipsis" style="display:block">' + E(C.short(x.it.nama)) + '</b>' +
        '<span class="xs muted ellipsis" style="display:block">' + E(x.p.kode) + ' &middot; ' + E(C.nama(x.it.pj)) + ' &middot; ' + (x.t.jenis === 'baru' ? 'belum diserahkan' : 'perlu perbaikan') + '</span></span><span class="xs nowrap ' + (x.t.lewat ? 'bad-t' : 'warn-t') + '">' + E(C.tenggatTeks(x.t)) + '</span></a>';
    }).join('');
    var r = C.role();
    var foot = (r === 'UMUM' || r === 'PIMPINAN' ? '<a href="#/tindak-lanjut" data-action="notif-go">Perlu Tindak Lanjut</a>' : '<a href="#/tugas" data-action="notif-go">Tugas Saya</a>') +
      (r === 'UMUM' ? '<a href="#/pengaturan" data-action="notif-go">Atur tenggat</a>' : '');
    return '<div class="notif">' + btn + '<div class="npanel" role="dialog" aria-label="Notifikasi tenggat"><div class="nh"><b>Tenggat tindak lanjut</b><span class="xs muted">' + n + ' terlambat, ' + (L.length - n) + ' segera</span></div>' +
      (rows || '<p class="muted sm" style="padding:16px">Tidak ada dokumen yang melewati atau mendekati tenggat.</p>') + (L.length > 40 ? '<p class="xs muted" style="padding:8px 16px">dan ' + (L.length - 40) + ' lainnya.</p>' : '') + '<div class="nf">' + foot + '</div></div></div>';
  };
  C.A.notif = function () { C.notifOpen = !C.notifOpen; C.notifHash = location.hash; C.render(); var b = document.querySelector('.notif-btn'); if (b) b.focus({ preventScroll: true }); };
  C.A['notif-go'] = function (el) { C.notifOpen = false; C.go(el.getAttribute('href')); };
  document.addEventListener('mousedown', function (e) {
    if (C.notifOpen && e.target.closest && !e.target.closest('.notif')) { C.notifOpen = false; var n = document.querySelector('.notif'); if (n) n.outerHTML = C.notifHTML(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && C.notifOpen) { C.notifOpen = false; C.render(); var b = document.querySelector('.notif-btn'); if (b) b.focus({ preventScroll: true }); }
  });
  /* sisipkan lonceng ke bilah atas (sebelum pilihan peran) */
  var shell0 = V.shell;
  V.shell = function (content, active) {
    var h = shell0(content, active);
    return h.replace('<div class="rolesel">', C.notifHTML() + '<div class="rolesel">');
  };
  /* pemberitahuan saat masuk atau berganti peran */
  C.notifToast = function () {
    var n = C.notifList().filter(function (x) { return x.t.lewat; }).length;
    if (n) setTimeout(function () { C.toast(n + ' dokumen melewati tenggat tindak lanjut. Lihat lonceng di kanan atas.', 'bad'); }, 300);
  };
  var login0 = C.doLogin;
  C.doLogin = function (role) { login0(role); C.notifToast(); };
  var role0 = C.H.role;
  C.H.role = function (t) { C.notifOpen = false; C.resetFilters(); C.state.spj = {}; role0(t); C.notifToast(); };

  /* Tugas Saya: kolom cari, penyaring SPJ/Status/Akun, centang serah, dan tenggat */
  V.tugas = function () {
    var f = C.state.tugas, me = C.session.userId, rows = [], q = (C.state.tugasQ || '').toLowerCase().trim();
    C.visiblePaket().forEach(function (p) {
      if (p.status !== 'BERJALAN') return;
      p.items.forEach(function (it) { if (it.pj === me) rows.push({ p: p, it: it, umur: C.umurItem(p, it), t: C.tenggat(p, it) }); });
    });
    var bar = V.spjBar('tugas', rows.map(function (x) { return x.p; }));
    rows = rows.filter(function (x) { return C.spjLolos('tugas', x.p); });
    var perlu = rows.filter(function (x) { return x.it.status === 'BD' || x.it.status === 'PP'; });
    var show = !f.length ? rows : rows.filter(function (x) {
      return (f.indexOf('perlu') >= 0 && (x.it.status === 'BD' || x.it.status === 'PP')) || (f.indexOf('umum') >= 0 && x.it.status === 'MV');
    });
    if (q) show = show.filter(function (x) {
      var hay = (x.it.nama + ' ' + x.p.kode + ' ' + x.p.keg + ' ' + x.p.akun + ' ' + C.tplById(x.p.tplId).akun + ' ' + C.STATUS[x.it.status].short + ' ' + (x.it.catatanVerif || '')).toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    });
    show = show.slice().sort(function (a, b) { return (a.t ? a.t.sisa : 9e15) - (b.t ? b.t.sisa : 9e15) || b.umur - a.umur; });
    var body = show.length ? '<div class="tblwrap"><table class="tbl rt" data-unit="item"><thead><tr><th>Dokumen</th><th data-filter="Status">Status</th><th>Tenggat</th><th class="nosort">Centang serah</th><th>Paket</th><th data-filter="Akun">Akun</th><th>Catatan</th></tr></thead><tbody>' + show.map(function (x) {
      var tpl = C.tplById(x.p.tplId);
      return '<tr><td data-l="Dokumen"><a href="#/paket/' + x.p.id + '?item=' + x.it.id + '"><b>' + E(C.short(x.it.nama)) + '</b></a><div class="xs muted">' + C.peranTag(x.it) + '</div></td>' +
        '<td data-l="Status" data-v="' + E(C.STATUS[x.it.status].short) + '" data-sort="' + C.STATUS_URUT[x.it.status] + '">' + C.badge(x.it.status) + '</td>' +
        '<td data-l="Tenggat" data-sort="' + (x.t ? x.t.sisa : '') + '">' + (x.t ? C.tenggatTag(x.p, x.it) : '<span class="muted">' + x.umur + ' hr</span>') + '</td>' +
        '<td data-l="Centang serah">' + C.cekHTML(x.p, x.it, 'serah') + '</td>' +
        '<td data-l="Paket"><span class="mono">' + E(x.p.kode) + '</span><div class="xs muted">' + E(x.p.keg) + '</div></td>' +
        '<td data-l="Akun" data-v="' + E(x.p.akun + ' ' + tpl.akun) + '"><b class="mono">' + E(x.p.akun) + '</b><div class="xs muted">' + E(tpl.varian) + '</div></td>' +
        '<td data-l="Catatan" class="sm">' + (x.it.status === 'PP' ? '<span style="color:var(--pp-fg)">' + E(x.it.catatanVerif) + '</span>' : '<span class="muted">-</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : C.empty('check', 'Tidak ada tugas', q ? 'Tidak ada yang cocok dengan kata kunci.' : 'Tidak ada item pada pilihan ini.');
    var telat = perlu.filter(function (x) { return x.t && x.t.lewat; }).length;
    return '<div class="page-h"><div><h2>Tugas Saya</h2><p class="sub">' + perlu.length + ' item menunggu tindakan Anda sebagai PJ' + (telat ? ', <b class="bad-t">' + telat + ' melewati tenggat</b>' : '') +
      '. Serahkan dokumen fisik ke Subbag Umum lalu centang <b>Serah</b>.</p></div></div>' + bar +
      '<div class="row wrap between" style="margin-bottom:12px">' + V.chips(f, [['perlu', 'Perlu tindakan'], ['umum', 'Menunggu Umum'], ['semua', 'Semua']], 'tugas').replace('margin-bottom:12px', 'margin:0') +
      '<div class="field" style="margin:0;min-width:260px;flex:0 1 360px"><label class="sr-only" for="tq">Cari tugas</label><input class="inp" id="tq" type="search" placeholder="Cari dokumen, paket, kegiatan, atau akun" value="' + E(C.state.tugasQ || '') + '" data-input="tq"></div></div>' + body;
  };
  C.I.tq = function (t) { C.state.tugasQ = t.value; C.render(); };
})();
