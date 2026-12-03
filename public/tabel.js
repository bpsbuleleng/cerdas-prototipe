/* tabel.js: tabel yang dapat diurutkan (klik judul kolom) dan disaring (kolom bertanda data-filter), serta kendali urut untuk
   layar kecil. Bekerja pada DOM setelah render (lihat enh.js). Tabel yang datanya berhalaman diurutkan di tingkat data oleh
   tampilannya sendiri dan diberi data-sort-mode="data" supaya dilewati di sini. Judul kolom yang tidak perlu diurutkan diberi
   kelas nosort. Sel boleh membawa data-sort (kunci urut) atau data-v (nilai penyaring; beberapa nilai dipisah tanda |). */
(function () {
  var C = window.CERDAS, H = C.enh, E = C.esc;
  var coll = (window.Intl && Intl.Collator) ? new Intl.Collator('id', { numeric: true, sensitivity: 'base' }) : null;
  var MON = {};
  C.BLN.forEach(function (m, i) { MON[m.toLowerCase()] = i; });

  function txt(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }
  function cmpStr(a, b) { return coll ? coll.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }
  function numOf(s) {
    var t = String(s).replace(/^Rp\s*/i, '').replace(/\s*(%|hr|hari|orang|item|MB|KB|lembar|halaman|menit)$/i, '').trim();
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return parseFloat(t.replace(/\./g, '').replace(',', '.'));
    if (/^-?\d+(,\d+)?$/.test(t)) return parseFloat(t.replace(',', '.'));
    if (/^-?\d+\.\d+$/.test(t)) return parseFloat(t);
    return NaN;
  }
  function dateOf(s) {
    var m = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})(?:, (\d{2})\.(\d{2}))?$/.exec(s);
    if (!m || MON[m[2].toLowerCase()] == null) return null;
    return new Date(+m[3], MON[m[2].toLowerCase()], +m[1], +(m[4] || 0), +(m[5] || 0)).getTime();
  }
  /* kunci urut sebuah sel: e = kosong, n = angka (bila bisa), s = teks */
  function keyOf(td) {
    var raw = td.getAttribute('data-sort'), t, d, x, n;
    if (raw != null) {
      if (raw === '') return { e: true };
      if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return { n: new Date(raw.slice(0, 10) + 'T00:00:00').getTime(), s: raw }; /* tanggal ISO dibaca sebagai waktu */
      n = Number(raw);
      return isNaN(n) ? { s: raw } : { n: n, s: raw };
    }
    t = txt(td);
    if (t === '' || t === '-') return { e: true };
    d = dateOf(t);
    if (d != null) return { n: d, s: t };
    x = numOf(t);
    return isNaN(x) ? { s: t } : { n: x, s: t };
  }
  function bodyRows(t) { return Array.prototype.filter.call(t.tBodies[0].rows, function (r) { return !r.classList.contains('tf-empty'); }); }
  function colKeys(t, col) { return bodyRows(t).map(function (r) { return r.cells[col] ? keyOf(r.cells[col]) : { e: true }; }); }
  function typeOf(keys) {
    var seen = false, i;
    for (i = 0; i < keys.length; i++) { if (keys[i].e) continue; seen = true; if (keys[i].n === undefined) return 's'; }
    return seen ? 'n' : 's';
  }
  function heads(t) { var tr = t.tHead && t.tHead.rows[t.tHead.rows.length - 1]; return tr ? Array.prototype.slice.call(tr.cells) : []; }
  function canSort(th) {
    var t = txt(th), kid = th.firstElementChild;
    if (th.classList.contains('nosort') || th.classList.contains('sortable') || th.querySelector('button,input,select,a')) return false;
    if (kid && th.children.length === 1 && kid.classList.contains('sr-only')) return false; /* kolom kotak centang tanpa judul tampak */
    return !!t;
  }
  function tableKey(t) {
    var host = t.closest('.overlay'), scope, list, ttl;
    if (host) { ttl = host.querySelector('#dlg-t'); scope = 'dlg:' + (ttl ? ttl.textContent : ''); list = host.querySelectorAll('table.tbl'); }
    else { scope = (location.hash || '#/beranda').split('?')[0]; list = document.querySelectorAll('#app table.tbl'); }
    return scope + '|' + (t.getAttribute('data-tkey') || Array.prototype.indexOf.call(list, t));
  }
  function firstDir(t, col) { return typeOf(colKeys(t, col)) === 'n' ? 'desc' : 'asc'; }

  /* baris menurut kolom dan arah (tanpa memindahkan apa pun); dir kosong = urutan asli */
  function orderRows(t, col, dir) {
    var rows = bodyRows(t), keys = colKeys(t, col), type = typeOf(keys), sign = dir === 'desc' ? -1 : 1;
    var order = rows.map(function (r, i) { return { r: r, k: keys[i], o: +r.getAttribute('data-oi') }; });
    order.sort(function (a, b) {
      var c;
      if (!dir) return a.o - b.o;
      if (a.k.e || b.k.e) return a.k.e && b.k.e ? a.o - b.o : (a.k.e ? 1 : -1); /* sel kosong selalu di akhir */
      c = type === 'n' ? a.k.n - b.k.n : cmpStr(a.k.s, b.k.s);
      return c ? c * sign : a.o - b.o;
    });
    return order.map(function (x) { return x.r; });
  }
  function sortRows(t, col, dir) {
    var body = t.tBodies[0], em = body.querySelector('.tf-empty');
    orderRows(t, col, dir).forEach(function (r) { body.appendChild(r); });
    if (em) body.appendChild(em);
  }
  /* urutan klik pada sebuah kolom: arah pertama (angka dan tanggal turun, teks naik), lalu kebalikannya; bila arah pertama hanya
     mengulang urutan bawaan tabel, klik pertama langsung memakai kebalikannya supaya terlihat ada perubahan */
  function dirs(t, col) {
    var f = firstDir(t, col), o = f === 'asc' ? 'desc' : 'asc';
    var same = orderRows(t, col, f).every(function (r, i) { return +r.getAttribute('data-oi') === i; });
    return same ? [o, f] : [f, o];
  }

  function apply(st, col, dir, say) {
    var ths = heads(st.t), th = ths[col];
    if (dir) H.sort[st.key] = { col: col, dir: dir }; else delete H.sort[st.key];
    sortRows(st.t, dir ? col : 0, dir ? dir : null);
    ths.forEach(function (x, i) { if (i === col && dir) x.setAttribute('aria-sort', dir === 'asc' ? 'ascending' : 'descending'); else x.removeAttribute('aria-sort'); });
    if (st.bar) {
      st.bar.sel.value = dir ? String(col) : '';
      st.bar.dir.textContent = dir === 'desc' ? '↓' : '↑';
      st.bar.dir.disabled = !dir;
    }
    if (say) H.say(dir ? 'Diurutkan menurut ' + txt(th) + ', ' + (dir === 'asc' ? 'menaik' : 'menurun') + '.' : 'Urutan asli dipulihkan.');
  }
  /* klik judul: arah pertama, klik lagi membalik, klik ketiga memulihkan urutan asli */
  function toggle(st, col) {
    var cur = H.sort[st.key], s = dirs(st.t, col), dir;
    if (!cur || cur.col !== col) dir = s[0];
    else if (cur.dir === s[0]) dir = s[1];
    else dir = null;
    apply(st, col, dir, true);
  }

  function buildBar(st) {
    var t = st.t, ths = heads(t), id = H.nextId('sb'), box = t.closest('.tblwrap') || t, bar = document.createElement('div'), ref = {};
    bar.className = 'sortbar';
    bar.innerHTML = '<label class="lbl" for="' + id + '">Urutkan</label><select class="sel" id="' + id + '"><option value="">Urutan asli</option>' +
      st.cols.map(function (i) { return '<option value="' + i + '">' + E(txt(ths[i])) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="btn sm icon" aria-label="Balik arah urutan" title="Balik arah urutan">↑</button>';
    box.parentNode.insertBefore(bar, box);
    ref.sel = bar.querySelector('select'); ref.dir = bar.querySelector('button');
    ref.sel.addEventListener('change', function () {
      var v = ref.sel.value;
      if (v === '') apply(st, 0, null, true); else apply(st, +v, dirs(t, +v)[0], true);
    });
    ref.dir.addEventListener('click', function () {
      var cur = H.sort[st.key];
      if (cur) apply(st, cur.col, cur.dir === 'asc' ? 'desc' : 'asc', true);
    });
    ref.dir.disabled = true;
    st.bar = ref;
  }

  /* penyaring: tiap judul kolom bertanda data-filter mendapat satu daftar centang nilai (dengan jumlahnya). Dalam satu kolom
     cukup salah satu nilai yang cocok; antar kolom semuanya harus cocok. */
  function vals(td) {
    var raw = td ? (td.getAttribute('data-v') != null ? td.getAttribute('data-v') : txt(td)) : '';
    return raw.split('|').map(function (s) { return s.trim(); }).filter(function (s) { return s && s !== '-'; });
  }
  function buildFilters(st) {
    var t = st.t, ths = heads(t), fc = [], box = t.closest('.tblwrap') || t, bar, unit = t.getAttribute('data-unit') || 'baris', body = t.tBodies[0], span;
    ths.forEach(function (th, i) { if (th.hasAttribute('data-filter')) fc.push(i); });
    if (!fc.length) return;
    bar = document.createElement('div');
    bar.className = 'tfilter'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Penyaring tabel');
    var em = document.createElement('tr');
    em.className = 'tf-empty'; em.hidden = true;
    em.innerHTML = '<td colspan="' + ths.length + '">Tidak ada ' + unit + ' yang cocok dengan penyaring.</td>';
    body.appendChild(em);
    var rows = bodyRows(t), sels = [];
    fc.forEach(function (c) {
      var label = ths[c].getAttribute('data-filter') || txt(ths[c]), count = {}, id = H.nextId('tf'), names, fk = st.key + '|' + c, field = document.createElement('div');
      rows.forEach(function (r) { vals(r.cells[c]).forEach(function (v) { count[v] = (count[v] || 0) + 1; }); });
      names = Object.keys(count).sort(cmpStr);
      field.className = 'field';
      var lama = H.filter[fk] || [];
      field.innerHTML = '<label class="lbl" for="' + id + '">' + E(label) + '</label><select class="sel" multiple id="' + id + '" data-all="Semua ' + E(label) + '">' +
        names.map(function (v) { return '<option value="' + E(v) + '" data-short="' + E(v) + '"' + (lama.indexOf(v) >= 0 ? ' selected' : '') + '>' + E(v) + ' (' + count[v] + ')</option>'; }).join('') + '</select>';
      bar.appendChild(field);
      var s = field.querySelector('select');
      s.addEventListener('change', function () {
        var p = C.pilihan(s);
        if (p.length) H.filter[fk] = p; else delete H.filter[fk];
        run(true);
      });
      sels.push({ c: c, s: s, fk: fk });
    });
    span = document.createElement('span');
    span.className = 'tf-n muted sm'; span.setAttribute('role', 'status'); span.setAttribute('aria-live', 'polite');
    bar.appendChild(span);
    var reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn sm'; reset.textContent = 'Setel ulang';
    reset.addEventListener('click', function () {
      sels.forEach(function (x) {
        Array.prototype.forEach.call(x.s.options, function (o) { o.selected = false; });
        if (x.s._cbx) x.s._cbx.refresh();
        delete H.filter[x.fk];
      });
      run(true);
    });
    bar.appendChild(reset);
    box.parentNode.insertBefore(bar, box);
    function run(say) {
      var n = 0, on = sels.map(function (x) { return { c: x.c, p: C.pilihan(x.s) }; }).filter(function (x) { return x.p.length; });
      rows.forEach(function (r) {
        var ok = on.every(function (x) { return vals(r.cells[x.c]).some(function (v) { return x.p.indexOf(v) >= 0; }); });
        r.hidden = !ok;
        if (ok) n += 1;
      });
      em.hidden = n > 0;
      span.textContent = on.length ? n + ' dari ' + rows.length + ' ' + unit : rows.length + ' ' + unit;
      reset.hidden = !on.length;
      if (say) H.say(on.length ? n + ' dari ' + rows.length + ' ' + unit + ' ditampilkan.' : 'Penyaring dihapus. ' + rows.length + ' ' + unit + ' ditampilkan.');
    }
    run(false);
  }

  function setup(t) {
    var ths, st, cur;
    if (t._tab || t.getAttribute('data-sort-mode') === 'data' || !t.tHead || !t.tBodies[0]) return;
    ths = heads(t);
    if (!ths.length) return;
    st = { t: t, key: tableKey(t), cols: [], bar: null };
    t._tab = st;
    Array.prototype.forEach.call(t.tBodies[0].rows, function (r, i) { r.setAttribute('data-oi', i); });
    ths.forEach(function (th, i) {
      if (!canSort(th)) return;
      th.classList.add('sortable');
      th.innerHTML = '<button type="button" class="thbtn">' + th.innerHTML + '<span class="sort-ind" aria-hidden="true"></span></button>';
      st.cols.push(i);
    });
    t.tHead.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.thbtn') : null;
      if (!b || b.hasAttribute('data-action') || !b.parentNode || b.parentNode.tagName !== 'TH') return;
      toggle(st, b.parentNode.cellIndex);
    });
    buildFilters(st);
    if (st.cols.length && t.classList.contains('rt')) buildBar(st);
    cur = H.sort[st.key];
    if (cur && st.cols.indexOf(cur.col) >= 0) apply(st, cur.col, cur.dir, false);
  }

  H.add(function (root) {
    Array.prototype.forEach.call(root.querySelectorAll('table.tbl'), setup);
  });
})();
