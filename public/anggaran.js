/* anggaran.js: struktur anggaran level 1-5 di atas akun (level 6), untuk sinkronisasi ke SAKTI (permintaan pengguna
   23 Nov 2026). Isinya CONTOH: kode dan uraian harus diganti dengan POK/DIPA kantor oleh Administrator. Sub Komponen belum
   dipakai (menunggu keputusan pengguna). */
(function () {
  var C = window.CERDAS, E = C.esc;
  C.LEVEL = [{ k: 'program', n: 'Program' }, { k: 'kegiatan', n: 'Kegiatan' }, { k: 'kro', n: 'KRO' }, { k: 'ro', n: 'RO' }, { k: 'komponen', n: 'Komponen' }];
  var N = function (id, lv, parent, kode, uraian) { return { id: id, lv: lv, parent: parent, kode: kode, uraian: uraian }; };
  C.ANG_CONTOH = [
    N('a1', 1, null, '054.01.WA', 'Program Dukungan Manajemen'),
    N('a2', 1, null, '054.01.GG', 'Program Penyediaan dan Pelayanan Informasi Statistik'),
    N('b1', 2, 'a1', '2886', 'Dukungan Manajemen dan Pelaksanaan Tugas Teknis Lainnya'),
    N('b2', 2, 'a2', '2897', 'Penyediaan dan Pengembangan Statistik Distribusi'),
    N('b3', 2, 'a2', '2905', 'Penyediaan dan Pengembangan Statistik Kesejahteraan Rakyat'),
    N('b4', 2, 'a2', '2899', 'Penyediaan dan Pengembangan Statistik Harga'),
    N('c1', 3, 'b1', 'EBA', 'Layanan Dukungan Manajemen Internal'),
    N('c2', 3, 'b1', 'EBD', 'Layanan Manajemen Kinerja Internal'),
    N('c3', 3, 'b2', 'QMA', 'Data dan Informasi Publik'),
    N('c4', 3, 'b3', 'QMA', 'Data dan Informasi Publik'),
    N('c5', 3, 'b4', 'QMA', 'Data dan Informasi Publik'),
    N('d1', 4, 'c1', '994', 'Layanan Perkantoran'),
    N('d2', 4, 'c1', '962', 'Layanan Umum'),
    N('d3', 4, 'c2', '953', 'Layanan Pemantauan dan Evaluasi'),
    N('d4', 4, 'c3', '001', 'Publikasi/Laporan Statistik Distribusi'),
    N('d5', 4, 'c4', '001', 'Publikasi/Laporan Statistik Kesejahteraan Rakyat'),
    N('d6', 4, 'c5', '001', 'Publikasi/Laporan Statistik Harga'),
    N('e1', 5, 'd1', '001', 'Gaji dan Tunjangan'),
    N('e2', 5, 'd1', '002', 'Operasional dan Pemeliharaan Kantor'),
    N('e3', 5, 'd2', '051', 'Pengadaan Perangkat Pengolah Data'),
    N('e4', 5, 'd3', '051', 'Penyusunan Laporan Kinerja'),
    N('e5', 5, 'd4', '051', 'Persiapan'), N('e6', 5, 'd4', '052', 'Pengumpulan Data'),
    N('e7', 5, 'd5', '051', 'Persiapan'), N('e8', 5, 'd5', '052', 'Pengumpulan Data'),
    N('e9', 5, 'd6', '051', 'Persiapan'), N('e10', 5, 'd6', '052', 'Pengumpulan Data')
  ];
  C.ang = { nodes: JSON.parse(JSON.stringify(C.ANG_CONTOH)), next: 100 };
  C.angNode = function (id) { var L = C.ang.nodes; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; };
  var coll = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true }) : null;
  C.angChildren = function (parent, lv) {
    return C.ang.nodes.filter(function (n) { return n.lv === lv && (lv === 1 ? !n.parent : n.parent === parent); })
      .sort(function (a, b) { return coll ? coll.compare(a.kode, b.kode) : (a.kode < b.kode ? -1 : 1); });
  };
  /* simpul yang punya jalur sampai Komponen (level 5). Simpul baru dari Administrator yang belum punya turunan tidak ditawarkan
     di Buat paket dan Ubah paket, supaya pengisi tidak terhenti di level berikutnya yang kosong. */
  C.angLengkap = function (n) {
    return !!n && (n.lv >= 5 || C.ang.nodes.some(function (k) { return k.parent === n.id && k.lv === n.lv + 1 && C.angLengkap(k); }));
  };
  C.angPilihan = function (parent, lv) { return C.angChildren(parent, lv).filter(C.angLengkap); };
  /* jalur level 1-5 dari simpul level 5 */
  C.angPath = function (leafId) {
    var out = [], n = C.angNode(leafId);
    while (n) { out.unshift(n.id); n = n.parent ? C.angNode(n.parent) : null; }
    return out.length === 5 ? out : ['', '', '', '', ''];
  };
  C.angKode = function (p, i) { var n = p.ang && p.ang[i] ? C.angNode(p.ang[i]) : null; return n ? n.kode : ''; };
  C.angUraian = function (p, i) { var n = p.ang && p.ang[i] ? C.angNode(p.ang[i]) : null; return n ? n.uraian : ''; };
  C.kodeLengkap = function (p) {
    var k = [0, 1, 2, 3, 4].map(function (i) { return C.angKode(p, i); });
    return (k.every(Boolean) ? k.join('.') : '(struktur belum lengkap)') + '.' + p.akun;
  };
  C.angRincian = function (p) {
    var tpl = C.tplById(p.tplId);
    var rows = C.LEVEL.map(function (L, i) {
      var n = p.ang && p.ang[i] ? C.angNode(p.ang[i]) : null;
      return '<dt>' + (i + 1) + '. ' + E(L.n) + '</dt><dd>' + (n ? '<span class="mono">' + E(n.kode) + '</span> ' + E(n.uraian) : '<span class="muted">belum diisi</span>') + '</dd>';
    }).join('') + '<dt>6. Akun</dt><dd><span class="mono">' + E(p.akun) + '</span> ' + E(tpl.akun) + '</dd>';
    return '<details class="ang-rinci"><summary>Rincian struktur anggaran (level 1-6)</summary><dl class="kv">' + rows + '</dl></details>';
  };

  /* struktur untuk paket contoh: menurut tim dan akun (deterministik) */
  C.angUntukPaket = function (p) {
    var a = String(p.akun), leaf, statistik = { 1: ['e7', 'e8'], 3: ['e5', 'e6'], 4: ['e9', 'e10'] };
    var lapangan = /^524|^521213/.test(a);
    if (a === '51') leaf = 'e1';
    else if (a === '532111') leaf = 'e3';
    else if (statistik[p.tim]) leaf = statistik[p.tim][lapangan ? 1 : 0];
    else if (p.tim === 2) leaf = 'e4';
    else leaf = 'e2';
    return C.angPath(leaf);
  };
  function isiStruktur() { (C.db ? C.db.paket : []).forEach(function (p) { if (!p.ang || !p.ang[4]) p.ang = C.angUntukPaket(p); }); }
  var seed0 = C.seedAll;
  C.seedAll = function () { seed0.apply(this, arguments); isiStruktur(); };
  isiStruktur();

  /* wizard: pilihan bertingkat */
  C.H['wiz-ang'] = function (t) {
    var w = C.state.wiz || (C.state.wiz = C.newWiz()), lv = +t.getAttribute('data-lv');
    if (!w.ang) w.ang = ['', '', '', '', ''];
    w.ang[lv] = t.value;
    for (var i = lv + 1; i < 5; i++) w.ang[i] = '';
    for (i = lv; i < 5; i++) delete w.err['l' + (i + 1)];
    for (i = lv + 1; i < 5 && w.ang[i - 1]; i++) { /* isi otomatis bila hanya ada satu pilihan */
      var kids = C.angPilihan(w.ang[i - 1], i + 1);
      if (kids.length !== 1) break;
      w.ang[i] = kids[0].id;
    }
    C.render();
  };
})();
