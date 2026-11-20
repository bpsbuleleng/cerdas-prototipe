/* dialogs3.js: tampilan tiap tahap dialog Gabung PDF (opsi, progres, hasil) */
(function () {
  var C = window.CERDAS, E = C.esc, G = C.gb = {};
  var JN = { PDF: 'PDF', 'KET-TB': 'Halaman keterangan: tidak berlaku', 'KET-FISIK': 'Halaman keterangan: dokumen fisik', 'KET-BELUM': 'Halaman keterangan: belum disampaikan' };
  function chk(o, k, t, h) { return '<label class="chk" style="margin-bottom:8px"><input type="checkbox" data-o="' + k + '"' + (o[k] ? ' checked' : '') + '><span><b>' + t + '</b><br><span class="sm muted">' + h + '</span></span></label>'; }
  G.opsi = function (ids, o, pl) {
    var rows = pl.ent.slice(0, 14).map(function (e) {
      return '<tr><td data-l="Hal." class="nowrap" data-sort="' + e.start + '">' + e.start + (e.hal > 1 ? '-' + (e.start + e.hal - 1) : '') + '</td><td data-l="Dokumen">' + E(C.short(e.it.nama)) + (ids.length > 1 ? '<div class="xs muted mono">' + E(e.p.kode) + '</div>' : '') +
        '</td><td data-l="Jenis">' + E(JN[e.jenis]) + '</td><td data-l="Status">' + C.badge(e.it.status) + '</td></tr>';
    }).join('');
    return '<div class="two"><div>' + chk(o, 'sampul', 'Sampul, daftar isi, dan manifes', 'Memuat kode paket, ringkasan status, nomor halaman, dan SHA-256 berkas asli.') + chk(o, 'bookmark', 'Bookmark per item', 'Tingkat pertama paket, tingkat kedua item.') +
      chk(o, 'ket', 'Halaman keterangan untuk item tanpa PDF', 'Dokumen fisik, tidak berlaku, dan belum disampaikan diwakili satu halaman.') + chk(o, 'belum', 'Sertakan item yang belum terverifikasi', 'Berkas versi aktif ikut, ditandai pada manifes.') + '</div>' +
      '<div class="panel"><div class="panel-b"><dl class="kv"><dt>Paket</dt><dd>' + pl.paket + '</dd><dt>Halaman</dt><dd><b>' + pl.total + '</b> (depan ' + pl.front + ', isi ' + (pl.total - pl.front) + ')</dd><dt>Perkiraan ukuran</dt><dd>' + C.fmtSize(pl.size) + '</dd><dt>Tanda tangan elektronik</dt><dd>' + pl.tte + ' berkas</dd></dl></div></div></div>' +
      (pl.incomplete ? '<div class="note warn" style="margin:12px 0">Ada item yang belum terverifikasi. Sampul akan bertanda <b>BELUM LENGKAP</b>.</div>' : '') +
      (pl.tte ? '<div class="note info" style="margin-bottom:12px">Tanda tangan elektronik tidak lagi sah pada berkas gabungan. Manifes menandai item itu dan menyebut SHA-256 berkas asli yang tetap menjadi acuan.</div>' : '') +
      '<h4 style="margin:12px 0 8px;font-size:14px">Susunan berkas gabungan</h4><div class="tblwrap"><table class="tbl rt"><thead><tr><th>Hal.</th><th>Dokumen</th><th>Jenis</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (pl.ent.length > 14 ? '<p class="muted sm" style="margin-top:8px">dan ' + (pl.ent.length - 14) + ' entri lain.</p>' : '');
  };
  G.proses = function () {
    return '<p id="g-st" style="margin-bottom:12px">Memulai tugas...</p><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="g-bar"></i></div>' +
      '<p class="hint" style="margin-top:8px">Tugas berjalan di latar. Pada aplikasi sebenarnya Anda dapat menutup dialog ini dan mengunduh hasilnya nanti.</p>';
  };
  G.selesai = function (ids, h) {
    return '<div class="note info" style="margin-bottom:16px"><b>Berkas gabungan siap (simulasi).</b></div><dl class="kv"><dt>Nama berkas</dt><dd class="mono">CERDAS_' + E(C.paket(ids[0]).kode) + (ids.length > 1 ? '_dan-lainnya' : '') +
      '_gabungan_' + C.todayISO().replace(/-/g, '') + '.pdf</dd><dt>Halaman</dt><dd>' + h.total + '</dd><dt>Ukuran</dt><dd>' + C.fmtSize(h.size) + '</dd><dt>SHA-256</dt><dd class="mono xs">' + h.sha + '</dd><dt>Berlaku sampai</dt><dd>24 jam dari sekarang, lalu dihapus otomatis</dd></dl>';
  };
})();
