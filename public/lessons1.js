/* lessons1.js: pelajaran Mulai di sini (Mengenal CERDAS dan Alur satu dokumen) */
(function () {
  var C = window.CERDAS, T = C.tut, S = C.tutS;
  function ambil(el) { T.ctx.p = el.getAttribute('data-p'); T.ctx.i = el.getAttribute('data-i'); }
  var ADA = function (sel) { return function () { return !!document.querySelector(sel); }; };
  T.daftar({
    id: 'dasar', judul: 'Mengenal CERDAS', peran: 'UMUM', menit: 6, kelompok: 'Mulai di sini',
    ringkas: 'Peran, menu, lima status dokumen, daftar paket, checklist, dan panel item.',
    penutup: 'Anda sudah mengenal tampilan dasar. Lanjutkan ke pelajaran Alur satu dokumen.',
    langkah: [
      S.info('Selamat datang', 'CERDAS mencatat kelengkapan dokumen SPJ <b>per transaksi</b> (disebut paket). Tutorial ini memakai akun demo dan dokumen yang fiktif, jadi aman dicoba. Tekan <b>Tunjukkan</b> bila ingin melihat caranya.'),
      S.info('Peran demo', 'Setiap pengguna punya satu atau lebih peran: Subbag Umum, Bidang teknis (PJ), Pimpinan, dan Administrator. Di prototipe Anda berganti peran lewat pilihan ini.', '#rolesel'),
      S.info('Menu menurut peran', 'Menu di kiri menyesuaikan peran. Angka merah menunjukkan jumlah pekerjaan yang menunggu Anda.', '.side .nav'),
      S.info('Lima status dokumen', 'Setiap item dokumen berstatus <b>Belum disampaikan</b>, <b>Menunggu verifikasi</b>, <b>Perlu perbaikan</b>, <b>Terverifikasi</b>, atau <b>Tidak berlaku</b>. Status selalu memakai warna, ikon, dan teks.', '.kpis'),
      S.klik('Buka panel Filter', 'Klik <b>Filter</b>. Panel ini memuat semua penyaring: info SPJ (kode, periode, status paket, nilai, kelengkapan, tenggat), struktur anggaran dari Program sampai Akun, tim dan PJ, serta status dokumen dan arsip.', '.fp-tog', { ok: function () { return !!C.state.fpOpen.dash; } }),
      S.info('Saring dasbor', 'Setiap penyaring boleh dicentang lebih dari satu. Pilihan yang aktif tampil sebagai chip di samping tombol Filter: klik chip untuk mengubahnya, klik x untuk melepasnya. Angka dan batang kemajuan langsung menyesuaikan.', '.fpanel'),
      S.nav('Buka Paket SPJ', 'Klik <b>Paket SPJ</b> untuk melihat semua paket.', '#/paket'),
      S.klik('Buka satu paket', 'Klik baris paket mana saja. Satu paket mewakili satu transaksi pada satu akun.', '#paket-table tbody tr.click', { ok: function () { return /^#[/]paket[/]p[0-9]+/.test(location.hash); } }),
      S.info('Data paket', 'Di sini ada akun, varian template, tim, PJ utama, kegiatan, nilai, <b>kode SAKTI</b> (struktur anggaran level 1-6), dan PDF gabungan. Batang di bawahnya menunjukkan kemajuan kelengkapan.', '.meta'),
      S.klik('Pilih satu item', 'Klik salah satu baris checklist. Setiap baris adalah satu dokumen yang harus lengkap.', '[data-action="item"]', { ok: function () { return !!C.state.detail.item; } }),
      S.info('Panel item', 'Di panel ini ada status, PJ, tenggat, dan tiga centang: <b>Serah</b> (PJ menyerahkan dokumen fisik), <b>Terima</b> (Subbag Umum menerima), dan <b>Sesuai</b> (Subbag Umum memverifikasi). Tanggalnya tercatat otomatis.', '.ipanel'),
      S.klik('Lihat riwayat paket', 'Klik tab <b>Riwayat paket</b>. Semua perubahan tercatat: siapa, kapan, dan catatannya.', '[data-action="dtab"][data-tab="riwayat"]', { ok: function () { return C.state.detail.tab === 'riwayat'; } }),
      S.info('Selesai', 'Itulah tampilan dasarnya. Berikutnya: pelajaran Alur satu dokumen.')
    ]
  });
  function ambilCek(el) { var i = el && el.querySelector('input'); if (i) ambil(i); }
  function cekPanel(k) { return function () { var i = document.querySelector('.ipanel input[data-k="' + k + '"]'); return i ? i.closest('label') : null; }; }
  T.daftar({
    id: 'alur', judul: 'Alur satu dokumen: dari PJ sampai terverifikasi', peran: 'PJ', menit: 6, kelompok: 'Mulai di sini', mulai: '#/tugas',
    ringkas: 'PJ menyerahkan dokumen fisik dan mencentang Serah, lalu Subbag Umum mencentang Terima dan Sesuai. Dua peran, satu cerita.',
    penutup: 'Itulah alur utama: Belum disampaikan, Menunggu verifikasi, lalu Terverifikasi. Tidak ada unggah PDF: cukup centang.',
    langkah: [
      S.info('Ceritanya', 'Anda mulai sebagai <b>PJ</b> (bidang teknis) yang menyerahkan satu dokumen fisik ke Subbag Umum. Setelah itu Anda berganti menjadi <b>Subbag Umum</b> untuk menerima dan memeriksanya.'),
      S.klik('Centang Serah', 'Daftar ini berisi dokumen yang menunggu tindakan Anda, diurut dari tenggat paling mendesak. Setelah dokumen fisiknya Anda serahkan, centang <b>Serah</b> pada baris pertama.', S.pertama('#page label.cl-chk', function (x) { var i = x.querySelector('input'); return i.getAttribute('data-k') === 'serah' && !i.disabled && !i.checked; }),
        { pas: ambilCek, ok: function () { var it = S.item(); return !!it && it.status === 'MV'; } }),
      S.info('Status berubah', 'Item kini berstatus <b>Menunggu verifikasi</b> dan TGL DISERAHKAN KE UMUM tercatat hari ini. Salah centang? Hapus lagi centangnya selama belum diterima Umum. Untuk tanggal mundur, buka item lalu pakai <b>Catat penyerahan</b>.'),
      S.peran('UMUM'),
      S.nav('Buka Antrian Verifikasi', 'Klik <b>Antrian Verifikasi</b>. Dokumen yang paling lama menunggu ada di atas.', '#/antrian'),
      S.info('Saring antrian', 'Gunakan tombol ini untuk melihat dokumen yang belum diterima, sudah diterima, atau berupa pengajuan tidak berlaku. Boleh lebih dari satu; klik lagi untuk melepas.', '[data-action="antrian"]'),
      S.klik('Buka dokumen tadi', 'Dokumen terbaru ada di bagian bawah antrian. Klik namanya untuk membuka panel item.', function () { return document.querySelector('a[href="#/paket/' + T.ctx.p + '?item=' + T.ctx.i + '"]'); }, { ok: function () { return location.hash.indexOf('?item=' + T.ctx.i) > 0; } }),
      S.klik('Centang Terima', 'Dokumen fisiknya sudah sampai. Centang <b>Diterima Umum</b>. TGL DITERIMA tercatat hari ini.', cekPanel('terima'), { ok: function () { var it = S.item(); return !!it && !!it.tglTerima; } }),
      S.klik('Centang Sesuai', 'Setelah isinya diperiksa lengkap dan benar, centang <b>Sesuai</b>.', cekPanel('sesuai'), { ok: function () { var it = S.item(); return !!it && it.status === 'TV'; } }),
      S.info('Terverifikasi', 'Item berstatus <b>Terverifikasi</b>. Riwayat mencatat siapa yang menyerahkan, menerima, dan memverifikasi, beserta waktunya.', '.ipanel')
    ]
  });
})();
