/* ui2.js: pratinjau PDF tiruan dan lini masa riwayat */
(function () {
  var C = window.CERDAS, E = C.esc;
  C.JENIS_EVENT.BUAT_PAKET = 'Paket dibuat'; C.JENIS_EVENT.PAKET_SELESAI = 'Paket ditandai selesai';
  C.JENIS_EVENT.PAKET_BATAL = 'Paket dibatalkan'; C.JENIS_EVENT.PAKET_DIBUKA = 'Paket dibuka kembali';
  var SIG = '<svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 14c6-12 9-12 10-4 1 7 5 6 8-2 3 4 5 5 9 0 3-3 6 1 8-2 2-3 5 2 9-2"/></svg>';
  C.paperHTML = function (p, it, ver, page, low) {
    var scan = ver && ver.jenis === 'pindai';
    var w = [92, 80, 88, 70, 84, 60, 90, 76, 66];
    var lines = '';
    for (var i = 0; i < 7; i++) lines += '<div class="ln" style="width:' + w[(i + page * 2) % w.length] + '%"></div>';
    var head = '';
    if (page === 1) {
      head = '<div class="h">' + E(C.short(it.nama).toUpperCase().slice(0, 26)) + '</div><div>No. ' + E(p.kode) + ' &middot; ' + E(C.fmtDate(p.tanggal)) + '</div>' + lines +
        '<div class="big">' + E(C.rupiah(p.nilai || 2450000)) + '</div><div>Terbilang: nilai sesuai rincian (data fiktif)</div>' + lines.slice(0, 120) +
        '<div class="stp">SATKER<br>FIKTIF</div><div class="sig">' + SIG + '</div>';
    } else {
      head = '<div class="h">LAMPIRAN</div><div>Halaman ' + page + ' dari ' + ver.pages + '</div>' + lines + lines;
    }
    return '<div class="paper' + (scan ? ' scan' : '') + (low ? ' low' : '') + '" role="img" aria-label="Pratinjau halaman ' + page + ' (tiruan)">' + head +
      (ver && ver.tte ? '<div class="tte">TTE terverifikasi (contoh)</div>' : '') + '</div>';
  };
  C.viewerHTML = function (p, it, st) {
    if (!C.canPdf(p, it)) {
      var why = C.role() === 'ADMIN' ? 'Peran Administrator tidak membuka isi dokumen (keputusan K-06).' : 'Isi PDF hanya untuk PJ item, PJ utama, ketua tim, Subbag Umum, dan Pimpinan.';
      return '<div class="locked">' + C.ic('lock', 'lg') + '<b>Isi PDF tidak tersedia untuk Anda</b><span class="sm">' + why + '</span></div>';
    }
    if (!it.wajibPdf) return '<div class="locked">' + C.ic('file', 'lg') + '<b>Dokumen fisik</b><span class="sm">Item ini cukup fisik dan disimpan di Subbag Umum. Tidak ada berkas PDF.</span></div>';
    if (!it.versi.length) return '<div class="locked">' + C.ic('upload', 'lg') + '<b>Belum ada berkas</b><span class="sm">Unggah PDF untuk item ini.</span></div>';
    var vn = (st && st.ver) || it.aktif, v = null;
    it.versi.forEach(function (x) { if (x.n === vn) v = x; });
    if (!v) v = C.activeVer(it);
    var pg = Math.min(Math.max((st && st.page) || 1, 1), v.pages);
    var opts = it.versi.slice().reverse().map(function (x) { return '<option value="' + x.n + '"' + (x.n === v.n ? ' selected' : '') + '>Versi ' + x.n + (x.n === it.aktif ? ' (aktif)' : '') + '</option>'; }).join('');
    return '<div class="pdfbar"><select class="sel" style="width:auto" data-change="pdf-ver" aria-label="Versi berkas">' + opts + '</select>' +
      '<button class="btn sm icon" data-action="pdf-page" data-dir="-1" aria-label="Halaman sebelumnya"' + (pg <= 1 ? ' disabled' : '') + '>' + C.ic('chev-l', 'sm') + '</button>' +
      '<span class="sm nowrap">Hal. ' + pg + ' / ' + v.pages + '</span>' +
      '<button class="btn sm icon" data-action="pdf-page" data-dir="1" aria-label="Halaman berikutnya"' + (pg >= v.pages ? ' disabled' : '') + '>' + C.ic('chev-r', 'sm') + '</button>' +
      '<span class="grow"></span><button class="btn sm" data-action="unduh" data-name="' + E(v.nama) + '">' + C.ic('download', 'sm') + 'Unduh</button></div>' +
      '<div class="viewer">' + C.paperHTML(p, it, v, pg, false) + '</div>' +
      '<dl class="kv" style="margin-top:12px"><dt>Berkas</dt><dd class="mono">' + E(v.nama) + '</dd><dt>Ukuran</dt><dd>' + C.fmtSize(C.verSize(v)) +
      (v.dipakai === 'OPTIMASI' ? ' <span class="muted">(asli ' + C.fmtSize(v.size) + ', hasil kompresi dipakai)</span>' : '') + '</dd><dt>Halaman</dt><dd>' + v.pages +
      '</dd><dt>Diunggah</dt><dd>' + E(C.nama(v.oleh)) + ', ' + C.fmtTime(v.waktu) + '</dd><dt>SHA-256</dt><dd class="mono xs">' + E(v.sha.slice(0, 24)) + '...</dd><dt>Keterangan</dt><dd>' +
      (v.tte ? '<span class="tag info">Bertanda tangan elektronik</span> ' : '') + '<span class="tag ok">' + C.ic('tick') + 'Dapat digabung</span></dd></dl>';
  };
  C.timelineHTML = function (events, showItem) {
    if (!events.length) return '<p class="muted sm">Belum ada riwayat.</p>';
    var OK = { VERIFIKASI: 1, TETAPKAN_TIDAK_BERLAKU: 1, PAKET_SELESAI: 1 }, BAD = { KEMBALIKAN: 1, TOLAK_PENGAJUAN: 1, BUKA_KEMBALI: 1, PAKET_BATAL: 1 }, WARN = { SERAHKAN: 1, AJUKAN_TIDAK_BERLAKU: 1 };
    return '<ol class="tl">' + events.map(function (e) {
      var who = E(C.nama(e.oleh)) + (e.atasNama ? ' <span class="muted">atas nama ' + E(C.nama(e.atasNama)) + '</span>' : '');
      var cls = OK[e.jenis] ? 'ev-ok' : BAD[e.jenis] ? 'ev-bad' : WARN[e.jenis] ? 'ev-warn' : '', det = '', d = e.data;
      if (d && d.tgl && (e.jenis === 'SERAHKAN' || e.jenis === 'TERIMA')) det = ' (' + C.fmtDate(d.tgl) + ')';
      if (e.jenis === 'GANTI_PJ' && d) det = ': ' + E(C.nama(d.dari)) + ' ke ' + E(C.nama(d.ke));
      if (e.jenis === 'KOREKSI_TANGGAL' && d) det = ': serah ' + C.fmtDate(d.serahLama) + ' menjadi ' + C.fmtDate(d.serahBaru) + ', terima ' + (d.terimaLama ? C.fmtDate(d.terimaLama) : '-') + ' menjadi ' + (d.terimaBaru ? C.fmtDate(d.terimaBaru) : '-');
      var item = showItem && e.item ? '<div class="xs muted">Item ' + e.item.urut + ': ' + E(C.short(e.item.nama)) + '</div>' : '';
      return '<li class="' + cls + '"><div><b>' + E(C.JENIS_EVENT[e.jenis] || e.jenis) + '</b>' + det + '</div><div class="t">' + who + ' &middot; ' + C.fmtTime(e.t) + '</div>' +
        (e.catatan ? '<div class="sm">&ldquo;' + E(e.catatan) + '&rdquo;</div>' : '') + item + '</li>';
    }).join('') + '</ol>';
  };
})();
