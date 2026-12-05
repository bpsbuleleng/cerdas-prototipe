/* logic.js: sesi, hak akses (RBAC), dan pencarian objek */
(function () {
  var C = window.CERDAS;
  var saved = C.store.get('cerdas-session');
  if (saved && !C.userById(saved.userId)) saved = null; /* sesi tersimpan dari versi lama dengan akun yang sudah tidak ada */
  C.session = (saved && saved.userId) ? saved : { auth: false, role: 'UMUM', userId: C.persona.UMUM };
  C.saveSession = function () { C.store.set('cerdas-session', C.session); };
  C.me = function () { return C.userById(C.session.userId); };
  C.role = function () { return C.session.role; };
  C.setRole = function (role) { C.session.role = role; C.session.userId = C.persona[role]; C.saveSession(); };
  C.paket = function (id) { for (var i = 0; i < C.db.paket.length; i++) if (C.db.paket[i].id === id) return C.db.paket[i]; return null; };
  C.item = function (p, id) { for (var i = 0; i < p.items.length; i++) if (p.items[i].id === id) return p.items[i]; return null; };
  C.inTim = function (p, uid) { var t = C.timById(p.tim); return !!t && (t.ketua === uid || t.anggota.indexOf(uid) >= 0); };
  /* Lingkup PJ: hanya paket yang berhubungan langsung dengan dirinya (PJ utama, pembuat, atau pemegang item). Keanggotaan tim
     saja tidak cukup (permintaan pengguna 23 Nov 2026). */
  C.inScope = function (p) {
    if (C.role() !== 'PJ') return true;
    var me = C.session.userId;
    return p.pjUtama === me || p.dibuatOleh === me || p.items.some(function (it) { return it.pj === me; });
  };
  /* Item yang terlihat PJ: semua item bila ia PJ utama atau pembuat paket, selain itu hanya item miliknya */
  C.itemVisible = function (p, it) {
    if (C.role() !== 'PJ') return true;
    var me = C.session.userId;
    return p.pjUtama === me || p.dibuatOleh === me || it.pj === me;
  };
  C.visibleItems = function (p) { return p.items.filter(function (it) { return C.itemVisible(p, it); }); };
  C.visiblePaket = function () { return C.db.paket.filter(C.inScope); };
  C.canPdf = function (p, it) {
    var r = C.role(), me = C.session.userId, t = C.timById(p.tim);
    if (r === 'ADMIN') return false;
    if (r === 'UMUM' || r === 'PIMPINAN') return true;
    return it.pj === me || p.pjUtama === me || (!!t && t.ketua === me);
  };
  C.can = function (act, p, it) {
    var r = C.role(), me = C.session.userId, open = !!p && p.status === 'BERJALAN';
    var owner = !!it && (it.pj === me || p.pjUtama === me);
    var st = it ? it.status : '';
    switch (act) {
      case 'buat_paket': return r === 'UMUM' || r === 'PJ';
      case 'selesai': case 'batal': return r === 'UMUM' && open;
      case 'buka_paket': return r === 'UMUM' && p.status !== 'BERJALAN';
      /* 5 Des 2026: Serah hanya oleh PJ item itu sendiri (atau Subbag Umum); PJ utama tidak lagi mencentang item milik Umum atau PPK */
      case 'unggah': return open && (st === 'BD' || st === 'PP') && (r === 'UMUM' || (r === 'PJ' && it.pj === me));
      case 'batal_serah': return open && st === 'MV' && it.jenisPengajuan === 'DOKUMEN' && !it.tglTerima && (r === 'UMUM' || (r === 'PJ' && owner && it.serahOleh === me));
      case 'batal_terima': return open && r === 'UMUM' && st === 'MV' && it.jenisPengajuan === 'DOKUMEN' && !!it.tglTerima;
      case 'ubah_paket': return open && (r === 'UMUM' || (r === 'PJ' && (p.pjUtama === me || p.dibuatOleh === me)));
      case 'hapus_paket': return !!p && (r === 'UMUM' || (r === 'PJ' && p.dibuatOleh === me && p.status === 'BERJALAN' && p.items.every(function (x) { return !x.tglSerah && x.status !== 'TV'; })));
      case 'pdf_gabungan': return !!p && r === 'UMUM' && p.status !== 'DIBATALKAN';
      case 'arsipkan': return !!p && r === 'UMUM' && p.status === 'SELESAI' && !p.arsip;
      case 'batal_arsip': return !!p && r === 'UMUM' && !!p.arsip;
      case 'ajukan_tb': return open && (st === 'BD' || st === 'PP') && r === 'PJ' && owner;
      case 'tetapkan_tb': return open && r === 'UMUM' && (st === 'BD' || st === 'PP');
      case 'terima': return open && r === 'UMUM' && st === 'MV' && it.jenisPengajuan === 'DOKUMEN' && !it.tglTerima;
      case 'verifikasi': return open && r === 'UMUM' && st === 'MV' && it.jenisPengajuan === 'DOKUMEN' && !!it.tglTerima;
      case 'kembalikan': return open && r === 'UMUM' && st === 'MV' && it.jenisPengajuan === 'DOKUMEN';
      case 'setuju_tb': case 'tolak_tb': return open && r === 'UMUM' && st === 'MV' && it.jenisPengajuan === 'TIDAK_BERLAKU';
      case 'buka_kembali': return open && r === 'UMUM' && (st === 'TV' || st === 'TB');
      case 'ganti_pj': return open && (r === 'UMUM' || (r === 'PJ' && p.pjUtama === me));
      case 'koreksi': return open && r === 'UMUM' && !!it.tglSerah && st !== 'BD';
      case 'ubah_data': return open && st !== 'TV' && st !== 'TB' && (r === 'UMUM' || (r === 'PJ' && owner));
      case 'gabung': return false; /* Gabung PDF ditiadakan: Subbag Umum menggabungkan dan mengunggah PDF gabungan sendiri */
    }
    return false;
  };
  C.readOnlyReason = function (p, it) {
    var r = C.role(), me = C.session.userId;
    if (p.status !== 'BERJALAN') return 'Paket ' + (p.status === 'SELESAI' ? 'sudah selesai' : 'dibatalkan') + ', jadi item hanya baca.';
    if (r === 'PIMPINAN') return 'Peran Pimpinan hanya dapat melihat dan tidak mengubah data.';
    if (r === 'ADMIN') return 'Peran Administrator mengelola master data, bukan dokumen.';
    if (r === 'PJ' && !(it.pj === me || p.pjUtama === me)) return 'Item ini milik ' + C.nama(it.pj) + '.';
    return '';
  };
})();
