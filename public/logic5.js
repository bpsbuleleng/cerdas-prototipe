/* logic5.js: pemeriksaan berkas sungguhan, model kompresi, dan rencana gabung PDF */
(function () {
  var C = window.CERDAS, MB = 1048576;
  C.inspectFile = function (file) {
    return new Promise(function (resolve) {
      var m = { name: file.name, size: file.size, pages: null, kind: 'digital', tte: false, enc: null, damaged: null, js: false, notPdf: false, real: true };
      var rd = function (b) { return b.arrayBuffer().then(function (x) { return new TextDecoder('latin1').decode(x); }); };
      var head = file.slice(0, Math.min(file.size, 4 * MB)), tail = file.size > 4 * MB ? file.slice(file.size - MB) : null;
      Promise.all([rd(head), tail ? rd(tail) : Promise.resolve('')]).then(function (pt) {
        var txt = pt[0] + pt[1];
        if (txt.slice(0, 1024).indexOf('%PDF-') < 0) m.notPdf = true;
        else {
          if (/\/Encrypt\b/.test(txt)) m.enc = 'buka';
          if (/\/ByteRange\s*\[/.test(txt)) m.tte = true;
          if (/\/JavaScript\b|\/JS\b/.test(txt)) m.js = true;
          var pg = txt.match(/\/Type\s*\/Page(?![s\w])/g);
          if (pg && pg.length) m.pages = pg.length;
          if (txt.slice(-2048).indexOf('%%EOF') < 0) m.damaged = 'ringan';
          var img = (txt.match(/\/Subtype\s*\/Image/g) || []).length;
          m.kind = (img > 0 && file.size / Math.max(1, m.pages || 1) > 250 * 1024) ? 'pindai' : 'digital';
        }
        var done = function (h) { m.sha = h; m.checks = C.buildChecks(m); resolve(m); };
        if (m.notPdf || file.size > 40 * MB || !(window.crypto && window.crypto.subtle)) return done(C.hex(Math.random, 64));
        file.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); }).then(function (d) {
          done(Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''));
        }).catch(function () { done(C.hex(Math.random, 64)); });
      }).catch(function () { m.notPdf = true; m.checks = C.buildChecks(m); resolve(m); });
    });
  };
  /* rasio kompresi hanya contoh; angka sebenarnya diukur pada uji keterbacaan (CERDAS-PLAN 20.5) */
  C.compressModel = function (m, profil) {
    var f = profil === 'seimbang' ? (m.kind === 'pindai' ? 0.42 : 0.9) : (m.kind === 'pindai' ? 0.93 : 0.97);
    var opt = Math.round(m.size * f), hemat = Math.round((1 - f) * 100);
    return { opt: opt, hemat: hemat, sepadan: hemat >= 10 };
  };
  C.mergePlan = function (ids, opt) {
    var ent = [], bytes = 0, tte = 0, incomplete = false;
    ids.forEach(function (id) {
      var p = C.paket(id);
      p.items.forEach(function (it) {
        var v = C.activeVer(it), e = { p: p, it: it, jenis: '', hal: 0, size: 0 };
        if (it.status !== 'TV' && it.status !== 'TB') incomplete = true;
        if (v && (it.status === 'TV' || (opt.belum && (it.status === 'MV' || it.status === 'PP')))) { e.jenis = 'PDF'; e.hal = v.pages; e.size = C.verSize(v); if (v.tte) tte += 1; }
        else if (it.status === 'TB') { if (!opt.ket) return; e.jenis = 'KET-TB'; e.hal = 1; }
        else if (!it.wajibPdf && it.status !== 'BD') { if (!opt.ket) return; e.jenis = 'KET-FISIK'; e.hal = 1; }
        else { if (!(opt.belum && opt.ket)) return; e.jenis = 'KET-BELUM'; e.hal = 1; }
        ent.push(e);
      });
    });
    var front = opt.sampul ? 1 + Math.max(1, Math.ceil(ent.length / 24)) : 0, page = front + 1;
    ent.forEach(function (e) { e.start = page; page += e.hal; bytes += e.size; });
    return { ent: ent, front: front, total: page - 1, size: bytes + (opt.sampul ? 90 * 1024 : 0), tte: tte, incomplete: incomplete, paket: ids.length };
  };
})();
