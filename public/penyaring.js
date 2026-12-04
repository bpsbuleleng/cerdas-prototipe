/* penyaring.js: panel penyaring SPJ yang dapat dibuka-tutup (permintaan pengguna 4 Des 2026). Satu model penyaring untuk
   semua halaman yang menampilkan data paket: info SPJ (kode, periode, status paket, nilai, kelengkapan, tenggat), struktur
   anggaran level 1-6 (Program sampai Akun) dan jenis transaksi, tim dan PJ, serta dokumen dan arsip. Penyaring yang sedang
   aktif tampil sebagai chip di kepala panel: klik chip untuk mengubahnya, klik x untuk melepasnya.
   Beranda dan Paket SPJ berbagi C.filters; halaman lain menyimpan pilihannya sendiri di C.state.spj[hal].
   Dimuat sesudah paketcrud.js dan sebelum simpan.js. */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  var COLL = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true, sensitivity: 'base' }) : null;
  function banding(a, b) { return COLL ? COLL.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }
  function at(el, a) { return el.getAttribute(a); }

  /* ---------- daftar tetap ---------- */
  var NAMA_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var PER = [['T1', 'Triwulan I'], ['T2', 'Triwulan II'], ['T3', 'Triwulan III'], ['T4', 'Triwulan IV']];
  NAMA_BLN.forEach(function (n, i) { PER.push(['M' + C.pad(i + 1), n]); });
  var PSTATUS = [['BERJALAN', 'Berjalan'], ['SELESAI', 'Selesai'], ['DIBATALKAN', 'Dibatalkan']];
  var NILAI = [['n1', 'Di bawah Rp1 juta', '< Rp1 jt', 1e6], ['n2', 'Rp1 juta sampai di bawah Rp5 juta', 'Rp1-5 jt', 5e6], ['n3', 'Rp5 juta sampai di bawah Rp10 juta', 'Rp5-10 jt', 1e7],
    ['n4', 'Rp10 juta sampai di bawah Rp50 juta', 'Rp10-50 jt', 5e7], ['n5', 'Rp50 juta atau lebih', '≥ Rp50 jt', Infinity], ['n0', 'Nilai belum diisi', 'Belum diisi']];
  var PROGRES = [['p100', 'Lengkap (100%)', '100%'], ['p75', '75 sampai 99%', '75-99%'], ['p50', '50 sampai 74%', '50-74%'], ['p0', 'Di bawah 50%', '< 50%']];
  var TELAT = [['ya', 'Ada item melewati tenggat', 'Terlambat'], ['tidak', 'Tidak ada yang terlambat', 'Tepat waktu']];
  var PDF = [['ada', 'Sudah ada', 'Ada'], ['belum', 'Belum ada', 'Belum']];
  var ARSIP = [['sudah', 'Sudah diarsipkan'], ['belum', 'Belum diarsipkan']];

  function tetap(list, jarang) {
    var m = {};
    list.forEach(function (x, i) { m[x[0]] = i; });
    return {
      semuaNilai: list.map(function (x) { return x[0]; }), jarang: jarang || [],
      t: function (v) { var x = list[m[v]]; return x ? [x[1], x[2] || x[1]] : [v, v]; },
      urut: function (a, b) { return (m[a] == null ? 99 : m[a]) - (m[b] == null ? 99 : m[b]); }
    };
  }
  function nilaiKe(p) {
    if (p.nilai == null || !(+p.nilai > 0)) return 'n0';
    for (var i = 0; i < NILAI.length - 1; i++) if (+p.nilai < NILAI[i][3]) return NILAI[i][0];
    return 'n5';
  }
  function progresKe(p) { var c = C.count(p.items); return c.pct >= 100 ? 'p100' : c.pct >= 75 ? 'p75' : c.pct >= 50 ? 'p50' : 'p0'; }
  function telatKe(p) {
    return p.items.some(function (it) { var t = C.itemVisible(p, it) && C.tenggat ? C.tenggat(p, it) : null; return t && t.lewat; }) ? 'ya' : 'tidak';
  }

  /* ---------- struktur anggaran ---------- */
  function leluhur(id, lv) { var n = C.angNode(id); while (n && n.lv > lv) n = n.parent ? C.angNode(n.parent) : null; return n && n.lv === lv ? n.id : null; }
  /* kode bertingkat ala POK: Program dan Kegiatan dengan kodenya sendiri, KRO ke bawah dirangkai dari kode Kegiatan
     (mis. 2897.QMA.001.051), supaya KRO dan RO yang kodenya sama di kegiatan berbeda dapat dibedakan */
  function angLabel(id) {
    var n = C.angNode(id);
    if (!n) return ['(simpul sudah dihapus)', '?'];
    var kode = [], x = n;
    while (x && x.lv >= 2) { kode.unshift(x.kode); x = x.parent ? C.angNode(x.parent) : null; }
    var k = n.lv <= 2 ? n.kode : kode.join('.');
    return [k + ' · ' + n.uraian, k];
  }
  var namaAkun = null;
  function akunLabel(v) {
    if (!namaAkun) { namaAkun = {}; window.CERDAS_DATA.templates.forEach(function (t) { if (!namaAkun[t.kode]) namaAkun[t.kode] = t.akun; }); }
    return [v + ' ' + (namaAkun[v] || ''), v];
  }

  /* ---------- dimensi penyaring ----------
     k: kunci; n: label kolom; c: label chip; g: kelompok; semua: teks bila tidak ada pilihan; item: penyaring per item;
     v(p, it): nilai paket (atau item); t(v): [teks panjang, teks ringkas]; urut: pembanding; tetap: semua pilihan selalu tampil */
  var G = ['SPJ', 'Struktur anggaran (level 1-6)', 'Tim dan PJ', 'Dokumen dan arsip'];
  var DIM = [];
  function D(o) { DIM.push(o); return o; }
  D({ k: 'spj', n: 'SPJ', c: 'SPJ', g: 0, semua: 'Semua SPJ', tanpaJumlah: true, v: function (p) { return p.id; },
    t: function (v) { var p = C.paket(v); return p ? [p.kode + ' · ' + (p.keg || C.tplById(p.tplId).akun) + ' (' + p.akun + ')', p.kode] : [v, v]; },
    urut: function (a, b) { var x = C.paket(a), y = C.paket(b); return banding(x ? x.kode : a, y ? y.kode : b); } });
  D({ k: 'periode', n: 'Periode transaksi', c: 'Periode', g: 0, semua: 'Semua periode', tetap: tetap(PER),
    v: function (p) { var m = C.parseISO(p.tanggal).getMonth() + 1; return ['T' + Math.ceil(m / 3), 'M' + C.pad(m)]; } });
  D({ k: 'pstatus', n: 'Status paket', c: 'Status paket', g: 0, semua: 'Semua status paket', tetap: tetap(PSTATUS), v: function (p) { return p.status; } });
  D({ k: 'nilai', n: 'Nilai transaksi', c: 'Nilai', g: 0, semua: 'Semua nilai', tetap: tetap(NILAI, ['n0']), v: nilaiKe });
  D({ k: 'progres', n: 'Kelengkapan paket', c: 'Kelengkapan', g: 0, semua: 'Semua kelengkapan', tetap: tetap(PROGRES), v: progresKe });
  D({ k: 'telat', n: 'Tenggat', c: 'Tenggat', g: 0, semua: 'Semua', tetap: tetap(TELAT), v: telatKe });
  ['program', 'kegiatan', 'kro', 'ro', 'komponen'].forEach(function (k, i) {
    var nama = ['Program', 'Kegiatan', 'KRO', 'RO', 'Komponen'][i];
    D({ k: k, lv: i + 1, n: (i + 1) + '. ' + nama, c: nama, g: 1, semua: 'Semua ' + (i === 2 || i === 3 ? nama : nama.toLowerCase()),
      v: function (p) { return p.ang && p.ang[i] ? p.ang[i] : ''; }, t: angLabel });
  });
  D({ k: 'akun', n: '6. Akun', c: 'Akun', g: 1, semua: 'Semua akun', v: function (p) { return p.akun; }, t: akunLabel });
  D({ k: 'tpl', n: 'Jenis transaksi (template)', c: 'Jenis', g: 1, semua: 'Semua jenis', v: function (p) { return p.tplId; },
    t: function (v) { var t = C.tplById(v); return t ? [t.kode + ' · ' + t.nama, t.kode + ' ' + t.varian] : [v, v]; } });
  D({ k: 'tim', n: 'Tim (bidang)', c: 'Tim', g: 2, semua: 'Semua tim', v: function (p) { return p.tim; },
    t: function (v) { var t = C.timById(+v); var n = t ? C.timShort(t.nama) : v; return [n, n]; },
    urut: function (a, b) { return +a - +b; } });
  D({ k: 'pju', n: 'PJ utama', c: 'PJ utama', g: 2, semua: 'Semua PJ utama', v: function (p) { return p.pjUtama; }, t: function (v) { return [C.nama(v), C.nama(v)]; } });
  D({ k: 'pj', n: 'PJ item', c: 'PJ item', g: 2, item: true, semua: 'Semua PJ', v: function (p, it) { return it.pj; }, t: function (v) { return [C.nama(v), C.nama(v)]; } });
  D({ k: 'status', n: 'Status dokumen', c: 'Status dokumen', g: 3, item: true, semua: 'Semua status', v: function (p, it) { return it.status; },
    tetap: tetap(C.ST_ORDER.map(function (k) { return [k, C.STATUS[k].short]; })) });
  D({ k: 'pdf', n: 'PDF gabungan', c: 'PDF gabungan', g: 3, semua: 'Semua', tetap: tetap(PDF), v: function (p) { return p.pdfGabungan ? 'ada' : 'belum'; } });
  D({ k: 'arsip', n: 'Arsip', c: 'Arsip', g: 3, semua: 'Semua', tetap: tetap(ARSIP), v: function (p) { return p.arsip ? 'sudah' : 'belum'; } });
  var DIMK = {};
  DIM.forEach(function (d) {
    DIMK[d.k] = d;
    if (d.tetap) { d.t = d.tetap.t; d.urut = d.tetap.urut; }
    if (!d.urut) d.urut = function (a, b) { return banding(d.t(a)[0], d.t(b)[0]); };
  });
  var KUNCI = DIM.map(function (d) { return d.k; });
  C.FDIM = DIM;

  function nilai(d, p, it) {
    var v = d.item ? (it ? d.v(p, it) : null) : d.v(p);
    if (v == null || v === '') return [];
    return Array.isArray(v) ? v.map(String) : [String(v)];
  }
  function kena(sel, vals) { for (var i = 0; i < vals.length; i++) if (sel.indexOf(vals[i]) >= 0) return true; return false; }

  /* ---------- keadaan penyaring ---------- */
  C.fKosong = function () { var o = {}; KUNCI.forEach(function (k) { o[k] = []; }); return o; };
  C.resetFilters = function () { KUNCI.forEach(function (k) { C.filters[k] = []; }); };
  C.resetFilters();
  if (!C.state.fpOpen) C.state.fpOpen = {};
  /* buang pilihan yang tidak berlaku lagi: SPJ di luar lingkup, simpul anggaran yang dihapus, dan simpul yang tidak berada di
     bawah induk yang sedang dipilih */
  function rapikan(f) {
    f.spj = f.spj.filter(function (id) { var p = C.paket(id); return !!p && C.inScope(p); });
    C.LEVEL.forEach(function (L, i) {
      f[L.k] = f[L.k].filter(function (id) {
        var n = C.angNode(id);
        if (!n || n.lv !== i + 1) return false;
        for (var j = 0; j < i; j++) { var a = f[C.LEVEL[j].k]; if (a.length && a.indexOf(leluhur(id, j + 1)) < 0) return false; }
        return true;
      });
    });
  }
  C.fHal = function (hal) {
    var f;
    if (!hal || hal === 'dash') f = C.filters;
    else { f = C.state.spj[hal]; if (!f || Array.isArray(f)) f = C.state.spj[hal] = C.fKosong(); }
    KUNCI.forEach(function (k) { if (!Array.isArray(f[k])) f[k] = []; });
    rapikan(f);
    return f;
  };
  C.fAktif = function (hal) { var f = C.fHal(hal); return KUNCI.reduce(function (s, k) { return s + f[k].length; }, 0); };

  /* ---------- pencocokan ---------- */
  C.matchPaket = function (p, f) {
    if (!f) return true;
    for (var i = 0; i < DIM.length; i++) {
      var d = DIM[i], sel = f[d.k];
      if (d.item || !sel || !sel.length) continue;
      if (!kena(sel, nilai(d, p))) return false;
    }
    return true;
  };
  C.matchItem = function (it, f) { return !f || (C.cocok(f.pj, it.pj) && C.cocok(f.status, it.status)); };
  C.flatItems = function (f) {
    var out = [];
    f = f || {};
    C.visiblePaket().forEach(function (p) {
      if (!C.matchPaket(p, f)) return;
      p.items.forEach(function (it) { if (C.itemVisible(p, it) && C.matchItem(it, f)) out.push({ p: p, it: it }); });
    });
    return out;
  };
  /* halaman di luar Beranda dan Paket SPJ */
  C.spjLolos = function (hal, p, it) { var f = C.fHal(hal); return C.matchPaket(p, f) && (!it || C.matchItem(it, f)); };

  /* ---------- panel ----------
     daftar: data halaman sebelum disaring, berupa paket atau baris { p, it }. o.item: penyaring per item yang dipakai halaman
     (mis. ['pj', 'status']); o.tanpa: penyaring paket yang tidak relevan di halaman itu; o.unit: 'paket' atau 'item'.
     Angka dalam kurung: jumlah paket (item untuk penyaring per item) yang cocok dengan penyaring LAIN yang sedang aktif. */
  function dimHal(o) {
    return DIM.filter(function (d) { return d.item ? (o.item || []).indexOf(d.k) >= 0 : (o.tanpa || []).indexOf(d.k) < 0; });
  }
  function chip(hal, d, v, teks, judul) {
    return '<li class="fchip"><button type="button" class="fchip-b" data-action="fp-buka" data-hal="' + hal + '" data-key="' + d.k + '" title="' + E('Ubah penyaring ' + d.c + ': ' + judul) + '">' +
      '<span class="k">' + E(d.c) + '</span><span class="v">' + E(teks) + '</span></button>' +
      '<button type="button" class="fchip-x" data-action="fp-x" data-hal="' + hal + '" data-key="' + d.k + '"' + (v != null ? ' data-val="' + E(v) + '"' : '') +
      ' aria-label="' + E('Lepas penyaring ' + d.c + ': ' + teks) + '" title="Lepas">' + C.ic('x', 'sm') + '</button></li>';
  }
  V.fpanel = function (hal, daftar, o) {
    o = o || {};
    var f = C.fHal(hal), buka = !!C.state.fpOpen[hal], dims = dimHal(o), ada = {};
    /* baris: paket tanpa item dibuat unik; nilai tiap dimensi dihitung sekali */
    var R = [];
    (daftar || []).forEach(function (x) {
      var r = x && x.p ? { p: x.p, it: x.it } : { p: x };
      if (!r.p) return;
      if (!r.it) { if (ada[r.p.id]) return; ada[r.p.id] = 1; }
      r.v = {};
      dims.forEach(function (d) { r.v[d.k] = nilai(d, r.p, r.it); });
      R.push(r);
    });
    var unit = o.unit || (R.some(function (r) { return r.it; }) ? 'item' : 'paket');
    var aktif = dims.filter(function (d) { return f[d.k].length; });
    var cnt = {}, lihat = {}, lolos = {}, total = {};
    dims.forEach(function (d) { cnt[d.k] = {}; lihat[d.k] = {}; });
    function tambah(d, r) {
      r.v[d.k].forEach(function (v) { var m = cnt[d.k][v] || (cnt[d.k][v] = {}); m[d.item ? r.p.id + '|' + r.it.id : r.p.id] = 1; });
    }
    R.forEach(function (r) {
      var gagal = aktif.filter(function (d) { return !kena(f[d.k], r.v[d.k]); }), u = unit === 'item' && r.it ? r.p.id + '|' + r.it.id : r.p.id;
      dims.forEach(function (d) { r.v[d.k].forEach(function (v) { lihat[d.k][v] = 1; }); });
      total[u] = 1;
      if (!gagal.length) { lolos[u] = 1; dims.forEach(function (d) { tambah(d, r); }); }
      else if (gagal.length === 1) tambah(gagal[0], r);
    });
    var nAktif = 0, chips = '';
    dims.forEach(function (d) {
      var sel = f[d.k];
      if (!sel.length) return;
      nAktif += sel.length;
      if (sel.length > 3) chips += chip(hal, d, null, sel.length + ' dipilih', sel.map(function (v) { return d.t(v)[0]; }).join('; '));
      else sel.forEach(function (v) { var t = d.t(v); chips += chip(hal, d, v, t[0], t[0]); });
    });
    var nL = Object.keys(lolos).length, nT = Object.keys(total).length;
    var hasil = nAktif ? '<span class="fp-n muted sm"><b>' + nL + '</b> dari ' + nT + ' ' + unit + '</span>' : '';
    var head = '<div class="fp-h"><button type="button" class="btn fp-tog' + (nAktif ? ' on' : '') + '" data-action="fp-tog" data-hal="' + hal + '" aria-expanded="' + buka + '"' + (buka ? ' aria-controls="fp-b-' + hal + '"' : '') + '>' +
      C.ic('filter', 'sm') + 'Filter' + (nAktif ? '<span class="cbx-n" aria-hidden="true">' + nAktif + '</span><span class="sr-only">, ' + nAktif + ' pilihan aktif</span>' : '') + C.ic('chev-d', 'sm fp-chev') + '</button>' +
      (nAktif ? '<ul class="fp-aktif" aria-label="Penyaring aktif. Klik untuk mengubah, x untuk melepas">' + chips + '</ul><button type="button" class="btn sm ghost fp-reset" data-action="filter-reset" data-hal="' + hal + '">Setel ulang</button>'
        : '<span class="muted sm fp-kosong">Semua data ditampilkan. Buka Filter untuk menyaring menurut SPJ, struktur anggaran (Program sampai Akun), tim, PJ, atau status.</span>') + hasil + '</div>';
    if (!buka) return '<section class="fpanel" data-hal="' + hal + '" aria-label="Penyaring">' + head + '</section>';
    function field(d) {
      var vals;
      if (d.tetap) vals = d.tetap.semuaNilai.filter(function (v) { return d.tetap.jarang.indexOf(v) < 0 || lihat[d.k][v]; });
      else vals = Object.keys(lihat[d.k]);
      f[d.k].forEach(function (v) { if (vals.indexOf(v) < 0) vals.push(v); });
      if (d.lv > 1) vals = vals.filter(function (v) {
        if (f[d.k].indexOf(v) >= 0) return true;
        for (var j = 1; j < d.lv; j++) { var a = f[C.LEVEL[j - 1].k]; if (a.length && a.indexOf(leluhur(v, j)) < 0) return false; }
        return true;
      });
      vals.sort(d.urut);
      var opts = vals.map(function (v) { var t = d.t(v), m = cnt[d.k][v]; return [v, d.tanpaJumlah ? t[0] : t[0] + ' (' + (m ? Object.keys(m).length : 0) + ')', t[1]]; });
      return V.multiField('fp-' + hal + '-' + d.k, d.n, f[d.k], opts, d.semua, 'data-change="fp" data-hal="' + hal + '" data-key="' + d.k + '"');
    }
    var body = '<div class="fp-b" id="fp-b-' + hal + '">' + G.map(function (g, gi) {
      var ds = dims.filter(function (d) { return d.g === gi; });
      return ds.length ? '<fieldset class="fp-g"><legend>' + E(g) + '</legend><div class="fp-grid">' + ds.map(field).join('') + '</div></fieldset>' : '';
    }).join('') +
      '<div class="fp-f"><p class="muted xs">Boleh mencentang lebih dari satu. Dalam satu penyaring berlaku "atau", antar penyaring berlaku "dan". Angka dalam kurung: jumlah ' +
      (dims.some(function (d) { return d.item; }) ? 'paket (item untuk PJ item dan Status dokumen)' : 'paket') + ' yang cocok dengan penyaring lain.' +
      (dims.some(function (d) { return d.lv; }) ? ' Pilihan struktur anggaran menyempit mengikuti level di atasnya.' : '') + '</p>' +
      '<div class="row wrap">' + (nAktif ? '<button type="button" class="btn" data-action="filter-reset" data-hal="' + hal + '">Setel ulang semua</button>' : '') +
      '<button type="button" class="btn primary" data-action="fp-tog" data-hal="' + hal + '" data-key="tutup">Tutup</button></div></div></div>';
    return '<section class="fpanel open" data-hal="' + hal + '" aria-label="Penyaring">' + head + body + '</section>';
  };
  /* Beranda dan Paket SPJ */
  V.filterBar = function () { return V.fpanel('dash', C.flatItems({}), { item: ['pj', 'status'], unit: 'paket' }); };

  /* ---------- aksi ---------- */
  function say(m) { if (C.enh && C.enh.say) C.enh.say(m); }
  function fokusTog(hal, gulir) { var b = document.querySelector('.fp-tog[data-hal="' + hal + '"]'); if (b) b.focus({ preventScroll: !gulir }); }
  function sesudahUbah(hal) { if (hal === 'dash') C.state.paket.page = 1; }
  C.A['fp-tog'] = function (el) {
    var hal = at(el, 'data-hal'), dariBawah = at(el, 'data-key') === 'tutup';
    C.state.fpOpen[hal] = !C.state.fpOpen[hal];
    C.render();
    fokusTog(hal, dariBawah);
  };
  C.A['fp-buka'] = function (el) {
    var hal = at(el, 'data-hal'), k = at(el, 'data-key');
    C.state.fpOpen[hal] = true;
    C.render();
    var s = document.getElementById('fp-' + hal + '-' + k);
    if (s && s._cbx) { s._cbx.btn.focus(); s._cbx.btn.click(); }
  };
  C.A['fp-x'] = function (el) {
    var hal = at(el, 'data-hal'), k = at(el, 'data-key'), v = el.getAttribute('data-val'), d = DIMK[k], f = C.fHal(hal);
    var semua = Array.prototype.slice.call(document.querySelectorAll('.fpanel[data-hal="' + hal + '"] .fchip-x')), idx = semua.indexOf(el);
    var teks = v != null ? d.t(v)[0] : f[k].length + ' pilihan';
    f[k] = v == null ? [] : f[k].filter(function (x) { return x !== v; });
    rapikan(f); sesudahUbah(hal);
    C.render();
    var xs = document.querySelectorAll('.fpanel[data-hal="' + hal + '"] .fchip-x');
    if (xs.length) xs[Math.max(0, Math.min(idx, xs.length - 1))].focus({ preventScroll: true }); else fokusTog(hal);
    say('Penyaring ' + d.c + ' ' + teks + ' dilepas.');
  };
  C.A['filter-reset'] = function (el) {
    var hal = (el && at(el, 'data-hal')) || 'dash';
    if (hal === 'dash') C.resetFilters(); else C.state.spj[hal] = C.fKosong();
    sesudahUbah(hal);
    C.render();
    fokusTog(hal);
    say('Semua penyaring dilepas.');
  };
  C.A.pstatus = function (el) { var f = C.fHal('dash'); f.pstatus = C.togel(f.pstatus, at(el, 'data-val')); C.state.paket.page = 1; C.render(); };
  C.H.fp = function (t) {
    var hal = at(t, 'data-hal'), f = C.fHal(hal);
    f[at(t, 'data-key')] = C.pilihan(t);
    rapikan(f); sesudahUbah(hal);
    C.render();
  };
})();
