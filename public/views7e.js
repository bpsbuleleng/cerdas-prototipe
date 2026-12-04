/* views7e.js: halaman admin (tim, akun, peran, pengaturan, log audit, impor) */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V;
  function tbl(head, rows) {
    return '<div class="tblwrap"><table class="tbl rt"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function td(l, v, c) { return '<td data-l="' + l + '"' + (c ? ' class="' + c + '"' : '') + '>' + v + '</td>'; }
  function head(t, s) { return '<div class="page-h"><div><h2>' + t + '</h2><p class="sub">' + s + '</p></div></div>'; }
  V.admin = function (slug) {
    if (slug === 'tim') return head('Tim dan Anggota', 'Tim kerja per tahun. Ketua dan anggota dari daftar tim kerja kantor.') + tbl(['Tim', 'Ketua', 'Anggota'], C.timList.map(function (t) {
      return '<tr>' + td('Tim', E(t.nama)) + td('Ketua', E(C.nama(t.ketua))) + td('Anggota', t.anggota.length + ' orang') + '</tr>'; }));
    if (slug === 'akun') return head('Akun', 'Dari xlsx: 20 kode akun. Nama akun adalah usulan dan ditetapkan admin.') + tbl(['Kode', 'Nama akun', 'Varian template'], C.akunList().map(function (a) {
      return '<tr>' + td('Kode', '<b class="mono">' + a.kode + '</b>') + td('Nama akun', E(a.nama)) + td('Varian', a.tpls.map(function (t) { return '<span class="tag">' + E(t.varian) + '</span>'; }).join(' ')) + '</tr>'; }));
    if (slug === 'jenis') return head('Peran Penugasan', '11 peran penugasan dari kolom PJ pada xlsx (CERDAS-PLAN 8.3).') + tbl(['Kode', 'Peran', 'Cara terisi', 'Pengguna bawaan'], Object.keys(C.PERAN).map(function (k) {
      var s = C.PERAN_SUMBER[k], d = C.pejabat[k], m = { KETUA_TIM: 'Ketua tim paket', DEFAULT: 'Pejabat bawaan', PER_PAKET: 'Dipilih per paket', PJ_UTAMA: 'PJ utama' };
      return '<tr>' + td('Kode', '<span class="mono">' + k + '</span>') + td('Peran', E(C.PERAN[k])) + td('Cara terisi', m[s]) + td('Pengguna bawaan', d ? E(C.nama(d)) : '-') + '</tr>'; }));
    if (slug === 'pengaturan') {
      var S = C.SET, r = [['Batas ukuran PDF', S.maksMB + ' MB'], ['Batas halaman PDF', S.maksHal], ['Larang verifikasi sendiri', S.larangSendiri ? 'Aktif' : 'Mati'], ['Ambang menunggu diterima', S.hariBelumTerima + ' hari'],
        ['Ambang menunggu verifikasi', S.hariMV + ' hari'], ['Ambang perlu perbaikan', S.hariPP + ' hari'], ['Ambang belum disampaikan', S.hariBD + ' hari'], ['Sesi tidak aktif', '30 menit'], ['Jaringan yang diizinkan', 'subnet kantor']];
      return head('Pengaturan', 'Nilai bawaan dari CERDAS-PLAN 11.4. Hanya tampilan pada prototipe.') + tbl(['Pengaturan', 'Nilai'], r.map(function (x) { return '<tr>' + td('Pengaturan', x[0]) + td('Nilai', '<b>' + x[1] + '</b>') + '</tr>'; }));
    }
    if (slug === 'log') {
      var ev = [];
      C.db.paket.forEach(function (p) { if (C.spjLolos('log', p)) C.paketLog(p).forEach(function (e) { ev.push({ e: e, p: p }); }); });
      ev.sort(function (a, b) { return b.e.t - a.e.t; });
      return head('Log Audit', 'Riwayat item dan paket, 60 kejadian terbaru. Pada aplikasi sebenarnya tabel ini append-only.') + V.fpanel('log', C.db.paket) + tbl(['Waktu', 'Pelaku', 'Aksi', 'Objek', 'Catatan'], ev.slice(0, 60).map(function (x) {
        return '<tr>' + td('Waktu', C.fmtTime(x.e.t), 'nowrap') + td('Pelaku', E(C.nama(x.e.oleh)) + (x.e.atasNama ? '<div class="xs muted">atas nama ' + E(C.nama(x.e.atasNama)) + '</div>' : '')) + td('Aksi', E(C.JENIS_EVENT[x.e.jenis] || x.e.jenis)) +
          td('Objek', '<span class="mono">' + E(x.p.kode) + '</span>' + (x.e.item ? '<div class="xs muted">item ' + x.e.item.urut + '</div>' : '')) + td('Catatan', x.e.catatan ? E(x.e.catatan) : '-') + '</tr>'; }));
    }
    return head('Impor Data', 'Impor pegawai, tim, dan template dari xlsx dengan pratinjau perubahan.') + C.empty('upload', 'Belum dibuat pada prototipe', 'Aturan importer ada di CERDAS-PLAN Bagian 11.5.5.');
  };
})();
