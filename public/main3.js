/* main3.js: wizard Buat paket (validasi dan aksi), perbaikan aksesibilitas pasca-render, dan mulai aplikasi */
(function () {
  var C = window.CERDAS, A = C.A, H = C.H, I = C.I;
  function at(el, a) { return el.getAttribute(a); }
  function W() { return C.state.wiz || (C.state.wiz = C.newWiz()); }
  function clearErr(t, w, k) {
    if (!w.err[k]) return;
    delete w.err[k]; t.classList.remove('invalid');
    var n = t.nextElementSibling; if (n && n.className === 'err') n.parentNode.removeChild(n);
  }
  function focusHead() { var h = document.querySelector('#page h2'); if (h) h.focus({ preventScroll: true }); }
  function focusInvalid() { var x = document.querySelector('#page .invalid'); if (x) x.focus(); }
  function check1(w) {
    var e = {}, today = C.todayISO();
    if (!w.akun) e.akun = 'Pilih akun.';
    if (!w.tplId) e.tplId = 'Pilih varian template.';
    if (!w.tim) e.tim = 'Pilih tim kerja.';
    if (!w.pjUtama) e.pjUtama = 'Pilih PJ utama.';
    if (!w.tgl) e.tgl = 'Tanggal transaksi wajib diisi.';
    else if (w.tgl > today) e.tgl = 'Tanggal tidak boleh mendatang.';
    if (!(w.keg || '').trim()) e.keg = 'Kegiatan wajib diisi.';
    if (!w.nilai || !(+w.nilai > 0)) e.nilai = 'Nilai transaksi wajib diisi dan lebih dari 0.';
    (C.LEVEL || []).forEach(function (L, i) { if (!(w.ang || [])[i]) e['l' + (i + 1)] = L.n + ' wajib dipilih.'; });
    return e;
  }
  A['wiz-next'] = function () {
    var w = W(), e;
    if (w.step === 1) {
      e = check1(w); w.err = e;
      if (Object.keys(e).length) { C.render(); focusInvalid(); return; }
      var key = w.akun + '|' + w.tplId + '|' + w.tim;
      if (w.rmKey !== key) { w.roleMap = C.defaultPenugasan(C.tplById(w.tplId), +w.tim, null); w.rmKey = key; w.tb = {}; w.tbOn = {}; }
      w.step = 2; /* langkah terakhir: item dan tidak berlaku (penugasan peran otomatis sejak 5 Des 2026) */
    }
    w.err = {}; C.render(true); focusHead();
  };
  A['wiz-prev'] = function () { var w = W(); w.step = Math.max(1, w.step - 1); w.err = {}; C.render(true); focusHead(); };
  A['wiz-addextra'] = function () {
    var inp = document.getElementById('w-extra'), v = inp ? inp.value.trim() : '', w = W();
    if (!v) { C.toast('Tulis nama item khusus lebih dulu.', 'bad'); if (inp) inp.focus(); return; }
    w.extra.push(v); w.extraDraft = ''; C.render();
    var n = document.getElementById('w-extra'); if (n) n.focus();
  };
  A['wiz-delextra'] = function (el) { W().extra.splice(parseInt(at(el, 'data-idx'), 10), 1); C.render(); };
  A['wiz-create'] = function () {
    var w = W(), e = {};
    Object.keys(w.tbOn).forEach(function (k) {
      if (!w.tbOn[k]) return;
      w.tb[k] = (w.tb[k] || '').trim();
      if (!w.tb[k]) e['tb' + k] = 'Alasan wajib diisi.';
    });
    w.err = e;
    if (Object.keys(e).length) { C.render(); C.toast('Lengkapi alasan untuk item yang ditandai tidak berlaku.', 'bad'); focusInvalid(); return; }
    var p = C.act.buatPaket(w);
    C.state.wiz = null;
    C.toast('Paket ' + p.kode + ' dibuat dengan ' + p.items.length + ' item.', 'ok');
    C.go('#/paket/' + p.id);
  };
  H.wiz = function (t) {
    var w = W(), k = at(t, 'data-key'), v = t.value;
    w[k] = v; delete w.err[k];
    if (k === 'akun') {
      w.tplId = ''; delete w.err.tplId;
      var ak = C.akunList().filter(function (a) { return a.kode === v; })[0];
      if (ak && ak.tpls.length === 1) w.tplId = ak.tpls[0].id;
    }
    if (k === 'akun' || k === 'tplId') { w.roleMap = {}; w.rmKey = ''; w.tb = {}; w.tbOn = {}; }
    if (k === 'tim') { /* PJ utama hanya ketua tim atau PJK tim itu; terpilih otomatis (PJ: dirinya, Subbag Umum: ketua tim) */
      w.pjUtama = v ? C.pjUtamaAwal(v) : '';
      if (w.pjUtama) delete w.err.pjUtama;
    }
    C.render();
  };
  I.wiz = function (t) { var w = W(), k = at(t, 'data-key'); w[k] = t.value; clearErr(t, w, k); };
  H['wiz-tb'] = function (t) {
    var w = W(), i = at(t, 'data-idx');
    w.tbOn[i] = t.checked;
    if (!t.checked) { delete w.tb[i]; delete w.err['tb' + i]; }
    C.render();
    if (t.checked) { var r = document.querySelector('[data-input="wiz-tbtext"][data-idx="' + i + '"]'); if (r) r.focus(); }
  };
  I['wiz-tbtext'] = function (t) { var w = W(), i = at(t, 'data-idx'); w.tb[i] = t.value; clearErr(t, w, 'tb' + i); };
  I['wiz-extra'] = function (t) { W().extraDraft = t.value; };
  C.enhance = function () {
    document.querySelectorAll('tr[data-href]').forEach(function (tr) {
      var cells = tr.children, td = null, i;
      for (i = 0; i < cells.length; i++) { if (!cells[i].querySelector('input,a,button,select')) { td = cells[i]; break; } }
      if (!td) return;
      var a = document.createElement('a');
      a.className = 'rowlink'; a.href = tr.getAttribute('data-href');
      while (td.firstChild) a.appendChild(td.firstChild);
      td.appendChild(a);
    });
    var h = document.querySelector('#page h2'); if (h) h.setAttribute('tabindex', '-1');
    if (C.enh) C.enh.run(document.getElementById('app'));
  };
  C.render(true);
})();
