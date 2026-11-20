/* logic4.js: contoh berkas dan pemeriksaan unggah (CERDAS-PLAN 15.3) */
(function () {
  var C = window.CERDAS, MB = 1048576;
  C.MB = MB;
  C.SAMPLES = [
    { id: 's1', name: 'kuitansi-2-halaman.pdf', note: 'PDF digital dari aplikasi', size: Math.round(1.2 * MB), pages: 2, kind: 'digital' },
    { id: 's2', name: 'pindai-nota-warna.pdf', note: 'Hasil pindai berwarna, 6 halaman', size: Math.round(8.4 * MB), pages: 6, kind: 'pindai' },
    { id: 's3', name: 'sp2d-bertanda-tangan-elektronik.pdf', note: 'Bertanda tangan elektronik', size: Math.round(0.6 * MB), pages: 3, kind: 'digital', tte: true },
    { id: 's4', name: 'laporan-dilindungi-password.pdf', note: 'Dilindungi password pembuka', size: Math.round(0.9 * MB), pages: 5, kind: 'digital', enc: 'buka' },
    { id: 's5', name: 'surat-tugas-rusak-ringan.pdf', note: 'Struktur rusak ringan', size: Math.round(0.4 * MB), pages: 2, kind: 'digital', damaged: 'ringan' },
    { id: 's6', name: 'foto-lokasi.jpg', note: 'Bukan PDF (foto)', size: Math.round(2.1 * MB), notPdf: true },
    { id: 's7', name: 'rekap-besar.pdf', note: 'Melebihi batas ukuran', size: 34 * MB, pages: 120, kind: 'pindai' },
    { id: 's8', name: 'daftar-hadir-password-pemilik.pdf', note: 'Hanya password pemilik', size: Math.round(1 * MB), pages: 2, kind: 'digital', enc: 'pemilik' }
  ];
  C.buildChecks = function (m) {
    var S = C.SET, ck = [];
    function add(s, k, t) { ck.push({ s: s, k: k, t: t }); }
    if (m.notPdf) {
      add('bad', 'Jenis berkas', 'Isi berkas bukan PDF (tanda tangan berkas tidak cocok). Unggah dokumen dalam format PDF.');
      m.ok = false; return ck;
    }
    add('ok', 'Jenis berkas', 'Diawali tanda tangan PDF.');
    add(m.size > S.maksMB * MB ? 'bad' : 'ok', 'Ukuran', m.size > S.maksMB * MB ? 'Ukuran ' + C.fmtSize(m.size) + ' melebihi batas ' + S.maksMB + ' MB.' : C.fmtSize(m.size) + ' (batas ' + S.maksMB + ' MB).');
    if (m.pages == null) add('wr', 'Halaman', 'Jumlah halaman tidak dapat dihitung pada prototipe. Aplikasi sebenarnya menghitungnya dengan pikepdf.');
    else add(m.pages > S.maksHal ? 'bad' : 'ok', 'Halaman', m.pages + ' halaman (batas ' + S.maksHal + ').');
    if (m.damaged === 'berat') add('bad', 'Struktur', 'Berkas rusak berat dan tidak dapat dibaca.');
    else if (m.damaged) add('wr', 'Struktur', 'Struktur rusak ringan. Diperbaiki otomatis ke salinan kerja satu kali; berkas asli tidak diubah.');
    else add('ok', 'Struktur', 'Lulus pemeriksaan struktur (qpdf dan pikepdf).');
    if (m.enc === 'buka') add('bad', 'Enkripsi', 'Dilindungi password pembuka. Unggah ulang PDF tanpa password.');
    else if (m.enc === 'pemilik') add('wr', 'Enkripsi', 'Hanya password pemilik (pembatasan cetak atau salin). Diterima; berkas gabungan tidak membawa pembatasan itu.');
    else add('ok', 'Enkripsi', 'Tidak dilindungi password pembuka.');
    add(m.tte ? 'wr' : 'ok', 'Tanda tangan elektronik', m.tte ? 'Terdeteksi. Berkas disimpan apa adanya dan kompresi tidak ditawarkan. Pada berkas gabungan tanda tangan tidak lagi sah.' : 'Tidak terdeteksi.');
    add(m.js ? 'wr' : 'ok', 'Konten aktif', m.js ? 'Ada JavaScript atau tindakan otomatis. Ditandai, tidak dijalankan, dan tidak dibawa ke berkas gabungan.' : 'Tidak ada JavaScript atau lampiran.');
    var bad = ck.some(function (c) { return c.s === 'bad'; });
    add(bad ? 'bad' : 'ok', 'Dapat digabung', bad ? 'Tidak lulus. Berkas ditolak dan tidak disimpan.' : 'Lulus uji salin halaman. Dapat digabung dengan PDF lain.');
    m.ok = !bad;
    return ck;
  };
  C.inspectSample = function (s) {
    var m = JSON.parse(JSON.stringify(s)); m.sha = C.hex(Math.random, 64); m.checks = C.buildChecks(m); return m;
  };
})();
