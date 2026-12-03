/* main2.js: fungsi bantu navigasi, fokus, dan tabel aksi (C.A) */
(function () {
  var C = window.CERDAS, V = C.V;
  function at(el, a) { return el.getAttribute(a); }
  function go(h) { if (location.hash === h) C.render(true); else location.hash = h; }
  C.go = go;
  C.doLogin = function (role) { C.setRole(role); C.session.auth = true; C.saveSession(); go('#/beranda'); };
  C.fpGet = function () {
    var a = document.activeElement, app = document.getElementById('app');
    if (a && a.classList && a.classList.contains('cbx-btn') && a._sel) a = a._sel; /* pemicu daftar pilihan: ingat select aslinya */
    if (!a || a === document.body || !app || !app.contains(a)) return null;
    if (a.id) return { sel: '#' + a.id, s: a.selectionStart, e: a.selectionEnd };
    var names = ['data-action', 'data-change', 'data-input', 'data-val', 'data-key', 'data-tab', 'data-dir', 'data-p', 'data-i', 'data-idx', 'data-id', 'data-peran'];
    var sel = a.tagName.toLowerCase(), n = 0;
    names.forEach(function (k) { if (a.hasAttribute(k)) { sel += '[' + k + '="' + a.getAttribute(k) + '"]'; n += 1; } });
    return n ? { sel: sel } : null;
  };
  C.fpSet = function (f) {
    if (!f) return;
    try {
      var el = document.querySelector(f.sel);
      if (!el) return;
      el.focus({ preventScroll: true });
      if (f.s != null && el.setSelectionRange && /^(text|search|tel|url|password|textarea)$/.test(el.type || '')) el.setSelectionRange(f.s, f.e);
    } catch (x) { /* diabaikan */ }
  };
  C.refreshTable = function () {
    var box = document.getElementById('paket-table');
    if (!box) { C.render(); return; }
    var f = C.fpGet();
    box.innerHTML = V.paketTable();
    if (C.enh) C.enh.run(box);
    C.fpSet(f);
  };
  C.refOf = function (el) { var p = C.paket(at(el, 'data-p')); return { p: p, it: p ? C.item(p, at(el, 'data-i')) : null }; };
  C.selIds = function () { var s = C.state.paket.sel; return Object.keys(s).filter(function (k) { return s[k]; }); };
  var A = C.A = {
    menu: function () { C.state.menu = !C.state.menu; var s = document.querySelector('.side'); if (s) s.classList.toggle('open', C.state.menu); },
    login: function (el) { C.doLogin(at(el, 'data-role')); },
    logout: function () { C.session.auth = false; C.saveSession(); C.state.menu = false; go('#/beranda'); },
    drill: function (el) { var k = at(el, 'data-key'), v = at(el, 'data-val'), a = C.filters[k]; C.filters[k] = a.length === 1 && a[0] === v ? [] : [v]; C.render(); },
    tab: function (el) { C.state.tab = at(el, 'data-tab'); C.render(); },
    'filter-reset': function () { C.resetFilters(); C.state.paket.page = 1; C.render(); },
    'spj-reset': function (el) { C.state.spj[at(el, 'data-hal')] = []; C.render(); },
    'ekspor-csv': function () { C.exportCSV('filter'); },
    'lap-csv': function (el) { C.exportCSV(at(el, 'data-k')); },
    sim: function (el) { C.toast(at(el, 'data-what') + ': hanya simulasi pada prototipe.'); },
    sort: function (el) {
      var s = C.state.paket, k = at(el, 'data-key');
      if (s.sort === k) s.dir = s.dir === 'asc' ? 'desc' : 'asc';
      else { s.sort = k; s.dir = (k === 'tanggal' || k === 'progres') ? 'desc' : 'asc'; }
      s.page = 1; C.refreshTable();
    },
    pdir: function () { var s = C.state.paket; s.dir = s.dir === 'asc' ? 'desc' : 'asc'; s.page = 1; C.refreshTable(); },
    'cl-sort': function (el) {
      var D = C.state.detail, k = at(el, 'data-key');
      if ((D.csort || 'urut') === k) D.cdir = D.cdir === 'desc' ? 'asc' : 'desc';
      else { D.csort = k; D.cdir = C.clFirstDir(k); }
      C.render();
    },
    'dash-sort': function (el) {
      var d = C.state.dsort, k = at(el, 'data-key');
      if (d && d.key === k) d.dir = d.dir === 'asc' ? 'desc' : 'asc';
      else C.state.dsort = { key: k, dir: k === 'nama' || (k === 'total' && !d) ? 'asc' : 'desc' }; /* bawaan: jumlah item terbanyak dulu, jadi klik pertama membaliknya */
      C.render();
    },
    'dash-dir': function () { var d = C.state.dsort; if (d) { d.dir = d.dir === 'asc' ? 'desc' : 'asc'; C.render(); } },
    'cl-dir': function () { var D = C.state.detail; D.cdir = D.cdir === 'desc' ? 'asc' : 'desc'; C.render(); },
    'cl-reset': function () { C.state.detail.fpj = []; C.render(); },
    pg: function (el) { var s = C.state.paket; s.page = Math.max(1, s.page + parseInt(at(el, 'data-dir'), 10)); C.refreshTable(); },
    pstatus: function (el) { var s = C.state.paket; s.status = C.togel(s.status, at(el, 'data-val')); s.page = 1; C.render(); },
    'gabung-pilih': function () { var ids = C.selIds(); if (ids.length) C.dlgGabung(ids); }
  };
})();
