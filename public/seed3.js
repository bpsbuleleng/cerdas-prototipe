/* seed3.js: daftar 18 paket fiktif dan profil kemajuannya.
   Kolom pj berisi kunci (PJ, A sampai F, BEND, STAF) yang diganti dengan pegawai sungguhan di bagian bawah berkas ini. */
(function () {
  var C = window.CERDAS;
  C.SEEDS = [
    { tpl: '521211-bb', tim: 3, pj: 'PJ', keg: 'Pengadaan bahan survei harga', ago: 46, nilai: 4850000, pf: 'selesai' },
    { tpl: '521211-kr', tim: 0, pj: 'A', keg: 'Konsumsi rapat koordinasi bulanan', ago: 21, nilai: 1350000, pf: 'hampir' },
    { tpl: '524111-pb', tim: 7, pj: 'PJ', keg: 'Perjalanan dinas pendampingan lapangan', ago: 28, nilai: 3200000, pf: 'berjalan' },
    { tpl: '524113-tl-pelatihan', tim: 7, pj: 'B', keg: 'Transport lokal pelatihan petugas', ago: 40, nilai: 6400000, pf: 'tertahan' },
    { tpl: '521111-bkp', tim: 9, pj: 'STAF', keg: 'Keperluan perkantoran triwulan III', ago: 33, nilai: 2100000, pf: 'selesai' },
    { tpl: '522141-s', tim: 7, pj: 'B', keg: 'Sewa ruang pertemuan pelatihan', ago: 25, nilai: 8500000, pf: 'berjalan' },
    { tpl: '522151-hn', tim: 7, pj: 'PJ', keg: 'Honor narasumber workshop', ago: 19, nilai: 3600000, pf: 'tertahan' },
    { tpl: '523121-pmlh-am', tim: 9, pj: 'C', keg: 'Pemeliharaan kendaraan dinas', ago: 14, nilai: 2750000, pf: 'berjalan' },
    { tpl: '532111-bm', tim: 6, pj: 'C', keg: 'Pengadaan peralatan pengolahan data', ago: 60, nilai: 48000000, pf: 'hampir' },
    { tpl: '521213-hi', tim: 5, pj: 'D', keg: 'Honor mengajar pelatihan petugas', ago: 12, nilai: 5200000, pf: 'berjalan' },
    { tpl: '51-lembur', tim: 9, pj: 'BEND', keg: 'Lembur penyelesaian laporan keuangan', ago: 9, nilai: 1900000, pf: 'awal' },
    { tpl: '524114-pmdk', tim: 1, pj: 'B', keg: 'Paket meeting dalam kota evaluasi', ago: 18, nilai: 15500000, pf: 'berjalan' },
    { tpl: '521811-p', tim: 9, pj: 'STAF', keg: 'Persediaan barang konsumsi', ago: 6, nilai: 1250000, pf: 'awal' },
    { tpl: '522-langganan', tim: 9, pj: 'BEND', keg: 'Langganan internet kantor', ago: 30, nilai: 4500000, pf: 'selesai' },
    { tpl: '521211-bb', tim: 0, pj: 'PJ', keg: 'Bahan cetak sosialisasi', ago: 5, nilai: 2300000, pf: 'awal' },
    { tpl: '524111-pb', tim: 10, pj: 'E', keg: 'Perjalanan dinas koordinasi desa', ago: 52, nilai: 2950000, pf: 'tertahan' },
    { tpl: '521111-bkp', tim: 8, pj: 'PJ', keg: 'Alat tulis kegiatan kehumasan', ago: 11, nilai: 950000, pf: 'berjalan' },
    { tpl: '524113-tl-lapangan', tim: 3, pj: 'F', keg: 'Transport lokal pencacahan lapangan', ago: 36, nilai: 7200000, pf: 'hampir' }
  ];
  C.PROFIL = {
    selesai: { TV: 1 }, hampir: { TV: 0.78, MVd: 0.08, MVb: 0.06, PP: 0.04, BD: 0.04 },
    berjalan: { TV: 0.35, MVb: 0.12, MVd: 0.14, PP: 0.12, BD: 0.27 }, tertahan: { TV: 0.25, MVb: 0.15, MVd: 0.15, PP: 0.25, BD: 0.2 },
    awal: { TV: 0.05, MVb: 0.15, MVd: 0.05, PP: 0, BD: 0.75 }
  };
  C.CATATAN = ['Tanda tangan belum lengkap.', 'Nominal pada kuitansi tidak sama dengan SPBY.', 'Berkas buram, mohon pindai ulang.', 'Lampiran daftar hadir belum ada.', 'Tanggal dokumen belum sesuai dengan tanggal kegiatan.'];
  C.ALASAN = ['Pembayaran tidak memakai dana UP/TUP/GU.', 'Tidak dikenakan PPN.', 'Nilai transaksi di bawah batas.', 'Tidak ada kontrak karena nilai di bawah Rp50 juta.'];

  /* PJ utama tiap paket contoh dipilih dari anggota tim paketnya. Aturannya tetap (tidak acak), jadi hasilnya sama setiap
     kali dan tidak bergantung pada nomor urut pegawai. PJ teknis: pegawai berperan PJ saja tanpa fungsi keuangan, yang
     paling banyak tergabung di tim, lalu urutan daftar. BEND: Bendahara Pengeluaran. STAF: Staf Pengelola Keuangan. */
  (function () {
    /* Ingin orang tertentu menjadi akun PJ contoh? Isi sebagian namanya di sini (mis. 'Wardana'). Kosong = otomatis. Orang itu
       harus berperan PJ saja dan anggota tim-tim paket contoh PJ; bila tidak, aturan otomatis dipakai dan peringatan muncul di konsol. */
    var PJ_PILIHAN = '';
    var tims = {}, dipakai = {}, peta = {};
    C.SEEDS.forEach(function (sd) { (tims[sd.pj] = tims[sd.pj] || []).push(sd.tim + 1); });
    function anggotaSemua(u, k) { return (tims[k] || []).every(function (t) { return C.timById(t).anggota.indexOf(u.id) >= 0; }); }
    function jumlahTim(u) { return C.timList.filter(function (t) { return t.anggota.indexOf(u.id) >= 0; }).length; }
    var teknis = C.users.filter(function (u) { return u.roles.length === 1 && u.roles[0] === 'PJ' && !u.fungsi.length; })
      .map(function (u, i) { return { u: u, n: jumlahTim(u), i: i }; })
      .sort(function (a, b) { return (b.n - a.n) || (a.i - b.i); })
      .map(function (x) { return x.u; });
    if (PJ_PILIHAN) {
      var pil = teknis.filter(function (u) { return u.nama.toLowerCase().indexOf(PJ_PILIHAN.toLowerCase()) >= 0; });
      if (pil.length) teknis = pil.concat(teknis.filter(function (u) { return pil.indexOf(u) < 0; }));
      else if (window.console) console.warn('PJ_PILIHAN "' + PJ_PILIHAN + '" tidak cocok dengan pegawai berperan PJ saja');
    }
    var umum = C.users.filter(function (u) { return u.roles.indexOf('UMUM') >= 0; });
    function pilih(k, daftar) {
      for (var i = 0; i < daftar.length; i++) {
        if (!dipakai[daftar[i].id] && anggotaSemua(daftar[i], k)) { dipakai[daftar[i].id] = true; peta[k] = daftar[i].id; return; }
      }
      if (window.console) console.warn('Tidak ada anggota tim yang cocok untuk kunci ' + k);
      peta[k] = daftar[0].id;
    }
    ['PJ', 'A', 'B', 'C', 'D', 'E', 'F'].forEach(function (k) { pilih(k, teknis); });
    if (PJ_PILIHAN && peta.PJ !== teknis[0].id && window.console) console.warn('PJ_PILIHAN tidak dapat dipakai: bukan anggota semua tim paket contoh PJ');
    pilih('BEND', umum.filter(function (u) { return u.id === C.pejabat.UMUM; }).concat(umum));
    pilih('STAF', umum.filter(function (u) { return u.fungsi.indexOf('Staf Pengelola Keuangan') >= 0; }).concat(umum));
    C.persona.PJ = peta.PJ;
    C.SEEDS.forEach(function (sd) { sd.pj = peta[sd.pj]; });
  })();
})();
