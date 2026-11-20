/* dialogs2b.js: pengendali dialog unggah (alur langkah, pemeriksaan berkas, penyimpanan) */
(function () {
  var C = window.CERDAS, E = C.esc, U = C.up;
  C.dlgUnggah = function (p, it) {
    var u = { stage: it.wajibPdf ? 'pilih' : 'serah', m: null, profil: 'tidak', ok2: false };
    var title = it.wajibPdf ? (it.status === 'PP' ? 'Unggah versi baru dan serahkan ulang' : 'Unggah dokumen dan serahkan') : 'Serahkan dokumen fisik';
    var d = C.dlg({ title: title, cls: 'wide', body: '', foot: '<span></span>', sticky: true });
    var body = d.q('.db'), foot = d.q('.df');
    function draw() {
      var b, f;
      if (u.stage === 'pilih') { b = U.pilih(); f = '<button class="btn" data-dlg="close">Batal</button>'; }
      else if (u.stage === 'periksa') { b = '<p class="muted">Memeriksa berkas...</p>'; f = '<button class="btn" data-dlg="close">Batal</button>'; }
      else if (u.stage === 'ringkas') {
        b = U.ringkas(u.m);
        f = '<button class="btn" data-u="back">Pilih berkas lain</button>' + (u.m.ok ? '<button class="btn primary" data-u="next">Lanjut</button>' : '');
      } else if (u.stage === 'kompres') {
        b = U.kompres(u, p, it);
        f = '<button class="btn" data-u="back">Kembali</button><button class="btn primary" data-u="next"' + (u.profil !== 'tidak' && !u.ok2 ? ' disabled' : '') + '>Lanjut</button>';
      } else { b = U.serah(u, p, it); f = '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-u="simpan">Simpan dan serahkan</button>'; }
      body.innerHTML = b; foot.innerHTML = f;
      var drop = body.querySelector('#u-drop');
      if (drop) {
        ['dragover', 'dragenter'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
        ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
        drop.addEventListener('drop', function (e) { if (e.dataTransfer.files && e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); });
      }
    }
    function pick(file) {
      u.stage = 'periksa'; draw();
      C.inspectFile(file).then(function (m) { u.m = m; u.stage = 'ringkas'; u.profil = 'tidak'; u.ok2 = false; draw(); });
    }
    d.el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'u-file' && t.files && t.files[0]) pick(t.files[0]);
      else if (t.name === 'profil') { u.profil = t.value; u.ok2 = false; draw(); }
      else if (t.id === 'u-ok2') { u.ok2 = t.checked; var nx = foot.querySelector('[data-u="next"]'); if (nx) nx.disabled = !u.ok2; }
    });
    d.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-u]');
      if (!t) return;
      var a = t.getAttribute('data-u');
      if (a === 'browse') body.querySelector('#u-file').click();
      else if (a === 'sample') { u.m = C.inspectSample(C.SAMPLES.filter(function (s) { return s.id === t.getAttribute('data-id'); })[0]); u.stage = 'ringkas'; u.profil = 'tidak'; u.ok2 = false; draw(); }
      else if (a === 'back') { u.stage = u.stage === 'kompres' ? 'ringkas' : 'pilih'; draw(); }
      else if (a === 'next') {
        if (u.stage === 'ringkas') u.stage = (u.m.tte ? 'serah' : 'kompres');
        else if (u.stage === 'kompres') u.stage = 'serah';
        draw();
      } else if (a === 'simpan') {
        var tgl = body.querySelector('#u-tg').value, er = body.querySelector('#u-er');
        var meta = null;
        if (u.m) {
          var R = u.profil === 'tidak' ? null : C.compressModel(u.m, u.profil);
          meta = { name: u.m.name, size: u.m.size, pages: u.m.pages || 1, kind: u.m.kind, tte: u.m.tte, sha: u.m.sha, dipakai: R ? 'OPTIMASI' : 'ASLI', opt: R ? R.opt : null };
        }
        var lg = body.querySelector('#u-lg');
        var r = C.act.unggah(p, it, { meta: meta, nomor: body.querySelector('#u-no').value.trim(), tglSerah: tgl, catatan: body.querySelector('#u-ct').value.trim(), langsung: !!(lg && lg.checked) });
        if (!r.ok) { er.hidden = false; er.textContent = r.msg; return; }
        d.close(); C.toast(r.msg, 'ok'); C.render();
      }
    });
    draw();
  };
})();
