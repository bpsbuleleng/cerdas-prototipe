/* logic3.js: transisi lanjutan item dan aksi tingkat paket */
(function () {
  var C = window.CERDAS, A = C.act, push = C.push;
  function me() { return C.session.userId; }
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }
  A.tetapkanTB = function (p, it, alasan) {
    if (!C.can('tetapkan_tb', p, it)) return fail('Hanya Subbag Umum yang dapat menetapkan tidak berlaku.');
    if (!alasan || !alasan.trim()) return fail('Alasan wajib diisi.');
    it.status = 'TB'; it.alasanTB = alasan.trim(); it.jenisPengajuan = null;
    push(it, 'TETAPKAN_TIDAK_BERLAKU', { catatan: it.alasanTB });
    return ok('Item ditetapkan tidak berlaku.');
  };
  A.setujuTB = function (p, it) {
    if (!C.can('setuju_tb', p, it)) return fail('Tidak ada pengajuan yang dapat disetujui.');
    it.status = 'TB'; it.jenisPengajuan = null;
    push(it, 'TETAPKAN_TIDAK_BERLAKU', { catatan: 'Pengajuan disetujui' });
    return ok('Pengajuan disetujui. Item tidak berlaku.');
  };
  A.tolakTB = function (p, it, note) {
    if (!C.can('tolak_tb', p, it)) return fail('Tidak ada pengajuan yang dapat ditolak.');
    if (!note || !note.trim()) return fail('Catatan wajib diisi saat menolak pengajuan.');
    it.status = 'PP'; it.catatanVerif = note.trim(); it.tglKembali = C.todayISO(); it.jenisPengajuan = null; it.alasanTB = '';
    push(it, 'TOLAK_PENGAJUAN', { catatan: it.catatanVerif });
    return ok('Pengajuan ditolak. Dokumen tetap diperlukan.');
  };
  A.bukaKembali = function (p, it, alasan) {
    if (!C.can('buka_kembali', p, it)) return fail('Item ini tidak dapat dibuka kembali.');
    if (!alasan || !alasan.trim()) return fail('Alasan wajib diisi.');
    var dari = it.status;
    if (dari === 'TV') { it.status = 'PP'; it.catatanVerif = alasan.trim(); it.tglKembali = C.todayISO(); it.diverifOleh = null; it.diverifPada = null; }
    else { it.status = 'BD'; it.alasanTB = ''; it.jenisPengajuan = null; }
    push(it, 'BUKA_KEMBALI', { catatan: alasan.trim() });
    return ok(dari === 'TV' ? 'Verifikasi dibatalkan. Item perlu perbaikan.' : 'Item dibuka kembali. Status: Belum disampaikan.');
  };
  A.gantiPJ = function (p, it, uid, alasan) {
    if (!C.can('ganti_pj', p, it)) return fail('Anda tidak dapat mengganti PJ item ini.');
    if (!uid || uid === it.pj) return fail('Pilih PJ yang berbeda dari PJ sekarang.');
    var dari = it.pj; it.pj = uid; it.belumDitentukan = false;
    push(it, 'GANTI_PJ', { catatan: alasan || '', data: { dari: dari, ke: uid } });
    return ok('PJ item diganti menjadi ' + C.nama(uid) + '.');
  };
  A.koreksi = function (p, it, serah, terima, alasan) {
    if (!C.can('koreksi', p, it)) return fail('Koreksi tanggal hanya oleh Subbag Umum.');
    if (!alasan || !alasan.trim()) return fail('Alasan koreksi wajib diisi.');
    var t = C.todayISO();
    if (!serah) return fail('TGL DISERAHKAN wajib diisi.');
    if (serah > t || (terima && terima > t)) return fail('Tanggal tidak boleh melewati hari ini.');
    if (terima && terima < serah) return fail('TGL DITERIMA tidak boleh lebih awal dari TGL DISERAHKAN.');
    var d = { serahLama: it.tglSerah, terimaLama: it.tglTerima, serahBaru: serah, terimaBaru: terima || null };
    it.tglSerah = serah; it.tglTerima = terima || null; if (!terima) it.terimaOleh = null;
    push(it, 'KOREKSI_TANGGAL', { catatan: alasan.trim(), data: d });
    return ok('Tanggal dikoreksi dan tercatat.');
  };
  A.ubahData = function (p, it, nomor, catatan) {
    if (!C.can('ubah_data', p, it)) return fail('Anda tidak dapat mengubah data item ini.');
    it.nomor = nomor || ''; it.catatanPJ = catatan || '';
    push(it, 'UBAH_DATA', { catatan: 'Nomor dokumen dan catatan diperbarui' });
    return ok('Data item disimpan.');
  };
  function plog(p, jenis, catatan) { if (!p.log) p.log = []; p.log.push({ t: Date.now(), jenis: jenis, oleh: me(), catatan: catatan || '' }); }
  A.selesai = function (p) {
    if (!C.can('selesai', p)) return fail('Hanya Subbag Umum yang dapat menandai paket selesai.');
    var blok = p.items.filter(function (it) { return it.status !== 'TV' && it.status !== 'TB'; });
    if (blok.length) return { ok: false, msg: blok.length + ' item belum Terverifikasi atau Tidak berlaku, jadi paket belum dapat diselesaikan.', blok: blok };
    p.status = 'SELESAI'; p.selesaiPada = Date.now(); plog(p, 'PAKET_SELESAI', 'Semua item terverifikasi atau tidak berlaku');
    return ok('Paket ditandai selesai.');
  };
  A.batal = function (p, alasan) {
    if (!C.can('batal', p)) return fail('Hanya Subbag Umum yang dapat membatalkan paket.');
    if (!alasan || !alasan.trim()) return fail('Alasan pembatalan wajib diisi.');
    p.status = 'DIBATALKAN'; p.alasanBatal = alasan.trim(); plog(p, 'PAKET_BATAL', p.alasanBatal);
    return ok('Paket dibatalkan. Data tetap tersimpan.');
  };
  A.bukaPaket = function (p, alasan) {
    if (!C.can('buka_paket', p)) return fail('Hanya Subbag Umum yang dapat membuka kembali paket.');
    if (!alasan || !alasan.trim()) return fail('Alasan wajib diisi.');
    p.status = 'BERJALAN'; p.selesaiPada = null; p.alasanBatal = ''; p.arsip = null; plog(p, 'PAKET_DIBUKA', alasan.trim());
    return ok('Paket dibuka kembali.');
  };
  A.buatPaket = function (w) {
    var tpl = C.tplById(w.tplId), n = C.paketNo(), now = Date.now();
    var p = {
      id: 'p' + n, kode: 'SPJ-' + C.YEAR + '-' + ('0000' + n).slice(-5), akun: tpl.kode, tplId: tpl.id, tim: +w.tim, pjUtama: w.pjUtama, ang: (w.ang || []).slice(),
      tanggal: w.tgl, keg: (w.keg || '').trim(), uraian: (w.uraian || '').trim(), nilai: w.nilai ? +w.nilai : null, status: 'BERJALAN', dibuat: now, dibuatOleh: me(),
      items: [], alasanBatal: '', selesaiPada: null, penugasan: w.roleMap, log: []
    };
    tpl.items.forEach(function (t, idx) {
      var it = C.makeItem(p, t, idx), tb = w.tb[idx];
      C.ev(it, 'BUAT', me(), now, { catatan: 'Disalin dari template' });
      if (tb) {
        it.alasanTB = tb;
        if (C.role() === 'UMUM') { it.status = 'TB'; C.ev(it, 'TETAPKAN_TIDAK_BERLAKU', me(), now, { catatan: tb }); }
        else { it.status = 'MV'; it.jenisPengajuan = 'TIDAK_BERLAKU'; C.ev(it, 'AJUKAN_TIDAK_BERLAKU', me(), now, { catatan: tb }); }
      }
      p.items.push(it);
    });
    (w.extra || []).forEach(function (nm) {
      var it = C.makeItem(p, { t: nm, r: null, r2: null, k: 0, kt: '', f: 0, l: null }, p.items.length);
      it.khusus = true; C.ev(it, 'BUAT', me(), now, { catatan: 'Item khusus paket' }); p.items.push(it);
    });
    p.log.push({ t: now, jenis: 'BUAT_PAKET', oleh: me(), catatan: 'Dibuat dari template ' + tpl.sheet });
    C.db.paket.unshift(p);
    return p;
  };
})();
