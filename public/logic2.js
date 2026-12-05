/* logic2.js: transisi status item sesuai CERDAS-PLAN Bagian 9 (kewenangan, tanggal, catatan wajib) */
(function () {
  var C = window.CERDAS;
  function me() { return C.session.userId; }
  function behalf(it) { return (C.role() === 'UMUM' && it.pj && it.pj !== me()) ? it.pj : null; }
  C.push = function (it, jenis, extra) {
    var e = C.ev(it, jenis, me(), Date.now(), extra || {});
    if (e.atasNama == null) e.atasNama = behalf(it);
    it.rv += 1; C.lastChanged = it.id;
    return e;
  };
  var push = C.push;
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }
  var A = C.act = {};
  A.unggah = function (p, it, o) {
    if (!C.can('unggah', p, it)) return fail('Serah hanya oleh PJ item ini (' + C.nama(it.pj) + ') atau Subbag Umum.');
    var tgl = o.tglSerah || C.todayISO();
    if (tgl > C.todayISO()) return fail('TGL DISERAHKAN tidak boleh tanggal mendatang.');
    if (it.wajibPdf && !o.meta) return fail('Item ini wajib PDF. Pilih berkas lebih dulu.');
    it.sebelum = { status: it.status, tglSerah: it.tglSerah, serahOleh: it.serahOleh, tglKembali: it.tglKembali, siklus: it.siklus }; /* untuk batal centang */
    if (it.status === 'PP') it.siklus += 1;
    if (o.meta) {
      var m = o.meta, n = it.versi.length ? it.versi[it.versi.length - 1].n + 1 : 1;
      it.versi.push({ n: n, nama: m.name, size: m.size, pages: m.pages || 1, jenis: m.kind || 'digital', tte: !!m.tte, gabung: true,
        dipakai: m.dipakai || 'ASLI', opt: m.opt || null, oleh: me(), waktu: Date.now(), sha: m.sha || C.hex(Math.random, 64) });
      it.aktif = n;
      push(it, 'UNGGAH_VERSI', { catatan: 'Versi ' + n + ', ' + C.fmtSize(m.size) });
      if (m.dipakai === 'OPTIMASI' && m.opt) push(it, 'KOMPRES', { catatan: C.fmtSize(m.size) + ' menjadi ' + C.fmtSize(m.opt) });
    }
    it.tglSerah = tgl; it.serahOleh = me(); it.tglTerima = null; it.terimaOleh = null; it.tglKembali = null;
    it.status = 'MV'; it.jenisPengajuan = 'DOKUMEN';
    if (o.nomor != null) it.nomor = o.nomor;
    if (o.catatan != null) it.catatanPJ = o.catatan;
    push(it, 'SERAHKAN', { data: { tgl: tgl } });
    if (o.langsung && C.role() === 'UMUM') { it.tglTerima = tgl; it.terimaOleh = me(); push(it, 'TERIMA', { catatan: 'Diterima langsung', data: { tgl: tgl } }); }
    return ok(o.langsung ? 'Penyerahan dan penerimaan dicatat.' : 'Penyerahan dicatat. Status: Menunggu verifikasi.');
  };
  A.terima = function (p, it, tgl, verif) {
    if (!C.can('terima', p, it)) return fail('Item ini tidak dapat diterima pada keadaan sekarang.');
    tgl = tgl || C.todayISO();
    if (tgl > C.todayISO()) return fail('TGL DITERIMA tidak boleh tanggal mendatang.');
    if (it.tglSerah && tgl < it.tglSerah) return fail('TGL DITERIMA tidak boleh lebih awal dari TGL DISERAHKAN (' + C.fmtDate(it.tglSerah) + ').');
    it.tglTerima = tgl; it.terimaOleh = me();
    push(it, 'TERIMA', { data: { tgl: tgl } });
    if (!verif) return ok('Penerimaan dicatat.');
    var r = A.verifikasi(p, it);
    return r.ok ? ok('Dokumen diterima dan diverifikasi.') : ok('Dokumen diterima. ' + r.msg);
  };
  A.verifikasi = function (p, it) {
    if (!C.can('verifikasi', p, it)) return fail('Verifikasi hanya untuk item yang sudah diterima dan menunggu verifikasi.');
    var v = C.activeVer(it);
    if (C.SET.larangSendiri && (it.serahOleh === me() || (v && v.oleh === me()))) return fail('Penyerah dokumen tidak boleh memverifikasi dokumennya sendiri. Minta pegawai Umum lain.');
    it.status = 'TV'; it.diverifOleh = me(); it.diverifPada = Date.now();
    push(it, 'VERIFIKASI', {}); C.lastStamp = it.id;
    return ok('Item terverifikasi.');
  };
  A.kembalikan = function (p, it, note) {
    if (!C.can('kembalikan', p, it)) return fail('Item ini tidak dapat dikembalikan pada keadaan sekarang.');
    if (!note || !note.trim()) return fail('Catatan perbaikan wajib diisi.');
    it.status = 'PP'; it.catatanVerif = note.trim(); it.tglKembali = C.todayISO(); it.jenisPengajuan = null;
    push(it, 'KEMBALIKAN', { catatan: it.catatanVerif });
    return ok('Item dikembalikan untuk perbaikan.');
  };
  A.ajukanTB = function (p, it, alasan) {
    if (!C.can('ajukan_tb', p, it)) return fail('Anda tidak dapat mengajukan tidak berlaku untuk item ini.');
    if (!alasan || !alasan.trim()) return fail('Alasan wajib diisi.');
    it.status = 'MV'; it.jenisPengajuan = 'TIDAK_BERLAKU'; it.alasanTB = alasan.trim();
    push(it, 'AJUKAN_TIDAK_BERLAKU', { catatan: it.alasanTB });
    return ok('Pengajuan dikirim ke Subbag Umum.');
  };
})();
