/* Novum Testamentum — Study Edition
 * Texts: Douay-Rheims (Challoner, 1899 American ed.), Berean Standard Bible,
 * Greek New Testament (Berean Interlinear base text), Clementine Vulgate.
 * Word-level links: BSB<->Greek from the Berean interlinear tables;
 * Vulgate<->Greek and Douay-Rheims<->Vulgate by statistical alignment (see build/). */
(function () {
  'use strict';
  const D = window.NTDATA;
  const LEX = D.lex;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const TEXTS = {
    dra: { short: 'Douay-Rheims', long: 'Douay-Rheims (English, from the Vulgate)', cls: 'eng' },
    bsb: { short: 'BSB', long: 'Berean Standard Bible (English, from the Greek)', cls: 'eng' },
    grc: { short: 'Greek', long: 'Greek New Testament', cls: 'grc' },
    lat: { short: 'Latin', long: 'Clementine Vulgate (Latin)', cls: 'lat' },
  };
  const ORDER = ['dra', 'bsb', 'grc', 'lat'];

  // ------------------------------------------------------------------ settings
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ntstudy.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ntstudy.' + k, JSON.stringify(v)); } catch (e) { } },
  };
  const S = Object.assign({
    text: 'dra', mode: 'reading', parallel: ['dra', 'grc', 'lat'], theme: 'auto', size: 20,
    headings: true, red: true, supplied: true, interlinear: false, challoner: true, newPerDay: 15, book: 'MAT', chapter: 1,
  }, store.get('settings', {}));
  const saveSettings = () => store.set('settings', S);
  let notes = store.get('notes', {});
  let bookmarks = store.get('bookmarks', []);

  // ------------------------------------------------------------------ book metadata
  const BOOKS = LEX.books.map(b => ({ code: b[0], name: b[1], latin: b[2], greek: b[3], dra: b[4], chapters: b[5] }));
  const BOOK = Object.fromEntries(BOOKS.map(b => [b.code, b]));
  const NAV_NAME = { REV: 'Apocalypse (Revelation)' };
  const navName = b => NAV_NAME[b.code] || b.name;
  const refName = code => BOOK[code].name;
  const VERSES = LEX.verses;                     // global n -> "MAT.1.1"
  const VNUM = {}; VERSES.forEach((r, i) => VNUM[r] = i);

  // ------------------------------------------------------------------ data loading
  // Load data/<key>.js once; it calls back into NTDATA, which resolves everyone waiting on that key.
  const loaded = {};
  function loadData(key) {
    if (loaded[key]) return loaded[key];
    return loaded[key] = new Promise((res, rej) => {
      (D.waiting[key] = D.waiting[key] || []).push(res);
      const s = document.createElement('script');
      s.src = 'data/' + key + '.js';
      s.onerror = () => { delete loaded[key]; delete D.waiting[key]; rej(new Error('Could not load ' + key)); };
      document.head.appendChild(s);
    });
  }
  function loadBook(code) {
    if (D.books[code]) return Promise.resolve(D.books[code]);
    loadNotes(code);                       // Challoner's notes come along with the book (small)
    return loadData('book_' + code);
  }
  const loadNotes = code => D.notes[code] ? Promise.resolve(D.notes[code]) : loadData('notes_' + code).catch(() => null);
  const GOSPELS = ['MAT', 'MRK', 'LUK', 'JHN'];
  const loadCatena = code => D.catena[code] ? Promise.resolve(D.catena[code]) : loadData('catena_' + code);
  const loadParadigms = () => D.paradigms ? Promise.resolve(D.paradigms) : loadData('paradigms');
  const loadAll = () => Promise.all(BOOKS.map(b => loadBook(b.code)));
  function verseByN(n) {
    const [code, c, v] = VERSES[n].split('.');
    const bk = D.books[code];
    if (!bk) return null;
    return bk.chapters[c - 1].find(x => x.v == v) || null;
  }
  function refOf(n, short) { const [code, c, v] = VERSES[n].split('.'); return (short ? refName(code) : navName(BOOK[code])) + ' ' + c + ':' + v; }

  // per-verse word lists (cached)
  const ARTICLE = /^(the|a|an)$/i;
  const draLinks = (V, it) => (it[4] || []).filter(k => DW(V)[k] && !ARTICLE.test(DW(V)[k][0]));
  const LW = V => V._lw || (V._lw = V.l.filter(Array.isArray));
  const DW = V => V._dw || (V._dw = V.d.filter(Array.isArray));

  // ------------------------------------------------------------------ text helpers
  const romans = n => { const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
  const greekNum = n => { const u = ['', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ'], t = ['', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ϙ']; return t[Math.floor(n / 10) % 10] + u[n % 10] + 'ʹ'; };
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ς/g, 'σ').replace(/[’']/g, "'");
  const foldLat = s => fold(s).replace(/j/g, 'i').replace(/v/g, 'u');
  const cleanGloss = t => (t === '-' ? '–' : /^\.\s*\.\s*\.$/.test(t) ? '…' : t.replace(/[\[\]{}]/g, ''));
  const supplied = t => esc(t).replace(/\[\[|\]\]/g, '').replace(/\[([^\]]*)\]/g, '<i class="sup">$1</i>').replace(/\{([^}]*)\}/g, '<i class="sup">$1</i>');
  const isSkip = t => t === '-' || t === '' || /^\.\s*\.\s*\.$/.test(t);
  const decode = s => { if (!s) return []; let n = 0; return s.split(',').map(x => (n += +x)); };

  function bookTitle(code, text) {
    const b = BOOK[code];
    if (text === 'grc') return { t: b.greek, sub: b.dra, cls: 'grc' };
    if (text === 'lat') return { t: b.latin, sub: b.dra, cls: 'lat' };
    if (text === 'bsb') return { t: b.name, sub: b.dra, cls: '' };
    return { t: b.dra, sub: b.latin, cls: '' };
  }
  function chapLabel(text, c) {
    if (text === 'grc') return ['ΚΕΦΑΛΑΙΟΝ', greekNum(c)];
    if (text === 'lat') return ['Caput', romans(c)];
    return ['Chapter', String(c)];
  }

  // ------------------------------------------------------------------ rendering words of one verse in one text
  // returns HTML string of the verse body (without verse number)
  function verseWords(V, text) {
    const n = V.n;
    if (text === 'grc') {
      return V.g.map((g, i) => {
        const gl = cleanGloss(g[4]);
        return `<span class="w${g[5] ? ' var' : ''}" data-t="grc" data-n="${n}" data-i="${i}">${esc(g[0])}<span class="mc">${esc(g[2])}</span><span class="gl">${esc(gl)}</span></span>`;
      }).join(' ');
    }
    if (text === 'lat') {
      let j = 0;
      const dw = DW(V);
      return V.l.map(it => {
        if (!Array.isArray(it)) return esc(it.replace(/[\[\]]/g, ""));
        const i = j++;
        const gl = draLinks(V, it).map(k => dw[k][0]).join(" ");
        return `<span class="w" data-t="lat" data-n="${n}" data-i="${i}">${esc(it[0])}<span class="gl">${esc(gl || '·')}</span></span>`;
      }).join('') || `<span class="none">[${V.vp ? 'in the Vulgate this is part of the previous verse' : 'not in the Vulgate'}]</span>`;
    }
    if (text === 'dra') {
      let j = 0;
      return V.d.map(it => Array.isArray(it) ? `<span class="w" data-t="dra" data-n="${n}" data-i="${j++}">${esc(it[0])}</span>` : esc(it)).join('')
        || `<span class="none">[${V.vp ? 'in the Douay-Rheims this is part of the previous verse' : 'not in the Douay-Rheims'}]</span>`;
    }
    // bsb (segments; paragraphs are handled by the caller)
    return null;
  }
  function bsbSegment(V, s, k) {
    let h = '';
    if (s.pre) h += esc(s.pre);
    if (!isSkip(s.t)) h += `<span class="w${s.red ? ' red' : ''}" data-t="bsb" data-n="${V.n}" data-i="${k}">${supplied(s.t)}</span>`;
    if (s.fn) h += `<sup class="fn" data-fn="${esc(s.fn)}" title="Footnote">†</sup>`;
    if (s.post) h += esc(s.post);
    return h;
  }
  function verseMarks(V) {
    const r = VERSES[V.n];
    let h = '';
    if (bookmarks.includes(r)) h += '<span class="bm-ico" title="Bookmarked">★</span>';
    if (notes[r]) h += `<span class="note-ico" data-note="${V.n}" title="${esc(notes[r])}">✎</span>`;
    if (S.challoner && challonerNote(V)) h += `<span class="ch-ico" data-chnote="${V.n}" title="Challoner’s note">‡</span>`;
    return h;
  }
  // ------------------------------------------------------------------ Challoner's notes (Douay-Rheims annotations)
  function challonerNote(V) {
    // The notes follow Douay-Rheims (Vulgate) numbering; V.vr lists those references when they differ from the verse's own.
    const [code, c, v] = VERSES[V.n].split('.');
    const N = D.notes[code];
    if (!N) return null;
    const ps = (V.vr || [c + '.' + v]).flatMap(r => N.notes[r] || []);
    return ps.length ? ps : null;
  }
  function bookIntro(code) {
    const N = D.notes[code];
    if (!S.challoner || !N || !N.intro.length) return '';
    return `<details class="ch-intro"><summary>Introduction to the book <span class="small">(Douay-Rheims, Challoner)</span></summary>${N.intro.map(p => `<p>${esc(p)}</p>`).join('')}</details>`;
  }
  function chapSummary(code, c) {
    const N = D.notes[code];
    const t = S.challoner && N && N.chap[c];
    return t ? `<div class="chap-sum">${esc(t)}</div>` : '';
  }
  function showChalloner(n) {
    const V = verseByN(n);
    const ps = V && challonerNote(V);
    if (!ps) return;
    openPanel(`Challoner’s note — ${refOf(n)}`, `<div class="card primary"><h4><span>Douay-Rheims annotation</span><span>Bp. Challoner</span></h4>
      <div class="ctx" style="margin-bottom:8px">${plainVerse(V, 'dra')}</div>
      ${ps.map(p => `<p class="ch-p">${esc(p).replace(/^(.{1,120}?\.\.\.\.)/, '<i>$1</i>')}</p>`).join('')}</div>` + verseContext(V, true));
  }

  // ------------------------------------------------------------------ Catena Aurea (St. Thomas Aquinas, Newman translation)
  function catenaSection(C, c, v) {
    return C.s.find(x => x.c === c && x.v1 <= v && v <= x.v2)
      || C.s.filter(x => x.c === c && x.v1 <= v).pop();     // a verse the Catena skips: show the section before it
  }
  async function showCatena(n) {
    const [code, c, v] = VERSES[n].split('.');
    if (!GOSPELS.includes(code)) return;
    openPanel(`Catena Aurea — ${refOf(n)}`, '<div class="small">Loading the Catena Aurea…</div>');
    let C;
    try { C = await loadCatena(code); } catch (e) { $('#panelBody').innerHTML = '<div class="none">Could not load the Catena Aurea. If you are offline, open it once while connected so it is saved for offline use.</div>'; return; }
    const i = C.s.indexOf(catenaSection(C, +c, +v));
    renderCatena(code, C, i);
  }
  function renderCatena(code, C, i) {
    const x = C.s[i];
    if (!x) { $('#panelBody').innerHTML = '<div class="none">No commentary found for this verse.</div>'; return; }
    const name = navName(BOOK[code]);
    const range = `${name} ${x.c}:${x.v1}${x.v2 !== x.v1 ? '–' + x.v2 : ''}`;
    $('#panelTitle').textContent = `Catena Aurea — ${range}`;
    let h = `<div class="card primary catena"><h4><span>Catena Aurea · ${esc(range)}</span><span>St. Thomas Aquinas</span></h4>`;
    h += `<div class="ca-text">${x.h.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
    let prev = '';
    for (const [who, where, body] of x.p) {
      const same = !who || (who === prev && !where);   // repeat the name when the same Father is cited from another work
      if (who) prev = who;
      h += `<p class="ca-p">${!same ? `<b class="ca-who">${esc(who)}</b>${where ? ` <span class="ca-ref">(${esc(where)})</span>` : ''}: ` : ''}${esc(body)}</p>`;
    }
    h += `<div class="btnrow" style="justify-content:space-between">${i > 0 ? `<button data-ca="${code}:${i - 1}">‹ Previous section</button>` : '<span></span>'}${i < C.s.length - 1 ? `<button data-ca="${code}:${i + 1}">Next section ›</button>` : ''}</div>`;
    h += `<div class="small" style="margin-top:8px">The Catena Aurea (“Golden Chain”) gathers the Fathers’ comments on each verse of the Gospels. Translation by John Henry Newman and others (Oxford, 1841–45). The Gospel text above is the translation’s own.</div></div>`;
    $('#panelBody').innerHTML = h;
    $('#panelBody').scrollTop = 0;
  }

  function xrefHTML(x) {
    let h = esc(x);
    const names = BOOKS.map(b => b.name.replace(/ /g, '\\s')).join('|');
    return h.replace(new RegExp('\\b(' + names + ')\\s(\\d+):(\\d+)', 'g'), (m, bk, c, v) => {
      const b = BOOKS.find(b => b.name.replace(/ /g, '') === bk.replace(/\s/g, ''));
      return b ? `<a href="#/${b.code}/${c}/${v}">${m}</a>` : m;
    });
  }

  // ------------------------------------------------------------------ chapter rendering
  function renderChapter(book, c) {
    const chapter = book.chapters[c - 1];
    const content = $('#content');
    document.body.classList.toggle('parallel', S.mode === 'parallel');
    if (S.mode === 'parallel') return renderParallel(book, c, chapter, content);
    const text = S.text;
    let h = '';
    if (c === 1) {
      const bt = bookTitle(book.code, text);
      h += `<div class="book-head"><div class="title ${bt.cls}">${esc(bt.t)}</div><div class="sub">${esc(bt.sub)}</div><div class="rule">✠ ✠ ✠</div></div>`;
      h += bookIntro(book.code);
    }
    const [lbl, num] = chapLabel(text, c);
    h += `<div class="chap-head"><span class="lbl">${lbl}</span><span class="num">${num}</span></div>`;
    h += chapSummary(book.code, c);
    h += `<div class="text ${TEXTS[text].cls === 'grc' ? 'grc' : TEXTS[text].cls === 'lat' ? 'lat' : 'eng'}">`;
    let open = false, pcls = '';
    const openP = cls => { if (open) h += '</p>'; h += `<p class="${cls || ''}">`; open = true; pcls = cls; };
    chapter.forEach((V, vi) => {
      if (V.h && S.headings) { if (open) { h += '</p>'; open = false; } h += `<div class="section-h">${esc(V.h)}</div>`; if (V.x) h += `<div class="xref">${xrefHTML(V.x)}</div>`; }
      const first = V.e[0] || {};
      const vnum = `<sup class="vn" data-vn="${V.n}" title="${refOf(V.n)}">${V.v}</sup>`;
      if (text === 'bsb') {
        const pc = p => (p === 'p' ? '' : p);
        V.e.forEach((s, k) => {
          const newPara = s.par && s.par !== 'br';
          if (k === 0) {
            if (newPara || !open) openP(newPara ? pc(s.par) : '');
            else if (s.par === 'br') h += '<br>';
            h += `<span class="verse" id="v${V.n}" data-n="${V.n}">${vnum}`;
          } else if (newPara) { h += '</span>'; openP(pc(s.par)); h += `<span class="verse" data-n="${V.n}">`; }
          else if (s.par === 'br') h += '<br>';
          h += bsbSegment(V, s, k) + ' ';
        });
        if (!V.e.length) { if (!open) openP(''); h += `<span class="verse" id="v${V.n}" data-n="${V.n}">${vnum}`; }
        h += verseMarks(V) + '</span>';
      } else {
        if (first.par || !open || vi === 0) openP('');
        h += `<span class="verse" id="v${V.n}" data-n="${V.n}">${vnum}${verseWords(V, text)}${verseMarks(V)}</span> `;
      }
    });
    if (open) h += '</p>';
    h += '</div>';
    h += chapterFooter(book, c);
    content.innerHTML = h;
  }

  function renderParallel(book, c, chapter, content) {
    const cols = ORDER.filter(t => S.parallel.includes(t));
    let h = `<table class="ptable"><colgroup><col style="width:44px">${cols.map(() => '<col>').join('')}</colgroup>`;
    h += `<thead><tr><th></th>${cols.map(t => `<th>${TEXTS[t].long}</th>`).join('')}</tr></thead><tbody>`;
    if (c === 1) {
      h += `<tr class="bookrow"><td></td>${cols.map(t => { const bt = bookTitle(book.code, t); return `<td><div class="book-head"><div class="title ${bt.cls}">${esc(bt.t)}</div></div></td>`; }).join('')}</tr>`;
    }
    if (c === 1 && bookIntro(book.code)) h += `<tr class="introrow"><td></td><td colspan="${cols.length}">${bookIntro(book.code)}</td></tr>`;
    h += `<tr class="chaprow"><td></td>${cols.map(t => { const [l, nm] = chapLabel(t, c); return `<td><div class="chap-head"><span class="lbl">${l}</span><span class="num">${nm}</span></div></td>`; }).join('')}</tr>`;
    if (chapSummary(book.code, c)) h += `<tr class="sumrow"><td></td><td colspan="${cols.length}">${chapSummary(book.code, c)}</td></tr>`;
    chapter.forEach(V => {
      if (V.h && S.headings) h += `<tr class="hrow"><td></td><td colspan="${cols.length}"><div class="section-h">${esc(V.h)}</div>${V.x ? `<div class="xref">${xrefHTML(V.x)}</div>` : ''}</td></tr>`;
      h += `<tr class="verse" id="v${V.n}" data-n="${V.n}"><td><sup class="vn cn" data-vn="${V.n}" title="${refOf(V.n)}">${V.v}</sup>${verseMarks(V)}</td>`;
      for (const t of cols) {
        let body;
        if (t === 'bsb') body = V.e.map((s, k) => bsbSegment(V, s, k)).join(' ');
        else body = verseWords(V, t);
        h += `<td class="text ${TEXTS[t].cls}" data-label="${TEXTS[t].short}">${body}</td>`;
      }
      h += '</tr>';
    });
    h += '</tbody></table>' + chapterFooter(book, c);
    content.innerHTML = h;
  }

  function chapterFooter(book, c) {
    const prev = prevChapter(book.code, c), next = nextChapter(book.code, c);
    return `<div class="btnrow" style="justify-content:space-between;margin-top:30px">
      ${prev ? `<button data-go="${prev.join('/')}">‹ ${esc(navName(BOOK[prev[0]]))} ${prev[1]}</button>` : '<span></span>'}
      ${next ? `<button data-go="${next.join('/')}">${esc(navName(BOOK[next[0]]))} ${next[1]} ›</button>` : '<span></span>'}</div>`;
  }
  function prevChapter(code, c) {
    if (c > 1) return [code, c - 1];
    const i = BOOKS.findIndex(b => b.code === code);
    return i > 0 ? [BOOKS[i - 1].code, BOOKS[i - 1].chapters.length] : null;
  }
  function nextChapter(code, c) {
    if (c < BOOK[code].chapters.length) return [code, c + 1];
    const i = BOOKS.findIndex(b => b.code === code);
    return i < BOOKS.length - 1 ? [BOOKS[i + 1].code, 1] : null;
  }

  // ------------------------------------------------------------------ navigation
  let current = { book: null, c: 0 };
  async function go(code, c, v, opts = {}) {
    if (!BOOK[code]) code = 'MAT';
    c = Math.max(1, Math.min(BOOK[code].chapters.length, c || 1));
    let book;
    try { book = await loadBook(code); }
    catch (e) {
      $('#content').innerHTML = `<div class="none" style="margin:40px auto;max-width:520px;text-align:center">Could not load ${esc(navName(BOOK[code]))}. You seem to be offline and this book has not been saved on this device yet. Open the app once with a connection and it will save every book for offline reading.</div>`;
      return;
    }
    await loadNotes(code);
    const same = current.book === code && current.c === c;
    if (!same || opts.rerender) {
      const keepScroll = opts.rerender && same && !v;
      const top = $('#reader').scrollTop;
      current = { book: code, c };
      S.book = code; S.chapter = c; saveSettings();
      renderChapter(book, c);
      syncNav();
      observeVerses();
      if (keepScroll) { $('#reader').style.scrollBehavior = 'auto'; $('#reader').scrollTop = top; $('#reader').style.scrollBehavior = ''; }
      else if (!v) { $('#reader').style.scrollBehavior = 'auto'; $('#reader').scrollTop = 0; $('#reader').style.scrollBehavior = ''; }
      if (selection) reapplyHighlight();
    }
    if (v) {
      const n = VNUM[`${code}.${c}.${v}`];
      const el = n !== undefined && document.getElementById('v' + n);
      if (el) {
        // Scroll only the reading pane (scrollIntoView would also scroll the page and hide the toolbar).
        const rd = $('#reader'), er = el.getBoundingClientRect(), rr = rd.getBoundingClientRect();
        rd.style.scrollBehavior = 'auto';
        rd.scrollTop += er.top - rr.top - Math.max(0, (rd.clientHeight - er.height) / 2);
        rd.style.scrollBehavior = '';
        document.scrollingElement.scrollTop = 0;
        el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
      }
    }
    setLoc(v ? VNUM[`${code}.${c}.${v}`] : null);
    const hash = `#/${code}/${c}${v ? '/' + v : ''}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  function syncNav() {
    $('#bookSel').value = current.book;
    const nch = BOOK[current.book].chapters.length;
    $('#chapSel').innerHTML = Array.from({ length: nch }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    $('#chapSel').value = current.c;
    $$('#textTabs .tab').forEach(b => {
      b.classList.toggle('on', S.mode === 'reading' ? b.dataset.t === S.text : S.parallel.includes(b.dataset.t));
      b.classList.toggle('par', S.mode === 'parallel');
      b.title = S.mode === 'parallel' ? 'Show/hide this column' : TEXTS[b.dataset.t].long;
    });
    $$('.modes .seg').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  }

  // location bar: always show book, chapter and verse at the top of the reading pane
  let observer;
  function setLoc(n) {
    if (n === null || n === undefined) {
      const first = $('#content [data-n]');
      n = first ? +first.dataset.n : null;
    }
    if (n === null) return;
    const [code, c, v] = VERSES[n].split('.');
    const b = BOOK[code];
    const t = S.mode === 'reading' ? S.text : 'dra';
    const nm = t === 'grc' ? b.greek : t === 'lat' ? b.latin : navName(b);
    const [cl, cn] = chapLabel(t, +c);
    $('#locText').textContent = `${nm}  ·  ${cl} ${cn}  ·  ${t === 'grc' ? 'στίχος' : t === 'lat' ? 'versus' : 'Verse'} ${v}`;
  }
  function observeVerses() {
    if (observer) observer.disconnect();
    const visible = new Set();
    observer = new IntersectionObserver(entries => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
      let best = null, bt = Infinity;
      for (const el of visible) { const r = el.getBoundingClientRect(); if (r.bottom > 70 && r.top < bt) { bt = r.top; best = el; } }
      if (best) setLoc(+best.dataset.n);
    }, { root: $('#reader'), rootMargin: '-40px 0px -55% 0px' });
    $$('#content [id^="v"][data-n]').forEach(el => observer.observe(el));
  }

  // ------------------------------------------------------------------ alignment: related tokens across texts
  function related(V, t, i) {
    const lw = LW(V), dw = DW(V);
    const R = { grc: new Set(), lat: new Set(), dra: new Set(), bsb: new Set() };
    const addLatFromGrk = gi => (V.ga[gi] || []).forEach(j => R.lat.add(j));
    const addDraFromLat = j => (lw[j] ? draLinks(V, lw[j]) : []).forEach(k => R.dra.add(k));
    const addBsbFromGrk = gi => V.e.forEach((s, k) => { if (s.g === gi && !isSkip(s.t)) R.bsb.add(k); });
    if (t === 'grc') { R.grc.add(i); addLatFromGrk(i); R.lat.forEach(addDraFromLat); addBsbFromGrk(i); }
    else if (t === 'lat') { R.lat.add(i); const g = lw[i] && lw[i][2]; if (g >= 0) { R.grc.add(g); addBsbFromGrk(g); } addDraFromLat(i); }
    else if (t === 'dra') { R.dra.add(i); const j = dw[i] && dw[i][1]; if (j >= 0) { R.lat.add(j); const g = lw[j][2]; if (g >= 0) { R.grc.add(g); addBsbFromGrk(g); } } }
    else if (t === 'bsb') { R.bsb.add(i); const g = V.e[i].g; if (g !== undefined) { R.grc.add(g); addLatFromGrk(g); R.lat.forEach(addDraFromLat); } }
    return R;
  }

  let selection = null; // {n, t, i}
  function reapplyHighlight() {
    $$('.w.hl, .w.sel').forEach(el => el.classList.remove('hl', 'sel'));
    if (!selection) return;
    const V = verseByN(selection.n);
    if (!V) return;
    const R = related(V, selection.t, selection.i);
    for (const t of ORDER) R[t].forEach(i => {
      $$(`.w[data-t="${t}"][data-n="${selection.n}"][data-i="${i}"]`).forEach(el => el.classList.add(t === selection.t && i === selection.i ? 'sel' : 'hl'));
    });
  }

  // ------------------------------------------------------------------ word study panel
  function openPanel(title, html) {
    $('#panelTitle').textContent = title;
    $('#panelBody').innerHTML = html;
    $('#panelBody').scrollTop = 0;
    $('#panel').classList.remove('hidden');
    document.body.classList.add('panel-open');
    keepSelectionVisible();
  }
  const isPhone = () => matchMedia('(max-width: 900px)').matches;
  // On phones the panel is a bottom sheet: make sure the selected word is not hidden behind it.
  function keepSelectionVisible() {
    if (!isPhone()) return;
    const el = $('#content .w.sel'), rd = $('#reader'), pn = $('#panel');
    if (!el) return;
    void pn.offsetHeight;   // the sheet has just been shown: make sure layout is up to date before measuring
    const r = el.getBoundingClientRect(), top = rd.getBoundingClientRect().top, limit = pn.getBoundingClientRect().top - 16;
    if (r.bottom > limit || r.top < top) {
      rd.style.scrollBehavior = 'auto';
      rd.scrollTop += r.top - top - Math.max(24, (limit - top) / 3);
      rd.style.scrollBehavior = '';
    }
  }
  // On wide screens the panel is a permanent sidebar, so closing it shows a hint instead of hiding it.
  const PANEL_HINT = '<p class="panel-hint">Click any word to see it in Greek, Latin and English: its dictionary form, grammar, meaning, and every verse that uses it.</p>';
  function closePanel() {
    $('#panel').classList.add('hidden');
    $('#panel').classList.remove('expanded');
    $('#panelExpand').textContent = '⤢'; $('#panelExpand').title = 'Expand';
    document.body.classList.remove('panel-open');
    $('#panelTitle').textContent = 'Word study';
    $('#panelBody').innerHTML = PANEL_HINT;
    selection = null; reapplyHighlight();
  }

  function greekCard(V, gi, primary) {
    const g = V.g[gi];
    const lx = LEX.greek[g[1]] || ['', '', '', '', '', ''];
    const morph = LEX.morph[g[2]] || '';
    const occ = LEX.concGreek[g[1]] ? decode(LEX.concGreek[g[1]]).length : 0;
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>Greek</span><span>${g[1] ? 'Strong’s G' + g[1] : ''}</span></h4>`;
    h += `<div class="big grc">${esc(g[0])}<span class="translit">${esc(g[3])}</span></div>`;
    h += `<div class="kv">`;
    if (lx[0]) h += `<div class="k">Lexical form</div><div class="v grc">${esc(lx[0])} <span class="translit">${esc(lx[1])}</span></div>`;
    h += `<div class="k">Parsing</div><div class="v"><span class="parse">${esc(g[2])}</span> ${esc(morph)}</div>`;
    h += `<div class="k">Gloss (BSB)</div><div class="v">${esc(cleanGloss(g[4]))}</div>`;
    h += `</div>`;
    if (lx[2]) h += `<div class="def"><b>Definition.</b> ${esc(lx[2])}${lx[4] ? ` <span class="small">— ${esc(lx[4])}</span>` : ''}</div>`;
    if (lx[3]) h += `<div class="def small"><b>KJV renderings:</b> ${esc(lx[3])}</div>`;
    if (lx[5]) h += `<div class="def small"><b>BSB renderings in the NT:</b> ${esc(lx[5])}</div>`;
    if (g[5]) h += `<div class="def small"><b>Textual note:</b> this word carries a variant marker for ${esc(g[5].split(',').map(m => ({ TR: 'Textus Receptus', RP: 'Robinson-Pierpont (Byzantine)', WH: 'Westcott-Hort', NE: 'Nestle 1904', NA: 'Nestle-Aland', SBL: 'SBL Greek NT', ECM: 'Editio Critica Maior' }[m] || m)).join(', '))} in the Berean tables (it is absent, bracketed or different in that edition).</div>`;
    const tbl = g[1] && /^(V|N|Adj|Art|PPro|DPro|RelPro|IPro|RefPro|RecPro)-/.test(g[2]);
    h += `<div class="btnrow">${occ ? `<button data-conc-g="${g[1]}">All ${occ} verses with ${esc(lx[0] || g[0])}</button>` : ''}${tbl ? `<button data-ptable="g:${g[1]}:${esc(g[2])}">${g[2].startsWith('V-') ? 'Conjugation' : 'Declension'} table</button>` : ''}</div>`;
    return h + '</div>';
  }
  function latinCard(V, j, primary) {
    const w = LW(V)[j];
    const f = LEX.latinForms[w[1]];
    const cands = f[1];
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>Latin (Vulgate)</span><span>${f[0] ? 'with enclitic -' + esc(f[0]) : ''}</span></h4>`;
    h += `<div class="big lat">${esc(w[0])}</div>`;
    if (!cands.length) {
      h += `<div class="none" style="margin-top:6px">Not found in Whitaker’s dictionary — usually a proper name or a rare/late form. Its meaning follows from the linked Greek and English words.</div>`;
      return h + '</div>';
    }
    const order = [w[3] || 0, ...cands.map((_, k) => k).filter(k => k !== (w[3] || 0))];
    const entryHTML = (c, full) => {
      const e = LEX.latinEntries[c[0]];
      let s = `<div class="kv"><div class="k">Dictionary form</div><div class="v lat">${esc(latCite(e[0]))}</div><div class="k">Part of speech</div><div class="v">${esc(e[1])}</div>`;
      s += `<div class="k">Parsing</div><div class="v">${c.slice(1).map(p => `<span class="parse">${esc(p)}</span>`).join('')}</div></div>`;
      s += `<div class="def"><b>Meaning.</b> ${esc(e[2])}${f[0] ? ` <span class="small">(+ -${esc(f[0])}: ${({ que: 'and', ne: 'interrogative particle', ve: 'or', ce: 'demonstrative particle', met: 'emphatic: -self' }[f[0]] || '')})</span>` : ''}</div>`;
      const occ = LEX.concLatin[c[0]] ? decode(LEX.concLatin[c[0]]).length : 0;
      const tbl = /^(noun|verb|adjective|pronoun|numeral)/.test(e[1]);
      if (full && (occ || tbl)) s += `<div class="btnrow">${occ ? `<button data-conc-l="${c[0]}">All ${occ} verses with ${esc(latCite(e[0].split(",")[0]))}</button>` : ''}${tbl ? `<button data-ptable="l:${c[0]}:${encodeURIComponent(f[0] ? w[0].slice(0, -f[0].length) : w[0])}">${/^verb/.test(e[1]) ? 'Conjugation' : 'Declension'} table</button>` : ''}</div>`;
      return s;
    };
    h += entryHTML(cands[order[0]], true);
    if (order.length > 1) {
      h += `<details class="alts"><summary>Other possible analyses (${order.length - 1})</summary>`;
      order.slice(1).forEach(k => { h += `<div class="alt">${entryHTML(cands[k], true)}</div>`; });
      h += `</details>`;
    }
    return h + '</div>';
  }
  function englishCard(V, which, idxs, primary) {
    const words = which === 'dra' ? [...idxs].sort((a, b) => a - b).map(k => DW(V)[k][0]) : [...idxs].sort((a, b) => a - b).map(k => cleanGloss(V.e[k].t));
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>${which === 'dra' ? 'Douay-Rheims' : 'Berean Standard Bible'}</span><span>English</span></h4>`;
    h += words.length ? `<div class="eng-words">${esc(words.join(' … '))}</div>` : `<div class="none">No corresponding word identified in this translation.</div>`;
    return h + '</div>';
  }
  function verseContext(V, noChalloner) {
    const r = VERSES[V.n];
    const ch = !noChalloner && challonerNote(V);
    const gospel = GOSPELS.includes(r.split('.')[0]);
    return `<div class="card"><h4><span>${esc(refOf(V.n))}</span><span><button class="linkish" data-vmenu="${V.n}">verse options</button></span></h4>
      <div class="ctx">${plainVerse(V, 'dra')}</div><div class="ctx grc-txt small" style="margin-top:6px">${plainVerse(V, 'grc')}</div><div class="ctx small" style="margin-top:4px">${plainVerse(V, 'lat')}</div>${notes[r] ? `<div class="def"><b>Your note:</b> ${esc(notes[r])}</div>` : ''}
      ${ch || gospel ? `<div class="btnrow">${ch ? `<button data-chnote="${V.n}">‡ Challoner’s note</button>` : ''}${gospel ? `<button data-catena="${V.n}">Catena Aurea: the Fathers on this verse</button>` : ''}</div>` : ''}</div>`;
  }

  function showWord(n, t, i) {
    const V = verseByN(n);
    if (!V) return;
    selection = { n, t, i };
    reapplyHighlight();
    const R = related(V, t, i);
    [...R.grc].slice(0, 1).forEach(gi => V.g[gi][1] && noteStudied('g:' + V.g[gi][1], n));
    [...R.lat].slice(0, 1).forEach(j => { const w = LW(V)[j], f = w && LEX.latinForms[w[1]]; if (f && f[1].length) noteStudied('l:' + f[1][w[3] || 0][0], n); });
    const cards = { grc: '', lat: '', dra: '', bsb: '' };
    cards.grc = [...R.grc].map(gi => greekCard(V, gi, t === 'grc')).join('') ||
      `<div class="card"><h4><span>Greek</span></h4><div class="none">${t === 'lat' || t === 'dra'
        ? 'No corresponding Greek word was identified. The Vulgate (and the Douay-Rheims made from it) sometimes follows a different manuscript tradition from the modern critical Greek text used here, or supplies a word for sense.'
        : 'This English word is supplied by the translator for sense; it has no separate Greek word.'}</div></div>`;
    cards.lat = [...R.lat].sort((a, b) => a - b).map(j => latinCard(V, j, t === 'lat')).join('') ||
      `<div class="card"><h4><span>Latin (Vulgate)</span></h4><div class="none">No corresponding Latin word identified (Greek articles and particles often have no Latin equivalent, and Latin expresses some Greek words through word endings).</div></div>`;
    cards.dra = englishCard(V, 'dra', R.dra, t === 'dra');
    cards.bsb = englishCard(V, 'bsb', R.bsb, t === 'bsb');
    const first = t;
    const order = [first, ...['grc', 'lat', 'dra', 'bsb'].filter(x => x !== first)];
    const word = t === 'grc' ? V.g[i][0] : t === 'lat' ? LW(V)[i][0] : t === 'dra' ? DW(V)[i][0] : cleanGloss(V.e[i].t);
    openPanel(`“${word}” — ${refOf(n)}`, order.map(x => cards[x]).join('') + verseContext(V));
  }

  function plainVerse(V, t, mark) {
    // mark: Set of token indices in text t to bold
    if (t === 'grc') return V.g.map((g, i) => mark && mark.has(i) ? `<b>${esc(g[0])}</b>` : esc(g[0])).join(' ');
    if (t === 'lat' || t === 'dra') {
      let j = 0;
      return (t === 'lat' ? V.l : V.d).map(it => {
        if (!Array.isArray(it)) return esc(t === 'lat' ? it.replace(/[\[\]]/g, '') : it);
        const hit = mark && mark.has(j); j++;
        return hit ? `<b>${esc(it[0])}</b>` : esc(it[0]);
      }).join('');
    }
    return V.e.map((s, k) => (s.pre || '') + (isSkip(s.t) ? '' : (mark && mark.has(k) ? `<b>${esc(cleanGloss(s.t))}</b>` : esc(cleanGloss(s.t)))) + (s.post || '')).join(' ').replace(/\s+([,.;:!?’”])/g, '$1');
  }

  // ------------------------------------------------------------------ concordance
  async function showConcordance(kind, key) {
    const list = decode(kind === 'g' ? LEX.concGreek[key] : LEX.concLatin[key]);
    let title, head;
    if (kind === 'g') {
      const lx = LEX.greek[key] || [];
      title = `${lx[0] || 'G' + key} — ${list.length} verses`;
      head = `<div class="card"><div class="big grc">${esc(lx[0] || '')}<span class="translit">${esc(lx[1] || '')}</span></div><div class="small">Strong’s G${key}. ${esc(lx[2] || '')}</div></div>`;
    } else {
      const e = LEX.latinEntries[key];
      title = `${latCite(e[0].split(",")[0])} — ${list.length} verses`;
      head = `<div class="card"><div class="big lat">${esc(latCite(e[0]))}</div><div class="small">${esc(e[1])}. ${esc(e[2])}</div></div>`;
    }
    openPanel(title, head + '<div id="concList"><div class="small">Loading…</div></div>');
    const codes = [...new Set(list.map(n => VERSES[n].split('.')[0]))];
    const box = $('#concList');
    try { await Promise.all(codes.map(loadBook)); }
    catch (e) { box.innerHTML = '<div class="none">Some books are not saved on this device yet. Connect once to save them for offline use.</div>'; return; }
    if (!box.isConnected) return;   // the panel was replaced while loading
    let shown = 0;
    box.innerHTML = '';
    const more = () => {
      const chunk = list.slice(shown, shown + 150);
      shown += chunk.length;
      const html = chunk.map(n => {
        const V = verseByN(n);
        if (!V) return '';
        let mainT, idx;
        if (kind === 'g') { idx = new Set(V.g.map((g, i) => g[1] == key ? i : -1).filter(i => i >= 0)); mainT = 'grc'; }
        else { idx = new Set(LW(V).map((w, j) => { const f = LEX.latinForms[w[1]]; return f[1].length && f[1][w[3] || 0][0] == key ? j : -1; }).filter(j => j >= 0)); mainT = 'lat'; }
        // English via alignment
        const dra = new Set();
        idx.forEach(i => related(V, mainT, i).dra.forEach(k => dra.add(k)));
        return `<div class="conc-item" data-goto="${n}"><div class="conc-ref">${esc(refOf(n))}</div>
          <div class="ctx ${mainT === 'grc' ? 'grc-txt' : ''}">${plainVerse(V, mainT, idx)}</div>
          <div class="conc-sub">${plainVerse(V, 'dra', dra)}</div></div>`;
      }).join('');
      box.insertAdjacentHTML('beforeend', html);
      $('#concMore')?.remove();
      if (shown < list.length) box.insertAdjacentHTML('beforeend', `<div class="btnrow"><button id="concMore">Show more (${list.length - shown} left)</button></div>`);
    };
    more();
    box.addEventListener('click', e => { if (e.target.id === 'concMore') more(); });
  }

  // ------------------------------------------------------------------ dialogs
  function dialog(html) { $('#dialog').innerHTML = html; $('#overlay').classList.remove('hidden'); }
  function closeDialog() { $('#overlay').classList.add('hidden'); }
  const closeBtn = '<button class="icon" data-close>×</button>';

  function openSearch(q = '') {
    dialog(`<h2>Search ${closeBtn}</h2>
      <div class="srow"><input type="text" id="sq" placeholder="Words or phrase — e.g. full of grace, λόγος, gratia, G26" value="${esc(q)}"></div>
      <div class="srow">
        <select id="st">${ORDER.map(t => `<option value="${t}"${t === (S.mode === 'reading' ? S.text : 'dra') ? ' selected' : ''}>${TEXTS[t].long}</option>`).join('')}</select>
        <select id="sb"><option value="all">Whole New Testament</option><option value="gospels">Gospels</option><option value="paul">Pauline Epistles</option><option value="cur">Current book</option></select>
        <label class="small"><input type="checkbox" id="sw"> whole words</label>
        <button id="sgo">Search</button>
      </div>
      <div class="small" style="margin-bottom:8px">Greek and Latin searches ignore accents and spelling variants (æ/ae, j/i, v/u). A Strong’s number (e.g. <b>G26</b>) or an exact Greek lexical form (e.g. <b>ἀγάπη</b>) lists every occurrence of that word in any form.</div>
      <div id="sres"></div>`);
    const run = () => doSearch($('#sq').value.trim(), $('#st').value, $('#sb').value, $('#sw').checked);
    $('#sgo').onclick = run;
    $('#sq').onkeydown = e => { if (e.key === 'Enter') run(); };
    setTimeout(() => $('#sq').focus(), 30);
    if (q) run();
  }
  async function doSearch(q, t, scope, whole) {
    const out = $('#sres');
    if (!q) return;
    out.innerHTML = '';
    // lexical searches
    const sm = q.match(/^[Gg](\d+)$/);
    if (sm && LEX.concGreek[sm[1]]) { closeDialog(); return showConcordance('g', sm[1]); }
    if (/[Ͱ-Ͽἀ-῿]/.test(q) && !/\s/.test(q)) {
      const fq = fold(q);
      const hit = Object.keys(LEX.greek).find(k => fold(LEX.greek[k][0]) === fq);
      if (hit && LEX.concGreek[hit]) {
        out.innerHTML = `<div class="result" data-lex-g="${hit}"><div class="ref">Lexical form match</div><div class="txt grc">${esc(LEX.greek[hit][0])} — every occurrence (G${hit})</div></div><div id="sres2"></div>`;
      }
    }
    const tgt = $('#sres2') || out;
    tgt.innerHTML = '<div class="small">Searching…</div>';
    try { await loadAll(); } catch (e) { tgt.innerHTML = '<div class="none">Search needs every book. Some are not saved on this device yet; connect once to save them.</div>'; return; }
    const norm = t === 'lat' ? foldLat : fold;
    const nq = norm(q);
    const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp((whole ? '(^|[^\\p{L}])(' : '()(') + escRe(nq).replace(/\s+/g, '\\s+') + (whole ? ')(?=$|[^\\p{L}])' : ')'), 'u');
    const inScope = code => {
      const i = BOOKS.findIndex(b => b.code === code);
      return scope === 'all' || (scope === 'gospels' && i < 4) || (scope === 'paul' && i >= 5 && i <= 18) || (scope === 'cur' && code === current.book);
    };
    const res = [];
    for (let n = 0; n < VERSES.length && res.length < 1000; n++) {
      if (!inScope(VERSES[n].split('.')[0])) continue;
      const V = verseByN(n);
      if (!V) continue;
      const plain = plainVerse(V, t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
      const m = norm(plain).match(re);
      if (m) res.push([n, plain, m.index + m[1].length, m[2].length]);
    }
    tgt.innerHTML = `<div class="small" style="margin:6px 0">${res.length >= 1000 ? 'First 1000' : res.length} verse${res.length === 1 ? '' : 's'} found</div>` +
      res.map(([n, p, a, l]) => {
        // folded text keeps the same length for NFD-stripped strings only approximately; highlight using folded positions mapped on a per-char basis
        const mapped = markFolded(p, norm, a, l);
        return `<div class="result" data-goto="${n}"><div class="ref">${esc(refOf(n))}</div><div class="txt ${t === 'grc' ? 'grc' : ''}">${mapped}</div></div>`;
      }).join('');
  }
  function markFolded(p, norm, a, l) {
    // build index map from folded string positions to original
    let f = '', map = [];
    for (let i = 0; i < p.length; i++) { const x = norm(p[i]); for (let k = 0; k < x.length; k++) map.push(i); f += x; }
    const s = map[a] ?? 0, e = (map[a + l - 1] ?? p.length - 1) + 1;
    return esc(p.slice(0, s)) + '<mark>' + esc(p.slice(s, e)) + '</mark>' + esc(p.slice(e));
  }

  const PASSAGES = [
    ['The Gospels and Our Lord', [
      ['The Prologue of St. John (the “Last Gospel”)', 'JHN', 1, 1, 14], ['The Annunciation', 'LUK', 1, 26, 38], ['The Visitation', 'LUK', 1, 39, 45],
      ['The Nativity', 'LUK', 2, 1, 20], ['The Presentation in the Temple', 'LUK', 2, 22, 40], ['The Finding in the Temple', 'LUK', 2, 41, 52],
      ['The Baptism of the Lord', 'MAT', 3, 13, 17], ['The Wedding at Cana', 'JHN', 2, 1, 11], ['The Sermon on the Mount', 'MAT', 5, 1, 48],
      ['The Transfiguration', 'MAT', 17, 1, 9], ['The Bread of Life Discourse', 'JHN', 6, 22, 71], ['The Good Shepherd', 'JHN', 10, 1, 18],
      ['The Raising of Lazarus', 'JHN', 11, 1, 45], ['The Passion according to St. John', 'JHN', 18, 1, 42], ['The Resurrection', 'MAT', 28, 1, 10],
      ['The Road to Emmaus', 'LUK', 24, 13, 35], ['The Great Commission', 'MAT', 28, 16, 20], ['The Ascension', 'ACT', 1, 6, 11]]],
    ['Prayers and Canticles', [
      ['The Our Father (Pater Noster)', 'MAT', 6, 9, 13], ['The Hail Mary — the Angel’s greeting', 'LUK', 1, 28, 28], ['The Hail Mary — St. Elizabeth’s greeting', 'LUK', 1, 42, 42],
      ['The Magnificat', 'LUK', 1, 46, 55], ['The Benedictus', 'LUK', 1, 68, 79], ['The Nunc Dimittis', 'LUK', 2, 29, 32], ['Gloria in excelsis', 'LUK', 2, 14, 14],
      ['The Sanctus (“Holy, holy, holy”)', 'REV', 4, 8, 8], ['Agnus Dei (“Behold the Lamb of God”)', 'JHN', 1, 29, 29], ['Domine, non sum dignus', 'MAT', 8, 8, 8]]],
    ['The Church and the Sacraments', [
      ['Tu es Petrus — the Keys of the Kingdom', 'MAT', 16, 13, 20], ['Feed my sheep', 'JHN', 21, 15, 19], ['Binding and loosing', 'MAT', 18, 15, 20],
      ['Institution of the Eucharist (Matthew)', 'MAT', 26, 26, 29], ['Institution of the Eucharist (St. Paul)', '1CO', 11, 23, 29], ['Baptism: born of water and the Spirit', 'JHN', 3, 1, 8],
      ['Confession: whose sins you shall forgive', 'JHN', 20, 19, 23], ['Confirmation: the laying on of hands', 'ACT', 8, 14, 17], ['Anointing of the Sick', 'JAS', 5, 13, 16],
      ['Holy Orders', '1TI', 4, 12, 16], ['Matrimony: the great sacrament', 'EPH', 5, 21, 33], ['Pentecost', 'ACT', 2, 1, 41], ['The Council of Jerusalem', 'ACT', 15, 1, 29],
      ['Hold the traditions', '2TH', 2, 13, 16], ['The pillar and ground of the truth', '1TI', 3, 14, 16]]],
    ['Our Lady', [
      ['Behold thy Mother', 'JHN', 19, 25, 27], ['A woman clothed with the sun', 'REV', 12, 1, 6], ['Mary keeps these things in her heart', 'LUK', 2, 19, 19],
      ['Mary with the Apostles in prayer', 'ACT', 1, 12, 14], ['Born of a woman', 'GAL', 4, 4, 7]]],
    ['Faith, Hope and Charity', [
      ['The hymn to charity', '1CO', 13, 1, 13], ['Faith and works', 'JAS', 2, 14, 26], ['The great faith chapter', 'HEB', 11, 1, 40],
      ['The Last Judgment', 'MAT', 25, 31, 46], ['The Beatitudes', 'MAT', 5, 3, 12], ['The Vine and the branches', 'JHN', 15, 1, 17],
      ['Christ’s self-emptying (Kenosis hymn)', 'PHP', 2, 5, 11], ['Christ the image of the invisible God', 'COL', 1, 15, 20], ['Justified by faith', 'ROM', 5, 1, 11],
      ['The new heaven and the new earth', 'REV', 21, 1, 8]]],
  ];
  function openPassages() {
    dialog(`<h2>Notable passages ${closeBtn}</h2><div class="plist">${PASSAGES.map(([h, items]) => `<h3>${esc(h)}</h3>` +
      items.map(([t, b, c, v1, v2]) => `<a href="#/${b}/${c}/${v1}" data-close>${esc(t)}<span>${esc(navName(BOOK[b]))} ${c}:${v1}${v2 !== v1 ? '–' + v2 : ''}</span></a>`).join('')).join('')}</div>`);
  }

  function openNotes() {
    const refs = [...new Set([...bookmarks, ...Object.keys(notes)])].filter(r => VNUM[r] !== undefined).sort((a, b) => VNUM[a] - VNUM[b]);
    dialog(`<h2>Bookmarks &amp; notes ${closeBtn}</h2>${refs.length ? '' : '<div class="none">No bookmarks or notes yet. Click a verse number to bookmark a verse or write a note.</div>'}
      ${refs.map(r => `<div class="result" data-goto="${VNUM[r]}"><div class="ref">${bookmarks.includes(r) ? '★ ' : ''}${esc(refOf(VNUM[r]))}</div>${notes[r] ? `<div class="txt">${esc(notes[r])}</div>` : ''}</div>`).join('')}
      <div class="btnrow" style="margin-top:14px"><button id="exportNotes">Export notes, bookmarks &amp; flashcards (.json)</button><label class="small"><button id="importBtn">Import…</button><input type="file" id="importNotes" accept=".json" class="hidden"></label></div>`);
    $('#exportNotes').onclick = () => {
      const blob = new Blob([JSON.stringify({ notes, bookmarks, flashcards: { srs, studied } }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nt-study-notes.json'; a.click();
    };
    $('#importBtn').onclick = () => $('#importNotes').click();
    $('#importNotes').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(txt => { const x = JSON.parse(txt); notes = Object.assign(notes, x.notes || {}); bookmarks = [...new Set([...bookmarks, ...(x.bookmarks || [])])]; if (x.flashcards) { srs = Object.assign(srs, x.flashcards.srs || {}); studied = Object.assign(studied, x.flashcards.studied || {}); store.set('srs', srs); store.set('studied', studied); } store.set('notes', notes); store.set('bookmarks', bookmarks); openNotes(); go(current.book, current.c, null, { rerender: true }); });
    };
  }
  function editNote(n) {
    const r = VERSES[n];
    dialog(`<h2>Note — ${esc(refOf(n))} ${closeBtn}</h2><div class="ctx" style="margin-bottom:10px">${plainVerse(verseByN(n), 'dra')}</div>
      <textarea class="note" id="noteTxt" placeholder="Your reflection, a cross-reference, a point from the Catechism or the Fathers…">${esc(notes[r] || '')}</textarea>
      <div class="btnrow"><button id="noteSave">Save</button>${notes[r] ? '<button id="noteDel">Delete note</button>' : ''}</div>`);
    setTimeout(() => $('#noteTxt').focus(), 30);
    $('#noteSave').onclick = () => { const t = $('#noteTxt').value.trim(); if (t) notes[r] = t; else delete notes[r]; store.set('notes', notes); closeDialog(); go(current.book, current.c, null, { rerender: true }); };
    if ($('#noteDel')) $('#noteDel').onclick = () => { delete notes[r]; store.set('notes', notes); closeDialog(); go(current.book, current.c, null, { rerender: true }); };
  }

  function openSettings() {
    dialog(`<h2>Settings ${closeBtn}</h2>
      <div class="set-grid">
        <label>Theme</label><div><select id="setTheme"><option value="auto">Match system</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></div>
        <label>Text size</label><div><input type="range" id="setSize" min="15" max="30" value="${S.size}"> <span id="sizeVal">${S.size}px</span></div>
        <label>Interlinear glosses</label><div><label><input type="checkbox" id="setInter"${S.interlinear ? ' checked' : ''}> show English under each Greek and Latin word (with Greek parsing codes)</label></div>
        <label>Section headings</label><div><label><input type="checkbox" id="setHead"${S.headings ? ' checked' : ''}> show section headings and cross-references</label></div>
        <label>Words of Christ</label><div><label><input type="checkbox" id="setRed"${S.red ? ' checked' : ''}> in red (BSB)</label></div>
        <label>Supplied words</label><div><label><input type="checkbox" id="setSup"${S.supplied ? ' checked' : ''}> show words supplied by the translator in italics (BSB)</label></div>
        <label>Challoner’s notes</label><div><label><input type="checkbox" id="setCh"${S.challoner ? ' checked' : ''}> show the Douay-Rheims book introductions, chapter summaries and notes (‡)</label></div>
      </div>
      <div class="about">
        <h3>Offline use</h3>
        <p id="offlineState">${offlineText()}</p>
        ${installHTML()}
        <h3>About the texts</h3>
        <p><b>Douay-Rheims Bible</b> (Challoner revision, 1899 American edition) — the traditional Catholic English Bible, translated from the Latin Vulgate. Public domain. <i>The Revised Standard Version (including the RSV–Catholic Edition) is still under copyright and cannot be distributed with this app.</i></p>
        <p><b>Clementine Vulgate</b> (1592/1598) — the Latin Bible of the Church, declared authentic by the Council of Trent. Public domain.</p>
        <p><b>Greek New Testament</b> — the base text of the Berean Interlinear Bible, a modern critical text, with parsing and Strong’s numbers. Public domain. Where the Vulgate follows a different manuscript tradition (for example Luke 1:28 “blessed art thou among women”), a Latin or Douay-Rheims word may have no Greek counterpart.</p>
        <p><b>Berean Standard Bible</b> — a modern English translation made directly from the Greek, with word-for-word links to it. Public domain (2023). It is an ecumenical translation, not an approved Catholic edition; it is included for its exact Greek–English word links.</p>
        <h3>How words are linked</h3>
        <p>BSB ↔ Greek links come from the Berean interlinear tables. Vulgate ↔ Greek and Douay-Rheims ↔ Vulgate links were computed by statistical word alignment across the whole New Testament; they are reliable for most content words but are machine-made, so treat an occasional odd link with caution.</p>
        <h3>Notes and commentary</h3>
        <p><b>Challoner’s notes</b>: the annotations, book introductions and chapter summaries printed with the Douay-Rheims (from the Project Gutenberg edition, public domain). <b>Catena Aurea</b>: St. Thomas Aquinas’s chain of patristic commentary on the four Gospels, translated under John Henry Newman (Oxford, 1841–45; public domain; text from isidore.co).</p>
        <h3>Lexicons</h3>
        <p>Greek: <i>Strong’s Exhaustive Concordance</i> Greek dictionary (1890; Open Scriptures edition, CC BY-SA) plus the BSB interlinear glosses. Latin: William Whitaker’s <i>WORDS</i> dictionary and inflection tables, with the Latin forms analysed by this app.</p>
        <h3>Keyboard</h3>
        <p>← / → previous / next chapter · / search · Esc close panels.</p>
      </div>`);
    $('#setTheme').value = S.theme;
    if ($('#installBtn')) $('#installBtn').onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; openSettings(); };
    $('#setTheme').onchange = e => { S.theme = e.target.value; applySettings(); };
    $('#setSize').oninput = e => { S.size = +e.target.value; $('#sizeVal').textContent = S.size + 'px'; applySettings(); };
    $('#setInter').onchange = e => { S.interlinear = e.target.checked; applySettings(); };
    $('#setHead').onchange = e => { S.headings = e.target.checked; applySettings(); go(current.book, current.c, null, { rerender: true }); };
    $('#setRed').onchange = e => { S.red = e.target.checked; applySettings(); };
    $('#setSup').onchange = e => { S.supplied = e.target.checked; applySettings(); };
    $('#setCh').onchange = e => { S.challoner = e.target.checked; applySettings(); go(current.book, current.c, null, { rerender: true }); };
  }
  function applySettings() {
    const root = document.documentElement;
    if (S.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', S.theme);
    root.style.setProperty('--size', S.size + 'px');
    document.body.classList.toggle('interlinear', S.interlinear);
    document.body.classList.toggle('noheads', !S.headings);
    document.body.classList.toggle('nored', !S.red);
    document.body.classList.toggle('nosup', !S.supplied);
    saveSettings();
  }

  // verse menu
  function verseMenu(n, x, y) {
    $('.menu')?.remove();
    const r = VERSES[n];
    const m = document.createElement('div');
    m.className = 'menu';
    m.innerHTML = `<div class="small" style="padding:4px 10px">${esc(refOf(n))}</div>
      <button data-a="bm">${bookmarks.includes(r) ? '★ Remove bookmark' : '☆ Bookmark'}</button>
      <button data-a="note">✎ ${notes[r] ? 'Edit note' : 'Add note'}</button>
      ${S.challoner && challonerNote(verseByN(n)) ? '<button data-a="chnote">‡ Challoner’s note</button>' : ''}
      ${GOSPELS.includes(r.split('.')[0]) ? '<button data-a="catena">✠ Catena Aurea (the Fathers)</button>' : ''}
      <button data-a="copy">⧉ Copy verse (all texts)</button>
      <button data-a="link">🔗 Copy link to verse</button>`;
    document.body.appendChild(m);
    m.style.left = Math.min(x, innerWidth - 200) + 'px';
    m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
    m.onclick = e => {
      const a = e.target.dataset.a; if (!a) return;
      m.remove();
      const V = verseByN(n);
      if (a === 'bm') { bookmarks = bookmarks.includes(r) ? bookmarks.filter(b => b !== r) : [...bookmarks, r]; store.set('bookmarks', bookmarks); go(current.book, current.c, null, { rerender: true }); }
      if (a === 'note') editNote(n);
      if (a === 'chnote') showChalloner(n);
      if (a === 'catena') showCatena(n);
      if (a === 'copy') {
        const strip = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        const txt = `${refOf(n)}\nDouay-Rheims: ${strip(plainVerse(V, 'dra'))}\nVulgate: ${strip(plainVerse(V, 'lat'))}\nGreek: ${strip(plainVerse(V, 'grc'))}\nBSB: ${strip(plainVerse(V, 'bsb'))}`;
        navigator.clipboard?.writeText(txt);
      }
      if (a === 'link') { const [b, c, v] = r.split('.'); navigator.clipboard?.writeText(location.href.split('#')[0] + `#/${b}/${c}/${v}`); }
    };
    setTimeout(() => document.addEventListener('click', function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', h); } }), 0);
  }

  // ------------------------------------------------------------------ parsing tables (declensions and conjugations)
  // Latin tables are generated from Whitaker's stems and endings; Greek tables show every form found in the NT.
  const CASES_L = ['NOM', 'GEN', 'DAT', 'ACC', 'ABL', 'VOC'];
  const CASE_NAME = { NOM: 'Nominative', GEN: 'Genitive', DAT: 'Dative', ACC: 'Accusative', ABL: 'Ablative', VOC: 'Vocative', LOC: 'Locative',
    N: 'Nominative', G: 'Genitive', D: 'Dative', A: 'Accusative', V: 'Vocative' };
  const FREQ_SCORE = { A: 6, B: 5, C: 4, D: 3, E: 2, F: 1, I: 1, M: 1, N: 1, X: 3 };
  // Whitaker stores Latin with u and i only; show the Clementine spelling (v, j) as the Vulgate text does.
  const latSpell = w => w
    .replace(/(^|[aeiouy])u(?=[aeiouy])/g, (m, a) => a + 'v')
    .replace(/^u(?=[aeiou])/, 'v')
    .replace(/(^|[aeou])i(?=[aeou])/g, (m, a) => a + 'j');
  const latCite = s => s.replace(/[a-z]+/g, w => latSpell(w));   // dictionary forms in Vulgate spelling
  const genderOk = (ig, dg) => ig === 'X' || dg === 'X' || ig === dg || (ig === 'C' && (dg === 'M' || dg === 'F' || dg === 'C'));
  function latMatch(e, inf) {
    const [dp, ep] = e, ip = inf[1], p = inf[2];
    if (ip === 'VPAR' || ip === 'SUPINE') { if (dp !== 'V') return false; }
    else if (ip === 'PRON') { if (dp !== 'PRON' && dp !== 'PACK') return false; }
    else if (dp !== ip) return false;
    if (!(p[0] === ep[0] || p[0] === '0')) return false;
    if (!(p[1] === '0' || p[1] === ep[1])) return false;
    if (ip === 'N') return genderOk(p[4], ep[2]);
    if (ip === 'ADJ' && ep[2] !== 'X' && ep[2] !== p[5]) return false;
    if (ip === 'NUM' && ep[2] !== p[5]) return false;
    if (ip === 'V' || ip === 'VPAR') {
      const kind = ep[2] || '', voice = ip === 'V' ? p[3] : p[6];
      if (kind === 'DEP' && voice === 'ACTIVE' && ip === 'V') return false;
      if (kind === 'IMPERS' && ip === 'V' && p[5] !== '3') return false;
    }
    return true;
  }
  function latForms(e, rules) {
    // returns fn(pos, test) -> best form or ''
    const irregularStemOk = e[1][0] === '5' || e[1][0] === '6' || e[1][0] === '7';  // sum, eo, fero families
    return (pos, test) => {
      let best = null;
      for (const inf of rules) {
        if (inf[1] !== pos || !latMatch(e, inf) || !test(inf[2])) continue;
        const stem = e[2][inf[3] - 1] ?? '';
        if (stem === '' && !irregularStemOk) continue;
        if (stem === '' && inf[0] === '') continue;
        const sc = (FREQ_SCORE[inf[4]] ?? 3) + (inf[2][1] !== '0' ? 0.5 : 0) - (/^[ABH]$/.test(inf[5]) ? 3 : 0);
        if (!best || sc > best[0] || (sc === best[0] && inf[0].length > best[2])) best = [sc, stem + inf[0], inf[0].length];   // ties: the longer ending (-ris over -re, -erunt over -ere)
      }
      return best ? latSpell(best[1]) : '';
    };
  }
  const SUM = {
    'PRES IND': ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'], 'IMPF IND': ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
    'FUT IND': ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt'], 'PRES SUB': ['sim', 'sis', 'sit', 'simus', 'sitis', 'sint'],
    'IMPF SUB': ['essem', 'esses', 'esset', 'essemus', 'essetis', 'essent'] };
  const QUI_TABLE = [['Nominative', ['qui', 'quae', 'quod', 'qui', 'quae', 'quae']], ['Genitive', ['cujus', 'cujus', 'cujus', 'quorum', 'quarum', 'quorum']],
    ['Dative', ['cui', 'cui', 'cui', 'quibus', 'quibus', 'quibus']], ['Accusative', ['quem', 'quam', 'quod', 'quos', 'quas', 'quae']], ['Ablative', ['quo', 'qua', 'quo', 'quibus', 'quibus', 'quibus']]];
  const PERS = [['1', 'S'], ['2', 'S'], ['3', 'S'], ['1', 'P'], ['2', 'P'], ['3', 'P']];
  const PERS_LBL = ['1st sing.', '2nd sing.', '3rd sing.', '1st pl.', '2nd pl.', '3rd pl.'];
  const TENSE_L = { PRES: 'Present', IMPF: 'Imperfect', FUT: 'Future', PERF: 'Perfect', PLUP: 'Pluperfect', FUTP: 'Future perfect' };

  function ptable(head, rows, hi) {
    // rows: [label, [cells]]; hi: normalized form to highlight
    const cell = c => { const k = foldLat(c || ''); return `<td${c && hi && k === hi ? ' class="hit"' : ''}>${c ? esc(c) : '<span class="nf">—</span>'}</td>`; };
    return `<div class="para-wrap"><table class="para"><thead><tr><th></th>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, cs]) => `<tr><th>${esc(l)}</th>${cs.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function latinParadigm(ix, hiForm) {
    const P = D.paradigms.latin, e = P.ent[ix], L = LEX.latinEntries[ix];
    if (!e) return '<div class="none">Whitaker’s dictionary lists this word as an irregular or unique form, so it has no table.</div>';
    if (e[1][0] === "9") return `<div class="para-head"><span class="big lat">${esc(latCite(L[0]))}</span> <span class="small">${esc(L[1])} — ${esc(L[2])}</span></div><div class="none">This word is indeclinable: it keeps the same form in every case (common with Hebrew names in the Vulgate).</div>`;
    const F = latForms(e, P.infl);
    const hi = hiForm ? foldLat(hiForm) : '';
    const [pos, p] = e;
    let h = '';
    if (pos === 'N') {
      h += ptable(['Singular', 'Plural'], CASES_L.map(c => [CASE_NAME[c], ['S', 'P'].map(n => F('N', q => q[2] === c && q[3] === n))]).filter(r => r[1].some(Boolean)), hi);
    } else if (pos === 'ADJ' || pos === 'PRON' || pos === 'NUM') {
      const degs = pos === 'ADJ' ? (p[2] === 'X' ? ['POS', 'COMP', 'SUPER'] : [p[2]]) : [null];
      for (const dg of degs) {
        const g = (c, n, gn) => F(pos, q => q[2] === c && q[3] === n && (q[4] === gn || q[4] === 'X' || (gn !== 'N' && q[4] === 'C')) && (dg === null || q[5] === dg));
        const rows = CASES_L.map(c => [CASE_NAME[c], ['M', 'F', 'N'].flatMap(gn => [g(c, 'S', gn)]).concat(['M', 'F', 'N'].map(gn => g(c, 'P', gn)))]);
        if (pos === 'PRON' && p[2] === 'REL' && e[2][0] === 'qu') rows.splice(0, rows.length, ...QUI_TABLE.map(r => [...r]));
        // In Latin the neuter nominative, accusative and vocative are always identical: fill a gap from its partner.
        for (const col of [2, 5]) {
          const nomR = rows[0][1], accR = rows[3][1];
          if (!nomR[col] && accR[col]) nomR[col] = accR[col];
          if (!accR[col] && nomR[col]) accR[col] = nomR[col];
        }
        for (let k = rows.length - 1; k >= 0; k--) if (!rows[k][1].some(Boolean)) rows.splice(k, 1);
        if (!rows.some(r => r[1].some(Boolean))) continue;
        if (dg) h += `<h3>${{ POS: 'Positive', COMP: 'Comparative', SUPER: 'Superlative' }[dg]}</h3>`;
        h += ptable(['Masc. sg.', 'Fem. sg.', 'Neut. sg.', 'Masc. pl.', 'Fem. pl.', 'Neut. pl.'], rows, hi);
      }
    } else if (pos === 'V') {
      const dep = p[2] === 'DEP';
      const fin = (t, v, m, pp) => F('V', q => q[2] === t && q[3] === v && q[4] === m && q[5] === pp[0] && q[6] === pp[1]);
      const part = (t, v, c, n, gn) => F('VPAR', q => q[5] === t && q[6] === v && q[2] === c && q[3] === n && (q[4] === gn || q[4] === 'X' || (gn !== 'N' && q[4] === 'C')));
      const ppp = [part('PERF', 'PASSIVE', 'NOM', 'S', 'M'), part('PERF', 'PASSIVE', 'NOM', 'P', 'M')];
      const compound = (aux) => ppp[0] ? PERS.map((pp, k) => (k < 3 ? ppp[0] : ppp[1]) + ' ' + aux[k]) : PERS.map(() => '');
      if (dep) h += '<div class="small" style="margin-bottom:6px">Deponent verb: passive forms with active meaning.</div>';
      const block = (title, voice) => {
        let rows = ['PRES', 'IMPF', 'FUT', 'PERF', 'PLUP', 'FUTP'].map(t => [TENSE_L[t], PERS.map(pp => fin(t, voice, 'IND', pp))]);
        if (voice === 'PASSIVE') {
          rows = rows.map(([l, cs], k) => k === 3 ? [l, compound(SUM['PRES IND'])] : k === 4 ? [l, compound(SUM['IMPF IND'])] : k === 5 ? [l, compound(SUM['FUT IND'])] : [l, cs]);
        }
        let sub = ['PRES', 'IMPF', 'PERF', 'PLUP'].map(t => [TENSE_L[t], PERS.map(pp => fin(t, voice, 'SUB', pp))]);
        if (voice === 'PASSIVE') sub = sub.map(([l, cs], k) => k === 2 ? [l, compound(SUM['PRES SUB'])] : k === 3 ? [l, compound(SUM['IMPF SUB'])] : [l, cs]);
        const imp = [['Present', PERS.map(pp => pp[0] === '2' ? fin('PRES', voice, 'IMP', pp) : '')], ['Future', PERS.map(pp => pp[0] !== '1' ? fin('FUT', voice, 'IMP', pp) : '')]];
        if (!rows.some(r => r[1].some(Boolean))) return '';
        return `<h3>${title}</h3><h4>Indicative</h4>${ptable(PERS_LBL, rows, hi)}<h4>Subjunctive</h4>${ptable(PERS_LBL, sub, hi)}${imp.some(r => r[1].some(Boolean)) ? `<h4>Imperative</h4>${ptable(PERS_LBL, imp, hi)}` : ''}`;
      };
      if (!dep) h += block('Active voice', 'ACTIVE');
      h += block(dep ? 'Forms (deponent)' : 'Passive voice', 'PASSIVE');
      const inf = (t, v) => F('V', q => q[2] === t && q[3] === v && q[4] === 'INF');
      const fap = part('FUT', 'ACTIVE', 'NOM', 'S', 'M');
      const infs = dep
        ? [['Present', inf('PRES', 'PASSIVE')], ['Perfect', ppp[0] && ppp[0] + ' esse'], ['Future', fap && fap + ' esse']]
        : [['Present active', inf('PRES', 'ACTIVE')], ['Perfect active', inf('PERF', 'ACTIVE')], ['Future active', fap && fap + ' esse'],
          ['Present passive', inf('PRES', 'PASSIVE')], ['Perfect passive', ppp[0] && ppp[0] + ' esse']];
      h += `<h3>Infinitives</h3>${ptable(['Form'], infs.map(([l, f]) => [l, [f]]), hi)}`;
      const parts = [['Present active', 'PRES', 'ACTIVE'], ['Perfect passive', 'PERF', 'PASSIVE'], ['Future active', 'FUT', 'ACTIVE'], ['Gerundive (future passive)', 'FUT', 'PASSIVE']];
      h += `<h3>Participles</h3>${ptable(['Masculine', 'Feminine', 'Neuter', 'Genitive sg.'], parts.map(([l, t, v]) => [l, [...['M', 'F', 'N'].map(gn => part(t, v, 'NOM', 'S', gn)), part(t, v, 'GEN', 'S', 'M')]]).filter(r => r[1].some(Boolean)), hi)}`;
      const sup = ['ACC', 'ABL'].map(c => F('SUPINE', q => q[2] === c));
      if (sup.some(Boolean)) h += `<h3>Supine</h3>${ptable(['Accusative', 'Ablative'], [['', sup]], hi)}`;
    } else if (pos === 'PACK') {
      h = '<div class="none">This pronoun is made of <i>qui</i> or <i>quis</i> plus an unchanging suffix (for example <i>quidam</i> = <i>qui</i> + <i>-dam</i>, <i>quisque</i> = <i>quis</i> + <i>-que</i>). Decline the first part like <i>qui</i>/<i>quis</i> and keep the suffix: <i>cujusdam</i>, <i>cuique</i>, <i>quemdam</i>.</div>';
    } else {
      h = '<div class="none">No table for this part of speech.</div>';
    }
    return `<div class="para-head"><span class="big lat">${esc(latCite(L[0]))}</span> <span class="small">${esc(L[1])} — ${esc(L[2])}</span></div>` + h +
      '<p class="small">Generated from William Whitaker’s <i>WORDS</i> stems and endings. Spelling follows the Clementine Vulgate (v, j). A few rare or irregular forms may differ from the standard grammars.</p>';
  }

  const G_TENSE = { P: 'Present', I: 'Imperfect', F: 'Future', A: 'Aorist', R: 'Perfect', L: 'Pluperfect' };
  const G_MOOD = { I: 'Indicative', S: 'Subjunctive', O: 'Optative', M: 'Imperative', N: 'Infinitive', P: 'Participle' };
  const G_VOICE = { A: 'active', M: 'middle', P: 'passive', 'M/P': 'middle/passive' };
  function greekParadigm(strong, hiMorph) {
    const forms = Object.assign({}, D.paradigms.greek[strong] || {});
    // A few forms (mostly of εἰμί) are tagged without a voice, e.g. V-PI-3S, while the rest are V-PIA-3S:
    // file them with the active forms so the table has one row per tense.
    for (const c of Object.keys(forms)) {
      const m = c.match(/^V-([PIFARL])([ISOMNP])(-.*)?$/);
      if (!m) continue;
      const withA = `V-${m[1]}${m[2]}A${m[3] || ''}`;
      if (!forms[withA]) forms[withA] = forms[c];
      delete forms[c];
    }
    if (hiMorph) hiMorph = hiMorph.replace(/^V-([PIFARL])([ISOMNP])(-|$)/, 'V-$1$2A$3');
    const lx = LEX.greek[strong] || [];
    const lower = lx[0] && lx[0][0] === lx[0][0].toLowerCase();
    const show = f => (lower && f ? f[0].toLowerCase() + f.slice(1) : f);
    const codes = Object.keys(forms);
    const cell = code => { const f = forms[code]; return `<td${code === hiMorph ? ' class="hit"' : ''}>${f ? `<span class="grc">${esc(show(f))}</span>` : '<span class="nf">—</span>'}</td>`; };
    const table = (head, rows) => `<div class="para-wrap"><table class="para"><thead><tr><th></th>${head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, cs]) => `<tr><th>${esc(l)}</th>${cs.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
    let h = '';
    const verbs = codes.filter(c => c.startsWith('V-'));
    if (verbs.length) {
      const fin = {}, inf = [], part = {};
      for (const c of verbs) {
        const m = c.match(/^V-([PIFARL])([ISOMNP])(A|M\/P|M|P)?(?:-(.*))?$/);
        if (!m) continue;
        const [, t, md, v = ''] = m;   // some verbs (εἰμί) have no voice in their code
        if (md === 'N') inf.push(c);
        else if (md === 'P') (part[t + v] = part[t + v] || { t, v, codes: [] }).codes.push(c);
        else (fin[md] = fin[md] || {})[t + '|' + v] = true;
      }
      for (const md of ['I', 'S', 'O', 'M']) {
        if (!fin[md]) continue;
        const keys = Object.keys(fin[md]).sort((a, b) => 'PIFARL'.indexOf(a[0]) - 'PIFARL'.indexOf(b[0]) || a.localeCompare(b));
        h += `<h3>${G_MOOD[md]}</h3>` + table(PERS_LBL, keys.map(k => { const [t, v] = k.split('|'); return [`${G_TENSE[t]} ${G_VOICE[v] || ''}`, ['1S', '2S', '3S', '1P', '2P', '3P'].map(pn => `V-${t}${md}${v}-${pn}`)]; }));
      }
      if (inf.length) h += `<h3>Infinitives</h3>` + table(['Form'], inf.sort().map(c => { const m = c.match(/^V-(.)N(.*)$/); return [`${G_TENSE[m[1]]} ${G_VOICE[m[2]] || ''}`, [c]]; }));
      for (const k of Object.keys(part).sort((a, b) => 'PIFARL'.indexOf(a[0]) - 'PIFARL'.indexOf(b[0]))) {
        const { t, v } = part[k];
        h += `<h3>${G_TENSE[t]} ${G_VOICE[v] || ''} participle</h3>` + table(['Masc. sg.', 'Fem. sg.', 'Neut. sg.', 'Masc. pl.', 'Fem. pl.', 'Neut. pl.'],
          ['N', 'G', 'D', 'A', 'V'].map(cs => [CASE_NAME[cs], ['MS', 'FS', 'NS', 'MP', 'FP', 'NP'].map(gn => `V-${t}P${v}-${cs}${gn}`)])
            .filter(([, cs]) => cs.some(c => forms[c])));
      }
    }
    // nouns, adjectives, articles, pronouns: <prefix>-<case><gender?><person?><number>[-C|-S]
    const nom = codes.filter(c => !c.startsWith('V-')).map(c => ({ c, m: c.match(/^([A-Za-z]+)-([NGDAV])([MFN]?)([123]?)([SP])(?:-([CS]))?$/) })).filter(x => x.m);
    const groups = {};
    for (const { c, m } of nom) { const key = `${m[1]}|${m[4]}|${m[6] || ''}`; (groups[key] = groups[key] || []).push(m); }
    for (const key of Object.keys(groups)) {
      const [pre, person, deg] = key.split('|');
      const gens = [...new Set(groups[key].map(m => m[3]))].sort((a, b) => 'MFN'.indexOf(a) - 'MFN'.indexOf(b));
      const cols = [], head = [];
      for (const n of ['S', 'P']) for (const g of gens) { cols.push([g, n]); head.push(`${({ M: 'Masc. ', F: 'Fem. ', N: 'Neut. ', '': '' })[g]}${n === 'S' ? 'sg.' : 'pl.'}`); }
      const title = [person && `${person === '1' ? '1st' : person === '2' ? '2nd' : '3rd'} person`, deg && (deg === 'C' ? 'Comparative' : 'Superlative')].filter(Boolean).join(', ');
      if (title || Object.keys(groups).length > 1) h += `<h3>${title || 'Forms'}</h3>`;
      h += table(head, ['N', 'G', 'D', 'A', 'V'].map(cs => [CASE_NAME[cs], cols.map(([g, n]) => `${pre}-${cs}${g}${person}${n}${deg ? '-' + deg : ''}`)])
        .filter(([, cs]) => cs.some(c => forms[c])));
    }
    if (!h) h = '<div class="none">This word does not change its form (or has only one form in the New Testament).</div>';
    return `<div class="para-head"><span class="big grc">${esc(lx[0] || '')}</span> <span class="small">G${strong} — ${esc((lx[2] || '').slice(0, 140))}</span></div>` + h +
      '<p class="small">Every form of this word that occurs in the New Testament, arranged by its parsing. A dash means the form does not occur in the New Testament (it still exists in Greek).</p>';
  }
  async function openParadigm(spec) {
    const [kind, key, extra] = spec.split(':');
    dialog(`<h2>${kind === 'g' ? 'Greek' : 'Latin'} parsing table ${closeBtn}</h2><div id="paraBody" class="small">Loading…</div>`);
    try { await loadParadigms(); } catch (e) { $('#paraBody').innerHTML = '<div class="none">Could not load the tables. If you are offline, open the app once while connected so they are saved.</div>'; return; }
    $('#paraBody').className = '';
    $('#paraBody').innerHTML = kind === 'g' ? greekParadigm(key, extra) : latinParadigm(+key, extra && decodeURIComponent(extra));
    const hit = $("#paraBody .hit"), dlg = $("#dialog");
    if (hit) {
      dlg.scrollTop += hit.getBoundingClientRect().top - dlg.getBoundingClientRect().top - dlg.clientHeight / 2;
      const wrap = hit.closest('.para-wrap');   // on a phone the table may scroll sideways: bring the form into view
      if (wrap) wrap.scrollLeft += hit.getBoundingClientRect().right - wrap.getBoundingClientRect().right + 12;
    }
  }

  // ------------------------------------------------------------------ vocabulary flashcards (spaced repetition)
  // Card keys: "g:<strong>" (Greek) or "l:<latin entry index>". Review state lives in localStorage.
  let srs = store.get('srs', {});           // key -> {due, ivl, ef, reps, lapses}
  let studied = store.get('studied', {});   // key -> {n: verse where looked up, t: time}
  let srsDay = store.get('srsDay', { day: 0, fresh: 0 });
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  function noteStudied(key, n) {
    if (!key) return;
    studied[key] = { n, t: Date.now() };
    const ks = Object.keys(studied);
    if (ks.length > 3000) { ks.sort((a, b) => studied[a].t - studied[b].t).slice(0, ks.length - 3000).forEach(k => delete studied[k]); }
    store.set('studied', studied);
  }
  const vcount = s => (s ? s.split(',').length : 0);
  let freqCache = {};
  function freqList(lang) {
    if (freqCache[lang]) return freqCache[lang];
    const src = lang === 'g' ? LEX.concGreek : LEX.concLatin;
    return freqCache[lang] = Object.keys(src).map(k => [k, vcount(src[k])]).sort((a, b) => b[1] - a[1]).map(x => lang + ':' + x[0]);
  }
  function deckKeys(lang, deck) {
    if (deck === 'studied') return Object.keys(studied).filter(k => k[0] === lang).sort((a, b) => studied[b].t - studied[a].t);
    return freqList(lang).slice(0, +deck);
  }
  function deckStats(keys) {
    const d = today();
    let due = 0, fresh = 0, learned = 0;
    for (const k of keys) { const s = srs[k]; if (!s) fresh++; else { learned++; if (s.due <= d) due++; } }
    return { due, fresh, learned };
  }
  function cardInfo(key) {
    const [lang, id] = key.split(':');
    if (lang === 'g') {
      const lx = LEX.greek[id] || [];
      return { lang, id, word: lx[0] || 'G' + id, sub: lx[1] || '', cls: 'grc', pos: '', mean: lx[2] || '', extra: lx[5] ? 'BSB: ' + lx[5].replace(/ \(\d+\)/g, '').split('; ').filter(x => !/^v+$|^-$/.test(x)).join('; ') : '', occ: vcount(LEX.concGreek[id]) };
    }
    const e = LEX.latinEntries[id] || ['', '', ''];
    return { lang, id, word: latCite(e[0]), sub: "", cls: "lat", pos: e[1], mean: e[2], extra: '', occ: vcount(LEX.concLatin[id]) };
  }
  function nextIvl(s, grade) {
    s = s || { ivl: 0, ef: 2.5, reps: 0 };
    if (grade === 0) return 0;
    if (grade === 1) return Math.max(1, Math.round((s.ivl || 1) * 1.2));
    if (grade === 2) return s.reps === 0 ? 1 : s.reps === 1 ? 3 : Math.round(s.ivl * s.ef);
    return s.reps === 0 ? 4 : Math.round(Math.max(s.ivl, 1) * s.ef * 1.3);
  }
  const ivlLabel = d => d === 0 ? '<1 day' : d < 30 ? d + (d === 1 ? ' day' : ' days') : d < 365 ? Math.round(d / 30) + ' mo' : (d / 365).toFixed(1) + ' yr';
  function gradeCard(key, grade) {
    const s = srs[key] || { ivl: 0, ef: 2.5, reps: 0, lapses: 0 };
    const ivl = nextIvl(s, grade);
    if (grade === 0) { s.lapses = (s.lapses || 0) + 1; s.reps = 0; s.ef = Math.max(1.3, s.ef - 0.2); }
    else { s.reps++; s.ef = Math.max(1.3, s.ef + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0)); }
    s.ivl = ivl; s.due = today() + ivl;
    srs[key] = s;
    store.set('srs', srs);
  }

  let fc = { lang: 'g', deck: '100' };
  function openCards() {
    fc = Object.assign(fc, store.get('fcPrefs', {}));
    const nStudied = l => Object.keys(studied).filter(k => k[0] === l).length;
    const keys = deckKeys(fc.lang, fc.deck), st = deckStats(keys);
    const d = today();
    if (srsDay.day !== d) srsDay = { day: d, fresh: 0 };
    const newLeft = Math.max(0, S.newPerDay - srsDay.fresh);
    dialog(`<h2>Vocabulary flashcards ${closeBtn}</h2>
      <div class="srow">
        <select id="fcLang"><option value="g">Greek</option><option value="l">Latin</option></select>
        <select id="fcDeck">
          <option value="studied">Words I have looked up (${nStudied(fc.lang)})</option>
          <option value="100">Most frequent 100</option><option value="300">Most frequent 300</option>
          <option value="1000">Most frequent 1000</option>
        </select>
      </div>
      <div class="fc-stats"><div><b>${st.due}</b><span>due for review</span></div><div><b>${Math.min(st.fresh, newLeft)}</b><span>new today (of ${st.fresh} unseen)</span></div><div><b>${st.learned}</b><span>in progress or learned</span></div></div>
      <div class="btnrow"><button id="fcStart" class="primary"${st.due + Math.min(st.fresh, newLeft) ? '' : ' disabled'}>Study now</button>
        <label class="small">New cards per day <input type="number" id="fcNew" min="0" max="200" value="${S.newPerDay}" style="width:4.5em"></label></div>
      <p class="small">Cards come back on a spaced-repetition schedule: the better you know a word, the longer until you see it again. Your progress is saved in this browser (and included in Notes → Export). Clicking any Greek or Latin word while reading adds it to “Words I have looked up”.</p>`);
    $('#fcLang').value = fc.lang; $('#fcDeck').value = fc.deck;
    const re = () => { fc.lang = $('#fcLang').value; fc.deck = $('#fcDeck').value; store.set('fcPrefs', fc); openCards(); };
    $('#fcLang').onchange = re; $('#fcDeck').onchange = re;
    $('#fcNew').onchange = e => { S.newPerDay = Math.max(0, Math.min(200, +e.target.value || 0)); saveSettings(); openCards(); };
    $('#fcStart').onclick = () => startSession(keys);
  }
  function startSession(keys) {
    const d = today();
    if (srsDay.day !== d) srsDay = { day: d, fresh: 0 };
    const due = keys.filter(k => srs[k] && srs[k].due <= d).sort((a, b) => srs[a].due - srs[b].due);
    const fresh = keys.filter(k => !srs[k]).slice(0, Math.max(0, S.newPerDay - srsDay.fresh));
    const queue = [...due, ...fresh];
    let done = 0;
    const show = () => {
      const key = queue.shift();
      if (!key) {
        dialog(`<h2>Flashcards ${closeBtn}</h2><div class="fc-done">Done for now — ${done} card${done === 1 ? '' : 's'} reviewed. Come back tomorrow for the next ones.</div><div class="btnrow"><button id="fcBack">Back to decks</button></div>`);
        $('#fcBack').onclick = openCards; return;
      }
      const c = cardInfo(key), isNew = !srs[key];
      dialog(`<h2>Flashcards <span class="small" style="font-weight:400">${queue.length + 1} left</span> ${closeBtn}</h2>
        <div class="fc-card">${isNew ? '<span class="fc-new">new</span>' : ''}
          <div class="fc-word ${c.cls}">${esc(c.cls === 'lat' ? c.word.split(',')[0] : c.word)}</div>
          <div class="fc-sub">${c.cls === 'lat' ? esc(c.word) : esc(c.sub)}</div>
          <div id="fcBack" class="hidden">
            <div class="fc-mean">${c.pos ? `<i>${esc(c.pos)}.</i> ` : ''}${esc(c.mean)}</div>
            ${c.extra ? `<div class="small">${esc(c.extra)}</div>` : ''}
            <div class="small">In ${c.occ} verse${c.occ === 1 ? '' : 's'} of the New Testament.</div>
            <div id="fcEx" class="fc-ex"></div>
          </div>
        </div>
        <div class="btnrow fc-btns" id="fcShowRow"><button id="fcShow" class="primary">Show answer <span class="kbd">Space</span></button></div>
        <div class="btnrow fc-btns hidden" id="fcGrades">${['Again', 'Hard', 'Good', 'Easy'].map((l, g) => `<button data-grade="${g}" class="g${g}">${l}<span>${ivlLabel(nextIvl(srs[key], g))}</span></button>`).join('')}</div>`);
      const reveal = () => { $('#fcBack').classList.remove('hidden'); $('#fcShowRow').classList.add('hidden'); $('#fcGrades').classList.remove('hidden'); example(key); };
      $('#fcShow').onclick = reveal;
      $$('#fcGrades [data-grade]').forEach(b => b.onclick = () => grade(+b.dataset.grade));
      const grade = g => {
        if (isNew) { srsDay.fresh++; store.set('srsDay', srsDay); }
        gradeCard(key, g); done++;
        if (g === 0) queue.splice(Math.min(3, queue.length), 0, key);   // see it again shortly
        show();
      };
      keyHandler = e => {
        if ($('#overlay').classList.contains('hidden') || !$('#fcShowRow')) { keyHandler = null; return; }
        if (!$('#fcShowRow').classList.contains('hidden')) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); reveal(); } }
        else if (/^[1-4]$/.test(e.key)) grade(+e.key - 1);
      };
    };
    show();
  }
  let keyHandler = null;
  async function example(key) {
    const [lang, id] = key.split(':');
    const st = studied[key];
    const list = decode(lang === 'g' ? LEX.concGreek[id] : LEX.concLatin[id]);
    const n = st && st.n !== undefined ? st.n : list[0];
    if (n === undefined) return;
    const box = $('#fcEx');                 // this card's box: by the time the book loads, another card may be showing
    if (!box) return;
    try { await loadBook(VERSES[n].split('.')[0]); } catch (e) { return; }
    const V = verseByN(n);
    if (!V || !box.isConnected) return;
    let idx, t;
    if (lang === 'g') { t = 'grc'; idx = new Set(V.g.map((g, i) => g[1] == id ? i : -1).filter(i => i >= 0)); }
    else { t = 'lat'; idx = new Set(LW(V).map((w, j) => { const f = LEX.latinForms[w[1]]; return f[1].length && f[1][w[3] || 0][0] == id ? j : -1; }).filter(j => j >= 0)); }
    const dra = new Set(); idx.forEach(i => related(V, t, i).dra.forEach(k => dra.add(k)));
    box.innerHTML = `<div class="conc-ref">${esc(refOf(n))}</div><div class="ctx ${t === 'grc' ? 'grc-txt' : ''}">${plainVerse(V, t, idx)}</div><div class="conc-sub">${plainVerse(V, 'dra', dra)}</div>`;
  }

  // ------------------------------------------------------------------ offline use (installable app)
  const DATA_CACHE = 'nt-data-2';   // keep in step with sw.js
  const DATA_FILES = () => ['paradigms', ...BOOKS.map(b => 'book_' + b.code), ...BOOKS.map(b => 'notes_' + b.code), ...GOSPELS.map(c => 'catena_' + c)].map(k => 'data/' + k + '.js');
  const offline = { state: 'off', done: 0, total: 0 };
  async function offlineSync() {
    if (!('caches' in window) || !navigator.serviceWorker || location.protocol === 'file:') return;
    const files = DATA_FILES();
    offline.total = files.length; offline.state = 'saving';
    const c = await caches.open(DATA_CACHE);
    let done = 0;
    for (const f of files) {
      if (!(await caches.match(f))) {
        try { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); await c.put(f, r); } catch (e) { offline.state = 'paused'; updateOfflineUI(); return; }   // no signal: try again next time
      }
      offline.done = ++done; updateOfflineUI();
    }
    offline.state = 'ready'; updateOfflineUI();
  }
  function offlineText() {
    if (location.protocol === 'file:') return 'Opened from a file: offline saving works on the website version (install it from there).';
    if (!navigator.serviceWorker) return 'This browser cannot save the app for offline use.';
    if (offline.state === 'ready') return '✓ Everything is saved on this device. The app works with no connection.';
    if (offline.state === 'saving') return `Saving for offline use… ${offline.done} of ${offline.total} files.`;
    if (offline.state === 'paused') return `Saving paused (no connection) at ${offline.done} of ${offline.total} files. It continues next time you open the app online.`;
    return 'Preparing offline copy…';
  }
  function updateOfflineUI() { const el = $('#offlineState'); if (el) el.textContent = offlineText(); }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  function installHTML() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (standalone) return '<p class="small">Running as an installed app.</p>';
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    return `<div class="btnrow">${installEvt ? '<button id="installBtn">Install the app</button>' : ''}</div>
      <p class="small">${ios ? 'On iPhone or iPad: open this site in Safari, tap the Share button, then <b>Add to Home Screen</b>.' : installEvt ? '' : 'To install: use your browser’s menu and choose <b>Install app</b> or <b>Add to Home screen</b>.'}</p>`;
  }

  // ------------------------------------------------------------------ wiring
  function init() {
    applySettings();
    $('#bookSel').innerHTML = BOOKS.map(b => `<option value="${b.code}">${esc(navName(b))}</option>`).join('');
    $('#textTabs').innerHTML = ORDER.map(t => `<button class="tab" data-t="${t}" role="tab">${TEXTS[t].short}</button>`).join('');
    $('#bookSel').onchange = e => go(e.target.value, 1);
    $('#chapSel').onchange = e => go(current.book, +e.target.value);
    $('#prevBtn').onclick = () => { const p = prevChapter(current.book, current.c); if (p) go(p[0], p[1]); };
    $('#nextBtn').onclick = () => { const p = nextChapter(current.book, current.c); if (p) go(p[0], p[1]); };
    $('#textTabs').onclick = e => {
      const t = e.target.dataset.t; if (!t) return;
      if (S.mode === 'reading') S.text = t;
      else { S.parallel = S.parallel.includes(t) ? S.parallel.filter(x => x !== t) : [...S.parallel, t]; if (!S.parallel.length) S.parallel = [t]; }
      saveSettings();
      go(current.book, current.c, null, { rerender: true });
    };
    $$('.modes .seg').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; saveSettings(); go(current.book, current.c, null, { rerender: true }); });
    $('#searchBtn').onclick = () => openSearch();
    $('#passagesBtn').onclick = openPassages;
    $('#cardsBtn').onclick = openCards;
    const setMass = () => { const now = new Date(), p2 = x => String(x).padStart(2, "0"); $("#massBtn").href = `https://bible.usccb.org/bible/readings/${p2(now.getMonth() + 1)}${p2(now.getDate())}${p2(now.getFullYear() % 100)}.cfm`; };
    setMass(); $("#massBtn").addEventListener("click", setMass);
    $('#notesBtn').onclick = openNotes;
    $('#settingsBtn').onclick = openSettings;
    $('#panelClose').onclick = closePanel;
    $('#panelExpand').onclick = () => {
      const x = $('#panel').classList.toggle('expanded');
      $('#panelExpand').textContent = x ? '⤡' : '⤢';
      $('#panelExpand').title = x ? 'Shrink' : 'Expand';
    };
    $('#overlay').onclick = e => { if (e.target.id === 'overlay' || e.target.closest('[data-close]')) closeDialog(); };

    document.addEventListener('click', e => {
      const w = e.target.closest('.w');
      if (w && w.closest('#content')) { showWord(+w.dataset.n, w.dataset.t, +w.dataset.i); return; }
      const vn = e.target.closest('.vn');
      if (vn) { e.stopPropagation(); verseMenu(+vn.dataset.vn, e.clientX + 4, e.clientY + 8); return; }
      const fn = e.target.closest('sup.fn');
      if (fn) { openPanel('Footnote (BSB)', `<div class="card"><div class="def">${fn.dataset.fn}</div></div>`); return; }
      const chn = e.target.closest('[data-chnote]');
      if (chn) { showChalloner(+chn.dataset.chnote); return; }
      const cat = e.target.closest('[data-catena]');
      if (cat) { showCatena(+cat.dataset.catena); return; }
      const ca = e.target.closest('[data-ca]');
      if (ca) { const [code, i] = ca.dataset.ca.split(':'); renderCatena(code, D.catena[code], +i); return; }
      const pt = e.target.closest('[data-ptable]');
      if (pt) { openParadigm(pt.dataset.ptable); return; }
      const ni = e.target.closest('.note-ico');
      if (ni) { editNote(+ni.dataset.note); return; }
      const cg = e.target.closest('[data-conc-g]');
      if (cg) { showConcordance('g', cg.dataset.concG); return; }
      const cl = e.target.closest('[data-conc-l]');
      if (cl) { showConcordance('l', cl.dataset.concL); return; }
      const lg = e.target.closest('[data-lex-g]');
      if (lg) { closeDialog(); showConcordance('g', lg.dataset.lexG); return; }
      const gt = e.target.closest('[data-goto]');
      if (gt) { const [b, c, v] = VERSES[+gt.dataset.goto].split('.'); if (gt.closest('#dialog')) closeDialog(); go(b, +c, +v); return; }
      const vm = e.target.closest('[data-vmenu]');
      if (vm) { const r = vm.getBoundingClientRect(); verseMenu(+vm.dataset.vmenu, r.left - 120, r.bottom + 4); e.stopPropagation(); return; }
      const g = e.target.closest('[data-go]');
      if (g) { const [b, c] = g.dataset.go.split('/'); go(b, +c); return; }
    });
    window.addEventListener('hashchange', routeFromHash);
    document.addEventListener('keydown', e => {
      if (keyHandler && e.key !== 'Escape' && !$('#overlay').classList.contains('hidden') && !e.target.matches?.('input, textarea, select')) { keyHandler(e); if (keyHandler) return; }
      if (e.target.matches?.('input, textarea, select')) { if (e.key === 'Escape') { e.target.blur(); closeDialog(); } return; }
      if (e.key === 'Escape') { if (!$('#overlay').classList.contains('hidden')) closeDialog(); else closePanel(); }
      else if (e.key === 'ArrowLeft' && !e.metaKey && !e.altKey) $('#prevBtn').click();
      else if (e.key === 'ArrowRight' && !e.metaKey && !e.altKey) $('#nextBtn').click();
      else if (e.key === '/') { e.preventDefault(); openSearch(); }
    });
    $("#panelBody").innerHTML = PANEL_HINT;
    routeFromHash() || go(S.book, S.chapter);
    $('#loading').remove();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(offlineSync, 1500)).catch(() => {});
    }
  }
  function routeFromHash() {
    const m = location.hash.match(/^#\/([1-3A-Z]{3})\/(\d+)(?:\/(\d+))?/);
    if (m && BOOK[m[1]]) { go(m[1], +m[2], m[3] ? +m[3] : null); return true; }
    return false;
  }

  if (!LEX) { document.querySelector('#loading .status').textContent = 'Could not load data/lexicon.js — keep the “data” folder next to index.html.'; return; }
  init();
})();
