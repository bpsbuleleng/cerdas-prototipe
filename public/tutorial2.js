/* tutorial2.js: tampilan tutorial (sorotan, penunjuk, kartu) serta mode Praktik dan Putar */
(function () {
  var C = window.CERDAS, T = C.tut, E = C.esc;
  function el(id) { var r = T.root; return r ? (id === 'tut' ? r : r.querySelector('#' + id)) : null; }
  var TIPS = { klik: 'Klik bagian yang disorot.', isi: 'Ketik di kolom yang disorot.', pilih: 'Pilih isian pada daftar yang disorot. Boleh mengetik untuk mencari.', rute: 'Buka halaman yang dimaksud.', info: 'Baca, lalu tekan Lanjut.' };
  T.bangun = function () {
    if (T.root) return;
    var d = document.createElement('div');
    d.id = 'tut';
    d.innerHTML = '<div class="tut-d" id="tut-d1"></div><div class="tut-d" id="tut-d2"></div><div class="tut-d" id="tut-d3"></div><div class="tut-d" id="tut-d4"></div><div class="tut-hole" id="tut-hole"></div><div class="tut-ptr" id="tut-ptr"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 3l14 8-6 2 4 7-3 1.5-4-7-5 4z" fill="#1b4a8a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div><div class="tut-card" id="tut-card" role="dialog" aria-label="Tutorial" aria-live="polite"></div>';
    document.body.appendChild(d);
    T.root = d;
    var k = d.querySelector('#tut-card');
    k.addEventListener('click', T.klikKartu);
    k.addEventListener('change', function (e) { if (e.target.id === 'tut-kec') T.skala = parseFloat(e.target.value); });
  };
  T.tutup = function () {
    clearInterval(T.iv); clearTimeout(T.tm);
    var r = el('tut');
    if (r && r.parentNode) r.parentNode.removeChild(r);
    T.root = null;
    T.aktif = null;
  };
  T.kartu = function () {
    var a = T.aktif, st = a.les.langkah[a.i], n = a.les.langkah.length, putar = a.mode === 'putar', b = '';
    var tip = st.tip || (TIPS[st.tipe] + (st.tipe === 'isi' && st.nilai && typeof st.nilai !== 'function' && st.contoh !== false ? ' Contoh: <b>' + E(st.nilai) + '</b>' : ''));
    if (putar) {
      b = '<button class="btn sm" data-tut="jeda">' + (a.jeda ? 'Lanjutkan' : 'Jeda') + '</button><button class="btn sm primary" data-tut="ambil">Ambil alih</button>' +
        '<label class="sr-only" for="tut-kec">Kecepatan</label><select class="sel" id="tut-kec" style="width:auto" data-native><option value="2"' + (T.skala === 2 ? ' selected' : '') + '>0,5x</option><option value="1"' + (T.skala === 1 ? ' selected' : '') + '>1x</option><option value="0.5"' + (T.skala === 0.5 ? ' selected' : '') + '>2x</option></select>';
    } else {
      b = (a.i > 0 ? '<button class="btn sm" data-tut="kembali">Kembali</button>' : '') +
        (st.aksi ? '<button class="btn sm primary" data-tut="aksi">' + E(st.aksi.label) + '</button>' : '') + (st.tipe !== 'info' ? '<button class="btn sm" data-tut="tunjuk">Tunjukkan</button><button class="btn sm" data-tut="lewati">Lewati</button>' : '<button class="btn sm primary" data-tut="lanjut">Lanjut</button>');
    }
    b += '<button class="btn sm ghost" data-tut="keluar">Keluar</button>';
    return '<div class="tut-h"><span>Langkah ' + (a.i + 1) + ' dari ' + n + '</span><span class="tag ' + (putar ? 'info' : 'ok') + '">' + (putar ? 'Putar demo' : 'Praktik') + '</span></div>' +
      '<div class="tut-bar"><i style="width:' + Math.round((a.i + 1) / n * 100) + '%"></i></div><h4 class="tut-t">' + E(st.t) + '</h4><p class="tut-x">' + st.x + '</p>' +
      (putar ? '' : '<p class="tut-s" id="tut-s">' + tip + '</p>') + '<div class="tut-b">' + b + '</div>';
  };
  T.segarkan = function () { var c = el('tut-card'); if (c) c.innerHTML = T.kartu(); };
  T.klikKartu = function (e) {
    var b = e.target.closest('[data-tut]'), a = T.aktif;
    if (!b || !a) return;
    var k = b.getAttribute('data-tut'), st = a.les.langkah[a.i];
    if (k === 'keluar') T.tutup();
    else if (k === 'lanjut' || k === 'lewati') T.lanjut();
    else if (k === 'kembali') T.kembali();
    else if (k === 'aksi') st.aksi.fn(T.cari(st));
    else if (k === 'tunjuk') T.gerak(st, T.cari(st), function () { /* hanya memperagakan */ });
    else if (k === 'jeda') { a.jeda = !a.jeda; clearTimeout(T.tm); T.segarkan(); if (!a.jeda) T.otomatis(); }
    else if (k === 'ambil') { a.mode = 'praktik'; a.jeda = false; clearTimeout(T.tm); T.tampil(); }
    else if (k === 'berikut') T.mulai(b.getAttribute('data-id'), a.mode);
    else if (k === 'ulang') T.mulai(a.les.id, a.mode);
    else if (k === 'daftar') { T.tutup(); location.hash = '#/tutorial'; }
  };
  T.tampil = function () {
    var a = T.aktif;
    if (!a) return;
    var st = a.les.langkah[a.i];
    a.klik = false; a.sudah = false; a.tunggu = 0; a.scrolled = false; a.pas = false; a.t0 = Date.now();
    clearTimeout(T.tm);
    if (st.siap) { try { st.siap(); } catch (e) { /* abaikan */ } }
    T.bangun();
    T.segarkan();
    var p = el('tut-ptr');
    if (p) p.style.opacity = 0;
    if (a.mode === 'putar') { if (!a.jeda) T.otomatis(); }
    else if (st.tipe === 'info') { var l = el('tut-card').querySelector('[data-tut="lanjut"]'); if (l) l.focus({ preventScroll: true }); }
  };
  T.dim = function (r) {
    var vw = window.innerWidth, vh = window.innerHeight, d = [1, 2, 3, 4].map(function (n) { return el('tut-d' + n); });
    if (!d[0]) return;
    function pos(x, l, t, w, h) { x.style.display = w > 0 && h > 0 ? 'block' : 'none'; x.style.left = l + 'px'; x.style.top = t + 'px'; x.style.width = Math.max(0, w) + 'px'; x.style.height = Math.max(0, h) + 'px'; }
    if (!r) { pos(d[0], 0, 0, vw, vh); pos(d[1], 0, 0, 0, 0); pos(d[2], 0, 0, 0, 0); pos(d[3], 0, 0, 0, 0); return; }
    var T0 = Math.round(r.top), B0 = Math.round(r.bottom), L0 = Math.round(r.left), R0 = Math.round(r.right);
    pos(d[0], 0, 0, vw, T0); pos(d[1], 0, B0, vw, vh - B0); pos(d[2], 0, T0, L0, B0 - T0); pos(d[3], R0, T0, vw - R0, B0 - T0);
  };
  T.dimPenuh = function () { T.dim(null); };
  T.posisi = function (t, st) {
    var h = el('tut-hole'), c = el('tut-card');
    if (!h || !c) return;
    if (!t) {
      h.style.display = 'none';
      if (st && !st.el) T.dimPenuh(); else T.dim({ top: 0, bottom: 0, left: 0, right: 0 });
      c.style.left = '50%'; c.style.top = '40%'; c.style.transform = 'translate(-50%,-50%)';
      return;
    }
    var r = t.getBoundingClientRect(), pad = 6, vw = window.innerWidth, vh = window.innerHeight;
    T.dim({ top: r.top - pad, bottom: r.bottom + pad, left: r.left - pad, right: r.right + pad });
    h.style.display = 'block';
    h.style.left = (r.left - pad) + 'px'; h.style.top = (r.top - pad) + 'px'; h.style.width = (r.width + 2 * pad) + 'px'; h.style.height = (r.height + 2 * pad) + 'px';
    c.style.transform = 'none';
    var cw = c.offsetWidth, ch = c.offsetHeight, x = Math.min(Math.max(8, r.left), Math.max(8, vw - cw - 8)), y = r.bottom + 14;
    if (y + ch > vh - 8) y = r.top - ch - 14;
    if (y < 8) { y = Math.max(8, vh - ch - 8); x = r.left > vw / 2 ? 8 : Math.max(8, vw - cw - 8); }
    c.style.left = x + 'px'; c.style.top = y + 'px';
  };
})();
