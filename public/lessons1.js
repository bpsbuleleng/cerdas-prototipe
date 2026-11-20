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
      S.info('Saring dasbor', 'Saring data menurut periode, akun, tim, PJ, atau status. Angka dan batang kemajuan langsung menyesuaikan.', '.filters'),
      S.nav('Buka Paket SPJ', 'Klik <b>Paket SPJ</b> untuk melihat semua paket.', '#/paket'),
      S.klik('Buka satu paket', 'Klik baris paket mana saja. Satu paket mewakili satu transaksi pada satu akun.', '#paket-table tbody tr.click', { ok: function () { return /^#[/]paket[/]p[0-9]+/.test(location.hash); } }),
      S.info('Data paket', 'Di sini ada akun, varian template, No. KWT, tim, PJ utama, dan kegiatan. Batang di bawahnya menunjukkan kemajuan kelengkapan.', '.meta'),
      S.klik('Pilih satu item', 'Klik salah satu baris checklist. Setiap baris adalah satu dokumen yang harus lengkap.', '[data-action="item"]', { ok: function () { return !!C.state.detail.item; } }),
      S.info('Panel item', 'Di panel ini ada status, PJ, <b>TGL DISERAHKAN KE UMUM</b> (diisi PJ), <b>TGL DITERIMA</b> (diisi Subbag Umum), berkas PDF beserta versinya, dan tombol aksi sesuai peran.', '.ipanel'),
      S.klik('Lihat riwayat paket', 'Klik tab <b>Riwayat paket</b>. Semua perubahan tercatat: siapa, kapan, dan catatannya.', '[data-action="dtab"][data-tab="riwayat"]', { ok: function () { return C.state.detail.tab === 'riwayat'; } }),
      S.info('Selesai', 'Itulah tampilan dasarnya. Berikutnya: pelajaran Alur satu dokumen.')
    ]
  });
  T.daftar({
    id: 'alur', judul: 'Alur satu dokumen: dari PJ sampai terverifikasi', peran: 'PJ', menit: 9, kelompok: 'Mulai di sini', mulai: '#/tugas',
    ringkas: 'PJ menyerahkan dokumen, lalu Subbag Umum menerima dan memverifikasinya. Dua peran, satu cerita.',
    penutup: 'Itulah alur utama: Belum disampaikan, Menunggu verifikasi, lalu Terverifikasi. Pelajaran lain membahas kasus khusus.',
    langkah: [
      S.info('Ceritanya', 'Anda mulai sebagai <b>PJ</b> (bidang teknis) yang harus menyerahkan satu dokumen ke Subbag Umum. Setelah itu Anda berganti menjadi <b>Subbag Umum</b> untuk menerima dan memverifikasinya.'),
      S.klik('Mulai dari Tugas Saya', 'Daftar ini berisi dokumen yang menunggu tindakan Anda. Klik <b>Unggah dan serahkan</b> pada baris pertama.', '[data-action="a-unggah"]', { ok: S.dlg, pas: ambil }),
      S.klik('Pilih berkas', 'Pada aplikasi sebenarnya Anda memilih PDF dari komputer. Di sini klik contoh <b>kuitansi-2-halaman.pdf</b>.', '[data-u="sample"][data-id="s1"]', { ok: ADA('[data-u="next"]') }),
      S.info('Pemeriksaan otomatis', 'CERDAS memeriksa jenis PDF, ukuran, jumlah halaman, struktur, password, tanda tangan elektronik, konten aktif, dan apakah berkas dapat digabung kelak.', '.dialog .db'),
      S.klik('Lanjut', 'Klik <b>Lanjut</b>.', '[data-u="next"]', { ok: ADA('input[name="profil"]') }),
      S.info('Kompresi bersifat opsional', 'Berkas asli selalu disimpan. Pilih <b>Pakai berkas asli</b> bila ukurannya sudah wajar. Kompresi hanya ditawarkan bila hemat dan lulus uji mutu.', '.dialog .db'),
      S.klik('Lanjut lagi', 'Klik <b>Lanjut</b>.', '[data-u="next"]', { ok: ADA('#u-tg') }),
      S.info('TGL DISERAHKAN KE UMUM', 'Tanggal penyerahan diisi oleh PJ. Bawaannya hari ini dan tidak boleh tanggal mendatang. Nomor dokumen dan catatan boleh dikosongkan.', '#u-tg'),
      S.klik('Simpan dan serahkan', 'Klik <b>Simpan dan serahkan</b>.', '[data-u="simpan"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'MV'; } }),
      S.info('Status berubah', 'Item kini berstatus <b>Menunggu verifikasi</b> dan masuk ke antrian Subbag Umum. Untuk melihatnya, ganti peran.'),
      S.peran('UMUM'),
      S.nav('Buka Antrian Verifikasi', 'Klik <b>Antrian Verifikasi</b>. Dokumen yang paling lama menunggu ada di atas.', '#/antrian'),
      S.info('Saring antrian', 'Gunakan tombol ini untuk melihat dokumen yang belum diterima, sudah diterima, atau berupa pengajuan tidak berlaku.', '[data-action="antrian"]'),
      S.klik('Buka dokumen tadi', 'Dokumen terbaru ada di bagian bawah antrian. Klik namanya untuk membuka panel item.', function () { return document.querySelector('a[href="#/paket/' + T.ctx.p + '?item=' + T.ctx.i + '"]'); }, { ok: function () { return location.hash.indexOf('?item=' + T.ctx.i) > 0; } }),
      S.klik('Terima dan verifikasi', 'Klik <b>Terima dan verifikasi</b>. Ini dua langkah sekaligus: konfirmasi TGL DITERIMA, lalu verifikasi.', '.ipanel [data-action="a-terima"]', { ok: ADA('#tt-d') }),
      S.info('TGL DITERIMA', 'Tanggal terima diisi oleh Subbag Umum. Bawaannya hari ini; tidak boleh lebih awal dari tanggal penyerahan dan tidak boleh tanggal mendatang.', '#tt-d'),
      S.klik('Konfirmasi', 'Klik <b>Terima dan verifikasi</b>.', '[data-dlg="ok"]', { ok: function () { var it = S.item(); return S.tanpaDlg() && !!it && it.status === 'TV'; } }),
      S.info('Terverifikasi', 'Item berstatus <b>Terverifikasi</b>. Riwayat mencatat siapa yang menyerahkan, menerima, dan memverifikasi, beserta waktunya.', '.ipanel')
    ]
  });
})();
