/* main2b.js: aksi item dan paket, penangan ubah/ketik, dan pendengar dokumen */
(function () {
  var C = window.CERDAS, A = C.A;
  function at(el, a) { return el.getAttribute(a); }
  var PAKET = { 'paket-selesai': 1, 'paket-batal': 1, 'paket-buka': 1, gabung: 1, cetak: 1 };
  A.item = function (el) { var D = C.state.detail; D.item = at(el, 'data-i'); D.ver = null; D.page = 1; C.state.panelReset = true; C.render(); };
  A['item-close'] = function () {
    var D = C.state.detail, id = D.item; D.item = null; C.render();
    var r = document.querySelector('[data-action="item"][data-i="' + id + '"]');
    if (r) r.focus({ preventScroll: true });
  };
  A.dtab = function (el) { C.state.detail.tab = at(el, 'data-tab'); C.render(); };
  A['pdf-page'] = function (el) { var D = C.state.detail; D.page = Math.max(1, (D.page || 1) + parseInt(at(el, 'data-dir'), 10)); C.render(); };
  A.unduh = function (el) { C.toast('Prototipe tidak mengunduh berkas. Aplikasi sebenarnya mengunduh ' + at(el, 'data-name') + '.'); };
  A.antrian = function (el) { C.state.antrian = C.togel(C.state.antrian, at(el, 'data-val')); C.render(); };
  A.tugas = function (el) { C.state.tugas = C.togel(C.state.tugas, at(el, 'data-val')); C.render(); };
  A['reset-data'] = function () {
    var d = C.dlg({ title: 'Setel ulang data demo', body: '<p>Semua perubahan yang Anda buat pada prototipe akan hilang dan data kembali ke keadaan awal.</p>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn danger" data-dlg="ok">Setel ulang</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      C.seedAll(); C.state.wiz = null; C.state.paket.sel = {}; C.state.detail.item = null; C.state.dsort = null;
      if (C.enh) { C.enh.sort = {}; C.enh.filter = {}; }
      d.close();
      C.toast('Data demo disetel ulang.', 'ok'); C.render(true);
    });
  };
  var H = C.H = {
    role: function (t) { C.setRole(t.value); C.state.paket.sel = {}; C.state.wiz = null; C.state.menu = false; C.render(true); },
    filter: function (t) { C.filters[at(t, 'data-key')] = C.pilihan(t); C.state.paket.page = 1; C.render(); },
    spj: function (t) { C.state.spj[at(t, 'data-hal')] = C.pilihan(t); C.render(); },
    'dash-sort-sel': function (t) { C.state.dsort = t.value ? { key: t.value, dir: t.value === 'nama' ? 'asc' : 'desc' } : null; C.render(); },
    'cl-pj': function (t) { C.state.detail.fpj = C.pilihan(t); C.render(); },
    'cl-sort-sel': function (t) { var D = C.state.detail; D.csort = t.value; D.cdir = C.clFirstDir(t.value); C.render(); },
    psort: function (t) { var s = C.state.paket, k = t.value; s.sort = k; s.dir = (k === 'tanggal' || k === 'progres') ? 'desc' : 'asc'; s.page = 1; C.refreshTable(); },
    sel: function (t) {
      C.state.paket.sel[at(t, 'data-id')] = t.checked;
      var b = document.querySelector('[data-action="gabung-pilih"]'), n = C.selIds().length;
      if (b) { b.disabled = !n; b.innerHTML = C.ic('files', 'sm') + 'Gabung PDF' + (n ? ' (' + n + ')' : ''); }
    },
    'pdf-ver': function (t) { var D = C.state.detail; D.ver = parseInt(t.value, 10); D.page = 1; C.render(); }
  };
  var I = C.I = { pq: function (t) { var s = C.state.paket; s.q = t.value; s.page = 1; C.refreshTable(); } };
  document.addEventListener('click', function (e) {
    if (!e.target.closest || e.target.closest('.overlay') || e.target.closest('.cl-chk')) return; /* kotak centang di baris checklist tidak membuka panel */
    var el = e.target.closest('[data-action]');
    if (el && !el.disabled) {
      var name = at(el, 'data-action'), f = A[name];
      if (!f && name.indexOf('a-') === 0) f = function (x) { var o = C.refOf(x); if (o.p && o.it) C.itemAction(name, o.p, o.it); };
      else if (!f && PAKET[name]) f = function (x) { var o = C.refOf(x); if (o.p) C.paketAction(name, o.p); };
      if (f) { e.preventDefault(); f(el, name); return; }
    }
    var row = e.target.closest('tr[data-href]');
    if (row && !e.target.closest('a,button,input,select,textarea,label')) C.go(at(row, 'data-href'));
  });
  document.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute && t.getAttribute('data-change');
    if (k && !t.closest('.overlay') && C.H[k]) C.H[k](t);
  });
  document.addEventListener('input', function (e) {
    var t = e.target, k = t.getAttribute && t.getAttribute('data-input');
    if (k && C.I[k]) C.I[k](t);
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (!t.matches) return;
    if (e.key === 'Enter' && t.matches('[data-search]')) { e.preventDefault(); var q = t.value.trim(); if (q) C.go('#/cari?q=' + encodeURIComponent(q)); return; }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('[role=button][data-action]')) { e.preventDefault(); t.click(); return; }
    if (e.key === 'Escape' && C.state.detail && C.state.detail.item && C.state.route && C.state.route.name === 'paket-detail' && !document.querySelector('.overlay') && window.matchMedia('(max-width:1279px)').matches) { A['item-close'](); return; }
    if (e.key === 'Escape' && C.state.menu && !document.querySelector('.overlay')) { C.state.menu = false; var s = document.querySelector('.side'); if (s) s.classList.remove('open'); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.getAttribute && f.getAttribute('data-form') === 'login') { e.preventDefault(); C.doLogin('UMUM'); }
  });
})();
