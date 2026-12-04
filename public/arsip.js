/* arsip.js: PDF gabungan per paket (diunggah Subbag Umum, simulasi) dan Arsip per Akun: paket selesai dikelompokkan menurut
   akun (level 6) lalu diarsipkan dengan lokasi ordner atau boks (permintaan pengguna 23 Nov 2026). */
(function () {
  var C = window.CERDAS, E = C.esc, V = C.V, A = C.act;
  function me() { return C.session.userId; }
  function fail(m) { return { ok: false, msg: m }; }
  function ok(m) { return { ok: true, msg: m }; }
  function plog(p, jenis, catatan) { if (!p.log) p.log = []; p.log.push({ t: Date.now(), jenis: jenis, oleh: me(), catatan: catatan || '' }); }
  C.JENIS_EVENT.PDF_GABUNGAN = 'Mengunggah PDF gabungan'; C.JENIS_EVENT.PAKET_ARSIP = 'Paket diarsipkan'; C.JENIS_EVENT.BATAL_ARSIP = 'Arsip dibatalkan';
  C.JENIS_EVENT.UBAH_PAKET = 'Data paket diubah';
  /* tanda merek tiga warna (biru, hijau, oranye) bernuansa BPS; bukan logo resmi */
  C.brandMark = function () {
    return '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect x="2" y="2" width="13" height="13" rx="2" fill="#0093DD"/><rect x="17" y="2" width="13" height="13" rx="2" fill="#6AB42D"/><rect x="2" y="17" width="13" height="13" rx="2" fill="#F39200"/><rect x="17" y="17" width="13" height="13" rx="2" fill="#fff" fill-opacity=".9"/><path d="m20 23.5 2.6 2.6L28 20.5" fill="none" stroke="#005596" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  A.pdfGabungan = function (p, m) {
    if (!C.can('pdf_gabungan', p)) return fail('PDF gabungan diunggah oleh Subbag Umum.');
    if (!m || !m.name) return fail('Pilih berkas PDF lebih dulu.');
    if (m.notPdf) return fail('Berkas ini bukan PDF.');
    var lama = p.pdfGabungan;
    p.pdfGabungan = { nama: m.name, size: m.size, oleh: me(), waktu: Date.now() };
    plog(p, 'PDF_GABUNGAN', m.name + ', ' + C.fmtSize(m.size) + (lama ? ' (mengganti ' + lama.nama + ')' : ''));
    return ok('PDF gabungan disimpan untuk ' + p.kode + '.');
  };
  A.arsipkan = function (p, lokasi) {
    if (!C.can('arsipkan', p)) return fail('Hanya paket selesai yang dapat diarsipkan Subbag Umum.');
    if (!lokasi || !lokasi.trim()) return fail('Lokasi arsip wajib diisi.');
    p.arsip = { lokasi: lokasi.trim(), oleh: me(), waktu: Date.now() };
    plog(p, 'PAKET_ARSIP', p.arsip.lokasi);
    return ok(p.kode + ' diarsipkan di ' + p.arsip.lokasi + '.');
  };
  A.batalArsip = function (p, alasan) {
    if (!C.can('batal_arsip', p)) return fail('Hanya Subbag Umum yang dapat membatalkan arsip.');
    if (!alasan || !alasan.trim()) return fail('Alasan wajib diisi.');
    plog(p, 'BATAL_ARSIP', alasan.trim() + ' (lokasi sebelumnya ' + p.arsip.lokasi + ')');
    p.arsip = null;
    return ok('Arsip ' + p.kode + ' dibatalkan.');
  };

  C.dlgPdfGab = function (p) {
    var m = null, d = C.dlg({ title: 'PDF gabungan ' + p.kode, cls: 'wide', body: '', foot: '<span></span>' });
    var body = d.q('.db'), foot = d.q('.df');
    function draw() {
      body.innerHTML = '<p class="muted" style="margin-bottom:12px">PJ menyerahkan dokumen fisik. Subbag Umum memindai dan menggabungkan semua dokumen paket ini menjadi satu PDF, lalu mengunggahnya di sini sebagai arsip digital.</p>' +
        (p.pdfGabungan ? '<div class="note info" style="margin-bottom:12px">Sekarang: <b class="mono">' + E(p.pdfGabungan.nama) + '</b> (' + C.fmtSize(p.pdfGabungan.size) + ', ' + E(C.nama(p.pdfGabungan.oleh)) + ', ' + C.fmtTime(p.pdfGabungan.waktu) + '). Unggahan baru menggantikannya.</div>' : '') +
        '<div class="drop"><p>' + C.ic('upload', 'lg') + '</p><p style="margin-top:8px"><button type="button" class="btn" data-pg="pilih">Pilih berkas PDF</button> <button type="button" class="btn" data-pg="contoh">Pakai contoh berkas</button>' +
        '<input type="file" id="pg-file" accept="application/pdf,.pdf" hidden></p><p class="hint" style="margin-top:8px">Prototipe hanya mencatat nama dan ukuran berkas. Berkas tidak dikirim ke mana pun.</p></div>' +
        (m ? '<div class="note ' + (m.notPdf ? '' : 'info') + '" style="margin-top:12px">' + (m.notPdf ? 'Ditolak: ' + E(m.name) + ' bukan PDF.' : 'Siap disimpan: <b class="mono">' + E(m.name) + '</b> &middot; ' + C.fmtSize(m.size) + (m.pages ? ' &middot; ' + m.pages + ' halaman' : '')) + '</div>' : '') +
        '<div class="err" id="pg-e" hidden></div>';
      foot.innerHTML = '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-pg="simpan"' + (m && !m.notPdf ? '' : ' disabled') + '>Simpan PDF gabungan</button>';
    }
    d.el.addEventListener('change', function (e) {
      if (e.target.id === 'pg-file' && e.target.files && e.target.files[0]) {
        C.inspectFile(e.target.files[0]).then(function (x) { m = x; draw(); });
      }
    });
    d.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pg]');
      if (!t) return;
      var k = t.getAttribute('data-pg');
      if (k === 'pilih') body.querySelector('#pg-file').click();
      else if (k === 'contoh') { m = { name: 'CERDAS_' + p.kode + '_gabungan.pdf', size: Math.round((2 + p.items.length * 0.35) * 1048576), pages: p.items.length * 2 + 1 }; draw(); }
      else if (k === 'simpan') {
        var r = A.pdfGabungan(p, m);
        if (!r.ok) { var er = body.querySelector('#pg-e'); er.hidden = false; er.textContent = r.msg; return; }
        d.close(); C.toast(r.msg, 'ok'); C.render();
      }
    });
    draw();
  };
  C.dlgArsip = function (p) {
    var saran = 'Ordner ' + p.akun + ' / ' + C.YEAR;
    var d = C.dlg({ title: 'Arsipkan ' + p.kode, body: '<p class="muted" style="margin-bottom:12px">Paket diarsipkan per akun <b class="mono">' + E(p.akun) + '</b>. Catat di mana berkas fisiknya disimpan.</p>' +
      (p.pdfGabungan ? '' : '<div class="note warn" style="margin-bottom:12px">PDF gabungan belum diunggah. Paket tetap dapat diarsipkan.</div>') +
      '<div class="field" style="margin:0"><label class="lbl" for="ar-lok">Lokasi arsip (ordner, boks, atau rak)' + C.MK_WAJIB + '</label><input class="inp" id="ar-lok" value="' + E(saran) + '" autofocus><div class="hint">Saran otomatis memakai kode akun dan tahun. Ubah bila perlu.</div><div class="err" id="ar-e" hidden></div></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">' + C.ic('archive', 'sm') + 'Arsipkan</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = A.arsipkan(p, d.q('#ar-lok').value);
      if (!r.ok) { var er = d.q('#ar-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };
  function ref(el) { return C.paket(el.getAttribute('data-p')); }
  C.A['pdf-gab'] = function (el) { var p = ref(el); if (p) C.dlgPdfGab(p); };
  C.A.arsipkan = function (el) { var p = ref(el); if (p) C.dlgArsip(p); };
  C.A['batal-arsip'] = function (el) {
    var p = ref(el);
    if (p) C.reasonDialog({ title: 'Batalkan arsip ' + p.kode, label: 'Alasan', confirm: 'Batalkan arsip', cls: 'danger', onSubmit: function (v) { return A.batalArsip(p, v); } });
  };
  C.A['arsip-f'] = function (el) { C.state.arsipF = C.togel(C.state.arsipF, el.getAttribute('data-val')); C.render(); };
  C.I.aq = function (t) { C.state.arsipQ = t.value; C.render(); };

  V.arsip = function () {
    var f = C.state.arsipF, q = (C.state.arsipQ || '').toLowerCase().trim(), umum = C.role() === 'UMUM';
    var selesai = C.visiblePaket().filter(function (p) { return p.status === 'SELESAI'; });
    var semua = selesai.filter(function (p) { return C.spjLolos('arsip', p); });
    /* dua kelompok saringan: keadaan arsip (belum/sudah) dan PDF gabungan */
    var keadaan = f.filter(function (x) { return x !== 'tanpa-pdf'; });
    var list = semua.filter(function (p) {
      if (!C.cocok(keadaan, p.arsip ? 'sudah' : 'belum')) return false;
      if (f.indexOf('tanpa-pdf') >= 0 && p.pdfGabungan) return false;
      if (q && (p.kode + ' ' + p.keg + ' ' + p.akun + ' ' + C.tplById(p.tplId).akun + ' ' + C.kodeLengkap(p) + ' ' + (p.arsip ? p.arsip.lokasi : '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var g = {};
    list.forEach(function (p) { (g[p.akun] = g[p.akun] || []).push(p); });
    var nA = semua.filter(function (p) { return p.arsip; }).length, nP = semua.filter(function (p) { return p.pdfGabungan; }).length;
    var kpi = '<div class="kpis k4">' + C.kpi({ label: 'Paket selesai', ic: 'check', v: semua.length, sub: 'siap diarsipkan per akun' }) + C.kpi({ label: 'Sudah diarsipkan', ic: 'archive', v: nA, sub: (semua.length - nA) + ' belum' }) +
      C.kpi({ label: 'PDF gabungan', ic: 'files', v: nP, sub: (semua.length - nP) + ' belum diunggah' }) + C.kpi({ label: 'Akun', ic: 'table', v: Object.keys(g).length, sub: 'kelompok arsip' }) + '</div>';
    var grup = Object.keys(g).sort().map(function (k) {
      var ps = g[k].sort(function (a, b) { return a.kode < b.kode ? -1 : 1; }), tpl = C.tplById(ps[0].tplId), nil = ps.reduce(function (s, p) { return s + (p.nilai || 0); }, 0), ar = ps.filter(function (p) { return p.arsip; }).length;
      var rows = ps.map(function (p) {
        var aksi = '';
        if (C.can('pdf_gabungan', p)) aksi += '<button class="btn sm" data-action="pdf-gab" data-p="' + p.id + '">' + (p.pdfGabungan ? 'Ganti PDF' : 'Unggah PDF') + '</button>';
        if (C.can('arsipkan', p)) aksi += '<button class="btn sm primary" data-action="arsipkan" data-p="' + p.id + '">Arsipkan</button>';
        if (C.can('batal_arsip', p)) aksi += '<button class="btn sm" data-action="batal-arsip" data-p="' + p.id + '">Batalkan arsip</button>';
        return '<tr><td data-l="Kode paket"><a class="mono" href="#/paket/' + p.id + '">' + E(p.kode) + '</a><div class="xs muted">' + E(p.keg) + '</div></td><td data-l="Kode SAKTI" class="mono xs">' + E(C.kodeLengkap(p)) + '</td>' +
          '<td data-l="Nilai" class="num">' + C.rupiah(p.nilai || 0) + '</td><td data-l="Selesai" class="nowrap">' + (p.selesaiPada ? C.fmtDate(C.iso(new Date(p.selesaiPada))) : '-') + '</td>' +
          '<td data-l="PDF gabungan">' + (p.pdfGabungan ? '<span class="tag ok">' + C.ic('tick') + 'Ada</span>' : '<span class="tag warn">Belum</span>') + '</td>' +
          '<td data-l="Arsip">' + (p.arsip ? '<b>' + E(p.arsip.lokasi) + '</b><div class="xs muted">' + E(C.nama(p.arsip.oleh)) + ', ' + C.fmtDate(C.iso(new Date(p.arsip.waktu))) + '</div>' : '<span class="muted">belum</span>') + '</td>' +
          (umum ? '<td data-l="Aksi"><div class="row wrap">' + (aksi || '-') + '</div></td>' : '') + '</tr>';
      }).join('');
      return '<details class="panel arsip-g" open><summary class="panel-h"><span><b class="mono">' + E(k) + '</b> ' + E(tpl.akun) + ' <span class="muted sm">&middot; ' + ps.length + ' paket &middot; ' + ar + ' diarsipkan &middot; ' + C.rupiah(nil) + '</span></span>' +
        '<button class="btn sm" data-action="rekap-xlsx" data-k="akun" data-v="' + E(k) + '">' + C.ic('download', 'sm') + 'Rekap akun (Excel)</button></summary><div class="tblwrap" style="border:0;border-radius:0"><table class="tbl rt" data-tkey="ak-' + E(k) + '"><thead><tr><th>Kode paket</th><th>Kode SAKTI</th><th class="num">Nilai</th><th>Selesai</th><th>PDF gabungan</th><th>Arsip</th>' + (umum ? '<th class="nosort">Aksi</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div></details>';
    }).join('');
    return '<div class="page-h"><div><h2>Arsip per Akun</h2><p class="sub">Muara paket SPJ: paket yang selesai dikelompokkan menurut akun, diberi PDF gabungan, lalu diarsipkan dengan lokasi berkas fisiknya.</p></div>' +
      '<button class="btn" data-action="rekap-xlsx" data-k="arsip">' + C.ic('download', 'sm') + 'Rekap arsip (Excel)</button></div>' + V.fpanel('arsip', selesai, { tanpa: ['pstatus', 'pdf', 'arsip', 'progres', 'telat'] }) + kpi +
      '<div class="row wrap between" style="margin-bottom:12px">' + V.chips(f, [['semua', 'Semua'], ['belum', 'Belum diarsipkan'], ['sudah', 'Sudah diarsipkan'], ['tanpa-pdf', 'Tanpa PDF gabungan', true]], 'arsip-f').replace('margin-bottom:12px', 'margin:0') +
      '<div class="field" style="margin:0;min-width:260px;flex:0 1 360px"><label class="sr-only" for="aq">Cari arsip</label><input class="inp" id="aq" type="search" placeholder="Cari kode, kegiatan, akun, atau lokasi" value="' + E(C.state.arsipQ || '') + '" data-input="aq"></div></div>' +
      (grup ? '<div class="stack g16">' + grup + '</div>' : C.empty('archive', selesai.length ? 'Tidak ada yang cocok' : 'Belum ada paket selesai', selesai.length ? 'Ubah pilihan, penyaring, atau kata kunci.' : 'Paket muncul di sini setelah ditandai selesai.'));
  };

  /* paket contoh yang selesai: sebagian sudah punya PDF gabungan dan arsip supaya halaman Arsip tidak kosong */
  function isiArsip() {
    var n = 0;
    (C.db ? C.db.paket : []).forEach(function (p) {
      if (p.status !== 'SELESAI' || p.pdfGabungan) return;
      n += 1;
      var t = p.selesaiPada || p.dibuat;
      if (n <= 3) p.pdfGabungan = { nama: 'CERDAS_' + p.kode + '_gabungan.pdf', size: Math.round((2 + p.items.length * 0.35) * 1048576), oleh: C.pejabat.UMUM, waktu: t + 3600000 };
      if (n <= 2) p.arsip = { lokasi: 'Ordner ' + p.akun + ' / ' + C.YEAR, oleh: C.pejabat.UMUM, waktu: t + 7200000 };
    });
  }
  var seed0 = C.seedAll;
  C.seedAll = function () { seed0.apply(this, arguments); isiArsip(); };
  isiArsip();
})();
