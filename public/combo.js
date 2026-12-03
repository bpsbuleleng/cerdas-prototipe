/* combo.js: setiap <select> menjadi daftar pilihan yang dapat dicari. <select> aslinya tetap berada di DOM, tidak terlihat
   (nilai, id, atribut data-*, dan peristiwa ubah tidak berubah, jadi kode lain dan tutorial tidak perlu tahu). Yang tampak
   adalah tombol pemicu dan panel berisi kolom cari. <select multiple> menjadi daftar centang: panel tetap terbuka selama
   memilih, tiap centang langsung memicu peristiwa ubah, dan tanpa centang berarti semua (teksnya dari atribut data-all;
   atribut data-short pada option dipakai sebagai teks ringkas di tombol). Kecualikan sebuah select dengan atribut data-native. */
(function () {
  var C = window.CERDAS, H = C.enh;
  var NATIVE_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var current = null; /* panel yang sedang terbuka */

  function clean(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function norm(s) {
    s = String(s).toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }
  function esc(s) { return C.esc(s); }
  /* menebalkan bagian yang cocok dengan kata kunci; dilewati bila normalisasi mengubah panjang teks */
  function mark(text, toks) {
    var n = norm(text), on = [], i, j, p, out = '';
    if (!toks.length || n.length !== text.length) return esc(text);
    for (i = 0; i < text.length; i++) on.push(false);
    toks.forEach(function (t) {
      p = n.indexOf(t);
      while (p >= 0) { for (j = p; j < p + t.length; j++) on[j] = true; p = n.indexOf(t, p + t.length); }
    });
    i = 0;
    while (i < text.length) {
      j = i;
      while (j < text.length && on[j] === on[i]) j++;
      out += on[i] ? '<mark>' + esc(text.slice(i, j)) + '</mark>' : esc(text.slice(i, j));
      i = j;
    }
    return out;
  }

  function openPanel(sel, btn, seed, name) {
    if (btn.disabled) return;
    if (current) current.close(false);
    var multi = sel.multiple, opts = [];
    function baca() {
      opts = Array.prototype.map.call(sel.options, function (o, i) { return { i: i, v: o.value, t: clean(o.textContent), k: norm(o.textContent), d: o.disabled }; });
    }
    baca();
    var pid = H.nextId('cbxp'), lid = pid + '-l', host = btn.closest('.overlay') || document.body;
    var pop = document.createElement('div');
    pop.className = 'cbx-pop' + (multi ? ' multi' : ''); pop.id = pid;
    pop.innerHTML = '<div class="cbx-sh">' + C.ic('search', 'sm') + '<input class="cbx-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="' + lid +
      '" aria-label="Cari ' + esc(name || 'pilihan') + '" placeholder="Cari..."></div>' +
      (multi ? '<div class="cbx-tools"><button type="button" class="btn sm" data-cbx="semua">Pilih semua</button><button type="button" class="btn sm" data-cbx="kosong">Kosongkan</button><span class="grow"></span><button type="button" class="btn sm primary" data-cbx="tutup">Selesai</button></div>' : '') +
      '<ul class="cbx-list" id="' + lid + '" role="listbox"' + (multi ? ' aria-multiselectable="true"' : '') + ' aria-label="' + esc(name || 'Pilihan') + '"></ul><div class="sr-only" role="status" aria-live="polite"></div>';
    host.appendChild(pop);
    var q = pop.querySelector('.cbx-q'), ul = pop.querySelector('.cbx-list'), live = pop.querySelector('[role=status]'), shown = [], act = -1;
    var bSemua = pop.querySelector('[data-cbx=semua]'), bKosong = pop.querySelector('[data-cbx=kosong]');

    function scrollTo(li) {
      var top = li.offsetTop, bottom = top + li.offsetHeight;
      if (top < ul.scrollTop) ul.scrollTop = top;
      else if (bottom > ul.scrollTop + ul.clientHeight) ul.scrollTop = bottom - ul.clientHeight;
    }
    function setAct(n, scroll) {
      var items = ul.querySelectorAll('[role=option]');
      if (act >= 0 && items[act]) items[act].classList.remove('on');
      act = n;
      if (n >= 0 && items[n]) {
        items[n].classList.add('on'); q.setAttribute('aria-activedescendant', items[n].id);
        if (scroll) scrollTo(items[n]);
      } else q.removeAttribute('aria-activedescendant');
    }
    function dipilih(x) { return multi ? sel.options[x.i].selected : x.i === sel.selectedIndex; }
    /* tetap: nomor baris aktif yang dipertahankan saat daftar digambar ulang setelah sebuah centang */
    function draw(text, tetap) {
      var toks = norm(text).split(/\s+/).filter(Boolean), n, start = -1, jml = multi ? C.pilihan(sel).length : 0;
      shown = opts.filter(function (x) { return toks.every(function (t) { return x.k.indexOf(t) >= 0; }); });
      ul.innerHTML = shown.length ? shown.map(function (x, k) {
        var on = dipilih(x), isi = '<span class="cbx-ot">' + mark(x.t, toks) + '</span>';
        return '<li role="option" id="' + pid + '-o' + k + '" data-n="' + k + '" aria-selected="' + on + '"' + (x.d ? ' aria-disabled="true"' : '') + (x.v === '' ? ' class="ph"' : '') + '>' +
          (multi ? '<span class="cbx-box" aria-hidden="true"></span>' + isi : isi + (on ? C.ic('tick', 'sm') : '')) + '</li>';
      }).join('') : '<li class="cbx-empty" role="presentation">Tidak ada hasil untuk &ldquo;' + esc(text) + '&rdquo;</li>';
      live.textContent = shown.length ? shown.length + ' pilihan' + (multi ? ', ' + jml + ' dipilih' : '') : 'Tidak ada hasil';
      if (multi) {
        bSemua.textContent = toks.length ? 'Pilih ' + shown.length + ' hasil' : 'Pilih semua';
        bSemua.disabled = !shown.some(function (x) { return !x.d && !dipilih(x); });
        bKosong.textContent = jml ? 'Kosongkan (' + jml + ')' : 'Kosongkan';
        bKosong.disabled = !jml;
      }
      if (tetap != null) start = Math.min(tetap, shown.length - 1);
      else if (!toks.length) { for (n = 0; n < shown.length; n++) if (dipilih(shown[n]) && !shown[n].d) { start = n; if (multi) break; } }
      if (start < 0) { for (n = 0; n < shown.length; n++) if (!shown[n].d) { start = n; break; } }
      act = -1; setAct(start, tetap == null);
    }
    function move(delta) {
      var n = act, c = shown.length, t = 0;
      if (!c) return;
      do { n = (n + delta + c) % c; t += 1; } while (shown[n].d && t <= c);
      setAct(n, true);
    }
    function place() {
      var r = btn.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var w = Math.min(Math.max(r.width, multi ? 360 : 240), 440, vw - 16), left = Math.min(Math.max(8, r.left), vw - w - 8);
      var below = vh - r.bottom - 8, above = r.top - 8, up = below < 220 && above > below, h = Math.max(150, Math.min(340, up ? above : below));
      pop.style.width = w + 'px'; pop.style.left = left + 'px'; pop.style.maxHeight = h + 'px';
      if (up) { pop.style.top = 'auto'; pop.style.bottom = (vh - r.top + 4) + 'px'; } else { pop.style.bottom = 'auto'; pop.style.top = (r.bottom + 4) + 'px'; }
    }
    function close(focusBack) {
      if (!pop.parentNode) return;
      pop.parentNode.removeChild(pop);
      document.removeEventListener('mousedown', outside, true);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
      btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-controls');
      if (current === inst) current = null;
      if (focusBack) btn.focus();
    }
    /* daftar centang: gambar ulang lalu beri tahu halaman. Bila halaman digambar ulang penuh, panel disambungkan ke select baru
       (rebind), jadi tetap terbuka dengan kata kunci dan posisi gulir yang sama */
    function kirim() {
      var top = ul.scrollTop, s = sel;
      s._cbx.refresh();
      draw(q.value, act); ul.scrollTop = top;
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function toggle(x) {
      if (!x || x.d) return;
      sel.options[x.i].selected = !sel.options[x.i].selected;
      kirim();
    }
    function fokus() {
      if (window.matchMedia && matchMedia('(pointer:coarse)').matches) { pop.tabIndex = -1; pop.focus({ preventScroll: true }); }
      else q.focus({ preventScroll: true });
    }
    function alat(k) {
      if (k === 'tutup') { close(true); return; }
      if (k === 'semua') shown.forEach(function (x) { if (!x.d) sel.options[x.i].selected = true; });
      else Array.prototype.forEach.call(sel.options, function (o) { o.selected = false; });
      fokus();
      kirim();
    }
    function rebind(baru) {
      var top = ul.scrollTop;
      sel = baru; btn = baru._cbx.btn; inst.sel = sel; inst.btn = btn;
      btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', lid);
      baca(); draw(q.value, act); ul.scrollTop = top;
      setTimeout(function () { if (current === inst) { place(); ul.scrollTop = top; } }, 0); /* sesudah posisi gulir halaman dipulihkan */
    }
    function choose(x) {
      if (!x || x.d) return;
      close(true);
      if (x.i !== sel.selectedIndex) {
        sel.selectedIndex = x.i;
        sel._cbx.refresh();
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    function outside(e) { if (!pop.contains(e.target) && !btn.contains(e.target)) close(false); }
    function onResize() { close(false); }
    function onScroll(e) {
      if (pop.contains(e.target)) return;
      var r = btn.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) close(false); else place();
    }
    var inst = { sel: sel, btn: btn, multi: multi, close: close, rebind: rebind };
    current = inst;

    pop.addEventListener('mousedown', function (e) { if (e.target !== q) e.preventDefault(); });
    pop.addEventListener('focusout', function () {
      setTimeout(function () { if (pop.parentNode && !pop.contains(document.activeElement) && document.activeElement !== btn) close(false); }, 0);
    });
    ul.addEventListener('click', function (e) {
      var li = e.target.closest('[role=option]');
      if (li) (multi ? toggle : choose)(shown[+li.getAttribute('data-n')]);
    });
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cbx]');
      if (b) alat(b.getAttribute('data-cbx'));
    });
    pop.addEventListener('keydown', function (e) {
      if (!e.target.closest('[data-cbx]')) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab' && !e.shiftKey && e.target.getAttribute('data-cbx') === 'tutup') close(true);
    });
    ul.addEventListener('mousemove', function (e) {
      var li = e.target.closest('[role=option]'), n = li ? +li.getAttribute('data-n') : -1;
      if (n >= 0 && n !== act && !shown[n].d) setAct(n, false);
    });
    q.addEventListener('input', function () { draw(q.value); });
    q.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (k === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (k === 'Enter') { e.preventDefault(); (multi ? toggle : choose)(shown[act]); }
      else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (k === 'Tab' && (!multi || e.shiftKey)) close(true); /* pada daftar centang, Tab maju ke tombol alat */
    });
    document.addEventListener('mousedown', outside, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);

    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', lid);
    q.value = seed || '';
    draw(q.value);
    place();
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) { pop.tabIndex = -1; pop.focus({ preventScroll: true }); }
    else { q.focus({ preventScroll: true }); if (seed) q.setSelectionRange(q.value.length, q.value.length); }
  }

  function enhance(sel) {
    if (sel._cbx || sel.hasAttribute('data-native') || (!sel.multiple && sel.size > 1) || !sel.parentNode) return;
    var wrap = document.createElement('span'), btn = document.createElement('button'), val = document.createElement('span'), num = document.createElement('span');
    var lab = sel.id && window.CSS && CSS.escape ? document.querySelector('label[for="' + CSS.escape(sel.id) + '"]') : null;
    var base = sel.getAttribute('aria-label') || '', name = lab ? clean(lab.textContent) : base;
    wrap.className = 'cbx' + (sel.style.width === 'auto' ? ' inline' : '');
    btn.type = 'button'; btn.className = 'cbx-btn'; btn.id = sel.id ? sel.id + '-cbx' : H.nextId('cbx');
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    val.className = 'cbx-val';
    num.className = 'cbx-n'; num.hidden = true;
    btn.appendChild(num);
    btn.appendChild(val);
    btn.insertAdjacentHTML('beforeend', C.ic('chev-d', 'sm cbx-chev'));
    if (lab) { if (!lab.id) lab.id = 'lb-' + sel.id; btn.setAttribute('aria-labelledby', lab.id + ' ' + btn.id); }
    function refresh() {
      var o = sel.options[sel.selectedIndex], t = o ? clean(o.textContent) : '', kosong = !o || o.value === '';
      if (sel.multiple) {
        var p = Array.prototype.filter.call(sel.options, function (x) { return x.selected; });
        t = p.length ? p.map(function (x) { return x.getAttribute('data-short') || clean(x.textContent); }).join(', ') : sel.getAttribute('data-all') || 'Semua';
        kosong = !p.length;
        num.hidden = p.length < 2; num.textContent = p.length < 2 ? '' : p.length;
        btn.classList.toggle('on', !kosong);
        btn.title = kosong ? '' : t;
      }
      val.textContent = t || ' ';
      btn.classList.toggle('ph', kosong);
      btn.disabled = sel.disabled;
      btn.classList.toggle('invalid', sel.classList.contains('invalid'));
      if (!lab && base) btn.setAttribute('aria-label', base + ': ' + t);
    }
    var had = document.activeElement === sel;
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel); wrap.appendChild(btn);
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    if (sel.hasAttribute('autofocus')) { btn.setAttribute('autofocus', ''); sel.removeAttribute('autofocus'); }
    btn._sel = sel;
    sel._cbx = { btn: btn, wrap: wrap, refresh: refresh };
    Object.defineProperty(sel, 'value', { configurable: true, get: function () { return NATIVE_VALUE.get.call(sel); }, set: function (v) { NATIVE_VALUE.set.call(sel, v); refresh(); } });
    sel.addEventListener('change', refresh);
    sel.addEventListener('focus', function () { if (!btn.disabled) btn.focus(); });
    if (window.MutationObserver) new MutationObserver(refresh).observe(sel, { attributes: true, attributeFilter: ['disabled', 'class'], childList: true });
    btn.addEventListener('click', function () { if (current && current.sel === sel) current.close(true); else openPanel(sel, btn, '', name); });
    btn.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); openPanel(sel, btn, '', name); }
      else if (k.length === 1 && k !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openPanel(sel, btn, k, name); }
    });
    refresh();
    if (had) btn.focus();
  }

  H.add(function (root) {
    Array.prototype.forEach.call(root.querySelectorAll('select'), enhance);
    if (current && !document.body.contains(current.btn)) {
      var baru = current.multi && current.sel.id ? document.getElementById(current.sel.id) : null;
      if (baru && baru.multiple && baru._cbx) current.rebind(baru); else current.close(false);
    }
  });
})();
