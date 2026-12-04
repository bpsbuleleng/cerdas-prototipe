/* util.js: fungsi bantu umum (tanggal, angka, ikon, notifikasi) */
(function () {
  var C = window.CERDAS = window.CERDAS || {};
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  C.BLN = BLN;
  C.$ = function (s, r) { return (r || document).querySelector(s); };
  C.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  C.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };
  C.pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  C.iso = function (d) { return d.getFullYear() + '-' + C.pad(d.getMonth() + 1) + '-' + C.pad(d.getDate()); };
  C.parseISO = function (s) { var p = String(s).slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  C.today = function () { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  C.todayISO = function () { return C.iso(C.today()); };
  C.addDays = function (d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
  C.agoISO = function (n) { return C.iso(C.addDays(C.today(), -n)); };
  C.fmtDate = function (s) {
    if (!s) return '-';
    var d = (s instanceof Date) ? s : C.parseISO(s);
    return d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear();
  };
  C.fmtTime = function (ts) { var d = new Date(ts); return C.fmtDate(d) + ', ' + C.pad(d.getHours()) + '.' + C.pad(d.getMinutes()); };
  C.diffDays = function (a, b) { return Math.round((C.parseISO(b) - C.parseISO(a)) / 86400000); };
  C.age = function (a) { return a ? C.diffDays(a, C.todayISO()) : 0; };
  C.fmtSize = function (b) {
    if (b >= 1048576) return (b / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' MB';
    return Math.max(1, Math.round(b / 1024)).toLocaleString('id-ID') + ' KB';
  };
  C.num = function (n) { return Number(n).toLocaleString('id-ID'); };
  C.rupiah = function (n) { return 'Rp ' + C.num(n); };
  C.pct = function (a, b) { return b ? Math.round(a * 100 / b) : 0; };
  C.rng = function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  C.pick = function (r, arr) { return arr[Math.floor(r() * arr.length)]; };
  C.ic = function (name, cls) {
    return '<svg class="ic ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  };
  C.initials = function (n) {
    /* gelar di belakang nama (SST, SE, M.Si, S.Tr.Stat) tidak ikut menjadi inisial */
    var p = String(n).split(',')[0].trim().split(/\s+/);
    while (p.length > 1 && /^[A-Z.]{2,5}$/.test(p[p.length - 1])) p.pop();
    return (p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
  };
  C.toast = function (msg, kind) {
    var box = document.getElementById('toasts');
    if (!box) return;
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4200);
  };
  /* galat tak terduga (mis. di penangan klik): beri tahu pengguna supaya tombol tidak tampak diam saja, dan pesannya dapat
     dilaporkan penguji */
  var galatT = 0;
  window.addEventListener('error', function (e) {
    if (Date.now() - galatT < 4000) return;
    galatT = Date.now();
    C.toast('Terjadi kesalahan pada prototipe' + (e && e.message ? ' (' + e.message + ')' : '') + '. Muat ulang halaman; bila berulang, pakai Setel ulang data demo di Informasi Aplikasi.', 'bad');
  });
  C.store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* diabaikan */ } }
  };
  C.csv = function (name, rows) {
    var text = rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
})();
