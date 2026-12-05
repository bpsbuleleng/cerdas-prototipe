/* seed.js bagian 1: konstanta domain, pengguna, dan tim kerja. Nama, jabatan, dan keanggotaan tim berasal dari pegawai.js
   (daftar pegawai kantor). Dokumen, angka, dan status pada prototipe tetap fiktif. */
(function () {
  var C = window.CERDAS = window.CERDAS || {};
  C.STATUS = {
    BD: { label: 'Belum disampaikan', short: 'Belum disampaikan', ic: 'dashed', cls: 'st-bd', seg: 's-bd' },
    MV: { label: 'Sudah diunggah, menunggu verifikasi', short: 'Menunggu verifikasi', ic: 'clock', cls: 'st-mv', seg: 's-mv' },
    PP: { label: 'Perlu perbaikan', short: 'Perlu perbaikan', ic: 'undo', cls: 'st-pp', seg: 's-pp' },
    TV: { label: 'Lengkap dan terverifikasi', short: 'Terverifikasi', ic: 'check', cls: 'st-tv', seg: 's-tv' },
    TB: { label: 'Tidak berlaku', short: 'Tidak berlaku', ic: 'slash', cls: 'st-tb', seg: 's-tb' }
  };
  C.ST_ORDER = ['TV', 'MV', 'PP', 'BD', 'TB'];
  C.ROLES = { ADMIN: 'Administrator', UMUM: 'Subbagian Umum', PJ: 'Bidang teknis / PJ', PIMPINAN: 'Pimpinan' };
  C.PERAN = { UMUM: 'Umum', KATIM: 'Katim (PJ utama)', PBJ: 'PBJ', PANITIA: 'Panitia', PPK: 'PPK', OPERATOR_BOS: 'Operator BOS', SM: 'SM (Subject Matter)', YBS: 'Ybs', PENGAJAR: 'Pengajar', REKANAN: 'Rekanan', PJ_UTAMA: 'PJ utama' };
  /* 5 Des 2026: item Katim dipegang PJ utama (ketua tim atau PJK), permintaan pengguna */
  C.PERAN_SUMBER = { KATIM: 'PJ_UTAMA', SM: 'KETUA_TIM', PPK: 'DEFAULT', PBJ: 'DEFAULT', UMUM: 'DEFAULT', PANITIA: 'PER_PAKET', OPERATOR_BOS: 'PER_PAKET', YBS: 'PJ_UTAMA', PENGAJAR: 'PJ_UTAMA', REKANAN: 'PJ_UTAMA', PJ_UTAMA: 'PJ_UTAMA' };
  C.SET = { larangSendiri: true, maksMB: 20, maksHal: 300, hariMV: 3, hariPP: 7, hariBelumTerima: 2, hariBD: 14 };
  C.JENIS_EVENT = {
    BUAT: 'Item dibuat', UNGGAH_VERSI: 'Mengunggah versi', KOMPRES: 'Kompresi dipakai', SERAHKAN: 'Menyerahkan ke Umum', TERIMA: 'Menerima dokumen',
    VERIFIKASI: 'Memverifikasi', KEMBALIKAN: 'Mengembalikan untuk perbaikan', AJUKAN_TIDAK_BERLAKU: 'Mengajukan tidak berlaku', TETAPKAN_TIDAK_BERLAKU: 'Menetapkan tidak berlaku',
    TOLAK_PENGAJUAN: 'Menolak pengajuan tidak berlaku', BUKA_KEMBALI: 'Membuka kembali', GANTI_PJ: 'Mengganti PJ', KOREKSI_TANGGAL: 'Mengoreksi tanggal', UBAH_DATA: 'Mengubah data'
  };
  var PG = window.CERDAS_PEGAWAI;
  C.users = [{ id: 'u-adm', nama: 'Administrator CERDAS', jabatan: 'Akun bawaan', fungsi: [], roles: ['ADMIN'] }].concat(PG.users.map(function (u) {
    return { id: u.id, nama: u.nama, jabatan: u.jabatan + (u.fungsi.length ? ' · ' + u.fungsi.join(', ') : ''), fungsi: u.fungsi.slice(), roles: u.roles.slice() };
  }));
  /* Akun demo per peran. Akun PJ dipilih di seed3.js supaya menjadi anggota tim dari paket contohnya. */
  C.persona = { ADMIN: 'u-adm', UMUM: PG.persona.UMUM, PJ: null, PIMPINAN: PG.persona.PIMPINAN };
  C.pejabat = { PPK: PG.pejabat.PPK, PBJ: PG.pejabat.PBJ, UMUM: PG.pejabat.UMUM };
  C.timList = PG.tim.map(function (t, i) {
    if (window.CERDAS_DATA.tim[i] !== t.nama && window.console) console.warn('Nama tim nomor ' + (i + 1) + ' di pegawai.js berbeda dari data.js');
    return { id: i + 1, nama: t.nama, ketua: t.ketua, anggota: t.anggota.slice() };
  });
  C.userById = function (id) { for (var i = 0; i < C.users.length; i++) if (C.users[i].id === id) return C.users[i]; return null; };
  C.nama = function (id) { var u = C.userById(id); return u ? u.nama : '-'; };
  C.timById = function (id) { for (var i = 0; i < C.timList.length; i++) if (C.timList[i].id === +id) return C.timList[i]; return null; };
  C.tplById = function (id) { var t = window.CERDAS_DATA.templates; for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i]; return null; };
  C.timShort = function (n) { return String(n).replace(/ Tahun \d{4}$/, ''); };
})();
