/* tutorial3.js: akhir pelajaran, peragaan otomatis (Putar), mulai/uji, dan pembantu penulisan langkah */
(function () {
  var C = window.CERDAS, T = C.tut, E = C.esc;
  function el(id) { var r = T.root; return r ? (id === 'tut' ? r : r.querySelector('#' + id)) : null; }
  T.akhir = function () {
    var a = T.aktif;
    if (!a) return;
    a.fin = true; T.tandai(a.les.id);
    var h = el('tut-hole'), p = el('tut-ptr'), c = el('tut-card'), nx = T.urut[T.urut.indexOf(a.les.id) + 1];
    if (h) h.style.display = 'none';
    if (p) p.style.opacity = 0;
    T.dimPenuh();
    c.style.left = '50%'; c.style.top = '40%'; c.style.transform = 'translate(-50%,-50%)';
    c.innerHTML = '<div class="tut-h"><span>Selesai</span><span class="tag ok">Pelajaran tuntas</span></div><h4 class="tut-t">' + E(a.les.judul) + '</h4><p class="tut-x">' + (a.les.penutup || 'Kerja bagus. Anda sudah menyelesaikan pelajaran ini.') + '</p><div class="tut-b">' +
      (nx ? '<button class="btn sm primary" data-tut="berikut" data-id="' + nx + '">Pelajaran berikutnya</button>' : '') + '<button class="btn sm" data-tut="ulang">Ulangi</button><button class="btn sm" data-tut="daftar">Daftar pelajaran</button><button class="btn sm ghost" data-tut="keluar">Tutup</button></div>';
    if (T.hasilUji) { var f = T.hasilUji; T.hasilUji = null; f({ id: a.les.id, ok: true, langkah: a.les.langkah.length }); }
  };
  T.aksi = function (st, t) {
    T.siapSasaran(st, t);
    if (st.lakukan) return st.lakukan(t);
    if (st.aksi) return st.aksi.fn(t);
    if (!t && st.tipe !== 'rute') return;
    var v = typeof st.nilai === 'function' ? st.nilai(t) : st.nilai;
    if (st.tipe === 'isi') { t.focus(); t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (st.tipe === 'pilih') { t.value = v; t.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (st.tipe === 'rute') location.hash = typeof st.rute === 'function' ? st.rute() : st.rute;
    else if (st.tipe === 'klik') t.click();
  };
  T.gerak = function (st, t, sesudah) {
    var p = el('tut-ptr');
    if (!t || !p) { T.aksi(st, t); sesudah(); return; }
    var r = t.getBoundingClientRect();
    p.style.opacity = 1;
    p.style.transform = 'translate(' + Math.round(r.left + Math.min(r.width / 2, 48)) + 'px,' + Math.round(r.top + r.height / 2) + 'px)';
    setTimeout(function () {
      p.classList.add('klik');
      setTimeout(function () { p.classList.remove('klik'); }, 400);
      T.aksi(st, T.cari(st) || t);
      sesudah();
    }, 750 * T.skala);
  };
  T.otomatis = function () {
    var a = T.aktif;
    if (!a || a.mode !== 'putar' || a.jeda || a.fin) return;
    var st = a.les.langkah[a.i], t = T.cari(st);
    if (st.el && !t) { if (++a.tunggu > 50) return T.gagal('Bagian yang dituju tidak ditemukan'); T.tm = setTimeout(T.otomatis, 100); return; }
    T.tm = setTimeout(function () {
      var b = T.aktif;
      if (!b || b.jeda || b.fin) return;
      if (st.tipe === 'info' && !st.lakukan) return T.lanjut();
      T.gerak(st, T.cari(st), function () { T.tm = setTimeout(function () { T.verifikasi(st, 0); }, 250 * T.skala); });
    }, Math.min(6500, 1100 + String(st.x).length * 30) * T.skala);
  };
  T.verifikasi = function (st, n) {
    var a = T.aktif;
    if (!a || a.jeda || a.fin) return;
    if (st.tipe === 'info' && !st.ok) return T.lanjut();
    if (st.tipe === 'klik' && !st.ok) return T.lanjut();
    if (T.ok(st, T.cari(st))) return T.lanjut();
    if (n > 45) return T.gagal('Hasil langkah belum tercapai');
    T.tm = setTimeout(function () { T.verifikasi(st, n + 1); }, 100);
  };
  T.gagal = function (pesan) {
    var a = T.aktif;
    if (!a) return;
    a.jeda = true;
    var c = el('tut-card');
    if (c) c.insertAdjacentHTML('afterbegin', '<p class="tut-s bad">' + E(pesan) + '. Tekan Ambil alih untuk melanjutkan sendiri.</p>');
    if (T.hasilUji) { var f = T.hasilUji; T.hasilUji = null; f({ id: a.les.id, ok: false, i: a.i, total: a.les.langkah.length, langkah: a.les.langkah[a.i].t, pesan: pesan }); }
  };
  T.mulai = function (id, mode) {
    var les = T.pel[id];
    if (!les) return;
    T.tutup();
    T.ctx = {};
    C.session.auth = true;
    if (les.siap) les.siap(); else T.reset(les.peran, les.mulai || '#/beranda');
    T.aktif = { les: les, i: 0, mode: mode || 'praktik', jeda: false };
    T.iv = setInterval(T.tick, 120);
    T.tampil();
  };
  T.uji = function (id) {
    return new Promise(function (res) {
      var csv = C.csv;
      C.csv = function () { /* tanpa unduhan saat uji otomatis */ };
      T.skala = 0.02;
      var guard = setTimeout(function () { if (T.hasilUji) { var f = T.hasilUji; T.hasilUji = null; f({ id: id, ok: false, pesan: 'waktu habis', i: T.aktif && T.aktif.i }); } }, 90000);
      T.hasilUji = function (h) { clearTimeout(guard); C.csv = csv; T.skala = 1; T.tutup(); res(h); };
      T.mulai(id, 'putar');
    });
  };
  var S = C.tutS = {};
  function m(a, b) { for (var k in b) a[k] = b[k]; return a; }
  S.info = function (t, x, el, o) { return m({ t: t, x: x, tipe: 'info', el: el || null }, o || {}); };
  S.klik = function (t, x, el, o) { return m({ t: t, x: x, tipe: 'klik', el: el }, o || {}); };
  S.isi = function (t, x, el, nilai, o) { return m({ t: t, x: x, tipe: 'isi', el: el, nilai: nilai }, o || {}); };
  S.pilih = function (t, x, el, nilai, o) { return m({ t: t, x: x, tipe: 'pilih', el: el, nilai: nilai }, o || {}); };
  S.peran = function (r, o) { return S.pilih('Ganti peran', 'Di pojok kanan atas, pilih peran <b>' + E(C.ROLES[r]) + '</b>. Menu dan tombol akan menyesuaikan.', '#rolesel', r, m({ contoh: false, ok: function () { return C.role() === r; } }, o || {})); };
  S.nav = function (t, x, href, o) { return S.klik(t, x, '.side a[href="' + href + '"]', m({ ok: function () { return location.hash.indexOf(href) === 0; } }, o || {})); };
  S.dlg = function () { return !!document.querySelector('.overlay .dialog'); };
  S.tanpaDlg = function () { return !document.querySelector('.overlay'); };
  S.item = function () { var p = C.paket(T.ctx.p); return p ? C.item(p, T.ctx.i) : null; };
  S.pertama = function (sel, tes) { return function () { var l = T.qa(sel).filter(function (x) { return !tes || tes(x); }); return l[0] || null; }; };
})();
