/* simpan.js: pekerjaan tersimpan di browser (localStorage) supaya pengguna dapat berlatih CRUD (permintaan pengguna 23 Nov 2026).
   Disimpan setelah setiap aksi yang berhasil: paket dan item, nomor paket berikutnya, pengaturan, struktur anggaran, dan suntingan
   peran template. Tutorial memakai data latihan sendiri: data pengguna dicadangkan saat pelajaran dimulai dan dipulihkan saat
   pelajaran ditutup. Dimuat paling akhir sebelum main3.js. */
(function () {
  var C = window.CERDAS, A = C.act, T = C.tut, KEY = 'cerdas-data-v3';
  var S = C.simpan = { off: false, terakhir: null, tut: null, mulai: false };
  function klon(x) { return JSON.parse(JSON.stringify(x)); }
  var SET0 = klon(C.SET), ANG0 = klon(C.ang), TPL0 = window.CERDAS_DATA.templates.map(function (t) { return t.items.map(function (i) { return [i.r, i.r2]; }); });
  function ls() { try { return window.localStorage; } catch (e) { return null; } }

  S.save = function () {
    if (S.off) return;
    var st = ls();
    if (!st) return;
    try {
      st.setItem(KEY, JSON.stringify({ v: 2, t: Date.now(), db: C.db, nextNo: C.nextNo, set: C.SET, ang: C.ang, tpl: C.tplEdit, setLog: C.setLog || [] }));
      S.terakhir = Date.now();
    } catch (e) { C.toast('Pekerjaan tidak dapat disimpan di browser ini (penyimpanan penuh atau diblokir).', 'bad'); }
  };
  function pasangTemplate(edit) {
    window.CERDAS_DATA.templates.forEach(function (t, ti) { t.items.forEach(function (it, i) { it.r = TPL0[ti][i][0]; it.r2 = TPL0[ti][i][1]; }); });
    C.tplEdit = {};
    Object.keys(edit || {}).forEach(function (k) {
      var p = k.split('|'), t = C.tplById(p[0]), it = t && t.items[+p[1]];
      if (it) { it.r = edit[k] || null; it.r2 = null; C.tplEdit[k] = it.r; }
    });
  }
  S.muat = function (raw) {
    var d;
    try { d = JSON.parse(raw); } catch (e) { return false; }
    if (!d || d.v !== 2 || !d.db || !Array.isArray(d.db.paket)) return false;
    C.db = d.db; C.nextNo = d.nextNo || d.db.paket.length;
    Object.keys(SET0).forEach(function (k) { C.SET[k] = d.set && d.set[k] != null ? d.set[k] : SET0[k]; });
    C.ang.nodes = d.ang && Array.isArray(d.ang.nodes) ? d.ang.nodes : klon(ANG0.nodes); C.ang.next = (d.ang && d.ang.next) || ANG0.next;
    pasangTemplate(d.tpl);
    C.setLog = d.setLog || [];
    S.terakhir = d.t || null;
    return true;
  };
  S.awal = function () {
    C.seedAll();
    Object.keys(SET0).forEach(function (k) { C.SET[k] = SET0[k]; });
    C.ang.nodes = klon(ANG0.nodes); C.ang.next = ANG0.next;
    pasangTemplate({});
    C.setLog = [];
  };
  S.hapus = function () { var st = ls(); if (st) try { st.removeItem(KEY); } catch (e) { /* abaikan */ } S.terakhir = null; };

  /* setiap aksi yang berhasil langsung disimpan */
  Object.keys(A).forEach(function (k) {
    var f = A[k];
    if (typeof f !== 'function' || f._simpan) return;
    var g = function () {
      var r = f.apply(this, arguments);
      if (!(r && r.ok === false)) S.save();
      return r;
    };
    g._simpan = true;
    A[k] = g;
  });

  /* Setel ulang data demo: kembali ke data awal dan hapus simpanan */
  C.A['reset-data'] = function () {
    var d = C.dlg({ title: 'Setel ulang data demo', body: '<p>Semua pekerjaan yang tersimpan di browser ini (paket, centang, arsip, struktur anggaran, pengaturan, dan suntingan template) akan dihapus dan data kembali ke keadaan awal.</p>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn danger" data-dlg="ok">Setel ulang</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      S.awal(); S.hapus();
      C.state.wiz = null; C.state.paket.sel = {}; C.state.detail.item = null; C.state.dsort = null;
      C.resetFilters(); C.state.spj = {}; /* nomor paket dipakai ulang sesudah data disetel ulang */
      if (C.enh) { C.enh.sort = {}; C.enh.filter = {}; }
      d.close();
      C.toast('Data demo disetel ulang.', 'ok'); C.render(true);
    });
  };

  /* Tutorial: cadangkan data pengguna, matikan penyimpanan selama pelajaran, pulihkan saat ditutup */
  if (T) {
    var mulai0 = T.mulai, tutup0 = T.tutup;
    T.mulai = function (id, mode) {
      if (!S.tut) { var st = ls(); S.tut = { raw: st ? st.getItem(KEY) : null, sesi: klon(C.session) }; }
      S.off = true; S.mulai = true;
      try { mulai0(id, mode); } finally { S.mulai = false; }
    };
    T.tutup = function () {
      tutup0();
      if (!S.tut || S.mulai) return;
      var b = S.tut; S.tut = null;
      if (!(b.raw && S.muat(b.raw))) S.awal();
      S.off = false;
      C.session = b.sesi; C.saveSession();
      C.state.detail = { tab: 'checklist', item: null, ver: null, page: 1 }; C.state.wiz = null; C.notifOpen = false;
      C.resetFilters(); C.state.spj = {};
      if (C.enh) { C.enh.sort = {}; C.enh.filter = {}; }
      setTimeout(function () { C.render(true); }, 0);
    };
  }

  /* Halaman gagal digambar (biasanya data tersimpan yang tidak cocok lagi dengan versi prototipe): tampilkan pesan dan jalan
     keluar, bukan halaman lama yang tombolnya tidak bereaksi */
  var gambar = C.render;
  C.render = function () {
    try { return gambar.apply(this, arguments); } catch (e) {
      if (window.console) console.error(e);
      var box = document.getElementById('page') || document.getElementById('app');
      if (box) box.innerHTML = '<div class="panel" style="max-width:640px"><div class="panel-b"><h2 tabindex="-1">Halaman tidak dapat ditampilkan</h2>' +
        '<p class="muted" style="margin:8px 0 16px">Terjadi kesalahan pada prototipe (<span class="mono">' + C.esc(e && e.message) + '</span>). Biasanya karena browser masih memakai berkas versi lama atau data tersimpan dari versi lama. Muat ulang dengan Ctrl+Shift+R (di ponsel: tutup lalu buka lagi halamannya); bila tetap, kembali ke Beranda atau setel ulang data demo.</p>' +
        '<div class="row wrap"><button class="btn" data-action="galat-beranda">Ke Beranda</button><button class="btn danger" data-action="galat-setel">Setel ulang data demo</button></div></div></div>';
    }
  };
  C.A['galat-beranda'] = function () { C.state.wiz = null; C.state.detail = { tab: 'checklist', item: null, ver: null, page: 1 }; C.go('#/beranda'); };
  C.A['galat-setel'] = function () { S.hapus(); C.state.wiz = null; location.hash = '#/beranda'; location.reload(); };

  var st = ls(), raw = st ? st.getItem(KEY) : null;
  /* 5 Des 2026: PJ item kini mengikuti kolom PJ template (Katim dipegang PJ utama) dan wizard tanpa penugasan peran. Data tersimpan
     versi sebelumnya memakai susunan PJ lama, jadi tidak dimuat; data demo dimulai ulang dan pengguna diberi tahu sekali. */
  try {
    if (st && !raw && st.getItem('cerdas-data-v2')) {
      st.removeItem('cerdas-data-v2');
      setTimeout(function () { C.toast('Prototipe diperbarui: PJ item kini mengikuti kolom PJ template, jadi data demo dimulai ulang.', 'ok'); }, 400);
    }
  } catch (e) { /* abaikan */ }
  if (raw && !S.muat(raw)) S.hapus();
})();
