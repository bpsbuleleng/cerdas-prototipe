/* logic1.js: filter dan agregasi untuk dashboard, antrian, dan tindak lanjut */
(function () {
  var C = window.CERDAS;
  /* tiap penyaring berupa daftar nilai yang dipilih (boleh lebih dari satu); daftar kosong berarti semua */
  C.filters = {};
  C.resetFilters = function () { ['spj', 'periode', 'akun', 'tim', 'pj', 'status'].forEach(function (k) { C.filters[k] = []; }); };
  C.resetFilters();
  C.cocok = function (dipilih, v) { return !dipilih || !dipilih.length || dipilih.indexOf(String(v)) >= 0; };
  /* tombol saring: menambah atau melepas satu nilai; "semua" mengosongkan pilihan */
  C.togel = function (dipilih, v) {
    if (v === 'semua') return [];
    return dipilih.indexOf(v) >= 0 ? dipilih.filter(function (x) { return x !== v; }) : dipilih.concat(v);
  };
  C.count = function (items) {
    var c = { BD: 0, MV: 0, PP: 0, TV: 0, TB: 0, total: items.length };
    items.forEach(function (it) { c[it.status] += 1; });
    c.berlaku = c.total - c.TB; c.pct = C.pct(c.TV, c.berlaku);
    return c;
  };
  C.matchPaket = function (p, f) {
    if (!C.cocok(f.spj, p.id) || !C.cocok(f.akun, p.akun) || !C.cocok(f.tim, p.tim)) return false;
    if (f.periode && f.periode.length) {
      var m = C.parseISO(p.tanggal).getMonth() + 1;
      return f.periode.some(function (x) { return (x.charAt(0) === 'T' ? Math.ceil(m / 3) : m) === +x.slice(1); });
    }
    return true;
  };
  C.flatItems = function (f) {
    var out = [];
    C.visiblePaket().forEach(function (p) {
      if (!C.matchPaket(p, f)) return;
      p.items.forEach(function (it) {
        if (!C.itemVisible(p, it)) return;
        if (!C.cocok(f.pj, it.pj) || !C.cocok(f.status, it.status)) return;
        out.push({ p: p, it: it });
      });
    });
    return out;
  };
  C.umurItem = function (p, it) {
    if (it.status === 'BD') return C.age(p.tanggal);
    if (it.status === 'PP') return C.age(it.tglKembali || it.tglSerah);
    if (it.status === 'MV') {
      if (it.jenisPengajuan === 'TIDAK_BERLAKU') return C.age(C.iso(new Date(it.riwayat[it.riwayat.length - 1].t)));
      return C.age(it.tglTerima || it.tglSerah);
    }
    return 0;
  };
  C.tindak = function (list) {
    var S = C.SET;
    return list.filter(function (x) {
      if (x.p.status !== 'BERJALAN') return false;
      var a = C.umurItem(x.p, x.it), it = x.it;
      if (it.status === 'BD') return a >= S.hariBD;
      if (it.status === 'PP') return a >= S.hariPP;
      if (it.status === 'MV') return (it.tglTerima || it.jenisPengajuan === 'TIDAK_BERLAKU') ? a >= S.hariMV : a >= S.hariBelumTerima;
      return false;
    }).map(function (x) { return { p: x.p, it: x.it, umur: C.umurItem(x.p, x.it) }; })
      .sort(function (a, b) { return b.umur - a.umur; });
  };
  C.groupBy = function (list, keyFn, nameFn) {
    var m = {};
    list.forEach(function (x) { var k = keyFn(x); if (!m[k]) m[k] = { key: k, name: nameFn(x), items: [] }; m[k].items.push(x.it); });
    return Object.keys(m).map(function (k) { var g = m[k]; g.c = C.count(g.items); return g; })
      .sort(function (a, b) { return b.c.total - a.c.total; });
  };
  C.lamaProses = function (list) {
    var a = { s: [], t: [], v: [] };
    list.forEach(function (x) {
      var it = x.it;
      if (it.tglSerah) a.s.push(C.diffDays(x.p.tanggal, it.tglSerah));
      if (it.tglSerah && it.tglTerima) a.t.push(C.diffDays(it.tglSerah, it.tglTerima));
      if (it.tglTerima && it.diverifPada) a.v.push(C.diffDays(it.tglTerima, C.iso(new Date(it.diverifPada))));
    });
    var avg = function (z) { return z.length ? Math.round(z.reduce(function (s, v) { return s + v; }, 0) / z.length * 10) / 10 : null; };
    return { serah: avg(a.s), terima: avg(a.t), verif: avg(a.v) };
  };
  C.paketLog = function (p) {
    var ev = (p.log || []).map(function (e) { return { t: e.t, jenis: e.jenis, oleh: e.oleh, catatan: e.catatan, atasNama: null, item: null, data: null }; });
    p.items.forEach(function (it) {
      it.riwayat.forEach(function (e) { ev.push({ t: e.t, jenis: e.jenis, oleh: e.oleh, catatan: e.catatan, atasNama: e.atasNama, item: it, data: e.data }); });
    });
    return ev.sort(function (a, b) { return b.t - a.t; });
  };
})();
