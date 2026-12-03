/* dialogs1.js: koreksi tanggal, ubah data, aksi paket, dan penyalur aksi item */
(function () {
  var C = window.CERDAS, E = C.esc;
  C.dlgKoreksi = function (p, it) {
    var d = C.dlg({ title: 'Koreksi tanggal serah-terima', body: '<div class="grid2"><div class="field"><label class="lbl" for="kr-s">TGL DISERAHKAN KE UMUM</label><input class="inp" id="kr-s" type="date" value="' + (it.tglSerah || '') + '" max="' + C.todayISO() + '" autofocus></div>' +
      '<div class="field"><label class="lbl" for="kr-t">TGL DITERIMA</label><input class="inp" id="kr-t" type="date" value="' + (it.tglTerima || '') + '" max="' + C.todayISO() + '"></div></div>' +
      '<div class="field" style="margin:0"><label class="lbl" for="kr-a">Alasan koreksi <span class="mk-wajib">wajib</span></label><textarea class="txa" id="kr-a" rows="2"></textarea><div class="err" id="kr-e" hidden></div></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">Simpan koreksi</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = C.act.koreksi(p, it, d.q('#kr-s').value, d.q('#kr-t').value, d.q('#kr-a').value);
      if (!r.ok) { var er = d.q('#kr-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };
  C.dlgUbahData = function (p, it) {
    var d = C.dlg({ title: 'Ubah nomor dokumen dan catatan', body: '<div class="field"><label class="lbl" for="ud-n">Nomor dokumen <span class="mk-opsi">opsional</span></label><input class="inp" id="ud-n" value="' + E(it.nomor) + '" autofocus></div>' +
      '<div class="field" style="margin:0"><label class="lbl" for="ud-c">Catatan PJ <span class="mk-opsi">opsional</span></label><textarea class="txa" id="ud-c" rows="3">' + E(it.catatanPJ) + '</textarea></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">Simpan</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = C.act.ubahData(p, it, d.q('#ud-n').value.trim(), d.q('#ud-c').value.trim());
      d.close(); C.toast(r.msg, r.ok ? 'ok' : 'bad'); C.render();
    });
  };
  C.paketAction = function (name, p) {
    if (name === 'paket-selesai') {
      var r = C.act.selesai(p);
      if (r.ok) { C.toast(r.msg, 'ok'); C.render(); return; }
      var list = (r.blok || []).slice(0, 10).map(function (x) { return '<li class="row between" style="padding:4px 0"><span>' + x.urut + '. ' + E(C.short(x.nama)) + '</span>' + C.badge(x.status) + '</li>'; }).join('');
      C.dlg({ title: 'Paket belum dapat diselesaikan', body: '<p style="margin-bottom:12px">' + E(r.msg) + '</p><ul style="list-style:none;margin:0;padding:0">' + list + '</ul>' + (r.blok && r.blok.length > 10 ? '<p class="muted sm">dan ' + (r.blok.length - 10) + ' item lain.</p>' : ''), foot: '<button class="btn primary" data-dlg="close">Mengerti</button>' });
    } else if (name === 'paket-batal') {
      C.reasonDialog({ title: 'Batalkan paket', intro: 'Paket tidak dihapus. Semua data dan riwayat tetap tersimpan, hanya berstatus Dibatalkan.', label: 'Alasan pembatalan', confirm: 'Batalkan paket', cls: 'danger', onSubmit: function (v) { return C.act.batal(p, v); } });
    } else if (name === 'paket-buka') {
      C.reasonDialog({ title: 'Buka kembali paket', label: 'Alasan membuka kembali', confirm: 'Buka kembali', onSubmit: function (v) { return C.act.bukaPaket(p, v); } });
    } else if (name === 'gabung') { C.dlgGabung([p.id]); }
    else if (name === 'cetak') { C.dlgCetak(p); }
  };
  C.itemAction = function (name, p, it) {
    var R = C.reasonDialog, A = C.act, r;
    if (name === 'a-unggah') C.dlgUnggah(p, it);
    else if (name === 'a-ajukan-tb') R({ title: 'Ajukan tidak berlaku', intro: 'Subbag Umum yang memutuskan. Item menjadi Menunggu verifikasi sampai pengajuan disetujui atau ditolak.', label: 'Alasan tidak berlaku', ph: 'mis. Pembayaran tidak memakai dana UP/TUP/GU', confirm: 'Kirim pengajuan', onSubmit: function (v) { return A.ajukanTB(p, it, v); } });
    else if (name === 'a-tetapkan-tb') R({ title: 'Tetapkan tidak berlaku', label: 'Alasan tidak berlaku', confirm: 'Tetapkan', onSubmit: function (v) { return A.tetapkanTB(p, it, v); } });
    else if (name === 'a-terima') C.dlgTerima(p, it, true);
    else if (name === 'a-terima-saja') C.dlgTerima(p, it, false);
    else if (name === 'a-verifikasi' || name === 'a-setuju-tb') { r = name === 'a-verifikasi' ? A.verifikasi(p, it) : A.setujuTB(p, it); C.toast(r.msg, r.ok ? 'ok' : 'bad'); if (r.ok) C.render(); }
    else if (name === 'a-kembalikan') R({ title: 'Kembalikan untuk perbaikan', intro: 'PJ langsung melihat catatan ini pada item.', label: 'Catatan perbaikan', ph: 'mis. Tanda tangan belum lengkap', confirm: 'Kembalikan', cls: 'danger', onSubmit: function (v) { return A.kembalikan(p, it, v); } });
    else if (name === 'a-tolak-tb') R({ title: 'Tolak pengajuan tidak berlaku', intro: 'Dokumen tetap diperlukan dan item kembali ke PJ.', label: 'Catatan', confirm: 'Tolak pengajuan', cls: 'danger', onSubmit: function (v) { return A.tolakTB(p, it, v); } });
    else if (name === 'a-buka') R({ title: 'Buka kembali item', intro: it.status === 'TV' ? 'Verifikasi dibatalkan dan item menjadi Perlu perbaikan.' : 'Item kembali menjadi Belum disampaikan.', label: 'Alasan', confirm: 'Buka kembali', onSubmit: function (v) { return A.bukaKembali(p, it, v); } });
    else if (name === 'a-ganti-pj') C.dlgGantiPJ(p, it);
    else if (name === 'a-koreksi') C.dlgKoreksi(p, it);
    else if (name === 'a-ubah-data') C.dlgUbahData(p, it);
  };
})();
