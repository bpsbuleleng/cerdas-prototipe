/* lessons2b.js: pelajaran pengajuan tidak berlaku (PJ mengajukan, Subbag Umum memutuskan) */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  T.daftar({
    id: 'tb', judul: 'Item yang tidak berlaku: ajukan dan putuskan', peran: 'PJ', menit: 6, kelompok: 'Bidang teknis (PJ)',
    ringkas: 'PJ mengajukan item bersyarat tidak berlaku, Subbag Umum menyetujui atau menolak.',
    penutup: 'Item tidak berlaku tidak dihitung dalam persentase kelengkapan. Penolakan mengembalikan item ke PJ.',
    siap: function () {
      T.reset('PJ', '#/beranda');
      var tg = null;
      C.db.paket.forEach(function (p) { if (p.status === 'BERJALAN') p.items.forEach(function (it) { if (!tg && it.kond && it.status === 'BD' && it.pj !== C.persona.UMUM) tg = { p: p, it: it }; }); });
      if (!tg) return;
      T.ctx.p = tg.p.id; T.ctx.i = tg.it.id;
      C.session.userId = tg.it.pj; C.saveSession();
      T.ke('#/paket/' + tg.p.id + '?item=' + tg.it.id);
    },
    langkah: [
      S.info('Item bersyarat', 'Beberapa dokumen hanya perlu bila syaratnya terjadi, misalnya &ldquo;apabila dibayar dengan dana UP/TUP/GU&rdquo;. Bila syarat tidak terjadi, PJ <b>mengajukan</b> item itu tidak berlaku dan Subbag Umum yang <b>memutuskan</b>.', '.ipanel'),
      S.klik('Ajukan tidak berlaku', 'Klik <b>Ajukan tidak berlaku</b>.', '.ipanel [data-action="a-ajukan-tb"]', { ok: ADA('#rs-t') }),
      S.isi('Tulis alasan', 'Alasan wajib diisi supaya keputusan dapat ditelusuri.', '#rs-t', 'Pembayaran tidak memakai dana UP.'),
      S.klik('Kirim pengajuan', 'Klik <b>Kirim pengajuan</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'MV' && it.jenisPengajuan === 'TIDAK_BERLAKU'; } }),
      S.info('Menunggu keputusan', 'Item berstatus <b>Menunggu verifikasi</b> dengan jenis pengajuan tidak berlaku. Subbag Umum yang akan memutuskan.'),
      S.peran('UMUM'),
      S.nav('Buka Antrian Verifikasi', 'Klik <b>Antrian Verifikasi</b>.', '#/antrian'),
      S.klik('Lihat pengajuan', 'Klik <b>Pengajuan tidak berlaku</b>.', '[data-action="antrian"][data-val="tb"]', { ok: function () { return C.state.antrian.indexOf('tb') >= 0; } }),
      S.klik('Setujui', 'Klik <b>Setujui</b> pada pengajuan tadi. Anda juga dapat memilih <b>Tolak</b>; item lalu kembali ke PJ.', function () { return document.querySelector('[data-action="a-setuju-tb"][data-i="' + T.ctx.i + '"]'); }, { ok: function () { var it = S.item(); return !!it && it.status === 'TB'; } }),
      S.info('Tidak berlaku', 'Item menjadi <b>Tidak berlaku</b> dan tidak dihitung dalam persentase kelengkapan paket.')
    ]
  });
})();
