/* xlsx.js: penulis berkas Excel (.xlsx) sederhana tanpa pustaka luar (zip tanpa kompresi, teks inline, judul kolom tebal) dan
   rekap CERDAS: Rekap Paket (struktur level 1-6 untuk SAKTI), Rekap Item, Rekap per Akun, dan Struktur Anggaran. */
(function () {
  var C = window.CERDAS;
  var CRC = (function () {
    var t = [], c, n, k;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  var enc = new TextEncoder();
  /* zip: metode simpan (0), nama UTF-8 */
  function zip(files) {
    var parts = [], central = [], off = 0, d = new Date();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var size = central.reduce(function (s, x) { return s + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function x(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function col(i) { var s = ''; i += 1; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sheetXml(sh) {
    var rows = sh.rows, w = sh.widths || [];
    var cols = rows[0].map(function (h, i) {
      var len = w[i] || Math.min(60, Math.max(8, rows.reduce(function (m, r) { return Math.max(m, String(r[i] == null ? '' : r[i]).length); }, 0) + 2));
      return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + len + '" customWidth="1"/>';
    }).join('');
    var body = rows.map(function (r, ri) {
      return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
        var ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : '';
        if (v == null || v === '') return '<c r="' + ref + '"' + st + '/>';
        if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + (ri === 0 ? st : (sh.rupiah && sh.rupiah.indexOf(ci) >= 0 ? ' s="2"' : '')) + '><v>' + v + '</v></c>';
        return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      '<cols>' + cols + '</cols><sheetData>' + body + '</sheetData><autoFilter ref="A1:' + col(rows[0].length - 1) + rows.length + '"/></worksheet>';
  }
  C.xlsx = function (name, sheets) {
    var R = 'http://schemas.openxmlformats.org/', files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="' + R + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + R + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + R + 'spreadsheetml/2006/main" xmlns:r="' + R + 'officeDocument/2006/relationships"><sheets>' +
        sheets.map(function (s, i) { return '<sheet name="' + x(s.name.slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' +
        '<definedNames>' + sheets.map(function (s, i) { return '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + x(s.name.slice(0, 31)) + '\'!$A$1:$' + col(s.rows[0].length - 1) + '$' + s.rows.length + '</definedName>'; }).join('') + '</definedNames></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + R + 'package/2006/relationships">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + R + 'spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0"/></numFmts>' +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF005596"/><bgColor indexed="64"/></patternFill></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) }); });
    var blob = zip(files), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    return blob;
  };

  /* rekap CERDAS. pakets: daftar paket (bawaan: semua yang terlihat pengguna) */
  var ST_PAKET = { BERJALAN: 'Berjalan', SELESAI: 'Selesai', DIBATALKAN: 'Dibatalkan' };
  C.rekapSheets = function (pakets) {
    var L = C.LEVEL, sp = [['No', 'Kode paket', 'Kode SAKTI lengkap'].concat(L.map(function (l, i) { return 'L' + (i + 1) + ' ' + l.n; }), L.map(function (l, i) { return 'Uraian L' + (i + 1); }),
      ['L6 Akun', 'Nama akun', 'Varian template', 'Kegiatan', 'Uraian', 'Tim', 'PJ utama', 'Tanggal transaksi', 'Nilai (Rp)', 'Status paket', 'Item berlaku', 'Terverifikasi', 'Kelengkapan (%)', 'Terlambat tenggat', 'PDF gabungan', 'Lokasi arsip', 'Diarsipkan'])];
    var si = [['Kode paket', 'Kode SAKTI lengkap', 'Akun', 'No', 'Dokumen', 'Peran', 'PJ', 'Status', 'TGL DISERAHKAN KE UMUM', 'TGL DITERIMA', 'Diverifikasi', 'Tenggat', 'Catatan perbaikan']];
    var akun = {};
    pakets.forEach(function (p, n) {
      var t = C.tplById(p.tplId), c = C.count(p.items), telat = 0;
      p.items.forEach(function (it) {
        var tg = C.tenggat(p, it);
        if (tg && tg.lewat) telat += 1;
        si.push([p.kode, C.kodeLengkap(p), p.akun, it.urut, it.nama, it.peran ? C.PERAN[it.peran] : 'PJ utama', C.nama(it.pj), C.STATUS[it.status].short, it.tglSerah || '', it.tglTerima || '',
          it.diverifPada ? C.iso(new Date(it.diverifPada)) : '', tg ? C.tenggatTeks(tg) : '', it.status === 'PP' ? it.catatanVerif : '']);
      });
      sp.push([n + 1, p.kode, C.kodeLengkap(p)].concat(L.map(function (l, i) { return C.angKode(p, i); }), L.map(function (l, i) { return C.angUraian(p, i); }),
        [p.akun, t.akun, t.varian, p.keg, p.uraian || '', C.timShort(C.timById(p.tim).nama), C.nama(p.pjUtama), p.tanggal, p.nilai || 0, ST_PAKET[p.status], c.berlaku, c.TV, c.pct, telat,
          p.pdfGabungan ? p.pdfGabungan.nama : '', p.arsip ? p.arsip.lokasi : '', p.arsip ? C.iso(new Date(p.arsip.waktu)) : '']));
      var a = akun[p.akun] || (akun[p.akun] = { nama: t.akun, n: 0, sel: 0, ars: 0, nilai: 0, pct: 0, pdf: 0 });
      a.n += 1; a.nilai += p.nilai || 0; a.pct += c.pct;
      if (p.status === 'SELESAI') a.sel += 1;
      if (p.arsip) a.ars += 1;
      if (p.pdfGabungan) a.pdf += 1;
    });
    var sa = [['Kode akun (L6)', 'Nama akun', 'Jumlah paket', 'Selesai', 'Diarsipkan', 'PDF gabungan', 'Total nilai (Rp)', 'Kelengkapan rata-rata (%)']];
    Object.keys(akun).sort().forEach(function (k) { var a = akun[k]; sa.push([k, a.nama, a.n, a.sel, a.ars, a.pdf, a.nilai, Math.round(a.pct / a.n)]); });
    var sx = [['Level', 'Nama level', 'Kode', 'Uraian', 'Kode lengkap']];
    (function jalan(parent, lv) {
      C.angChildren(parent, lv).forEach(function (nd) { sx.push([lv, L[lv - 1].n, nd.kode, nd.uraian, C.angKodePenuh(nd)]); if (lv < 5) jalan(nd.id, lv + 1); });
    })(null, 1);
    var iNilai = sp[0].indexOf('Nilai (Rp)');
    return [{ name: 'Rekap Paket', rows: sp, rupiah: [iNilai] }, { name: 'Rekap Item', rows: si }, { name: 'Rekap per Akun', rows: sa, rupiah: [6] }, { name: 'Struktur Anggaran', rows: sx }];
  };
  C.rekapXlsx = function (pakets, label) {
    if (!pakets.length) { C.toast('Tidak ada paket untuk direkap.', 'bad'); return; }
    var nm = 'CERDAS-rekap-' + (label ? label + '-' : '') + C.todayISO() + '.xlsx';
    C.xlsx(nm, C.rekapSheets(pakets));
    C.toast('Rekap Excel dibuat: ' + nm + ' (' + pakets.length + ' paket).', 'ok');
  };
  C.A['rekap-xlsx'] = function (el) {
    var k = el.getAttribute('data-k'), v = el.getAttribute('data-v'), hal = C.state.route && C.state.route.name;
    var L = (k === 'paket' ? C.V.paketRows() : C.visiblePaket()).slice().sort(function (a, b) { return a.kode < b.kode ? -1 : 1; }); /* daftar Paket SPJ: mengikuti filter dan pencariannya */
    if (hal === 'laporan' || hal === 'arsip') L = L.filter(function (p) { return C.spjLolos(hal, p); });
    var tersaring = k === 'filter' || (k === 'paket' && L.length < C.visiblePaket().length) || (k === 'semua' && C.spjSel('laporan').length > 0);
    if (k === 'akun') { L = L.filter(function (p) { return p.akun === v && p.status === 'SELESAI'; }); return C.rekapXlsx(L, 'arsip-akun-' + v); }
    if (k === 'arsip') { L = L.filter(function (p) { return p.status === 'SELESAI'; }); return C.rekapXlsx(L, 'arsip'); }
    if (k === 'filter') L = L.filter(function (p) { return C.matchPaket(p, C.filters); });
    C.rekapXlsx(L, tersaring ? 'tersaring' : '');
  };
})();
