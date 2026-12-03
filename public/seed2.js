/* seed2.js: fungsi pembuat item, penugasan peran, dan versi berkas (dipakai juga oleh wizard Buat paket) */
(function () {
  var C = window.CERDAS;
  C.YEAR = C.today().getFullYear();
  C.hex = function (r, n) { var s = ''; for (var i = 0; i < n; i++) s += Math.floor(r() * 16).toString(16); return s; };
  C.slugFile = function (t) {
    return String(t).replace(/\([^)]*\)/g, ' ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'dokumen';
  };
  C.tsAgo = function (days, r) {
    return C.today().getTime() - days * 86400000 + (8 + Math.floor(r() * 8)) * 3600000 + Math.floor(r() * 59) * 60000;
  };
  /* menentukan PJ item dari peran penugasan pada paket */
  C.resolvePJ = function (p, peran) {
    if (!peran) return { id: p.pjUtama, belum: false };
    var src = C.PERAN_SUMBER[peran];
    if (src === 'PJ_UTAMA') return { id: p.pjUtama, belum: false };
    var u = p.penugasan[peran];
    if (u) return { id: u, belum: false };
    return { id: p.pjUtama, belum: src === 'PER_PAKET' };
  };
  C.defaultPenugasan = function (tpl, timId, rnd) {
    var tim = C.timById(timId), m = {};
    tpl.items.forEach(function (it) {
      var r = it.r;
      if (!r || m.hasOwnProperty(r)) return;
      var s = C.PERAN_SUMBER[r];
      if (s === 'KETUA_TIM') m[r] = tim.ketua;
      else if (s === 'DEFAULT') m[r] = C.pejabat[r];
      else if (s === 'PER_PAKET') m[r] = rnd ? (rnd() < 0.55 ? C.pick(rnd, tim.anggota) : null) : null;
    });
    return m;
  };
  C.makeItem = function (p, t, idx) {
    var r = C.resolvePJ(p, t.r);
    return {
      id: p.id + '-i' + (idx + 1), urut: idx + 1, nama: t.t, peran: t.r || null, peran2: t.r2 || null,
      kond: !!t.k, kt: t.kt || '', fisik: !!t.f, lembar: t.l || null, wajibPdf: false, khusus: false, /* dokumen diserahkan fisik dan cukup dicentang */
      status: 'BD', jenisPengajuan: null, pj: r.id, belumDitentukan: r.belum, nomor: '', catatanPJ: '', catatanVerif: '', alasanTB: '',
      tglSerah: null, serahOleh: null, tglTerima: null, terimaOleh: null, diverifOleh: null, diverifPada: null, tglKembali: null,
      versi: [], aktif: null, siklus: 1, rv: 1, riwayat: []
    };
  };
  C.ev = function (it, jenis, oleh, ts, extra) {
    var e = { t: ts, jenis: jenis, oleh: oleh, atasNama: null, catatan: '', data: null };
    if (extra) { for (var k in extra) { if (extra.hasOwnProperty(k)) e[k] = extra[k]; } }
    it.riwayat.push(e);
    return e;
  };
  C.mkVer = function (it, n, uploader, ts, rnd) {
    var scan = rnd() < 0.5;
    var size = Math.round((scan ? 0.8 + rnd() * 5.5 : 0.12 + rnd() * 0.8) * 1048576);
    var pages = scan ? 1 + Math.floor(rnd() * 6) : 1 + Math.floor(rnd() * 4);
    var tte = /SP2D|SPM|Surat Tugas|SK /i.test(it.nama) && rnd() < 0.35;
    var opt = (!tte && scan && rnd() < 0.4) ? Math.round(size * 0.45) : null;
    return {
      n: n, nama: C.slugFile(it.nama) + '.pdf', size: size, pages: pages, jenis: scan ? 'pindai' : 'digital', tte: tte, gabung: true,
      dipakai: opt ? 'OPTIMASI' : 'ASLI', opt: opt, oleh: uploader, waktu: ts, sha: C.hex(rnd, 64)
    };
  };
  C.verSize = function (v) { return v.dipakai === 'OPTIMASI' && v.opt ? v.opt : v.size; };
  C.activeVer = function (it) {
    for (var i = 0; i < it.versi.length; i++) if (it.versi[i].n === it.aktif) return it.versi[i];
    return null;
  };
})();
