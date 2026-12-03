/* views.js: kerangka aplikasi (navigasi per peran, bilah atas) dan halaman masuk */
(function () {
  var C = window.CERDAS, E = C.esc;
  C.V = {};
  C.state = { route: { name: 'beranda', params: [], query: {} }, tab: 'tim', paket: { q: '', sort: 'kode', dir: 'asc', page: 1, sel: {}, status: 'all' },
    detail: { tab: 'checklist', item: null, ver: null, page: 1 }, antrian: 'semua', wiz: null, menu: false, tugas: 'perlu' };
  C.counts = function () {
    var me = C.session.userId, o = { tugas: 0, antrian: 0, tindak: 0 };
    C.visiblePaket().forEach(function (p) {
      if (p.status !== 'BERJALAN') return;
      p.items.forEach(function (it) {
        if (it.pj === me && (it.status === 'BD' || it.status === 'PP')) o.tugas += 1;
        if (it.status === 'MV') o.antrian += 1;
      });
    });
    o.tindak = C.tindak(C.flatItems({ periode: 'all', akun: 'all', tim: 'all', pj: 'all', status: 'all' })).length;
    return o;
  };
  C.V.shell = function (content, active) {
    var r = C.role(), me = C.me(), n = C.counts();
    function link(x) {
      return '<a href="' + x[3] + '"' + (x[0] === active ? ' aria-current="page"' : '') + '>' + C.ic(x[2]) + '<span>' + x[1] + '</span>' + (x[4] ? '<span class="bdg">' + x[4] + '</span>' : '') + '</a>';
    }
    var main = [['beranda', 'Beranda', 'home', '#/beranda'], ['paket', 'Paket SPJ', 'files', '#/paket']];
    if (r === 'PJ') main.push(['tugas', 'Tugas Saya', 'list', '#/tugas', n.tugas]);
    if (r === 'UMUM') main.push(['antrian', 'Antrian Verifikasi', 'inbox', '#/antrian', n.antrian]);
    if (r === 'UMUM' || r === 'PIMPINAN') main.push(['tindak', 'Perlu Tindak Lanjut', 'alert', '#/tindak-lanjut', n.tindak]);
    if (r !== 'ADMIN') main.push(['arsip', 'Arsip per Akun', 'archive', '#/arsip']);
    if (r !== 'ADMIN') main.push(['laporan', 'Laporan dan Ekspor', 'bar', '#/laporan']);
    if (r === 'UMUM') main.push(['pengaturan', 'Pengaturan Tenggat', 'gear', '#/pengaturan']);
    var adm = '';
    if (r === 'ADMIN') {
      adm = '<div class="grp">Administrasi</div>' + [['pengguna', 'Pengguna', 'user', '#/admin/pengguna'], ['tim', 'Tim dan Anggota', 'users', '#/admin/tim'],
        ['impor', 'Impor Data', 'upload', '#/admin/impor'], ['anggaran', 'Struktur Anggaran', 'tree', '#/admin/anggaran'], ['akun', 'Akun', 'table', '#/admin/akun'], ['template', 'Template', 'layers', '#/template'],
        ['jenis', 'Jenis Dokumen dan Peran', 'list', '#/admin/jenis'], ['pengaturan', 'Pengaturan', 'gear', '#/pengaturan'], ['log', 'Log Audit', 'shield', '#/admin/log']].map(link).join('');
    }
    var opts = ['UMUM', 'PJ', 'PIMPINAN', 'ADMIN'].map(function (k) { return '<option value="' + k + '"' + (k === r ? ' selected' : '') + '>' + E(C.ROLES[k]) + '</option>'; }).join('');
    return '<div class="app"><aside class="side' + (C.state.menu ? ' open' : '') + '" aria-label="Navigasi utama"><div class="brand"><span class="mk">' + C.brandMark() + '</span><div><b>CERDAS</b><small>BPS Kabupaten Buleleng</small></div></div>' +
      '<nav class="nav">' + main.map(link).join('') + adm + '<div class="grp">Lainnya</div>' + link(['tutorial', 'Tutorial', 'play', '#/tutorial']) + link(['info', 'Informasi Aplikasi', 'info', '#/info']) + '</nav></aside>' +
      '<div class="main"><header class="top"><button class="btn ghost icon menu-btn" data-action="menu" aria-label="Buka menu">' + C.ic('menu') + '</button>' +
      '<div class="search"><span aria-hidden="true">' + C.ic('search') + '</span><input class="inp" type="search" placeholder="Cari paket, kegiatan, atau dokumen" data-search aria-label="Pencarian cepat"></div><span class="sp"></span>' +
      '<div class="rolesel"><label class="lbl" for="rolesel" style="margin:0">Peran demo</label><select class="sel" id="rolesel" data-change="role">' + opts + '</select></div>' +
      '<div class="who"><span class="av" aria-hidden="true">' + E(C.initials(me.nama)) + '</span><span class="sm" style="max-width:150px"><b class="ellipsis" style="display:block">' + E(me.nama) + '</b></span>' +
      '<button class="btn sm ghost" data-action="logout">Keluar</button></div></header><main class="page" id="page">' + content + '</main></div></div>';
  };
  C.V.login = function () {
    return '<div class="login"><div class="brandp"><div><div class="row" style="gap:12px">' + C.brandMark() + '<b>CERDAS</b></div>' +
      '<p style="margin-top:24px;font-size:20px;line-height:30px">Catatan Elektronik dan Rekam Dokumen Administrasi Keuangan</p></div>' +
      '<div><p>BPS Kabupaten Buleleng</p><p class="xs" style="margin-top:8px;opacity:.85">Prototipe Tahap 1 untuk uji kegunaan. Nama pegawai, jabatan, dan tim kerja diambil dari daftar pegawai kantor agar terasa akrab. Dokumen, angka, dan status seluruhnya fiktif dan tidak menggambarkan pekerjaan siapa pun.</p></div></div>' +
      '<div class="formp"><form data-form="login" novalidate><h2>Masuk</h2><p class="muted" style="margin:4px 0 24px">Isian apa pun diterima pada prototipe. Pilih peran untuk mencoba alurnya.</p>' +
      '<div class="field"><label class="lbl" for="lg-u">Username</label><input class="inp" id="lg-u" autocomplete="off" placeholder="mis. nama.pegawai"></div>' +
      '<div class="field"><label class="lbl" for="lg-p">Password</label><input class="inp" id="lg-p" type="password" autocomplete="off" placeholder="Tidak diperiksa di prototipe"></div>' +
      '<p class="lbl" style="margin-top:24px">Masuk sebagai</p><div class="demo-roles">' +
      ['UMUM', 'PJ', 'PIMPINAN', 'ADMIN'].map(function (k) { return '<button type="button" class="btn' + (k === 'UMUM' ? ' primary' : '') + '" data-action="login" data-role="' + k + '">' + E(C.ROLES[k]) + '</button>'; }).join('') +
      '</div><div class="note info" style="margin-top:16px">Baru mencoba? <button type="button" class="linkbtn" data-action="tut-login">Mulai tutorial</button> dan praktikkan langsung dengan akun demo.</div><p class="hint" style="margin-top:16px">Pada aplikasi sebenarnya, akun dibuat admin dan diaktifkan lewat tautan sekali pakai.</p></form></div></div>';
  };
})();
