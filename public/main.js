/* main.js: router berbasis hash, penjaga peran, dan penyaji halaman */
(function () {
  var C = window.CERDAS, V = C.V;
  var lastKey = '';
  function parse() {
    var h = location.hash || '#/beranda', q = {}, path = h.slice(1), i = path.indexOf('?');
    if (i >= 0) {
      path.slice(i + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
      path = path.slice(0, i);
    }
    return { seg: path.split('/').filter(Boolean), query: q };
  }
  C.route = function () {
    var r = parse(), s = r.seg, name = s[0] || 'beranda', params = s.slice(1);
    if (name === 'paket') { if (params[0] === 'baru') name = 'paket-baru'; else if (params[0]) name = 'paket-detail'; }
    if (name === 'template' && params[0]) name = 'template-detail';
    return { name: name, params: params, query: r.query };
  };
  C.allowed = function (name) {
    var r = C.role();
    if (name === 'tugas') return r === 'PJ';
    if (name === 'antrian') return r === 'UMUM';
    if (name === 'tindak-lanjut') return r === 'UMUM' || r === 'PIMPINAN';
    if (name === 'laporan' || name === 'arsip') return r !== 'ADMIN';
    if (name === 'pengaturan') return r === 'ADMIN' || r === 'UMUM';
    if (name === 'paket-baru') return C.can('buat_paket');
    if (name === 'template' || name === 'template-detail' || name === 'admin') return r === 'ADMIN';
    return true;
  };
  var TITLES = { beranda: 'Beranda', paket: 'Paket SPJ', 'paket-baru': 'Buat paket', 'paket-detail': 'Detail paket', tugas: 'Tugas Saya', antrian: 'Antrian Verifikasi', 'tindak-lanjut': 'Perlu Tindak Lanjut',
    laporan: 'Laporan', arsip: 'Arsip per Akun', pengaturan: 'Pengaturan', cari: 'Pencarian', template: 'Template', 'template-detail': 'Template', admin: 'Administrasi', info: 'Informasi Aplikasi', tutorial: 'Tutorial' };
  C.render = function (animate) {
    var app = document.getElementById('app'), banner = document.getElementById('env-banner');
    if (!C.session.auth) { app.innerHTML = V.login(); document.title = 'Masuk | CERDAS (prototipe)'; return; }
    var rt = C.route();
    if (!C.allowed(rt.name)) { C.toast('Halaman itu tidak tersedia untuk peran ' + C.ROLES[C.role()] + '.'); location.hash = '#/beranda'; return; }
    C.state.route = rt;
    var key = rt.name + '/' + rt.params.join('/') + '?' + (rt.query.item || '');
    var changed = key !== lastKey;
    if (rt.name === 'paket-detail') {
      var D = C.state.detail;
      if (D.pid !== rt.params[0]) { C.state.detail = D = { tab: 'checklist', item: null, ver: null, page: 1, pid: rt.params[0] }; }
      if (rt.query.item && lastKey.split('?')[1] !== rt.query.item) { D.item = rt.query.item; D.ver = null; D.page = 1; }
    }
    var content, active = rt.name;
    if (rt.name === 'beranda') content = V.beranda();
    else if (rt.name === 'paket') content = V.paketList();
    else if (rt.name === 'paket-baru') { content = V.wiz(); active = 'paket'; }
    else if (rt.name === 'paket-detail') { content = V.paketDetail(rt.params[0]); active = 'paket'; }
    else if (rt.name === 'tugas') content = V.tugas();
    else if (rt.name === 'antrian') content = V.antrian();
    else if (rt.name === 'tindak-lanjut') { content = V.tindak(); active = 'tindak'; }
    else if (rt.name === 'laporan') content = V.laporan();
    else if (rt.name === 'arsip') content = V.arsip();
    else if (rt.name === 'pengaturan') { content = V.pengaturan(); active = 'pengaturan'; }
    else if (rt.name === 'cari') { content = V.cari(rt.query.q); active = ''; }
    else if (rt.name === 'template') { content = V.templateList(); active = 'template'; }
    else if (rt.name === 'template-detail') { content = V.templateDetail(rt.params[0]); active = 'template'; }
    else if (rt.name === 'admin' && rt.params[0] === 'pengaturan') { content = V.pengaturan(); active = 'pengaturan'; }
    else if (rt.name === 'admin') { content = rt.params[0] === 'pengguna' ? V.pengguna() : V.admin(rt.params[0]); active = rt.params[0] || 'impor'; }
    else if (rt.name === 'info') content = V.info();
    else if (rt.name === 'tutorial') content = V.tutorial();
    else content = V.beranda();
    var y = window.scrollY, ip = document.querySelector('.ipanel'), ips = ip ? ip.scrollTop : 0, fp = C.fpGet ? C.fpGet() : null;
    app.innerHTML = V.shell(content, active);
    if (C.enhance) C.enhance();
    var pg = document.getElementById('page');
    if (changed || animate) { if (pg) pg.classList.add('enter'); window.scrollTo(0, 0); }
    else { window.scrollTo(0, y); var np = document.querySelector('.ipanel'); if (np && ip && !C.state.panelReset) np.scrollTop = ips; }
    C.state.panelReset = false;
    if (fp && C.fpSet) C.fpSet(fp);
    else if (changed) { var h2 = document.querySelector('#page h2'); if (h2) h2.focus({ preventScroll: true }); }
    lastKey = key;
    document.title = (TITLES[rt.name] || 'CERDAS') + ' | CERDAS (prototipe)';
    if (C.lastChanged || C.lastStamp) setTimeout(function () { C.lastChanged = null; C.lastStamp = null; }, 1600);
  };
  window.addEventListener('hashchange', function () { C.state.menu = false; C.render(true); });
})();
