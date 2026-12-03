/* dialogs2.js: tampilan tiap langkah dialog unggah (pilih berkas, ringkasan pemeriksaan, kompresi, serah) */
(function () {
  var C = window.CERDAS, E = C.esc;
  var U = C.up = {};
  function ck(s) { return s === 'ok' ? '<span class="ok">' + C.ic('tick') + '</span>' : s === 'wr' ? '<span class="wr">' + C.ic('alert') + '</span>' : '<span class="bad">' + C.ic('x') + '</span>'; }
  U.pilih = function () {
    var smp = C.SAMPLES.map(function (s) {
      return '<button type="button" class="sample" data-u="sample" data-id="' + s.id + '">' + C.ic(s.notPdf ? 'alert' : 'file') + '<span><b class="sm">' + E(s.name) + '</b><br><span class="xs muted">' + E(s.note) + ' &middot; ' + C.fmtSize(s.size) + '</span></span></button>';
    }).join('');
    return '<div class="drop" id="u-drop"><p>' + C.ic('upload', 'lg') + '</p><p><b>Seret berkas PDF ke sini</b> atau</p><p style="margin-top:8px"><button type="button" class="btn" data-u="browse">Pilih berkas</button>' +
      '<input type="file" id="u-file" accept="application/pdf,.pdf,image/*" hidden></p><p class="hint" style="margin-top:8px">Berkas Anda dibaca di browser untuk pemeriksaan sederhana dan tidak dikirim ke mana pun.</p></div>' +
      '<h4 style="margin:20px 0 8px;font-size:14px">Atau coba contoh berkas</h4><div class="samples">' + smp + '</div>';
  };
  U.ringkas = function (m) {
    var li = m.checks.map(function (c) { return '<li class="' + c.s + '">' + ck(c.s) + '<span><b>' + E(c.k) + '.</b> ' + E(c.t) + '</span></li>'; }).join('');
    return '<div class="row between wrap" style="margin-bottom:12px"><div><b class="mono">' + E(m.name) + '</b><div class="muted sm">' + C.fmtSize(m.size) + (m.pages ? ' &middot; ' + m.pages + ' halaman' : '') + (m.real ? ' &middot; berkas Anda' : ' &middot; contoh') + '</div></div>' +
      '<span class="tag ' + (m.ok ? 'ok' : 'bad') + '">' + (m.ok ? 'Lulus pemeriksaan' : 'Ditolak') + '</span></div><ul class="checks">' + li + '</ul>';
  };
  U.kompres = function (u, p, it) {
    var m = u.m, L = C.compressModel(m, 'lossless'), S = C.compressModel(m, 'seimbang');
    function o(v, ttl, desc, off) {
      return '<label class="opt"><input type="radio" name="profil" value="' + v + '"' + (u.profil === v ? ' checked' : '') + (off ? ' disabled' : '') + '><span><b>' + ttl + '</b><br><span class="sm muted">' + desc + '</span></span></label>';
    }
    var h = o('tidak', 'Pakai berkas asli', 'Tanpa kompresi. Disarankan bila ukurannya sudah wajar.') +
      o('lossless', 'Lossless (aman)', L.sepadan ? 'Menulis ulang struktur tanpa mengubah piksel. Perkiraan ' + C.fmtSize(m.size) + ' menjadi ' + C.fmtSize(L.opt) + ' (hemat ' + L.hemat + '%).' : 'Hemat hanya ' + L.hemat + '%, kurang dari 10%, jadi tidak sepadan dan tidak ditawarkan.', !L.sepadan) +
      o('seimbang', 'Seimbang <span class="tag warn">setelah uji keterbacaan</span>', S.sepadan ? 'Menurunkan gambar pindai secara terbatas. Perkiraan ' + C.fmtSize(m.size) + ' menjadi ' + C.fmtSize(S.opt) + ' (hemat ' + S.hemat + '%).' : 'Hemat hanya ' + S.hemat + '%, tidak sepadan.', !S.sepadan);
    var cmp = '';
    if (u.profil !== 'tidak') {
      var R = u.profil === 'seimbang' ? S : L, v = { jenis: m.kind, pages: m.pages || 1, tte: false }, amt = C.rupiah(p.nilai || 2450000);
      cmp = '<div class="cmp" style="margin-top:12px"><div><div class="cap">Sebelum: ' + C.fmtSize(m.size) + '</div>' + C.paperHTML(p, it, v, 1, false) + '<div class="zoomcrop">' + E(amt) + '</div></div>' +
        '<div><div class="cap">Sesudah: ' + C.fmtSize(R.opt) + ' (hemat ' + R.hemat + '%)</div>' + C.paperHTML(p, it, v, 1, u.profil === 'seimbang') + '<div class="zoomcrop' + (u.profil === 'seimbang' ? ' low' : '') + '">' + E(amt) + '</div></div></div>' +
        '<p class="hint">Pratinjau di atas hanya contoh tampilan. Pada aplikasi sebenarnya hasil dirender dari berkas yang akan disimpan, dan gerbang mutu otomatis memeriksa jumlah halaman, ukuran, dan kemiripan citra.</p>' +
        '<label class="chk" style="margin-top:8px"><input type="checkbox" id="u-ok2"' + (u.ok2 ? ' checked' : '') + '><span>Saya sudah membandingkan pratinjau. Angka, tabel, stempel, dan tanda tangan tetap terbaca.</span></label>';
    }
    return '<p class="muted" style="margin-bottom:12px">Kompresi bersifat opsional. Berkas asli tetap disimpan sebagai arsip dan bukti audit.</p>' + h + cmp;
  };
  U.serah = function (u, p, it) {
    var m = u.m, tgt = m ? '<div class="note info" style="margin-bottom:16px"><b class="mono">' + E(m.name) + '</b> &middot; ' + C.fmtSize(u.profil === 'tidak' ? m.size : C.compressModel(m, u.profil).opt) + (u.profil !== 'tidak' ? ' (hasil kompresi ' + E(u.profil) + ', asli ' + C.fmtSize(m.size) + ' tetap disimpan)' : '') + '</div>'
      : '<div class="note info" style="margin-bottom:16px">Item ini cukup fisik. Serahkan dokumen fisik ke Subbag Umum. Tidak ada berkas PDF yang diunggah.</div>';
    var langsung = C.role() === 'UMUM' ? '<label class="chk" style="margin-top:8px"><input type="checkbox" id="u-lg"><span>Diterima langsung hari ini (dicatat atas nama ' + E(C.nama(it.pj)) + ')</span></label>' : '';
    return tgt + '<div class="grid2"><div class="field"><label class="lbl" for="u-no">Nomor dokumen <span class="mk-opsi">opsional</span></label><input class="inp" id="u-no" value="' + E(it.nomor) + '"></div>' +
      '<div class="field"><label class="lbl" for="u-tg">TGL DISERAHKAN KE UMUM</label><input class="inp" id="u-tg" type="date" value="' + C.todayISO() + '" max="' + C.todayISO() + '"><div class="hint">Bawaan hari ini. Tidak boleh tanggal mendatang.</div></div></div>' +
      '<div class="field" style="margin:0"><label class="lbl" for="u-ct">Catatan <span class="mk-opsi">opsional</span></label><textarea class="txa" id="u-ct" rows="2">' + E(it.catatanPJ) + '</textarea></div>' + langsung + '<div class="err" id="u-er" hidden></div>';
  };
})();
