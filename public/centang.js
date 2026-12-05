/* centang.js: serah-terima dokumen fisik cukup dengan centang (permintaan pengguna 23 Nov 2026). Tiga kotak per item:
   Serah (PJ menyerahkan dokumen fisik, TGL DISERAHKAN hari ini), Terima (Subbag Umum menerima, TGL DITERIMA hari ini), dan
   Sesuai (Subbag Umum memeriksa dan memverifikasi). Tanggal mundur tetap lewat tombol "Catat penyerahan" atau dialog Terima. */
(function () {
  var C = window.CERDAS, E = C.esc, A = C.act, push = C.push;
  function me() { return C.session.userId; }
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }
  C.JENIS_EVENT.BATAL_SERAH = 'Membatalkan centang serah';
  C.JENIS_EVENT.BATAL_TERIMA = 'Membatalkan centang terima';
  C.STATUS.MV.label = 'Sudah diserahkan, menunggu verifikasi';

  A.batalSerah = function (p, it) {
    if (!C.can('batal_serah', p, it)) return fail('Centang serah hanya dapat dibatalkan oleh penyerahnya atau Subbag Umum, sebelum dokumen diterima.');
    var s = it.sebelum || { status: 'BD', tglSerah: null, serahOleh: null, tglKembali: null, siklus: it.siklus };
    it.status = s.status === 'PP' ? 'PP' : 'BD'; it.jenisPengajuan = null;
    it.tglSerah = s.status === 'PP' ? s.tglSerah : null; it.serahOleh = s.status === 'PP' ? s.serahOleh : null;
    it.tglKembali = s.tglKembali || null; it.siklus = s.siklus || 1; it.sebelum = null;
    push(it, 'BATAL_SERAH', { catatan: 'Centang serah dibatalkan' });
    return ok('Centang serah dibatalkan. Status kembali ' + C.STATUS[it.status].short + '.');
  };
  A.batalTerima = function (p, it) {
    if (!C.can('batal_terima', p, it)) return fail('Centang terima hanya dapat dibatalkan Subbag Umum sebelum diverifikasi.');
    it.tglTerima = null; it.terimaOleh = null;
    push(it, 'BATAL_TERIMA', { catatan: 'Centang terima dibatalkan' });
    return ok('Centang terima dibatalkan.');
  };

  /* keadaan satu kotak: tercentang, dapat diubah, dan keterangan */
  function keadaan(p, it, k) {
    var st = it.status, mv = st === 'MV' && it.jenisPengajuan === 'DOKUMEN', on, can, why = '';
    if (k === 'serah') { on = (mv || st === 'TV') && !!it.tglSerah; can = on ? C.can('batal_serah', p, it) : C.can('unggah', p, it); }
    else if (k === 'terima') { on = (mv || st === 'TV') && !!it.tglTerima; can = on ? C.can('batal_terima', p, it) : C.can('terima', p, it); }
    else { on = st === 'TV'; can = on ? C.can('buka_kembali', p, it) : C.can('verifikasi', p, it); }
    if (!can) {
      if (p.status !== 'BERJALAN') why = 'Paket tidak berjalan';
      else if (k === 'serah') why = on ? 'Sudah diterima Umum' : (C.role() === 'PJ' ? 'Hanya PJ item ini (' + C.nama(it.pj) + ') atau Subbag Umum' : 'Hanya PJ item atau Subbag Umum');
      else if (k === 'terima') why = on ? 'Sudah diverifikasi' : (mv ? 'Hanya Subbag Umum' : 'Belum diserahkan');
      else why = on ? 'Hanya Subbag Umum' : (mv && it.tglTerima ? 'Hanya Subbag Umum' : 'Belum diterima');
    }
    return { on: on, can: can, why: why };
  }
  var LBL = { serah: ['Serah', 'Diserahkan PJ'], terima: ['Terima', 'Diterima Umum'], sesuai: ['Sesuai', 'Sesuai (terverifikasi)'] };
  C.cekHTML = function (p, it, k, big) {
    var s = keadaan(p, it, k), nm = C.short(it.nama), lb = LBL[k][big ? 1 : 0];
    var tgl = big ? (k === 'serah' && s.on ? C.fmtDate(it.tglSerah) : k === 'terima' && s.on ? C.fmtDate(it.tglTerima) : k === 'sesuai' && s.on && it.diverifPada ? C.fmtDate(C.iso(new Date(it.diverifPada))) : '') : '';
    return '<label class="cl-chk' + (s.on ? ' on' : '') + (s.can ? '' : ' off') + '" title="' + E(LBL[k][1] + (s.why ? ': ' + s.why : '')) + '"><input type="checkbox" data-change="cl-cek" data-k="' + k + '" data-p="' + p.id + '" data-i="' + it.id + '"' +
      (s.on ? ' checked' : '') + (s.can ? '' : ' disabled') + ' aria-label="' + E(LBL[k][1] + ': ' + nm) + '"><span>' + lb + (tgl ? ' <small class="muted">' + tgl + '</small>' : '') + '</span></label>';
  };
  C.cekGroup = function (p, it, big) {
    if (it.status === 'TB') return '<span class="muted xs">tidak berlaku</span>';
    if (it.status === 'MV' && it.jenisPengajuan === 'TIDAK_BERLAKU') return '<span class="muted xs">diajukan tidak berlaku</span>';
    return '<div class="cl-cek' + (big ? ' big' : '') + '">' + C.cekHTML(p, it, 'serah', big) + C.cekHTML(p, it, 'terima', big) + C.cekHTML(p, it, 'sesuai', big) + '</div>';
  };

  C.H['cl-cek'] = function (t) {
    var o = C.refOf(t), p = o.p, it = o.it, k = t.getAttribute('data-k'), r;
    if (!p || !it) return;
    if (t.checked) {
      if (k === 'serah') r = A.unggah(p, it, { meta: null, tglSerah: C.todayISO() });
      else if (k === 'terima') r = A.terima(p, it, C.todayISO(), false);
      else r = A.verifikasi(p, it);
    } else {
      if (k === 'serah') r = A.batalSerah(p, it);
      else if (k === 'terima') r = A.batalTerima(p, it);
      else { t.checked = true; C.itemAction('a-buka', p, it); return; }
    }
    if (!r.ok) { t.checked = !t.checked; C.toast(r.msg, 'bad'); C.render(); return; }
    C.toast(r.msg, 'ok'); C.render();
  };
})();
