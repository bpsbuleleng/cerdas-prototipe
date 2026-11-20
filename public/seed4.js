/* seed4.js: pengisi status item yang konsisten (urutan tanggal, aturan verifikator) dan pembangkit data */
(function () {
  var C = window.CERDAS;
  var UM = C.users.filter(function (u) { return u.roles.indexOf('UMUM') >= 0; }).map(function (u) { return u.id; });
  function choose(r, w) { var x = r(), a = 0; for (var k in w) { a += w[k]; if (x < a) return k; } return 'BD'; }

  function fillState(p, it, sd, rnd, w) {
    var ago = sd.ago, pj = it.pj, verifier;
    C.ev(it, 'BUAT', p.dibuatOleh, p.dibuat, { catatan: 'Disalin dari template' });
    var kind = choose(rnd, w);
    if (it.kond && sd.pf !== 'awal' && rnd() < 0.4) kind = 'TB';
    if (kind === 'TB' && !it.kond) kind = 'TV';
    do { verifier = UM[Math.floor(rnd() * UM.length)]; } while (verifier === pj);
    var s = Math.max(0, Math.min(ago - 1, 1 + Math.floor(rnd() * 12)));
    if (sd.pf === 'tertahan') s = Math.max(0, Math.min(ago - 1, 6 + Math.floor(rnd() * 14)));
    var t = Math.max(0, s - Math.floor(rnd() * 3));
    var v = Math.max(0, t - Math.floor(rnd() * 3));
    var k = Math.max(0, t - Math.floor(rnd() * 4));
    if (kind === 'BD') return;
    if (kind === 'TB') {
      it.status = 'TB'; it.alasanTB = C.pick(rnd, C.ALASAN);
      C.ev(it, 'AJUKAN_TIDAK_BERLAKU', pj, C.tsAgo(Math.min(ago, s + 1), rnd), { catatan: it.alasanTB });
      C.ev(it, 'TETAPKAN_TIDAK_BERLAKU', verifier, C.tsAgo(s, rnd), { catatan: 'Pengajuan disetujui' });
      return;
    }
    it.nomor = rnd() < 0.5 ? (String(100 + Math.floor(rnd() * 900)) + '/' + C.pad(1 + Math.floor(rnd() * 11)) + '/' + C.YEAR) : '';
    var addVer = function (daysAgo, nth) {
      if (!it.wajibPdf) return;
      var ver = C.mkVer(it, nth, pj, C.tsAgo(daysAgo, rnd), rnd);
      it.versi.push(ver); it.aktif = ver.n;
      C.ev(it, 'UNGGAH_VERSI', pj, ver.waktu, { catatan: 'Versi ' + ver.n + ', ' + C.fmtSize(ver.size) });
    };
    var cyc2 = kind === 'TV' && it.wajibPdf && rnd() < 0.18 && ago - 1 >= s + 5;
    if (cyc2) {
      var s0 = s + 5, t0 = s0 - 1, k0 = Math.max(0, t0 - 1);
      addVer(s0, 1);
      C.ev(it, 'SERAHKAN', pj, C.tsAgo(s0, rnd), { data: { tgl: C.agoISO(s0) } });
      C.ev(it, 'TERIMA', verifier, C.tsAgo(t0, rnd), { data: { tgl: C.agoISO(t0) } });
      C.ev(it, 'KEMBALIKAN', verifier, C.tsAgo(k0, rnd), { catatan: C.pick(rnd, C.CATATAN) });
      it.siklus = 2;
    }
    addVer(s, cyc2 ? 2 : 1);
    it.tglSerah = C.agoISO(s); it.serahOleh = pj;
    C.ev(it, 'SERAHKAN', pj, C.tsAgo(s, rnd), { data: { tgl: it.tglSerah } });
    if (kind === 'MVb') { it.status = 'MV'; it.jenisPengajuan = 'DOKUMEN'; return; }
    it.tglTerima = C.agoISO(t); it.terimaOleh = verifier;
    C.ev(it, 'TERIMA', verifier, C.tsAgo(t, rnd), { data: { tgl: it.tglTerima } });
    if (kind === 'MVd') { it.status = 'MV'; it.jenisPengajuan = 'DOKUMEN'; return; }
    if (kind === 'PP') {
      it.status = 'PP'; it.catatanVerif = C.pick(rnd, C.CATATAN); it.tglKembali = C.agoISO(k);
      C.ev(it, 'KEMBALIKAN', verifier, C.tsAgo(k, rnd), { catatan: it.catatanVerif });
      return;
    }
    it.status = 'TV'; it.diverifOleh = verifier; it.diverifPada = C.tsAgo(v, rnd);
    C.ev(it, 'VERIFIKASI', verifier, it.diverifPada, {});
  }

  C.paketNo = function () { C.nextNo = (C.nextNo || 0) + 1; return C.nextNo; };
  C.seedAll = function () {
    var rnd = C.rng(2026);
    C.nextNo = 0;
    C.db = { paket: [] };
    C.SEEDS.forEach(function (sd) {
      var n = C.paketNo(), tpl = C.tplById(sd.tpl);
      var p = {
        id: 'p' + n, kode: 'SPJ-' + C.YEAR + '-' + ('0000' + n).slice(-5), kwt: 'KWT-' + ('0000' + n).slice(-4), akun: tpl.kode, tplId: tpl.id,
        tim: sd.tim + 1, pjUtama: sd.pj, tanggal: C.agoISO(sd.ago), keg: sd.keg, uraian: '', nilai: sd.nilai, status: 'BERJALAN',
        dibuat: C.tsAgo(sd.ago, rnd), dibuatOleh: sd.pj, items: [], alasanBatal: '', selesaiPada: null
      };
      p.penugasan = C.defaultPenugasan(tpl, p.tim, rnd);
      tpl.items.forEach(function (t, idx) {
        var it = C.makeItem(p, t, idx);
        fillState(p, it, sd, rnd, C.PROFIL[sd.pf]);
        p.items.push(it);
      });
      if (sd.pf === 'selesai') { p.status = 'SELESAI'; p.selesaiPada = C.tsAgo(Math.max(0, sd.ago - 20), rnd); }
      C.db.paket.push(p);
    });
    var r2 = C.rng(7), made = 0;
    C.db.paket.forEach(function (p, pi) {
      if (made >= 2 || p.status !== 'BERJALAN' || (made === 1 && pi < 9)) return;
      for (var i = 0; i < p.items.length; i++) {
        var it = p.items[i];
        if (it.kond && it.status === 'BD') {
          it.status = 'MV'; it.jenisPengajuan = 'TIDAK_BERLAKU'; it.alasanTB = C.pick(r2, C.ALASAN);
          C.ev(it, 'AJUKAN_TIDAK_BERLAKU', it.pj, C.tsAgo(1, r2), { catatan: it.alasanTB });
          made += 1; break;
        }
      }
    });
    /* Menjamin bahan latihan akun demo tidak bergantung pada hasil acak (nama-nama pegawai menggeser urutan acaknya):
       (1) Subbag Umum: satu dokumen yang diunggah sendiri, menunggu verifikasi, dan belum diterima (pelajaran "Aturan: tidak
           boleh memverifikasi dokumen sendiri" dan tugas Umum-5);
       (2) PJ: satu item bersyarat yang belum disampaikan (tugas PJ-5, mengajukan "tidak berlaku").
       Dipilih item milik akun itu sendiri; bila tidak ada, item pada paket berjalan di tim-nya, dan PJ-nya dialihkan. */
    (function () {
      var um = C.persona.UMUM, pj = C.persona.PJ, r3 = C.rng(5), ada = false, milik = null, timUm = null, kond = false, kondPj = null;
      function anggota(p, u) { return C.timById(p.tim).anggota.indexOf(u) >= 0; }
      C.db.paket.forEach(function (p) {
        if (p.status !== 'BERJALAN') return;
        p.items.forEach(function (it) {
          var v = C.activeVer(it);
          if (it.status === 'MV' && !it.tglTerima && v && v.oleh === um) ada = true;
          if (it.status !== 'BD') return;
          if (it.wajibPdf && !it.kond && !milik && it.pj === um) milik = it;
          if (it.wajibPdf && !it.kond && !timUm && anggota(p, um)) timUm = it;
          if (it.kond && it.pj === pj) kond = true;
          if (it.kond && !kondPj && it.pj !== um && anggota(p, pj)) kondPj = it;
        });
      });
      var a = milik || timUm;
      if (!ada && a) {
        a.pj = um; a.belumDitentukan = false;
        var ver = C.mkVer(a, 1, um, C.tsAgo(2, r3), r3);
        a.versi.push(ver); a.aktif = 1; a.status = 'MV'; a.jenisPengajuan = 'DOKUMEN';
        a.tglSerah = C.agoISO(2); a.serahOleh = um;
        C.ev(a, 'UNGGAH_VERSI', um, ver.waktu, { catatan: 'Versi 1, ' + C.fmtSize(ver.size) });
        C.ev(a, 'SERAHKAN', um, C.tsAgo(2, r3), { data: { tgl: a.tglSerah } });
      }
      if (!kond && kondPj) { kondPj.pj = pj; kondPj.belumDitentukan = false; }
    })();
    var now = Date.now();
    C.db.paket.forEach(function (p) {
      p.items.forEach(function (it) {
        it.riwayat.forEach(function (e, k) {
          if (e.t > now) e.t = now - (it.riwayat.length - k) * 60000;
          if (k && e.t < it.riwayat[k - 1].t) e.t = Math.min(now, it.riwayat[k - 1].t + 60000);
        });
      });
    });
  };
  C.seedAll();
})();
