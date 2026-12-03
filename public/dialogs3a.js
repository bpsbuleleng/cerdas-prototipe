/* dialogs3a.js: pengendali dialog Gabung PDF dan dialog Cetak checklist */
(function () {
  var C = window.CERDAS, E = C.esc, G = C.gb;
  C.dlgGabung = function (ids) {
    var bad = ids.filter(function (id) { return !C.can('gabung', C.paket(id)); });
    if (bad.length) { C.toast('Anda tidak berhak menggabungkan salah satu paket yang dipilih.', 'bad'); return; }
    var o = { sampul: true, bookmark: true, ket: true, belum: true }, stage = 'opsi', hasil = null;
    var d = C.dlg({ title: ids.length > 1 ? 'Gabung PDF ' + ids.length + ' paket' : 'Gabung PDF satu paket', cls: 'xl', body: '', foot: '<span></span>', sticky: true });
    var body = d.q('.db'), foot = d.q('.df');
    function draw() {
      var pl = C.mergePlan(ids, o);
      if (stage === 'opsi') {
        body.innerHTML = G.opsi(ids, o, pl);
        foot.innerHTML = '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-g="mulai"' + (pl.ent.length ? '' : ' disabled') + '>' + C.ic('files', 'sm') + 'Buat berkas gabungan</button>';
      } else if (stage === 'proses') {
        body.innerHTML = G.proses(); foot.innerHTML = '<button class="btn" data-dlg="close">Tutup</button>';
      } else {
        body.innerHTML = G.selesai(ids, hasil);
        foot.innerHTML = '<button class="btn" data-dlg="close">Tutup</button><button class="btn primary" data-g="unduh">' + C.ic('download', 'sm') + 'Unduh (simulasi)</button>';
      }
    }
    d.el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-o'); if (k) { o[k] = e.target.checked; draw(); } });
    d.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-g]');
      if (!t) return;
      if (t.getAttribute('data-g') === 'unduh') { C.toast('Pada prototipe berkas tidak dibuat. Aplikasi sebenarnya mengunduh PDF hasil gabungan.'); return; }
      var pl = C.mergePlan(ids, o), steps = ['Membaca berkas versi aktif', 'Membuat sampul dan manifes', 'Menyalin halaman dan menyusun bookmark', 'Menyimpan hasil sementara'], n = 0;
      stage = 'proses'; draw();
      var tm = setInterval(function () {
        n += 1;
        var bar = d.q('#g-bar'), st = d.q('#g-st');
        if (!bar) { clearInterval(tm); return; }
        bar.style.width = (n * 25) + '%'; bar.parentNode.setAttribute('aria-valuenow', n * 25); st.textContent = steps[Math.min(n - 1, 3)] + '...';
        if (n >= 4) { clearInterval(tm); hasil = { total: pl.total, size: pl.size, sha: C.hex(Math.random, 64) }; stage = 'selesai'; draw(); }
      }, 420);
    });
    draw();
  };
  C.dlgCetak = function (p) {
    var tpl = C.tplById(p.tplId);
    var rows = p.items.map(function (it) {
      return '<tr><td style="width:36px">' + it.urut + '</td><td>' + E(it.nama) + '</td><td style="width:130px">' + E(it.peran ? C.PERAN[it.peran] : 'PJ utama') + '</td><td style="width:70px;text-align:center">' + (it.status === 'TV' ? '&#10003;' : it.status === 'TB' ? 'N/A' : '&#9744;') + '</td></tr>';
    }).join('');
    var d = C.dlg({ title: 'Lembar checklist untuk dicetak', cls: 'wide', body: '<div class="sheet"><table class="sh-meta"><tr><td>Kode SAKTI</td><td>: ' + E(C.kodeLengkap ? C.kodeLengkap(p) : p.akun) + '</td></tr><tr><td>Kegiatan</td><td>: ' + E(p.keg || '') + '</td></tr><tr><td>Akun</td><td>: ' + p.akun + ' - ' + E(tpl.akun) +
      '</td></tr><tr><td>Uraian Akun</td><td>: ' + E(tpl.nama) + '</td></tr><tr><td>Kode paket</td><td>: ' + E(p.kode) + '</td></tr></table><table class="sh-tbl"><thead><tr><th>NO.</th><th>KELENGKAPAN</th><th>PJ</th><th>CEKLIST</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="hint no-print" style="margin-top:12px">Format meniru lembar ceklis pada xlsx agar dapat ditempel pada berkas fisik. Status terverifikasi tercetak sebagai centang.</p>',
      foot: '<button class="btn" data-dlg="close">Tutup</button><button class="btn primary" data-pr="1">' + C.ic('printer', 'sm') + 'Cetak</button>' });
    d.el.addEventListener('click', function (e) { if (e.target.closest('[data-pr]')) window.print(); });
  };
})();
