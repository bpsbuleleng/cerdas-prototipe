/* dialogs.js: infrastruktur dialog (fokus terkunci, Esc), dialog alasan, terima, dan ganti PJ */
(function () {
  var C = window.CERDAS, E = C.esc;
  var FOC = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  C.dlg = function (o) {
    var prev = document.activeElement, ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = '<div class="dialog ' + (o.cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="dlg-t" tabindex="-1"><div class="dh"><h3 id="dlg-t" style="font-size:18px;line-height:26px">' + E(o.title) +
      '</h3><button class="btn ghost icon sm" data-dlg="close" aria-label="Tutup dialog">' + C.ic('x') + '</button></div><div class="db">' + o.body + '</div>' + (o.foot ? '<div class="df">' + o.foot + '</div>' : '') + '</div>';
    document.body.appendChild(ov);
    var d = { el: ov, q: function (s) { return ov.querySelector(s); } };
    d.close = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); if (prev && prev.focus) { try { prev.focus(); } catch (e) { /* abaikan */ } } if (o.onClose) o.onClose(); };
    ov.addEventListener('mousedown', function (e) { if (e.target === ov && !o.sticky) d.close(); });
    ov.addEventListener('click', function (e) { if (e.target.closest('[data-dlg="close"]')) d.close(); });
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); d.close(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(ov.querySelectorAll(FOC)).filter(function (x) { return x.offsetParent !== null && !x.closest('[aria-hidden="true"]'); });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    setTimeout(function () { var f = ov.querySelector('[autofocus]') || ov.querySelector('input:not([type=hidden]),textarea,select') || ov.querySelector('.dialog'); if (f) f.focus(); }, 0);
    if (o.onMount) o.onMount(d);
    return d;
  };
  C.reasonDialog = function (o) {
    var d = C.dlg({ title: o.title, body: (o.intro ? '<p class="muted" style="margin-bottom:12px">' + o.intro + '</p>' : '') + '<div class="field" style="margin:0"><label class="lbl" for="rs-t">' + E(o.label) +
      (o.req === false ? ' <span class="mk-opsi">opsional</span>' : ' <span class="mk-wajib">wajib</span>') + '</label><textarea class="txa" id="rs-t" rows="3" autofocus placeholder="' + E(o.ph || '') + '"></textarea><div class="err" id="rs-e" hidden></div></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn ' + (o.cls || 'primary') + '" data-dlg="ok">' + E(o.confirm) + '</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = o.onSubmit(d.q('#rs-t').value);
      if (!r.ok) { var er = d.q('#rs-e'); er.hidden = false; er.textContent = r.msg; d.q('#rs-t').classList.add('invalid'); return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
    return d;
  };
  C.dlgTerima = function (p, it, verif) {
    var d = C.dlg({ title: verif ? 'Terima dan verifikasi dokumen' : 'Terima dokumen', body: '<p class="muted" style="margin-bottom:12px"><b>' + E(C.short(it.nama)) + '</b><br>Diserahkan ke Umum: <b>' + C.fmtDate(it.tglSerah) + '</b> oleh ' + E(C.nama(it.serahOleh)) + '.</p>' +
      '<div class="field" style="margin:0"><label class="lbl" for="tt-d">TGL DITERIMA</label><input class="inp" id="tt-d" type="date" value="' + C.todayISO() + '" min="' + it.tglSerah + '" max="' + C.todayISO() + '" autofocus>' +
      '<div class="hint">Tidak boleh lebih awal dari TGL DISERAHKAN dan tidak boleh tanggal mendatang.</div><div class="err" id="tt-e" hidden></div></div>' + (verif ? '<p class="hint" style="margin-top:12px">Verifikasi hanya berhasil bila Anda bukan pengunggah dokumen ini.</p>' : ''),
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">' + (verif ? 'Terima dan verifikasi' : 'Terima') + '</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = C.act.terima(p, it, d.q('#tt-d').value, verif);
      if (!r.ok) { var er = d.q('#tt-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };
  C.dlgGantiPJ = function (p, it) {
    var d = C.dlg({ title: 'Ganti PJ item', body: '<p class="muted" style="margin-bottom:12px"><b>' + E(C.short(it.nama)) + '</b><br>PJ sekarang: ' + E(C.nama(it.pj)) + '</p>' +
      '<div class="field"><label class="lbl" for="gp-u">PJ baru</label><select class="sel" id="gp-u" autofocus><option value="">Pilih PJ</option>' + C.userOptions('', function (u) { return u.id !== it.pj; }) + '</select></div>' +
      '<div class="field" style="margin:0"><label class="lbl" for="gp-a">Alasan <span class="mk-opsi">opsional</span></label><input class="inp" id="gp-a"><div class="err" id="gp-e" hidden></div></div>',
      foot: '<button class="btn" data-dlg="close">Batal</button><button class="btn primary" data-dlg="ok">Ganti PJ</button>' });
    d.el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dlg="ok"]')) return;
      var r = C.act.gantiPJ(p, it, d.q('#gp-u').value, d.q('#gp-a').value);
      if (!r.ok) { var er = d.q('#gp-e'); er.hidden = false; er.textContent = r.msg; return; }
      d.close(); C.toast(r.msg, 'ok'); C.render();
    });
  };
})();
