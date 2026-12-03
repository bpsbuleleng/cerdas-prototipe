/* tutorial.js: data pelajaran, kemajuan, penyiapan skenario, pencarian sasaran, dan alur langkah tutorial */
(function () {
  var C = window.CERDAS;
  var T = C.tut = { root: null, pel: {}, urut: [], aktif: null, skala: 1, ctx: {}, iv: null, tm: null, hasilUji: null };
  var KEY = 'cerdas-tutorial';
  T.daftar = function (p) { T.pel[p.id] = p; T.urut.push(p.id); };
  T.selesai = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  T.tandai = function (id) { var s = T.selesai(); s[id] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* abaikan */ } };
  T.qa = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  T.reset = function (peran, hash, uid) {
    T.qa('.overlay').forEach(function (o) { o.parentNode.removeChild(o); });
    C.seedAll();
    Object.keys(C.filters).forEach(function (k) { C.filters[k] = 'all'; });
    C.state.paket = { q: '', sort: 'kode', dir: 'asc', page: 1, sel: {}, status: 'all' };
    C.state.tugasQ = ''; C.notifOpen = false;
    C.state.detail = { tab: 'checklist', item: null, ver: null, page: 1 };
    C.state.antrian = 'semua'; C.state.tugas = 'perlu'; C.state.wiz = null; C.state.menu = false; C.state.tab = 'tim';
    C.state.dsort = null;
    if (C.enh) { C.enh.sort = {}; C.enh.filter = {}; }
    C.setRole(peran);
    if (uid) C.session.userId = uid;
    C.session.auth = true; C.saveSession();
    C.lastChanged = null; C.lastStamp = null;
    T.ke(hash);
  };
  T.ke = function (hash) { location.hash = hash; C.render(true); };
  T.cari = function (st) {
    var el = null;
    if (typeof st.el === 'function') el = st.el(); else if (st.el) el = T.qa(st.el)[st.nth || 0];
    return el && el.getClientRects().length ? el : null;
  };
  T.ok = function (st, el) {
    try {
      if (st.ok) return !!st.ok(el);
      if (st.tipe === 'klik') return !!(T.aktif && T.aktif.klik);
      if (st.tipe === 'isi') return !!el && String(el.value).trim().length >= (st.min || 1);
      if (st.tipe === 'pilih') return !!el && el.value !== '';
      if (st.tipe === 'rute') return location.hash.indexOf(typeof st.rute === 'function' ? st.rute() : st.rute) === 0;
    } catch (e) { /* belum tercapai */ }
    return false;
  };
  document.addEventListener('click', function (e) {
    var a = T.aktif;
    if (!a || a.fin || !e.target.closest || e.target.closest('#tut')) return;
    var st = a.les.langkah[a.i];
    if (st.tipe !== 'klik') return;
    var els = typeof st.el === 'function' ? [st.el()] : T.qa(st.el);
    var tg = st.nth === '*' ? els.filter(function (x) { return x && x.contains(e.target); })[0] : els[st.nth || 0];
    if (tg && tg.contains(e.target)) { T.siapSasaran(st, tg); if (!st.ok) a.klik = true; }
  }, true);
  T.siapSasaran = function (st, t) {
    var a = T.aktif;
    if (a && t && !a.pas) { a.pas = true; if (st.pas) st.pas(t); }
  };
  T.tick = function () {
    var a = T.aktif, root = T.root;
    if (!a || !root || a.fin) return;
    var st = a.les.langkah[a.i], t = T.cari(st);
    var host = document.querySelector('.overlay') || document.body;
    if (root.parentNode !== host) host.appendChild(root);
    T.siapSasaran(st, t);
    if (t && !a.scrolled) {
      a.scrolled = true;
      var r = t.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 70) t.scrollIntoView({ block: 'center' });
    }
    T.posisi(t, st);
    var s = root.querySelector('#tut-s');
    if (s && !t && st.el && Date.now() - a.t0 > 3500) s.textContent = 'Bagian yang dituju belum terlihat. Pastikan Anda berada di halaman yang benar.';
    if (a.mode === 'praktik' && !a.sudah && st.tipe !== 'info' && T.ok(st, t)) {
      a.sudah = true;
      if (s) { s.textContent = 'Berhasil.'; s.className = 'tut-s ok'; }
      clearTimeout(T.tm);
      T.tm = setTimeout(T.lanjut, 450);
    }
  };
  T.lanjut = function () {
    var a = T.aktif;
    if (!a) return;
    clearTimeout(T.tm);
    if (a.i + 1 >= a.les.langkah.length) return T.akhir();
    a.i += 1;
    T.tampil();
  };
  T.kembali = function () {
    var a = T.aktif;
    if (!a || a.i < 1) return;
    clearTimeout(T.tm);
    a.i -= 1;
    T.tampil();
  };
})();
