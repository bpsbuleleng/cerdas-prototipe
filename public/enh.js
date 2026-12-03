/* enh.js: kait pasca-render bersama. Penyempurnaan tampilan (tabel yang dapat diurut dan disaring, daftar pilihan yang dapat dicari)
   mendaftar lewat C.enh.add(fn) dan dijalankan setelah tiap render penuh, setiap dialog dibuat, dan setiap isi dialog digambar ulang. */
(function () {
  var C = window.CERDAS;
  var H = C.enh = { fns: [], sort: {}, filter: {} };
  H.add = function (fn) { H.fns.push(fn); };
  /* nilai yang sedang dicentang pada sebuah <select multiple> */
  C.pilihan = function (sel) {
    return Array.prototype.filter.call(sel.options, function (o) { return o.selected; }).map(function (o) { return o.value; });
  };
  H.run = function (root) {
    root = root || document;
    H.fns.forEach(function (fn) { fn(root); });
  };
  /* Dialog: dijalankan sekali setelah dibuat, lalu tiap kali isinya diganti (mis. langkah Gabung PDF). Catatan perubahan yang
     dibuat penyempurna sendiri dibuang agar tidak memicu putaran baru. */
  var dlg0 = C.dlg;
  C.dlg = function (o) {
    var d = dlg0(o);
    H.run(d.el);
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { H.run(d.el); mo.takeRecords(); });
      mo.observe(d.el, { childList: true, subtree: true });
    }
    return d;
  };
  /* Pengumuman untuk pembaca layar (mis. "Diurutkan menurut Umur, menurun") */
  H.say = function (msg) {
    var r = document.getElementById('enh-live');
    if (!r) {
      r = document.createElement('div');
      r.id = 'enh-live'; r.className = 'sr-only'; r.setAttribute('role', 'status'); r.setAttribute('aria-live', 'polite');
      document.body.appendChild(r);
    }
    r.textContent = '';
    setTimeout(function () { r.textContent = msg; }, 30);
  };
  H.uid = 0;
  H.nextId = function (p) { H.uid += 1; return (p || 'enh') + '-' + H.uid; };
})();
