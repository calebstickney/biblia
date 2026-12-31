/* Biblia — Catholic Bible Study
 * Texts: Douay-Rheims (Challoner, 1899 American ed.), Berean Standard Bible, Clementine Vulgate,
 * Hebrew Old Testament (Westminster Leningrad Codex, from the Berean tables), Greek Septuagint (Brenton's edition),
 * Greek New Testament (Berean Interlinear base text).
 * Word-level links: BSB<->Hebrew and BSB<->Greek NT from the Berean interlinear tables;
 * the rest by statistical alignment (see build/). Each verse has a "hub" text the others link through:
 * the Hebrew in the Old Testament where there is one, otherwise the Greek. */
(function () {
  'use strict';
  const D = window.NTDATA;
  const LEX = D.lex;   // New Testament lexicon; the Old Testament one (D.lexOT) loads with the first OT book
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const TEXTS = {
    dra: { short: 'Douay-Rheims', long: 'Douay-Rheims (English, from the Vulgate)', cls: 'eng' },
    bsb: { short: 'BSB', long: 'Berean Standard Bible (English, from the Greek)', longOT: 'Berean Standard Bible (English, from the Hebrew)', cls: 'eng' },
    heb: { short: 'Hebrew', long: 'Hebrew Bible (Westminster Leningrad Codex)', cls: 'heb' },
    grc: { short: 'Greek', long: 'Greek New Testament', longOT: 'Greek Septuagint (LXX)', cls: 'grc' },
    lat: { short: 'Latin', long: 'Clementine Vulgate (Latin)', cls: 'lat' },
  };
  const ORDER = ['dra', 'bsb', 'heb', 'grc', 'lat'];

  // ------------------------------------------------------------------ settings
  const USER_KEYS = ['notes', 'bookmarks', 'srs'];   // what a backup protects (word look-ups are not worth a reminder)
  // ?selftest (build/check.sh): saved data under its own keys, so a test run never touches the reader's own notes and
  // settings; no offline copy and no backup reminder
  const SELFTEST = /[?&]selftest\b/.test(location.search), KEY = SELFTEST ? 'ntselftest.' : 'ntstudy.';
  if (SELFTEST) { window.__selftestErrors = []; addEventListener('error', e => __selftestErrors.push(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`)); addEventListener('unhandledrejection', e => __selftestErrors.push('unhandled: ' + (e.reason && e.reason.message || e.reason))); }
  const store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) {
      try { localStorage.setItem(KEY + k, JSON.stringify(v)); }
      catch (e) { if (USER_KEYS.includes(k)) toast('This browser could not save that: its storage is full or turned off. Export a backup from Notes.'); return; }
      if (USER_KEYS.includes(k)) markUnsaved();
    },
  };
  // Notes, bookmarks and flashcard progress exist only in this browser's storage, which a browser may clear
  // (Safari: after about a week without a visit, unless the app is on the Home Screen). So: ask the browser to keep it
  // once there is something to keep, and note when it first changed since the last backup, for the backup reminder.
  function markUnsaved() {
    if (!store.get('unsavedSince', 0)) store.set('unsavedSince', Date.now());
    if (!SELFTEST && navigator.storage && navigator.storage.persist && !markUnsaved.asked) { markUnsaved.asked = true; navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => { }); }
  }
  const storageKept = async () => { try { return !!(navigator.storage && navigator.storage.persisted && await navigator.storage.persisted()); } catch (e) { return false; } };
  const S = Object.assign({
    text: 'dra', mode: 'reading', parallel: ['dra', 'heb', 'grc', 'lat'], theme: 'auto', size: 20,
    headings: true, red: true, supplied: true, interlinear: false, challoner: true, newPerDay: 15, book: 'GEN', chapter: 1,
  }, store.get('settings', {}));
  if (!store.get('sawOT', false)) { if (!S.parallel.includes('heb')) S.parallel.push('heb'); store.set('sawOT', true); }   // show the Hebrew column once to people who used the NT-only version
  const saveSettings = () => store.set('settings', S);
  // The app may be open in two tabs (or a tab and the installed app). Each holds the notes, bookmarks and flashcard records in
  // memory and writes them whole, so take in what the other has saved, or the next save here would erase it.
  function syncUserData() {
    const was = JSON.stringify([notes, bookmarks]);
    notes = store.get('notes', {}); bookmarks = store.get('bookmarks', []);
    srs = store.get('srs', {}); studied = store.get('studied', {}); srsDay = store.get('srsDay', { day: 0, fresh: {} });
    if (JSON.stringify([notes, bookmarks]) !== was) refresh();
  }
  let notes = store.get('notes', {});
  let bookmarks = store.get('bookmarks', []);

  // ------------------------------------------------------------------ book metadata
  // Old Testament first (Catholic order), then the New. Verse numbers n count the NT first (0..N0-1), then the OT,
  // so that links, notes and flashcards saved before the Old Testament was added still point to the same verses.
  const OTM = D.booksOT || { books: [], n0: LEX.verses.length, count: 0 };
  const OT_BOOKS = OTM.books.map(b => ({ code: b[0], name: b[1], latin: b[2], greek: b[3], dra: b[4], cv: b[5], chapters: b[5].map(x => typeof x === 'number' ? x : x.length), hebrew: b[6], hasHeb: !!b[7], ot: true }));
  const NT_BOOKS = LEX.books.map(b => ({ code: b[0], name: b[1], latin: b[2], greek: b[3], dra: b[4], chapters: b[5], hasHeb: false, ot: false }));
  const BOOKS = [...OT_BOOKS, ...NT_BOOKS];
  const BOOK = Object.fromEntries(BOOKS.map(b => [b.code, b]));
  const BOOK_IX = Object.fromEntries(BOOKS.map((b, i) => [b.code, i]));
  const isOT = code => !!(BOOK[code] && BOOK[code].ot);
  const TM_BOOKS = tm => tm === 'OT' ? OT_BOOKS : NT_BOOKS;
  const tmOf = code => isOT(code) ? 'OT' : 'NT';
  const NAV_NAME = { REV: 'Apocalypse (Revelation)', '1SA': '1 Samuel (1 Kings)', '2SA': '2 Samuel (2 Kings)', '1KI': '1 Kings (3 Kings)', '2KI': '2 Kings (4 Kings)',
    '1CH': '1 Chronicles (1 Paralipomenon)', '2CH': '2 Chronicles (2 Paralipomenon)', EZR: 'Ezra (1 Esdras)', NEH: 'Nehemiah (2 Esdras)', TOB: 'Tobit (Tobias)',
    SNG: 'Song of Songs (Canticle)', SIR: 'Sirach (Ecclesiasticus)' };
  const navName = b => NAV_NAME[b.code] || b.name;
  const refName = code => code === 'PSA' ? 'Psalm' : BOOK[code].name;
  const N0 = OTM.n0;
  const OT_VERSES = [];
  for (const b of OT_BOOKS) b.cv.forEach((x, ci) => { const vs = typeof x === 'number' ? Array.from({ length: x }, (_, k) => k + 1) : x; for (const v of vs) OT_VERSES.push(`${b.code}.${ci + 1}.${v}`); });
  const VERSES = LEX.verses.concat(OT_VERSES);   // global n -> "MAT.1.1"
  const VNUM = {}; VERSES.forEach((r, i) => VNUM[r] = i);
  const lexN = n => n >= N0 ? D.lexOT : LEX;     // the lexicon a verse's word data refers to
  const lexV = V => lexN(V.n);
  // which texts a book has (the deuterocanonical books have no Hebrew and are not in the BSB)
  const hasText = (code, t) => !BOOK[code] ? false : t === 'heb' ? BOOK[code].hasHeb : t === 'bsb' ? (!isOT(code) || BOOK[code].hasHeb) : true;
  const textLong = (t, code) => (isOT(code) && TEXTS[t].longOT) || TEXTS[t].long;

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
  const loadLexOT = () => D.lexOT ? Promise.resolve(D.lexOT) : loadData('lexicon_ot');
  function loadBook(code) {
    const ot = isOT(code);
    if (D.books[code] && (!ot || D.lexOT) && D.books[code]._ready) return Promise.resolve(D.books[code]);
    loadNotes(code);                       // Challoner's notes come along with the book (small)
    const bk = D.books[code] ? Promise.resolve(D.books[code]) : loadData('book_' + code);
    return (ot ? Promise.all([bk, loadLexOT()]).then(r => r[0]) : bk).then(prepBook);
  }
  // Septuagint words are stored as [word, id, parsing] (+ ["", gloss] when the gloss is not that of the linked Hebrew word):
  // fill in the transliteration and the Hebrew-derived gloss once, when the book loads.
  function prepBook(b) {
    if (b._ready) return b;
    if (isOT(b.code)) for (const ch of b.chapters) for (const V of ch) {
      V.g.forEach((g, i) => {
        if (g.length < 4) g[3] = '';
        if (!g[3] && g[1] !== '') g[3] = grTranslit(g[0]);
        if (!g[4]) { const h = V.gh && V.gh[i] >= 0 && V.hb[V.gh[i]]; g[4] = h ? h[4] : ''; }
      });
    }
    b._ready = true;
    return b;
  }
  const GR_TR = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ē', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'ō' };
  function grTranslit(w) {
    const d = w.normalize('NFD');
    const rough = /̔/.test(d), cap = /^\p{Lu}/u.test(d);
    let s = d.toLowerCase().replace(/\p{M}/gu, '').replace(/[^\p{L}]/gu, '').replace(/γ(?=[γκξχ])/g, 'n').replace(/([αεηο])υ/g, '$1u');
    let t = [...s].map(c => GR_TR[c] ?? c).join('');
    if (rough) t = /^r/.test(t) ? 'rh' + t.slice(1) : 'h' + t;
    return cap ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }
  const loadNotes = code => D.notes[code] ? Promise.resolve(D.notes[code]) : loadData('notes_' + code).catch(() => null);
  const GOSPELS = ['MAT', 'MRK', 'LUK', 'JHN'];
  const loadCatena = code => D.catena[code] ? Promise.resolve(D.catena[code]) : loadData('catena_' + code);
  const loadParadigms = ot => ot ? (D.paradigmsOT ? Promise.resolve(D.paradigmsOT) : loadData('paradigms_ot')) : (D.paradigms ? Promise.resolve(D.paradigms) : loadData('paradigms'));
  const loadAll = tm => Promise.all(TM_BOOKS(tm).map(b => loadBook(b.code)));
  function verseByN(n) {
    const [code, c, v] = VERSES[n].split('.');
    const bk = D.books[code];
    if (!bk) return null;
    return bk.chapters[c - 1].find(x => x.v == v) || null;
  }
  function refOf(n, short) { const [code, c, v] = VERSES[n].split('.'); return (short ? refName(code) : navName(BOOK[code])) + ' ' + c + ':' + v; }

  // per-verse word lists (cached)
  const ARTICLE = /^(the|a|an)$/i;
  const isLabel = g => g[1] === '' && /^⁽/.test(g[0]);   // "⁽5⁾": where a second Septuagint verse begins inside this verse
  const draLinks = (V, it) => (it[4] || []).filter(k => DW(V)[k] && !ARTICLE.test(DW(V)[k][0]));
  const LW = V => V._lw || (V._lw = V.l.filter(Array.isArray));
  // the English under a Latin word: a word that comes back from another part of the verse is shown once ("as long as" stays whole, "are are" does not)
  const glossWords = (ks, dw) => {
    const near = (a, b) => { for (let k = a + 1; k < b; k++) if (!ARTICLE.test(dw[k][0])) return false; return true; };
    const q = [...ks].sort((a, b) => a - b), out = []; let from = 0;      // from: where the present unbroken run starts
    q.forEach((k, i) => {
      if (i && !near(q[i - 1], k)) from = out.length;
      const w = dw[k][0].toLowerCase();
      if (!out.some((x, j) => (j < from || j === out.length - 1) && x.toLowerCase() === w)) out.push(dw[k][0]);
    });
    return out;
  };
  const DW = V => V._dw || (V._dw = V.d.filter(Array.isArray));
  // A capital that only opens a Douay sentence ("And") looks wrong under a Latin word inside its clause (autem): it is printed small there.
  // Names and titles keep theirs, and so does every capital inside a sentence.
  const KEEP_CAP = /^(I|O|God.*|Lord.*|Father|Son|Spirit|Holy|Word|Lamb|Almighty|Saviour|Redeemer|Maker|Creator|Sovereign|Antichrists?|Christ.*|Amen|Alleluia|Hosanna|Ave|Eloi|Raca|Alpha|Omega|Sabaoth|Gentiles?|Jew.*|Hebrew|Greek|Grecian|Latin|Syriac?n?|Egypt.*|Pharis.*|Pharao|Sadducees|Herodians|Nazarites?|Patriarchs|Epicureans|Stoics|Lycaonian|Indian|Macedonia|Parasceve|Azymes|Scenopegia|Phurim?|Thau|Terebinth|Lamentations|Probatica|Forum|Tyrannus|Solomon|Abraham|Benjamin|Aman|Aaron|Josue|Jerusalem|Jerusatem|Azotus|Canaan|Ariel|Dodo|Petra|Orient|Hon|Siba|Jesbaham|Ar|Amman|Obed|Paros|Iris)$/;
  const openers = V => {      // the Douay words that open a sentence, a clause or a speech
    if (V._open) return V._open;
    const s = V._open = new Set(); let k = 0, open = true;
    for (const t of V.d) if (Array.isArray(t)) { if (open) s.add(k); k++; open = false; } else open = /[^\s]/.test(t);
    return s;
  };
  const smallCaps = (V, it, words, ks, dw) => {
    if (!/^\p{Ll}/u.test(it[0])) return words;
    const first = new Set(ks.filter(k => openers(V).has(k)).map(k => dw[k][0]));
    return words.map(w => first.has(w) && !/^[A-Z]{2}/.test(w) && !KEEP_CAP.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
  };

  // ------------------------------------------------------------------ text helpers
  const romans = n => { const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
  const greekNum = n => { const u = ['', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ'], t = ['', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ϙ']; return (n >= 100 ? 'Ρ' : '') + t[Math.floor(n / 10) % 10] + u[n % 10] + 'ʹ'; };
  const hebNum = n => {   // Hebrew numerals (15 and 16 are written ט״ו and ט״ז, never as divine names)
    const h = ['', 'ק', 'ר', 'ש', 'ת'], t = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], u = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    let s = h[Math.floor(n / 100)] || ''; const r = n % 100;
    s += r === 15 ? 'טו' : r === 16 ? 'טז' : t[Math.floor(r / 10)] + u[r % 10];
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  };
  const fold = s => s.normalize('NFD').replace(/־/g, ' ').replace(/[֑-ׇ]/g, '').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ς/g, 'σ').replace(/[’']/g, "'");
  const foldLat = s => fold(s).replace(/j/g, 'i').replace(/v/g, 'u');
  const cleanGloss = t => (t === '-' ? '–' : /^\.\s*\.\s*\.$/.test(t) ? '…' : t.replace(/[\[\]{}]/g, ''));
  const supplied = t => esc(t).replace(/\[\[|\]\]/g, '').replace(/\[([^\]]*)\]/g, '<i class="sup">$1</i>').replace(/\{([^}]*)\}/g, '<i class="sup">$1</i>');
  const isSkip = t => t === '-' || t === '' || /^\.\s*\.\s*\.$/.test(t);
  const decode = s => { if (!s) return []; let n = 0; return s.split(',').map(x => (n += +x)); };

  function bookTitle(code, text) {
    const b = BOOK[code];
    if (text === 'heb') return { t: b.hebrew, sub: b.dra, cls: 'heb' };
    if (text === 'grc') return { t: b.greek, sub: b.dra, cls: 'grc' };
    if (text === 'lat') return { t: b.latin, sub: b.dra, cls: 'lat' };
    if (text === 'bsb') return { t: b.name, sub: b.dra, cls: '' };
    return { t: b.dra, sub: b.latin, cls: '' };
  }
  function chapLabel(text, c) {
    if (text === 'heb') return ['פֶּרֶק', hebNum(c)];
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
        if (isLabel(g)) return `<span class="lab">${esc(g[0])}</span>`;
        const gl = cleanGloss(g[4] || '');
        return `<span class="w${g[5] ? ' var' : ''}" data-t="grc" data-n="${n}" data-i="${i}">${esc(g[0])}<span class="mc">${esc(g[2])}</span><span class="gl">${esc(gl || '·')}</span></span>`;
      }).join(' ') || `<span class="none">[${V.gp ? 'in the Septuagint this is part of the previous verse' : 'not in the Septuagint'}]</span>`;
    }
    if (text === 'heb') {
      if (!V.hb || !V.hb.length) return `<span class="none">[${V.hp ? 'in the Hebrew this is part of the previous verse' : 'not in the Hebrew Bible'}]</span>`;
      // words joined by a maqaf (־) are written without a space
      return V.hb.map((h, i) => `<span class="w" data-t="heb" data-n="${n}" data-i="${i}">${esc(h[0])}<span class="mc">${esc(h[2])}</span><span class="gl">${esc(cleanGloss(h[4]) || '·')}</span></span>${/־$/.test(h[0]) ? '' : ' '}`).join('').trim();
    }
    if (text === 'lat') {
      let j = 0;
      const dw = DW(V);
      return V.l.map(it => {
        if (!Array.isArray(it)) return esc(it.replace(/[\[\]]/g, ""));
        const i = j++;
        const ks = draLinks(V, it), gl = smallCaps(V, it, glossWords(ks, dw), ks, dw).join(' ');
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
  const BSB_NONE = V => `<span class="none">[${V.hp ? 'in the Hebrew this is part of the previous verse' : 'not in the Hebrew Bible, so not in the BSB'}]</span>`;
  function bsbSegment(V, s, k) {
    let h = '';
    if (s.pre) h += esc(s.pre);
    if (!isSkip(s.t)) h += `<span class="w${s.red ? ' red' : ''}" data-t="bsb" data-n="${V.n}" data-i="${k}">${supplied(s.t)}</span>`;
    if (s.fn) h += `<sup class="fn" data-fn="${esc(s.fn)}" title="Footnote" tabindex="0" role="button" aria-label="Footnote">†</sup>`;
    if (s.post) h += esc(s.post);
    return h;
  }
  function verseMarks(V) {
    const r = VERSES[V.n];
    let h = '';
    if (bookmarks.includes(r)) h += '<span class="bm-ico" title="Bookmarked">★</span>';
    if (notes[r]) h += `<span class="note-ico" tabindex="0" role="button" aria-label="Your note" data-note="${V.n}" title="${esc(notes[r])}">✎</span>`;
    if (S.challoner && challonerNote(V)) h += `<span class="ch-ico" tabindex="0" role="button" aria-label="Challoner’s note" data-chnote="${V.n}" title="Challoner’s note">‡</span>`;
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
  // Challoner's chapter summaries follow the Douay-Rheims chapters: use the Douay chapter that begins within this chapter's first
  // verses (Psalm 23 here is Psalm 22 there; Mark 9 starts at Douay 8:39), none when there is no such chapter (Psalm 10 = Psalm 9:22-39).
  function chapSummary(code, c, chapter) {
    const N = D.notes[code];
    let dc = c;
    if (chapter && chapter.some(V => V.vr)) {
      dc = null;
      for (const V of chapter.slice(0, 3)) for (const r of V.vr || [`${c}.${V.v}`]) { const m = r.match(/^(\d+)\.1$/); if (m && dc === null) dc = +m[1]; }
      if (dc === null) return '';
    }
    const t = S.challoner && N && N.chap[dc];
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
    openPanel(`Catena Aurea — ${refOf(n)}`, '<div class="small" id="caWait">Loading the Catena Aurea…</div>');
    const wait = $('#caWait');
    let C;
    try { C = await loadCatena(code); } catch (e) { if (wait.isConnected) $('#panelBody').innerHTML = '<div class="none">Could not load the Catena Aurea. It is not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings.</div>'; return; }
    if (!wait.isConnected) return;   // something else was opened meanwhile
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

  // ---- phone bar: hide on scrolling down, show on scrolling up; swipe left / right for the next / previous chapter
  const phone = () => matchMedia('(max-width: 600px)').matches;
  function closeMenu() { document.body.classList.remove('menu-open'); $('#menuBtn')?.setAttribute('aria-expanded', 'false'); }
  function showBar() { document.body.classList.remove('bar-hidden'); }
  function initPhoneBar() {
    const reader = $('#reader'), bar = $('#topbar');
    const measure = () => document.body.style.setProperty('--barh', bar.offsetHeight + 'px');
    measure(); addEventListener('resize', measure);
    let lastY = 0, lastInput = 0;   // only the reader's own scrolling hides the bar, not jumps or layout changes
    const input = () => { lastInput = Date.now(); };
    for (const ev of ['touchmove', 'wheel', 'keydown']) (ev === 'keydown' ? document : reader).addEventListener(ev, input, { passive: true });
    reader.addEventListener('scroll', () => {
      const y = reader.scrollTop;
      if (!phone() || document.body.classList.contains('menu-open') || Date.now() < ignoreScrollUntil || Date.now() - lastInput > 1000) { lastY = y; return; }
      if (y < 40) showBar();
      else if (y > lastY + 6) { measure(); document.body.classList.add('bar-hidden'); }
      else if (y < lastY - 6) showBar();
      lastY = y;
    }, { passive: true });
    $('#locbar').addEventListener('click', showBar);
    let t0 = null;
    reader.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { t0 = null; return; }
      const p = e.touches[0];
      // not when the touch starts in something that scrolls sideways (parallel columns, tables)
      for (let el = e.target; el && el !== reader; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) { t0 = null; return; }
      t0 = { x: p.clientX, y: p.clientY, t: Date.now() };
    }, { passive: true });
    reader.addEventListener('touchend', e => {
      if (!t0 || !phone()) return;
      const p = e.changedTouches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y, dt = Date.now() - t0.t;
      t0 = null;
      if (dt > 700 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5 || String(getSelection()).trim()) return;
      $(dx < 0 ? '#nextBtn' : '#prevBtn').click();
    }, { passive: true });
  }

  function xrefHTML(x) {
    let h = esc(x);
    return h.replace(XREF_RE, (m, bk, c, v) => {
      const code = XREF_NAMES[bk.replace(/\s+/g, ' ')];
      return code ? `<a href="#/${code}/${c}/${v}">${m}</a>` : m;
    });
  }
  // book names as the BSB cross-references write them
  const XREF_NAMES = Object.assign(Object.fromEntries(BOOKS.map(b => [b.name, b.code])), { 'Psalm': 'PSA', 'Song of Solomon': 'SNG' });
  const XREF_RE = new RegExp('\\b(' + Object.keys(XREF_NAMES).sort((a, b) => b.length - a.length).map(n => n.replace(/ /g, '\\s')).join('|') + ')\\s(\\d+):(\\d+)(?:[–-]\\d+(?::\\d+)?)?', 'g');

  // A note under the chapter heading when the Vulgate / Douay-Rheims, Septuagint or Hebrew number the chapter differently
  // (the Psalms above all: Hebrew Psalm 23 is Psalm 22 in the Vulgate and the Septuagint).
  function chapNumNote(code, c, chapter, texts) {
    const word = code === 'PSA' ? 'Psalm' : 'chapter';
    // the other numbering's chapter here: one that begins within the first three verses, else that of the first verse
    // (so Mark 9, which opens with Douay 8:39 and then 9:1, gets no note, while Psalm 10 = Vulgate 9:22ff. gets "Psalm 9")
    const alt = key => {
      if (!chapter.some(V => V[key] && V[key].length)) return null;
      const has = V => key === 'gr' ? V.g.length : key === 'hr' ? V.hb && V.hb.length : V.l.length;   // skip verses without that text
      const refs = chapter.filter(has).slice(0, 3).flatMap(V => V[key] && V[key].length ? V[key] : [`${c}.${V.v}`]);
      const start = refs.find(r => /(^|\s)\d+\.1$/.test(r));
      return start || refs[0];
    };
    const chOf = r => { const m = r && r.match(/^(?:[A-Za-z ]+ )?(\d+)\./); return m ? +m[1] : null; };
    const parts = [];
    const vg = chOf(alt('vr')); if (vg && vg !== c && texts.some(t => t === 'dra' || t === 'lat')) parts.push(`the Vulgate and Douay-Rheims: ${word} ${vg}`);
    const gr = alt('gr'); const gc = chOf(gr);
    if (gc && (gc !== c || /^[A-Z]/.test(gr)) && texts.includes('grc')) parts.push(`the Septuagint: ${/^[A-Z]/.test(gr) ? gr.replace(/ \d+\..*/, ' ') : ''}${word} ${gc}`);
    const hc = chOf(alt('hr')); if (hc && hc !== c && texts.some(t => t === 'heb' || t === 'bsb')) parts.push(`the Hebrew: ${word} ${hc}`);
    return parts.length ? `<div class="chap-alt">In ${parts.join(' · in ')}</div>` : '';
  }

  // ------------------------------------------------------------------ chapter rendering
  function renderChapter(book, c) {
    const chapter = book.chapters[c - 1];
    const content = $('#content');
    document.body.classList.toggle('parallel', S.mode === 'parallel');
    if (S.mode === 'parallel') return renderParallel(book, c, chapter, content);
    const text = hasText(book.code, S.text) ? S.text : 'dra';
    let h = text !== S.text ? `<div class="none text-na">${esc(navName(book))} is not in the ${S.text === 'heb' ? 'Hebrew Bible' : 'Berean Standard Bible'}; it has come down in Greek (and Latin). Showing the Douay-Rheims.</div>` : '';
    if (c === 1) {
      const bt = bookTitle(book.code, text);
      h += `<div class="book-head"><div class="title ${bt.cls}" role="heading" aria-level="1">${esc(bt.t)}</div><div class="sub">${esc(bt.sub)}</div><div class="rule">✠ ✠ ✠</div></div>`;
      h += bookIntro(book.code);
    }
    const [lbl, num] = chapLabel(text, c);
    h += `<div class="chap-head${text === 'heb' ? ' heb' : ''}" role="heading" aria-level="2"><span class="lbl">${lbl}</span><span class="num">${num}</span></div>`;
    h += chapNumNote(book.code, c, chapter, [text]);
    h += chapSummary(book.code, c, chapter);
    h += `<div class="text ${TEXTS[text].cls}"${text === 'heb' ? ' dir="rtl" lang="he"' : ''}>`;
    let open = false, pcls = '';
    const openP = cls => { if (open) h += '</p>'; h += `<p class="${cls || ''}">`; open = true; pcls = cls; };
    chapter.forEach((V, vi) => {
      if (V.h && S.headings) { if (open) { h += '</p>'; open = false; } h += `<div class="section-h" role="heading" aria-level="3">${esc(V.h)}</div>`; if (V.x) h += `<div class="xref">${xrefHTML(V.x)}</div>`; }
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
        if (!V.e.length) { if (!open) openP(''); h += `<span class="verse" id="v${V.n}" data-n="${V.n}">${vnum}${V.n >= N0 ? BSB_NONE(V) : ''}`; }
        h += verseMarks(V) + '</span>';
      } else {
        if (first.par || !open || vi === 0 || !V.e.length) openP('');   // no BSB paragraphing (deuterocanonical books): a verse per paragraph, as in printed Douay Bibles
        h += `<span class="verse" id="v${V.n}" data-n="${V.n}">${vnum}${verseWords(V, text)}${verseMarks(V)}</span> `;
      }
    });
    if (open) h += '</p>';
    h += '</div>';
    h += chapterFooter(book, c);
    content.innerHTML = h;
  }

  function renderParallel(book, c, chapter, content) {
    let cols = ORDER.filter(t => S.parallel.includes(t) && hasText(book.code, t));
    if (!cols.length) cols = ['dra'];
    let h = `<table class="ptable"><colgroup><col style="width:44px">${cols.map(() => '<col>').join('')}</colgroup>`;
    h += `<thead><tr><th></th>${cols.map(t => `<th>${textLong(t, book.code)}</th>`).join('')}</tr></thead><tbody>`;
    if (c === 1) {
      h += `<tr class="bookrow"><td></td>${cols.map(t => { const bt = bookTitle(book.code, t); return `<td><div class="book-head"><div class="title ${bt.cls}">${esc(bt.t)}</div></div></td>`; }).join('')}</tr>`;
    }
    if (c === 1 && bookIntro(book.code)) h += `<tr class="introrow"><td></td><td colspan="${cols.length}">${bookIntro(book.code)}</td></tr>`;
    h += `<tr class="chaprow"><td></td>${cols.map(t => { const [l, nm] = chapLabel(t, c); return `<td><div class="chap-head${t === 'heb' ? ' heb' : ''}"><span class="lbl">${l}</span><span class="num">${nm}</span></div>${chapNumNote(book.code, c, chapter, [t])}</td>`; }).join('')}</tr>`;
    if (chapSummary(book.code, c, chapter)) h += `<tr class="sumrow"><td></td><td colspan="${cols.length}">${chapSummary(book.code, c, chapter)}</td></tr>`;
    chapter.forEach(V => {
      if (V.h && S.headings) h += `<tr class="hrow"><td></td><td colspan="${cols.length}"><div class="section-h" role="heading" aria-level="3">${esc(V.h)}</div>${V.x ? `<div class="xref">${xrefHTML(V.x)}</div>` : ''}</td></tr>`;
      h += `<tr class="verse" id="v${V.n}" data-n="${V.n}"><td><sup class="vn cn" data-vn="${V.n}" title="${refOf(V.n)}">${V.v}</sup>${verseMarks(V)}</td>`;
      for (const t of cols) {
        let body;
        if (t === 'bsb') body = V.e.length ? V.e.map((s, k) => bsbSegment(V, s, k)).join(' ') : BSB_NONE(V);
        else body = verseWords(V, t);
        h += `<td class="text ${TEXTS[t].cls}" data-label="${TEXTS[t].short}"${t === 'heb' ? ' dir="rtl" lang="he"' : ''}>${body}</td>`;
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
  // Previous / next chapter stay within the Testament (Malachi does not run on into Matthew).
  function prevChapter(code, c) {
    if (c > 1) return [code, c - 1];
    const L = TM_BOOKS(tmOf(code)), i = L.findIndex(b => b.code === code);
    return i > 0 ? [L[i - 1].code, L[i - 1].chapters.length] : null;
  }
  function nextChapter(code, c) {
    if (c < BOOK[code].chapters.length) return [code, c + 1];
    const L = TM_BOOKS(tmOf(code)), i = L.findIndex(b => b.code === code);
    return i < L.length - 1 ? [L[i + 1].code, 1] : null;
  }

  // ------------------------------------------------------------------ Mass readings
  // The day's readings (app/mass.js gives the celebration and the Lectionary citations), shown in the chosen text or in
  // parallel, like a chapter. Citations follow the New American Bible's verse numbers; they are converted to this edition's.
  const NAB_BOOK = { Gn: 'GEN', Ex: 'EXO', Lv: 'LEV', Nm: 'NUM', Dt: 'DEU', Jos: 'JOS', Jgs: 'JDG', Ru: 'RUT', '1 Sm': '1SA', '2 Sm': '2SA',
    '1 Kgs': '1KI', '2 Kgs': '2KI', '1 Chr': '1CH', '2 Chr': '2CH', Ezr: 'EZR', Neh: 'NEH', Tb: 'TOB', Jdt: 'JDT', Est: 'EST', '1 Mc': '1MA',
    '2 Mc': '2MA', Jb: 'JOB', Ps: 'PSA', Pss: 'PSA', Prv: 'PRO', Eccl: 'ECC', Sg: 'SNG', Wis: 'WIS', Sir: 'SIR', Is: 'ISA', Jer: 'JER', Lam: 'LAM',
    Bar: 'BAR', Ez: 'EZK', Dn: 'DAN', Hos: 'HOS', Jl: 'JOL', Am: 'AMO', Ob: 'OBA', Jon: 'JON', Mi: 'MIC', Na: 'NAM', Hb: 'HAB', Zep: 'ZEP',
    Hg: 'HAG', Zec: 'ZEC', Mal: 'MAL', Mt: 'MAT', Mk: 'MRK', Lk: 'LUK', Jn: 'JHN', Acts: 'ACT', Rom: 'ROM', '1 Cor': '1CO', '2 Cor': '2CO',
    Gal: 'GAL', Eph: 'EPH', Phil: 'PHP', Col: 'COL', '1 Thes': '1TH', '2 Thes': '2TH', '1 Tm': '1TI', '2 Tm': '2TI', Ti: 'TIT', Phlm: 'PHM',
    Heb: 'HEB', Jas: 'JAS', '1 Pt': '1PE', '2 Pt': '2PE', '1 Jn': '1JN', '2 Jn': '2JN', '3 Jn': '3JN', Jude: 'JUD', Rv: 'REV', Psalm: 'PSA', Psalms: 'PSA', Isaiah: 'ISA', Daniel: 'DAN', Luke: 'LUK', Exodus: 'EXO', Tobit: 'TOB', Judith: 'JDT' };
  // Where the Hebrew (and so the NAB) divides chapters differently from the English Bibles this edition follows:
  // [book, Hebrew chapter, first verse, last verse, English chapter, English first verse]
  const HEB_ENG = [['GEN', 32, 1, 1, 31, 55], ['GEN', 32, 2, 33, 32, 1], ['EXO', 7, 26, 29, 8, 1], ['EXO', 8, 1, 28, 8, 5], ['EXO', 21, 37, 37, 22, 1],
    ['EXO', 22, 1, 30, 22, 2], ['LEV', 5, 20, 26, 6, 1], ['LEV', 6, 1, 23, 6, 8], ['NUM', 17, 1, 15, 16, 36], ['NUM', 17, 16, 28, 17, 1], ['NUM', 30, 1, 1, 29, 40],
    ['NUM', 30, 2, 17, 30, 1], ['DEU', 13, 1, 1, 12, 32], ['DEU', 13, 2, 19, 13, 1], ['DEU', 23, 1, 1, 22, 30], ['DEU', 23, 2, 26, 23, 1], ['DEU', 28, 69, 69, 29, 1],
    ['DEU', 29, 1, 28, 29, 2], ['1SA', 21, 1, 1, 20, 42], ['1SA', 21, 2, 16, 21, 1], ['1SA', 24, 1, 1, 23, 29], ['1SA', 24, 2, 23, 24, 1], ['2SA', 19, 1, 1, 18, 33],
    ['2SA', 19, 2, 44, 19, 1], ['1KI', 5, 1, 14, 4, 21], ['1KI', 5, 15, 32, 5, 1], ['2KI', 12, 1, 1, 11, 21], ['2KI', 12, 2, 22, 12, 1], ['1CH', 5, 27, 41, 6, 1],
    ['1CH', 6, 1, 66, 6, 16], ['2CH', 1, 18, 18, 2, 1], ['2CH', 2, 1, 17, 2, 2], ['2CH', 13, 23, 23, 14, 1], ['2CH', 14, 1, 14, 14, 2], ['NEH', 3, 33, 38, 4, 1],
    ['NEH', 4, 1, 17, 4, 7], ['NEH', 10, 1, 1, 9, 38], ['NEH', 10, 2, 40, 10, 1], ['JOB', 40, 25, 32, 41, 1], ['JOB', 41, 1, 26, 41, 9], ['ECC', 4, 17, 17, 5, 1],
    ['ECC', 5, 1, 19, 5, 2], ['SNG', 7, 1, 1, 6, 13], ['SNG', 7, 2, 14, 7, 1], ['ISA', 8, 23, 23, 9, 1], ['ISA', 9, 1, 20, 9, 2], ['ISA', 64, 1, 11, 64, 2],
    ['JER', 8, 23, 23, 9, 1], ['JER', 9, 1, 25, 9, 2], ['EZK', 21, 1, 5, 20, 45], ['EZK', 21, 6, 37, 21, 1], ['HOS', 2, 1, 2, 1, 10], ['HOS', 2, 3, 25, 2, 1],
    ['HOS', 12, 1, 1, 11, 12], ['HOS', 12, 2, 15, 12, 1], ['HOS', 14, 1, 1, 13, 16], ['HOS', 14, 2, 10, 14, 1], ['JOL', 3, 1, 5, 2, 28], ['JOL', 4, 1, 21, 3, 1],
    ['JON', 2, 1, 1, 1, 17], ['JON', 2, 2, 11, 2, 1], ['MIC', 4, 14, 14, 5, 1], ['MIC', 5, 1, 14, 5, 2], ['NAM', 2, 1, 1, 1, 15], ['NAM', 2, 2, 14, 2, 1],
    ['ZEC', 2, 1, 4, 1, 18], ['ZEC', 2, 5, 17, 2, 1], ['MAL', 3, 19, 24, 4, 1]];
  // Esther's Greek additions, lettered A-F in the NAB, sit at the end of the book in the Vulgate: [letter, first, last, chapter, verse]
  const EST_ADD = [['A', 1, 11, 11, 2], ['A', 12, 17, 12, 1], ['B', 1, 7, 13, 1], ['C', 1, 11, 13, 8], ['C', 12, 30, 14, 1], ['D', 1, 16, 15, 4], ['E', 1, 24, 16, 1], ['F', 1, 10, 10, 4], ['F', 11, 11, 11, 1]];
  const GREEK_NUMBERED = new Set(['TOB', 'JDT', '1MA', '2MA', 'WIS', 'SIR', 'BAR', 'DAN']);
  const chapterOf = (book, c) => book.chapters[c - 1] || [];
  const refsOf = (V, c, key) => V[key] && V[key].length ? V[key].map(r => r.replace(/^[A-Za-z ]+ (?=\d)/, '').replace(/[a-z]+$/, '')) : (key === 'gr' && !V.g.length ? [] : [`${c}.${V.v}`]);
  // one NAB chapter:verse => the verse of this edition [chapter, verse object], or null
  function nabVerse(book, c, v, end) {
    const code = book.code;
    const at = (cc, vv) => { const V = chapterOf(book, cc).find(x => x.v == vv); return V ? [cc, V] : null; };
    if (code === 'EST' && /^[A-F]$/.test(c)) {
      const r = EST_ADD.find(([l, a, b]) => l === c && v >= a && v <= b);
      return r ? at(r[3], r[4] + v - r[1]) : null;
    }
    c = +c;
    if (code === 'PSA') {   // the Hebrew counts a psalm's title as its first verse or two
      const V1 = chapterOf(book, c)[0];
      // (seen in the Greek reference of its first verse: 50.3 for Psalm 51); a larger number is a psalm the Greek joins to the one
      // before it (9.22 for Psalm 10), which says nothing about titles
      const gv = V1 && V1.gr && V1.gr.length ? +V1.gr[V1.gr.length - 1].split('.').pop().replace(/\D+$/, '') : 1;
      const off = gv >= 2 && gv <= 3 ? gv - 1 : 0;
      const ch = chapterOf(book, c);
      return at(c, Math.min(Math.max(1, v - off), ch.length ? ch[ch.length - 1].v : 1));
    }
    if (GREEK_NUMBERED.has(code)) {   // numbered as in the Greek: find the verse through its Septuagint reference
      const want = `${c}.${v}`;
      for (let cc = Math.max(1, c - 2); cc <= Math.min(book.chapters.length, c + 2); cc++) {
        const hits = chapterOf(book, cc).filter(V => refsOf(V, cc, 'gr').includes(want));
        if (hits.length) return [cc, end ? hits[hits.length - 1] : hits[0]];
      }
      return at(c, v);
    }
    const m = HEB_ENG.find(([b, hc, a, z]) => b === code && hc === c && v >= a && v <= z);
    if (m) return at(m[4], m[5] + v - m[2]);
    return at(c, v);
  }
  // a parsed citation alternative => { code, verses: [verse objects in order], ref: this edition's reference }
  function massPassage(alt) {
    const code = NAB_BOOK[alt.book];
    const book = code && D.books[code];
    if (!book) return null;
    const out = [], seen = new Set();
    let shifted = false;
    for (const [c1, v1, c2, v2] of alt.spans) {
      const a = nabVerse(book, c1, v1, false), b = nabVerse(book, c2, v2, true);
      if (!a || !b) continue;
      if (a[0] != c1 || a[1].v != v1 || b[0] != c2 || b[1].v != v2) shifted = true;
      let started = false;
      for (let c = a[0]; c <= b[0]; c++) for (const V of chapterOf(book, c)) {
        if (V === a[1]) started = true;
        if (started && !seen.has(V)) { seen.add(V); out.push([c, V]); }
        if (V === b[1]) { started = false; c = b[0] + 1; break; }
      }
    }
    if (!out.length) return null;
    // this edition's reference, run by run: "Isaiah 63:16-17, 19; 64:3-8"
    const runs = [];
    for (const [c, V] of out) {
      const r = runs[runs.length - 1];
      const next = r && ((c === r.c2 && +V.v === +r.v2 + 1) || (c === r.c2 + 1 && +V.v === 1 && +r.v2 === +chapterOf(book, r.c2).slice(-1)[0].v));
      if (next) { r.c2 = c; r.v2 = V.v; } else runs.push({ c1: c, v1: V.v, c2: c, v2: V.v });
    }
    let ref = '', lastC = null;
    for (const r of runs) {
      const span = r.c2 !== r.c1 ? `${r.v1}\u2013${r.c2}:${r.v2}` : r.v2 !== r.v1 ? `${r.v1}\u2013${r.v2}` : `${r.v1}`;
      ref += lastC === null ? `${r.c1}:${span}` : r.c1 === lastC ? `, ${span}` : `; ${r.c1}:${span}`;
      lastC = r.c2;
    }
    ref = `${refName(code)} ${ref}`;
    return { code, verses: out.map(x => x[1]), ref, shifted };
  }
  const READING_NAME = { PG: 'Gospel at the Procession with Palms', 1: 'First Reading', P: 'Responsorial Psalm', 2: 'Second Reading', E: 'Epistle', G: 'Gospel' };
  const readingName = t => READING_NAME[t] || (/^R(\d)$/.test(t) ? `${ORD_WORD[+t.slice(1)]} Reading` : t);
  const ORD_WORD = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
  const nabRefName = alt => { const code = NAB_BOOK[alt.book]; return code ? alt.text.replace(alt.book, refName(code)) : alt.text; };
  let massDate = null, massDay = null;
  const massAlt = {};   // chosen alternative per reading ("date|mass|reading" => index)
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const shiftDay = (iso, k) => { const t = Date.UTC(...iso.split('-').map((x, i) => +x - (i === 1 ? 1 : 0))) + k * 86400000; return new Date(t).toISOString().slice(0, 10); };
  const loadLect = () => D.lect ? Promise.resolve(D.lect) : loadData('lectionary');

  async function showMass(date, opts = {}) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date || '') || shiftDay(date, 0) !== date) date = todayISO();   // also days that do not exist (February 31)
    const seq = ++goSeq;
    massDate = date; prayerId = null; current = { ...current, stale: true };   // the chapter is no longer on the page
    document.body.classList.remove('prayer');
    document.body.classList.add('mass');
    syncMassNav();
    const slow = setTimeout(() => { if (seq === goSeq) $('#content').innerHTML = '<div class="none" style="margin:40px auto;text-align:center">Loading the readings…</div>'; }, 250);
    let L;
    try { L = await loadLect(); } catch (e) { clearTimeout(slow); if (seq === goSeq) $('#content').innerHTML = '<div class="none" style="margin:40px auto;max-width:520px;text-align:center">Could not load the Mass readings. You seem to be offline and they have not been saved on this device yet.</div>'; return; }
    const M = BibliaMass.day(date, L);
    // the books these readings come from
    const codes = new Set();
    for (const ms of M.masses) for (const r of ms.readings) for (const a of BibliaMass.parse(r[1])) if (NAB_BOOK[a.book]) codes.add(NAB_BOOK[a.book]);
    try { await Promise.all([...codes].map(c => loadBook(c))); }
    catch (e) { clearTimeout(slow); if (seq === goSeq) $('#content').innerHTML = '<div class="none" style="margin:40px auto;max-width:520px;text-align:center">Some of these readings come from books not yet saved on this device. When you have a connection, choose “Save everything for offline use” in Settings to keep every book on this device.</div>'; return; }
    clearTimeout(slow);
    if (seq !== goSeq) return;
    massDay = M;
    renderMass(M);
    const hash = `#/mass/${date}`;
    setHash(hash, !opts.fromHash && !opts.keepScroll, `Mass, ${M.long}`);
    if (!opts.keepScroll) { $('#reader').style.scrollBehavior = 'auto'; $('#reader').scrollTop = 0; $('#reader').style.scrollBehavior = ''; }
    $('#locText').textContent = `${M.long}  ·  ${M.title}`;
    store.set('lastMass', date);
  }
  function syncMassNav() {
    $$('.testament .seg').forEach(b => b.classList.toggle('on', b.dataset.tm === 'MASS'));
    $('#massDate').value = massDate;
    $$('#textTabs .tab').forEach(b => {
      const t = b.dataset.t;
      b.classList.remove('na'); b.hidden = false;
      b.classList.toggle('on', S.mode === 'reading' ? t === S.text : S.parallel.includes(t));
      b.classList.toggle('par', S.mode === 'parallel');
      b.setAttribute('aria-selected', b.classList.contains('on'));
      b.title = S.mode === 'parallel' ? 'Show/hide this column' : TEXTS[t].long;
    });
    $$('.modes .seg').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  }
  function renderMass(M) {
    document.body.classList.toggle('parallel', S.mode === 'parallel');
    const rankName = { 1: '', 2: '', 3: 'Solemnity', 5: 'Feast', 7: 'Feast', 10: 'Memorial' }[/^The Commemoration of All the Faithful/.test(M.title) ? 0 : M.rank] || '';
    let h = `<div class="mass-head"><div class="mass-date">${esc(M.long)}</div><div class="title" role="heading" aria-level="1">${esc(M.title)}</div>`;
    h += `<div class="sub">${[rankName, M.also, `${M.season}`, `Sunday cycle ${M.cycle} · weekday cycle ${M.weekdayCycle}`].filter(Boolean).map(esc).join('  ·  ')}</div><div class="rule">✠ ✠ ✠</div></div>`;
    if (!M.masses.length || !M.masses.some(ms => ms.readings.length)) h += '<div class="none" style="text-align:center">No readings are listed for this day.</div>';
    M.masses.forEach((ms, mi) => {
      if (M.masses.length > 1 || ms.label) h += `<div class="mass-label" role="heading" aria-level="2">${esc(ms.label || 'Mass')}</div>`;
      ms.readings.forEach((r, ri) => {
        const alts = BibliaMass.parse(r[1]);
        const key = `${M.date}|${mi}|${ri}`;
        const ai = Math.min(massAlt[key] || 0, Math.max(0, alts.length - 1));
        const alt = alts[ai];
        const P = alt && massPassage(alt);
        h += `<section class="reading"><div class="r-head" role="heading" aria-level="3"><span class="r-type">${esc(readingName(r[0]))}</span> <span class="r-ref">${esc(alt ? nabRefName(alt) : r[1])}</span></div>`;
        if (alts.length > 1) h += `<div class="r-alts">${alts.map((a, k) => `<button class="${k === ai ? 'on' : ''}" data-alt="${key}|${k}">${esc(nabRefName(a))}</button>`).join('<span class="or">or</span>')}</div>`;
        const notes = [];
        if (P && P.shifted) notes.push(`In this edition’s numbering: ${P.ref}`);
        if (alt && alt.partial) notes.push('Verses marked a, b, c are read in part; the whole verse is shown.');
        if (notes.length) h += `<div class="r-note">${notes.map(esc).join(' ')}</div>`;
        if (!P) { h += '<div class="none">This passage could not be found in this edition.</div></section>'; return; }
        h += passageHTML(P) + '</section>';
      });
      if (ms.readings.some(r => r[0] === '1') && !ms.readings.some(r => r[0] === 'P')) h += '<div class="r-note" style="margin-top:-6px">(The Responsorial Psalm for this day is not in this edition’s data.)</div>';
    });
    h += `<div class="mass-foot small">Readings of the Lectionary for Mass as listed in the USCCB’s liturgical calendar (proper calendar of the United States: Epiphany, Ascension and Corpus Christi on Sundays). Psalm citations from the catholic-readings-api and lectio-api projects. Citations use the New American Bible’s verse numbers; the text shown is this edition’s (Douay-Rheims, Vulgate, Hebrew, Septuagint, Greek New Testament, BSB), so wording and verse divisions may differ from the Lectionary’s translation.</div>`;
    h += `<div class="btnrow" style="justify-content:space-between;margin-top:24px"><button data-massday="${shiftDay(M.date, -1)}">‹ ${esc(prettyDate(shiftDay(M.date, -1)))}</button><button data-massday="${shiftDay(M.date, 1)}">${esc(prettyDate(shiftDay(M.date, 1)))} ›</button></div>`;
    $('#content').innerHTML = h;
    keyPrep();
  }
  const prettyDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }); };
  // a reading's verses in the chosen text (with the Douay-Rheims where that text lacks the book), or in parallel columns
  function passageHTML(P) {
    if (S.mode === 'parallel') {
      let cols = ORDER.filter(t => S.parallel.includes(t) && hasText(P.code, t));
      if (!cols.length) cols = ['dra'];
      let h = `<table class="ptable mass-ptable"><colgroup><col style="width:44px">${cols.map(() => '<col>').join('')}</colgroup><thead><tr><th></th>${cols.map(t => `<th>${textLong(t, P.code)}</th>`).join('')}</tr></thead><tbody>`;
      for (const V of P.verses) {
        const [, c] = VERSES[V.n].split('.');
        h += `<tr class="verse" id="v${V.n}" data-n="${V.n}"><td><sup class="vn cn" data-vn="${V.n}" title="${refOf(V.n)}">${c}:${V.v}</sup>${verseMarks(V)}</td>`;
        for (const t of cols) h += `<td class="text ${TEXTS[t].cls}" data-label="${TEXTS[t].short}"${t === 'heb' ? ' dir="rtl" lang="he"' : ''}>${t === 'bsb' ? (V.e.length ? V.e.map((s, k) => bsbSegment(V, s, k)).join(' ') : BSB_NONE(V)) : verseWords(V, t)}</td>`;
        h += '</tr>';
      }
      return h + '</tbody></table>';
    }
    const text = hasText(P.code, S.text) ? S.text : 'dra';
    let h = text !== S.text ? `<div class="r-note">Not in the ${S.text === 'heb' ? 'Hebrew Bible' : 'Berean Standard Bible'}; shown in the Douay-Rheims.</div>` : '';
    h += `<div class="text ${TEXTS[text].cls}"${text === 'heb' ? ' dir="rtl" lang="he"' : ''}><p>`;
    let lastC = null;
    for (const V of P.verses) {
      const [, c] = VERSES[V.n].split('.');
      const label = lastC !== null && c !== lastC ? `${c}:${V.v}` : V.v;
      lastC = c;
      const body = text === 'bsb' ? (V.e.length ? V.e.map((s, k) => bsbSegment(V, s, k)).join(' ') : BSB_NONE(V)) : verseWords(V, text);
      h += `<span class="verse" id="v${V.n}" data-n="${V.n}"><sup class="vn" data-vn="${V.n}" title="${refOf(V.n)}">${label}</sup>${body}${verseMarks(V)}</span> `;
    }
    return h + '</p></div>';
  }
  // The address follows the page. Moving to another chapter, Mass day or prayer adds a history entry, so the browser's (or the
  // phone's) Back goes back to it; a new verse in the same chapter, a redrawn page, the first page and anything that came
  // from the address itself (a link, a typed address, Back) only replace the current entry.
  let navReady = false;
  const pageOf = h => (h || '').replace(/^(#\/[^/]+\/[^/]+).*$/, '$1');
  // title: what the browser's tab, history and bookmarks call the page (none for the bare address, which keeps the site's name)
  function setHash(hash, newPage, title) {
    whenAtPage(() => {
      if (location.hash !== hash) {
        if (newPage && navReady && pageOf(location.hash) !== pageOf(hash)) history.pushState(null, '', hash);
        else history.replaceState(null, '', hash);
      }
      if (title) document.title = `${title} — Biblia`;
    });
  }
  // ---- Back closes what is open over the page: a verse's menu, a window, the ☰ menu, and on phones the word card.
  // Each open layer has a history entry of its own above the page's, with the same address and the state { layer: 1, 2… }.
  // Back leaves the entry and the layer closes; a layer closed in any other way takes its entry along, so no press is wasted.
  const layers = () => [
    isPhone() && !$('#panel').classList.contains('hidden') && closePanel,
    document.body.classList.contains('menu-open') && closeMenu,
    !$('#overlay').classList.contains('hidden') && closeDialog,
    $('.menu') && (() => $('.menu').remove())].filter(Boolean);
  const depth = () => (history.state && history.state.layer) || 0;
  let traversing = 0, atPage = [];   // traversing: a step of our own through the history is under way (it ends with a popstate)
  function traverse(n) {
    const id = traversing = Date.now() + Math.random();
    history.go(n);
    setTimeout(() => { if (traversing === id) arrived(); }, 1500);   // should a browser not report it
  }
  function arrived() {
    traversing = 0;
    if (atPage.length && depth()) return traverse(-depth());
    const todo = atPage; atPage = [];
    todo.forEach(f => f());
    layersChanged();
  }
  // run f with the page's own entry current, not a layer's (addresses are only changed there)
  function whenAtPage(f) {
    if (traversing) atPage.push(f);
    else if (depth()) { atPage.push(f); traverse(-depth()); }
    else { f(); layersChanged(); }
  }
  function layersChanged() { setTimeout(matchLayers, 0); }
  function matchLayers() {
    if (traversing) return;
    const want = layers().length, have = depth();
    if (want < have) traverse(want - have);
    else for (let i = have + 1; i <= want; i++) history.pushState({ layer: i }, '', location.href);
  }
  function initLayers() {
    if (depth()) history.replaceState(null, '', location.href);   // reloaded while something was open: it no longer is
    addEventListener('popstate', () => {
      if (traversing) return arrived();
      for (let open = layers(); open.length > depth(); open = layers()) open.pop()();
      layersChanged();   // Forward onto the entry of a layer closed since
    });
    for (const ev of ['click', 'keydown']) document.addEventListener(ev, layersChanged, true);
  }
  function leaveMass() { massDate = null; massDay = null; prayerId = null; document.body.classList.remove('mass', 'prayer'); }
  // re-show what is on the page after a change of text, mode or settings
  function refresh() { if (massDate) showMass(massDate, { keepScroll: true }); else if (prayerId) showPrayer(prayerId, { keepScroll: true }); else go(current.book, current.c, null, { rerender: true }); }

  // ------------------------------------------------------------------ Prayers
  // app/prayers.js lists them. A prayer with its own text is shown in the language of the chosen text tab (Douay-Rheims and
  // BSB: English), or side by side in Parallel; its Scripture sources follow in this edition's texts. A prayer that is the
  // Scripture itself (the Shema, the Magnificat…) is shown straight from the Bible, with word study, like the Mass readings.
  const PRAYERS = (window.BibliaPrayers || []).flatMap(([group, list]) => list.map(p => ({ ...p, group })));
  const PRAYER = Object.fromEntries(PRAYERS.map(p => [p.id, p]));
  const LANG_OF = { dra: 'en', bsb: 'en', heb: 'he', grc: 'grc', lat: 'la' };
  const LANG_NAME = { en: 'English', la: 'Latin', grc: 'Greek', he: 'Hebrew' };
  const LANG_CLS = { en: 'eng', la: 'lat', grc: 'grc', he: 'heb' };
  const LANG_TEXT = { en: 'dra', la: 'lat', grc: 'grc', he: 'heb' };   // the text tab whose search a word of this language opens
  const LANG_ORDER = ['en', 'he', 'grc', 'la'];
  let prayerId = null;
  const prayerLangs = p => LANG_ORDER.filter(l => p.text && p.text[l]);
  // one passage of a prayer, in the shape passageHTML takes
  function prayerPassage([code, c1, v1, c2, v2, label]) {
    const book = D.books[code];
    if (!book) return null;
    const verses = [];
    for (let c = c1; c <= c2; c++) for (const V of chapterOf(book, c)) {
      const v = parseInt(V.v, 10);
      if ((c > c1 || v >= v1) && (c < c2 || v <= v2)) verses.push(V);
    }
    if (!verses.length) return null;
    const ref = `${refName(code)} ${c1}:${v1}${c2 !== c1 ? `–${c2}:${v2}` : v2 !== v1 ? `–${v2}` : ''}`;
    return { code, verses, ref, label, shifted: false };
  }
  // a prayer's own text in one language: paragraphs, line breaks, versicles; Hebrew, Greek and Latin words open a search
  function prayerTextHTML(p, lang) {
    const word = s => lang === 'en' ? esc(s) : s.split(/(\s+)/).map(w => {
      const bare = w.replace(/[^\p{L}\p{M}’']/gu, '').replace(/^[’']+|[’']+$/g, '');
      return bare && !/\s/.test(w) ? `<span class="pw" data-pw="${esc(lang)}|${esc(bare)}" tabindex="0" role="button">${esc(w)}</span>` : esc(w);
    }).join('');
    const line = s => {
      const m = s.match(/^([VR])\.\s+(.*)$/);
      return m ? `<span class="vr">${m[1] === 'V' ? '℣' : '℟'}</span> ${word(m[2])}` : word(s);
    };
    return `<div class="text ${LANG_CLS[lang]} prayer-text"${lang === 'he' ? ' dir="rtl" lang="he"' : ''}>` +
      p.text[lang].map(par => `<p>${par.split('\n').map(line).join('<br>')}</p>`).join('') + '</div>';
  }
  async function showPrayer(id, opts = {}) {
    const p = PRAYER[id] || PRAYERS[0];
    if (!p) return;
    const seq = ++goSeq;
    massDate = null; massDay = null;
    prayerId = p.id; current = { ...current, stale: true };
    document.body.classList.remove('mass');
    document.body.classList.add('prayer');
    syncPrayerNav();
    const codes = p.text ? [] : [...new Set((p.passages || []).map(x => x[0]).filter(c => BOOK[c]))];
    try { await Promise.all(codes.map(c => loadBook(c))); }
    catch (e) { if (!p.text) { if (seq === goSeq) $('#content').innerHTML = '<div class="none" style="margin:40px auto;max-width:520px;text-align:center">This prayer comes from a book not yet saved on this device. When you have a connection, choose “Save everything for offline use” in Settings to keep every book on this device.</div>'; return; } }
    if (seq !== goSeq) return;
    renderPrayer(p);
    const hash = `#/prayer/${p.id}`;
    setHash(hash, !opts.fromHash && !opts.keepScroll, p.title);
    if (!opts.keepScroll) { $('#reader').style.scrollBehavior = 'auto'; $('#reader').scrollTop = 0; $('#reader').style.scrollBehavior = ''; }
    $('#locText').textContent = `Prayers  ·  ${p.title}`;
    store.set('lastPrayer', p.id);
  }
  // The prayer view keeps its own choice of language (its buttons sit on the page; the Bible's text tabs and Reading/Parallel are
  // hidden there, and changing one never changes the other): pv.lang for a prayer's own text, pv.text for a prayer that is Scripture.
  const pv = Object.assign({ lang: 'en', text: 'dra', par: false }, store.get('prayerView', {}));
  const savePV = () => store.set('prayerView', pv);
  function syncPrayerNav() { $$('.testament .seg').forEach(b => b.classList.remove('on')); }
  // the texts a Scripture prayer can be read in (the Hebrew only where its books have it)
  const prayerTexts = p => ORDER.filter(t => (p.passages || []).some(x => BOOK[x[0]] && hasText(x[0], t)));
  const prChips = (attr, items, cur) => `<div class="pr-langs small" role="group" aria-label="Language">${items.map(([k, label]) => {
    const on = k === 'all' ? pv.par : !pv.par && k === cur;
    return `<button ${attr}="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}">${esc(label)}</button>`;
  }).join('')}</div>`;
  function renderPrayer(p) {
    document.body.classList.toggle('parallel', pv.par);
    const langs = prayerLangs(p);
    let h = `<div class="mass-head"><div class="mass-date">Prayers</div><div class="title" role="heading" aria-level="1">${esc(p.title)}</div>`;
    h += `<div class="sub">${[p.alt, p.text ? langs.map(l => LANG_NAME[l]).join(' · ') : ''].filter(Boolean).map(esc).join('  ·  ')}</div><div class="rule">✠ ✠ ✠</div></div>`;
    if (p.text) {
      const lang = langs.includes(pv.lang) ? pv.lang : langs.includes('en') ? 'en' : langs[0];
      if (langs.length > 1) h += prChips('data-prlang', [...langs.map(l => [l, LANG_NAME[l]]), ['all', 'Side by side']], lang);
      if (pv.par && langs.length > 1) h += `<div class="prayer-par" style="--cols:${langs.length}">${langs.map(l => `<div class="pp-col"><div class="pp-head">${LANG_NAME[l]}</div>${prayerTextHTML(p, l)}</div>`).join('')}</div>`;
      else h += prayerTextHTML(p, lang);
      if (h.includes('class="pw"')) h += '<div class="r-note">Click a Hebrew, Greek or Latin word of the prayer for its dictionary entry and grammar.</div>';
    } else {
      const texts = prayerTexts(p);
      p._text = texts.includes(pv.text) ? pv.text : 'dra'; p._texts = texts;
      h += prChips('data-prtext', [...texts.map(t => [t, t === 'dra' ? 'Douay-Rheims' : TEXTS[t].short]), ['all', 'Side by side']], p._text);
    }
    // a prayer with its own text lists its Scripture sources as links; a prayer that is Scripture shows the passages themselves
    const links = p.text ? (p.passages || []).filter(x => BOOK[x[0]]).map(([code, c1, v1, c2, v2, label]) =>
      `<a href="#/${code}/${c1}/${v1}">${esc(refName(code))} ${c1}:${v1}${c2 !== c1 ? `–${c2}:${v2}` : v2 !== v1 ? `–${v2}` : ''}</a>${label ? ` (${esc(label.charAt(0).toLowerCase() + label.slice(1))})` : ''}`) : [];
    if (p.note || links.length) h += `<div class="pr-note">${p.note ? esc(p.note) : ''}${links.length ? `<div class="pr-src">In Scripture: ${links.join(' · ')}</div>` : ''}</div>`;
    const ps = p.text ? [] : (p.passages || []).map(prayerPassage);
    if (ps.length) {
      for (const P of ps) {
        if (!P) continue;
        // shown in the prayer view's own choice of text, without touching the Bible's settings
        const keep = [S.mode, S.text, S.parallel];
        S.mode = pv.par ? 'parallel' : 'reading'; S.text = p._text; S.parallel = p._texts;
        try { h += `<section class="reading"><div class="r-head" role="heading" aria-level="3">${P.label ? `<span class="r-type">${esc(P.label)}</span> ` : ''}<span class="r-ref">${esc(P.ref)}</span></div>${passageHTML(P)}</section>`; }
        finally { [S.mode, S.text, S.parallel] = keep; }
      }
    }
    const i = PRAYERS.indexOf(p), prev = PRAYERS[i - 1], next = PRAYERS[i + 1];
    h += `<div class="btnrow" style="justify-content:space-between;margin-top:28px">${prev ? `<button data-prayer="${prev.id}">‹ ${esc(prev.title)}</button>` : '<span></span>'}<button data-prayers>All prayers</button>${next ? `<button data-prayer="${next.id}">${esc(next.title)} ›</button>` : '<span></span>'}</div>`;
    $('#content').innerHTML = h;
    keyPrep();
  }
  const prayerItem = (p, extra = '', lang = '') => {
    const langs = p.text ? prayerLangs(p).map(l => LANG_NAME[l]).join(', ') : p.langs ? p.langs : p.tm === 'OT' ? 'Hebrew, Greek, Latin, English' : 'Greek, Latin, English';
    return `<a href="#/prayer/${p.id}" data-close data-prayer="${p.id}"${lang ? ` data-pqlang="${lang}"` : ''}>${esc(p.title)}<span>${esc(p.alt ? p.alt.split(' · ')[0] + ' — ' : '')}${esc(langs)}</span>${extra}</a>`;
  };
  // Search the prayers: titles, Latin/Greek names and notes, every language of each prayer's text (accents, vowel points and Latin
  // spellings ignored: æ/ae, j/i, v/u) and, for prayers that are Scripture, their references and the Douay-Rheims text once loaded.
  function prayerHaystack(p) {
    const parts = [['', [p.title, p.alt, p.group, p.note].filter(Boolean).join(' · ')]];
    for (const l of prayerLangs(p)) parts.push([l, p.text[l].join(' ').replace(/\n/g, ' ')]);
    for (const x of p.passages || []) {
      const P = BOOK[x[0]] && D.books[x[0]] && prayerPassage(x);
      parts.push(['', `${BOOK[x[0]] ? refName(x[0]) : x[0]} ${x[1]}:${x[2]}`]);
      if (P && !p.text) parts.push(['en', P.verses.map(V => plainVerse(V, 'dra').replace(/<[^>]+>/g, '')).join(' ')]);
    }
    return parts;
  }
  function searchPrayers(q) {
    const nq = foldLat(q.trim());
    if (!nq) return null;
    const words = nq.split(/\s+/);
    const out = [];
    for (const p of PRAYERS) {
      const parts = prayerHaystack(p);
      const all = parts.map(([, s]) => foldLat(s)).join(' ');
      if (!words.every(w => all.includes(w))) continue;
      // a snippet from the text where the words occur, in that language
      let snip = '', lang = '';
      for (const [l, s] of parts) {
        const f = foldLat(s), i = f.indexOf(words[0]);
        if (!l || i < 0) continue;
        // folding drops accents and vowel points and spells out æ, so find the same place in the text itself
        const back = k => { let n = 0, o = 0; while (o < s.length && n < k) n += foldLat(s[o++]).length; return o; };
        const a = Math.max(0, back(i) - 40), b = Math.min(s.length, back(i + words[0].length) + 70);
        lang = l;
        snip = `<span class="pq-snip ${LANG_CLS[l]}">${LANG_NAME[l]}: ${a ? '…' : ''}${esc(s.slice(a, b))}${b < s.length ? '…' : ''}</span>`;
        break;
      }
      out.push(prayerItem(p, snip, p.text ? lang : ''));
    }
    return out;
  }
  function openPrayers() {
    let list = '';
    for (const [group, ps] of window.BibliaPrayers || []) list += `<h3>${esc(group)}</h3>` + ps.map(p => prayerItem(PRAYER[p.id])).join('');
    dialog(`<h2>Prayers ${closeBtn}</h2><div class="srow"><input type="text" id="prq" aria-label="Search the prayers" placeholder="Search the prayers — e.g. kingdom, gratia plena, ἐλέησον"></div><div class="plist" id="prlist">${list}</div>`);
    const run = () => {
      const r = searchPrayers($('#prq').value);
      $('#prlist').innerHTML = r === null ? list : r.length ? `<div class="small" style="margin:4px 0 8px">${r.length} prayer${r.length === 1 ? '' : 's'} found</div>${r.join('')}` : '<div class="none">No prayer contains these words.</div>';
    };
    $('#prq').oninput = run;
    // a result found in Latin, Greek or Hebrew opens the prayer in that language
    $('#prlist').addEventListener('click', e => {
      const a = e.target.closest('[data-pqlang]');
      if (!a || (!pv.par && pv.lang === a.dataset.pqlang)) return;
      pv.lang = a.dataset.pqlang; pv.par = false; savePV();
      if (prayerId === a.dataset.prayer) refresh();
    });
    $('#prq').onkeydown = e => { if (e.key === 'Enter') { const a = $('#prlist a'); if (a) a.click(); } };
    setTimeout(() => $('#prq').focus(), 30);
  }
  function stepPrayer(k) { const i = PRAYERS.findIndex(p => p.id === prayerId), p = PRAYERS[i + k]; if (p) showPrayer(p.id); }
  // A Hebrew, Greek or Latin word of a prayer opens the word-study card of that word: the same form found in the Scriptures
  // (the prayer's own Testament first), else the dictionary form; failing both, a search.
  const formIndex = {};   // "grc|NT" => Map(folded form => [n, i]) and exact forms
  function buildFormIndex(lang, tm) {
    const key = `${lang}|${tm}`;
    if (formIndex[key]) return formIndex[key];
    const exact = new Map(), folded = new Map(), norm = lang === 'la' ? foldLat : fold;
    const [lo, hi] = tm === 'OT' ? [N0, VERSES.length] : [0, N0];
    for (let n = lo; n < hi; n++) {
      const V = verseByN(n);
      if (!V) continue;
      const words = lang === 'grc' ? V.g.map(g => g[0]) : lang === 'he' ? (V.hb || []).map(h => h[0].replace(/[׃׀־]/g, '')) : LW(V).map(w => w[0]);
      words.forEach((w, i) => {
        const bare = w.replace(/[^\p{L}\p{M}’']/gu, '');
        if (!bare) return;
        if (!exact.has(bare)) exact.set(bare, [n, i]);
        const f = norm(bare);
        if (!folded.has(f)) folded.set(f, [n, i]);
      });
    }
    return formIndex[key] = { exact, folded, norm };
  }
  // Latin forms that do not occur in the Vulgate (e.g. "meruisti"): parse them with Whitaker's stems and endings (the data of the
  // parsing tables). Returns the best [entry index, ending rule, enclitic] or null.
  const latStems = {};
  function latAnalyze(word, ot) {
    const P = (ot ? D.paradigmsOT : D.paradigms), L = ot ? D.lexOT : LEX;
    if (!P || !L) return null;
    const key = ot ? 'OT' : 'NT';
    if (!latStems[key]) {
      const m = new Map();
      P.latin.ent.forEach((e, ix) => { if (e) e[2].forEach((s, k) => { if (s === '') return; const f = foldLat(s); if (!m.has(f)) m.set(f, []); m.get(f).push([ix, k + 1]); }); });
      latStems[key] = m;
    }
    const stems = latStems[key], kind = ot ? 'v' : 'l';
    const tries = [[foldLat(word), '']];
    for (const enc of ['que', 'ne', 've']) if (foldLat(word).endsWith(enc) && word.length > enc.length + 2) tries.push([foldLat(word).slice(0, -enc.length), enc]);
    const all = [];
    for (const [w, enc] of tries) for (const inf of P.latin.infl) {
      const end = inf[0];
      if (!w.endsWith(end)) continue;
      for (const [ix, k] of stems.get(w.slice(0, w.length - end.length)) || []) {
        if (k !== inf[3] || !latMatch(P.latin.ent[ix], inf)) continue;
        all.push([(FREQ_SCORE[inf[4]] ?? 3) + (concList(kind, ix) ? 4 : 0) - (enc ? 1 : 0), ix, inf, enc]);
      }
    }
    if (!all.length) return null;
    all.sort((a, b) => b[0] - a[0]);
    const [, ix, , enc] = all[0];
    // every way this form can be parsed as that word ("dative or ablative singular")
    const parses = [...new Set(all.filter(a => a[1] === ix && a[3] === enc).map(a => latParse(a[2])))];
    return [ix, parses, enc];
  }
  const PARSE_WORD = { NOM: 'nominative', GEN: 'genitive', DAT: 'dative', ACC: 'accusative', ABL: 'ablative', VOC: 'vocative', LOC: 'locative',
    S: 'singular', P: 'plural', M: 'masculine', F: 'feminine', N: 'neuter', C: 'common', X: '', POS: '', COMP: 'comparative', SUPER: 'superlative',
    PRES: 'present', IMPF: 'imperfect', FUT: 'future', PERF: 'perfect', PLUP: 'pluperfect', FUTP: 'future perfect', ACTIVE: 'active', PASSIVE: 'passive',
    IND: 'indicative', SUB: 'subjunctive', IMP: 'imperative', INF: 'infinitive', 1: '1st person', 2: '2nd person', 3: '3rd person', 0: '' };
  function latParse(inf) {
    const [, pos, p] = inf;
    const w = xs => xs.map(x => PARSE_WORD[x] ?? x).filter(Boolean).join(' ');
    if (pos === 'V') return w([p[2], p[3], p[4], p[5], p[6]]) + ' — verb';
    if (pos === 'VPAR') return w([p[2], p[3], p[4], p[5], p[6]]) + ' participle';
    if (pos === 'SUPINE') return w([p[2]]) + ' supine';
    return w([p[2], p[3], p[4], p[5]]) + ` — ${{ N: 'noun', ADJ: 'adjective', PRON: 'pronoun', NUM: 'numeral' }[pos] || pos.toLowerCase()}`;
  }
  function latAnalysisCard(word, ix, parses, enc, ot) {
    const L = ot ? D.lexOT : LEX, e = L.latinEntries[ix], kind = ot ? 'v' : 'l';
    const tbl = /^(noun|verb|adjective|pronoun|numeral)/.test(e[1]);
    const ob = occBtn(kind, ix, esc(latCite(e[0].split(',')[0])));
    return `<div class="card primary"><h4><span>Latin</span><span>${enc ? 'with enclitic -' + esc(enc) : ''}</span></h4><div class="big lat">${esc(word)}</div>${latinSayHTML(word)}
      <div class="kv"><div class="k">Dictionary form</div><div class="v lat">${esc(latCite(e[0]))}</div><div class="k">Part of speech</div><div class="v">${esc(e[1])}</div>
      <div class="k">Parsing</div><div class="v">${parses.slice(0, 4).map(x => `<span class="parse">${esc(x)}</span>`).join(' or ')}</div></div>
      <div class="def"><b>Meaning.</b> ${esc(e[2])}${enc ? ` <span class="small">(+ -${esc(enc)}: ${({ que: 'and', ne: 'interrogative particle', ve: 'or' }[enc])})</span>` : ''}</div>
      ${ob || tbl ? `<div class="btnrow">${ob}${tbl ? `<button data-ptable="${kind}:${ix}:${encodeURIComponent(enc ? word.slice(0, -enc.length) : word)}">${/^verb/.test(e[1]) ? 'Conjugation' : 'Declension'} table</button>` : ''}</div>` : ''}</div>`;
  }
  // a word of the prayers that is in neither the Scriptures nor the dictionaries' forms: app/prayers.js gives its dictionary form,
  // parsing and meaning; the dictionary form is linked to its entry when this edition has one
  function curatedCard(lang, w, x) {
    const [lemma, parse, gloss] = x;
    // a Greek dictionary form that the Scriptures use: its Strong's / LSJ entry and every verse with it
    let more = '';
    if (lang === 'grc') for (const [L, kind] of [[LEX, 'g'], [D.lexOT, 's']]) {
      if (!L) continue;
      const fl = fold(lemma);
      const k = Object.keys(L.greek).find(k => fold(L.greek[k][0] || '') === fl && concList(kind, k));
      if (k) { more = `<div class="btnrow">${occBtn(kind, k, esc(L.greek[k][0]))}</div>`; break; }
    }
    return `<div class="card primary"><h4><span>${LANG_NAME[lang]}</span></h4><div class="big ${LANG_CLS[lang]}">${esc(w)}</div>${lang === 'grc' ? greekSayHTML(w) : lang === 'la' ? latinSayHTML(w) : ''}
      <div class="kv"><div class="k">Dictionary form</div><div class="v ${LANG_CLS[lang]}">${esc(lemma)}</div><div class="k">Parsing</div><div class="v"><span class="parse">${esc(parse)}</span></div></div>
      <div class="def"><b>Meaning.</b> ${esc(gloss)}</div>${more}</div>`;
  }
  let prayerWordSeq = 0;
  async function prayerWord(el) {
    const [lang, w] = el.dataset.pw.split('|');
    const p = PRAYER[prayerId];
    $$('#content .pw.sel').forEach(x => x.classList.remove('sel'));
    el.classList.add('sel');
    const first = lang === 'he' || (p && p.tm === 'OT') ? 'OT' : 'NT';
    const tms = (lang === 'he' ? ['OT'] : [first, first === 'OT' ? 'NT' : 'OT']).filter(tm => tm === 'NT' || OT_BOOKS.length);
    const t = LANG_TEXT[lang];
    const token = ++prayerWordSeq;   // a later click, or leaving the prayer, makes this lookup's answer stale
    const stale = () => token !== prayerWordSeq || prayerId !== (p && p.id);
    openPanel(`“⁨${w}⁩”`, '<div class="small">Looking the word up…</div>');
    const title = `“⁨${w}⁩” — ${p ? p.title : 'Prayer'}`;
    // Cheapest first: the prayer's own Testament, then the table of words found in no Scripture, then (Latin) Whitaker's
    // endings, and only then the other Testament, whose books may still have to be downloaded.
    const formsIn = async tm => {
      try { if (tm === 'OT') await loadLexOT(); await loadAll(tm); } catch (e) { return false; }
      if (stale()) return true;
      const X = buildFormIndex(lang, tm);
      // Latin spellings of the liturgical books that the Clementine Vulgate spells otherwise
      const variants = lang !== 'la' ? [w] : [w, w.replace(/^cot/i, 'quot'), w.replace(/^quot/i, 'cot'), w.replace(/tent/i, 'tempt'),
        w.replace(/^exs/i, 'ex'), w.replace(/^Ev/, 'Hev'), w.replace(/ae/g, 'e'), w.replace(/ae/g, 'oe'), w.replace(/oe/g, 'ae'), w.replace(/^her/i, 'haer'), w.replace(/^lacrim/i, 'lacrym')];
      let hit = null;
      for (const v of variants) { hit = X.exact.get(v) || X.folded.get(X.norm(v)); if (hit) break; }
      let how = 'form';
      if (!hit && lang === 'grc') {   // the dictionary form itself (e.g. a vocative not used in Scripture)
        const L = tm === 'OT' ? D.lexOT : LEX, kind = tm === 'OT' ? 's' : 'g', fw = fold(w);
        const k = Object.keys(L.greek).find(k => fold(L.greek[k][0] || '') === fw && concList(kind, k));
        const n0 = k && decode(concList(kind, k))[0];
        const V = n0 !== undefined && verseByN(n0);
        if (V) { const i = [...wordsOf(V, kind, k)][0]; if (i !== undefined) { hit = [n0, i]; how = 'lemma'; } }
      }
      if (!hit) return false;
      const [n, i] = hit, V = verseByN(n);
      const card = t === 'grc' ? greekCard(V, i, true) : t === 'heb' ? hebrewCard(V, i, true) : latinCard(V, i, true);
      const where = `<a href="#/${VERSES[n].replace(/\./g, '/')}">${esc(refOf(n))}</a>`;
      openPanel(`“⁨${w}⁩” — ${p ? p.title : 'Prayer'}`, card +
        `<div class="card small">${how === 'form' ? `The grammar is that of this form where it occurs in Scripture, first at ${where}; in the prayer the same form may be parsed otherwise.` : `This form does not occur in Scripture; shown is its dictionary entry, first used at ${where}.`}
        <div class="btnrow" style="margin-top:6px"><button data-pwsearch="${esc(lang)}|${esc(w)}|${tm}">Find “${esc(w)}” in ${tm === 'OT' ? 'the Old Testament' : 'the New Testament'}</button></div></div>`);
      return true;
    };
    const curated = () => {
      const cur = (window.BibliaPrayerWords || {})[lang + ':' + w];
      if (cur) openPanel(title, curatedCard(lang, w, cur) + '<div class="card small">This form is explained here as the prayer uses it.</div>');
      return !!cur;
    };
    // not in Scripture: parse a Latin form with Whitaker's endings
    const parsed = async tm => {
      if (lang !== 'la') return false;
      const ot = tm === 'OT';
      try { await loadParadigms(ot); if (ot) await loadLexOT(); } catch (e) { return false; }
      if (stale()) return true;
      const a = latAnalyze(w, ot);
      if (a) openPanel(title, latAnalysisCard(w, a[0], a[1], a[2], ot) + `<div class="card small">This form does not occur in the Vulgate; it is parsed from Whitaker’s dictionary.</div>`);
      return !!a;
    };
    const steps = [() => formsIn(tms[0]), curated, () => parsed(tms[0])];
    if (tms[1]) steps.push(() => formsIn(tms[1]), () => parsed(tms[1]));
    for (const step of steps) { if (await step()) return; if (stale()) return; }
    openPanel(title, `<div class="card"><div class="none">“${esc(w)}” was not found in the Scriptures or the dictionary of this edition.</div><div class="btnrow"><button data-pwsearch="${esc(lang)}|${esc(w)}|${first}">Search for it</button></div></div>`);
  }

  // ------------------------------------------------------------------ navigation
  let current = { book: null, c: 0 };
  async function go(code, c, v, opts = {}) {
    if (!BOOK[code]) code = BOOK.GEN ? 'GEN' : 'MAT';
    c = Math.max(1, Math.min(BOOK[code].chapters.length, c || 1));
    leaveMass();
    const seq = ++goSeq;
    let book;
    const slow = setTimeout(() => {
      if (seq !== goSeq) return;
      current = { ...current, stale: true };   // the page no longer shows that chapter
      $('#content').innerHTML = `<div class="none" style="margin:40px auto;text-align:center">Loading ${esc(navName(BOOK[code]))}…</div>`;
    }, 250);
    try { book = await loadBook(code); }
    catch (e) {
      if (seq !== goSeq) return;
      current = { ...current, stale: true };
      $('#content').innerHTML = `<div class="none" style="margin:40px auto;max-width:520px;text-align:center">Could not load ${esc(navName(BOOK[code]))}. You seem to be offline and this book has not been saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings to keep every book on this device.</div>`;
      return;
    }
    finally { clearTimeout(slow); }
    if (seq !== goSeq) return;   // a later navigation has taken over
    await loadNotes(code);
    if (seq !== goSeq) return;
    const same = !current.stale && current.book === code && current.c === c;
    let kept = null;   // the verse being shown, when the same chapter is only drawn again
    if (!same || opts.rerender) {
      const keepScroll = opts.rerender && same && !v;
      const top = $('#reader').scrollTop;
      const place = keepScroll && top > 0 ? placeInText() : null;
      current = { book: code, c };
      S.book = code; S.chapter = c; saveSettings(); store.set('last' + tmOf(code), [code, c]);
      renderChapter(book, c);
      keyPrep();
      syncNav();
      observeVerses();
      if (keepScroll) {
        const rd = $('#reader'), el = place && document.getElementById('v' + place.n);
        rd.style.scrollBehavior = 'auto';
        rd.scrollTop = top;
        if (el) rd.scrollTop += el.getBoundingClientRect().top - rd.getBoundingClientRect().top - place.off;
        rd.style.scrollBehavior = '';
        if (el && place.pinned) kept = { n: place.n, top: rd.scrollTop };
        if (el) holdPlace(el, seq);
      }
      else if (!v) { $('#reader').style.scrollBehavior = 'auto'; $('#reader').scrollTop = 0; $('#reader').style.scrollBehavior = ''; }
      if (selection) reapplyHighlight();
    }
    pinned = kept;
    ignoreScrollUntil = Date.now() + 400;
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
        pinned = { n, top: rd.scrollTop };   // show this verse in the location bar until the reader scrolls away
        holdPlace(el, seq);
        el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
      }
    }
    if (kept) v = VERSES[kept.n].split('.')[2];
    setLoc(v ? VNUM[`${code}.${c}.${v}`] : null);
    const hash = `#/${code}/${c}${v ? '/' + v : ''}`;
    setHash(hash, !opts.fromHash && !opts.rerender, opts.home ? '' : `${refName(code)} ${c}${v ? ':' + v : ''}`);
  }
  // Where the reader is, by verse rather than by pixels: another text or layout makes the same chapter longer or shorter.
  function placeInText() {
    const rd = $('#reader'), rr = rd.getBoundingClientRect();
    const at = el => el.getBoundingClientRect().top - rr.top;
    if (pinned && Math.abs(rd.scrollTop - pinned.top) < 60) {
      const el = document.getElementById('v' + pinned.n);
      if (el) return { n: pinned.n, off: at(el), pinned: true };
    }
    const vs = $$('#content [id^="v"][data-n]');
    const el = vs.find(x => at(x) >= 0 && at(x) < rr.height) || vs.find(x => x.getBoundingClientRect().bottom > rr.top);
    return el ? { n: +el.dataset.n, off: at(el) } : null;
  }
  // A font that arrives after the chapter is drawn (the first Greek or Hebrew) changes its length: put the verse back,
  // unless the reader has moved on.
  function holdPlace(el, seq) {
    const f = document.fonts;
    if (!f || f.status !== 'loading') return;
    const rd = $('#reader'), at = () => el.getBoundingClientRect().top - rd.getBoundingClientRect().top;
    const top = rd.scrollTop, off = at();
    f.ready.then(() => {
      if (seq !== goSeq || !el.isConnected || Math.abs(rd.scrollTop - top) > 2) return;
      rd.style.scrollBehavior = 'auto';
      rd.scrollTop += at() - off;
      rd.style.scrollBehavior = '';
      if (pinned && Math.abs(pinned.top - top) <= 2) pinned.top = rd.scrollTop;
    });
  }
  let navTm = null;
  // Words: one tab stop for the chapter, then the arrow keys move from word to word; Enter or Space opens the word.
  // Verse numbers: a tab stop each; Enter opens the verse menu (bookmark, note, copy).
  function keyPrep() {
    const ws = $$('#content .w');
    ws.forEach((w, i) => { w.tabIndex = i ? -1 : 0; w.setAttribute('role', 'button'); });
    $$('#content .vn').forEach(v => { v.tabIndex = 0; v.setAttribute('role', 'button'); v.setAttribute('aria-label', `Verse ${v.textContent}: bookmark, note or copy`); });
  }
  function initKeys() {
    const content = $('#content');
    content.addEventListener('keydown', e => {
      const el = e.target.closest?.('.w, .vn');
      if (!el) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); e.stopPropagation();
        const r = el.getBoundingClientRect();
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left, clientY: r.bottom }));
      } else if (el.classList.contains('w') && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
        e.preventDefault(); e.stopPropagation();
        const all = $$('#content .w'), i = all.indexOf(el);
        const rtl = !!el.closest('[dir="rtl"]');
        const fwd = e.key === 'ArrowDown' || (e.key === 'ArrowRight') !== rtl;
        const n = all[i + (fwd ? 1 : -1)];
        if (n) { el.tabIndex = -1; n.tabIndex = 0; n.focus(); }
      }
    });
    content.addEventListener('focusin', e => {
      if (!e.target.classList?.contains('w')) return;
      const cur = content.querySelector('.w[tabindex="0"]');
      if (cur && cur !== e.target) cur.tabIndex = -1;
      e.target.tabIndex = 0;
    });
  }
  function syncNav() {
    const tm = tmOf(current.book);
    if (navTm !== tm) {   // the book list shows one Testament at a time
      navTm = tm;
      $('#bookSel').innerHTML = TM_BOOKS(tm).map(b => `<option value="${b.code}">${esc(navName(b))}</option>`).join('');
    }
    $$('.testament .seg').forEach(b => b.classList.toggle('on', b.dataset.tm === tm));
    document.body.classList.toggle('ot', tm === 'OT');
    $('#bookSel').value = current.book;
    const nch = BOOK[current.book].chapters.length;
    $('#chapSel').innerHTML = Array.from({ length: nch }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    $('#chapSel').value = current.c;
    $$('#textTabs .tab').forEach(b => {
      const t = b.dataset.t, avail = hasText(current.book, t);
      b.classList.toggle('on', avail && (S.mode === 'reading' ? t === S.text : S.parallel.includes(t)));
      b.setAttribute('aria-selected', b.classList.contains('on'));
      b.classList.toggle('par', S.mode === 'parallel');
      b.classList.toggle('na', !avail);
      b.hidden = t === 'heb' && tm === 'NT';
      b.title = !avail ? `${navName(BOOK[current.book])} is not in the ${t === 'heb' ? 'Hebrew Bible' : 'BSB'}` : S.mode === 'parallel' ? 'Show/hide this column' : textLong(t, current.book);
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
    const t = S.mode === 'reading' && hasText(code, S.text) ? S.text : 'dra';
    const nm = t === 'grc' ? b.greek : t === 'lat' ? b.latin : t === 'heb' ? b.hebrew : navName(b);
    const [cl, cn] = chapLabel(t, +c);
    $('#locText').textContent = t === 'heb' ? `${navName(b)}  ·  ${nm} ${cn}  ·  Chapter ${c}, verse ${v}` : `${nm}  ·  ${cl} ${cn}  ·  ${t === 'grc' ? 'στίχος' : t === 'lat' ? 'versus' : 'Verse'} ${v}`;
  }
  let goSeq = 0, pinned = null, ignoreScrollUntil = 0;
  function observeVerses() {
    if (observer) observer.disconnect();
    const visible = new Set();
    observer = new IntersectionObserver(entries => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
      let best = null, bt = Infinity;
      for (const el of visible) { const r = el.getBoundingClientRect(); if (r.bottom > 70 && r.top < bt) { bt = r.top; best = el; } }
      if (massDate || prayerId) return;
      if (pinned && Math.abs($('#reader').scrollTop - pinned.top) < 60) return;
      pinned = null;
      if (best) setLoc(+best.dataset.n);
    }, { root: $('#reader'), rootMargin: '-40px 0px -55% 0px' });
    $$('#content [id^="v"][data-n]').forEach(el => observer.observe(el));
  }

  // ------------------------------------------------------------------ alignment: related tokens across texts
  // Every verse links its texts through a hub: the Hebrew (Old Testament, where there is a Hebrew text) or the Greek.
  // V.ga: hub word -> Latin words; Latin word [2]: its hub word; V.e[k].g: BSB segment -> hub word; V.gh: Greek word -> Hebrew word.
  // V.lg: [Latin word, Greek word, ...]: Vulgate words tied directly to the Septuagint, where the way through the Hebrew shows none.
  // V.uq: the links that little supports, by the word they start from: d Douay, l Vulgate, g Septuagint, x Vulgate words of V.lg.
  // R.unsure: the words that were reached only through such a link.
  function related(V, t, i) {
    const lw = LW(V), dw = DW(V);
    const hub = V.hb ? 'heb' : 'grc';
    const sets = () => ({ grc: new Set(), lat: new Set(), dra: new Set(), bsb: new Set(), heb: new Set() });
    const R = sets(); R.unsure = sets();
    const weak = (k, x) => !!(V.uq && V.uq[k] && V.uq[k].includes(x));
    const put = (k, x, q) => {
      if (!R[k].has(x)) { R[k].add(x); if (q) R.unsure[k].add(x); }
      else if (!q) R.unsure[k].delete(x);
    };
    const latFromHub = (h, q) => (V.ga[h] || []).forEach(j => put('lat', j, q || weak('l', j)));
    const draFromLat = (j, q) => (lw[j] ? draLinks(V, lw[j]) : []).forEach(k => put('dra', k, q || weak('d', k)));
    const draFromAllLat = () => R.lat.forEach(j => draFromLat(j, R.unsure.lat.has(j)));
    const bsbFromHub = (h, q) => V.e.forEach((s, k) => { if (s.g === h && !isSkip(s.t)) put('bsb', k, q); });
    const grcFromHeb = (h, q) => { if (V.gh) V.gh.forEach((x, gi) => { if (x === h) put('grc', gi, q || weak('g', gi)); }); };
    const hubOnly = (h, q) => { put(hub, h, q); bsbFromHub(h, q); if (hub === 'heb') grcFromHeb(h, q); };
    const direct = f => { if (V.lg) for (let k = 0; k < V.lg.length; k += 2) f(V.lg[k], V.lg[k + 1]); };
    const grcFromLat = (j, q) => direct((l, g) => { if (l === j) put('grc', g, q || weak('x', l)); });
    if (t === hub) { hubOnly(i); latFromHub(i); draFromAllLat(); }
    else if (t === 'grc') {
      put('grc', i);
      const h = V.gh ? V.gh[i] : -1, q = weak('g', i);
      if (h >= 0) { put('heb', h, q); bsbFromHub(h, q); latFromHub(h, q); }
      direct((l, g) => { if (g === i) put('lat', l, weak('x', l)); });
      draFromAllLat();
    }
    else if (t === 'lat') { put('lat', i); const h = lw[i] && lw[i][2]; if (h >= 0) hubOnly(h, weak('l', i)); grcFromLat(i); draFromLat(i); }
    else if (t === 'dra') {
      put('dra', i);
      const j = dw[i] && dw[i][1], q = weak('d', i);
      if (j >= 0) { put('lat', j, q); const h = lw[j][2]; if (h >= 0) hubOnly(h, q || weak('l', j)); grcFromLat(j, q); }
    }
    else if (t === 'bsb') { put('bsb', i); const h = V.e[i].g; if (h !== undefined) { put(hub, h); if (hub === 'heb') grcFromHeb(h); latFromHub(h); draFromAllLat(); } }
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
    layersChanged();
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
  const PANEL_HINT = '<p class="panel-hint">Click any word to see it in the other languages (Hebrew, Greek, Latin and English): its dictionary form, grammar, meaning, and every verse that uses it.</p>';
  function closePanel() {
    $('#panel').classList.add('hidden');
    $('#panel').classList.remove('expanded');
    $('#panelExpand').textContent = '⤢'; $('#panelExpand').title = 'Expand';
    document.body.classList.remove('panel-open');
    $('#panelTitle').textContent = 'Word study';
    $('#panelBody').innerHTML = PANEL_HINT;
    selection = null; reapplyHighlight();
    layersChanged();
  }

  // Word kinds (flashcard keys, concordances, parsing tables): New Testament g = Greek, l = Latin;
  // Old Testament h = Hebrew, s = Septuagint Greek, v = Vulgate Latin.
  const KIND = { g: { lex: () => LEX, conc: 'concGreek', name: 'Greek', tm: 'NT' }, l: { lex: () => LEX, conc: 'concLatin', name: 'Latin', tm: 'NT' },
    h: { lex: () => D.lexOT, conc: 'concHebrew', name: 'Hebrew', tm: 'OT' }, s: { lex: () => D.lexOT, conc: 'concGreek', name: 'Greek (Septuagint)', tm: 'OT' },
    v: { lex: () => D.lexOT, conc: 'concLatin', name: 'Latin (Vulgate OT)', tm: 'OT' } };
  const kindOf = (V, t) => V.n >= N0 ? { heb: 'h', grc: 's', lat: 'v' }[t] : { grc: 'g', lat: 'l' }[t];
  const concList = (kind, key) => { const L = KIND[kind].lex(); return L ? L[KIND[kind].conc][key] : undefined; };
  const tmWords = kind => KIND[kind].tm === 'OT' ? 'the Old Testament' : 'the New Testament';
  const occBtn = (kind, key, label) => { const s = concList(kind, key); const occ = s ? vcount(s) : 0; return occ ? `<button data-conc="${kind}:${key}">All ${occ} verses with ${label}</button>` : ''; };

  // Notes added to a word's dictionary entry where Strong's alone would mislead (keyed by Strong's number; shown for the New
  // Testament and the Septuagint alike).
  const WORD_NOTES = {
    G166: 'Two Greek words are rendered “eternal”, with different emphases. αἰώνιος, from αἰών (“age”), describes what belongs to the age, above all to the age to come and the life of God, which has no end: eternal life (John 3:16; 17:3), the eternal Spirit (Hebrews 9:14), and in one sentence eternal punishment and eternal life (Matthew 25:46), which the Church holds to be alike without end (Catechism 1035). Because an αἰών can also be a long age of the past, the word can mean “of long ages”: the mystery “kept secret from eternity” (χρόνοις αἰωνίοις, Romans 16:25; compare 2 Timothy 1:9, Titus 1:2). The Septuagint uses it of the everlasting covenant (Genesis 17:7) and the eternal God (Genesis 21:33), but also of things that are ancient and lasting, the “eternal gates” (Psalm 24:7). Compare ἀΐδιος (G126), which says “always” outright.',
    G126: 'Two Greek words are rendered “eternal”, with different emphases. ἀΐδιος, from ἀεί (“always”), means everlasting in the strict sense: what always is, without end, and of God without beginning (Greek philosophers used it of the eternal and imperishable). It occurs only twice in the New Testament: God’s “eternal power and divinity”, known from the things that are made (Romans 1:20), and the “everlasting chains” of the angels who kept not their principality (Jude 6), where the next verse speaks of “eternal fire” with αἰώνιος, the two words describing the same judgement. In the Septuagint: Wisdom 7:26, “the brightness of eternal light”. The far commoner αἰώνιος (G166) looks to the αἰών, the age, and so to what belongs to eternity and the world to come.',
  };
  // ------------------------------------------------------------------ pronunciation
  // A rough English respelling, syllables joined by hyphens and the stressed one in capitals.
  // Shared: group sound units into syllables (a lone consonant between vowels starts the next syllable; of two or more, the
  // first closes the syllable before, except a stop + l/r pair, which starts the next one together, as in Latin pa-tris).
  function syllables(units, together) {
    const nuc = units.map((u, i) => u.v ? i : -1).filter(i => i >= 0);
    if (!nuc.length) return null;
    const syl = nuc.map(() => ({ on: [], v: null, co: [] }));
    nuc.forEach((ni, k) => { syl[k].v = units[ni]; });
    units.slice(0, nuc[0]).forEach(u => syl[0].on.push(u));
    units.slice(nuc[nuc.length - 1] + 1).forEach(u => syl[syl.length - 1].co.push(u));
    for (let k = 0; k + 1 < nuc.length; k++) {
      const run = units.slice(nuc[k] + 1, nuc[k + 1]);
      let split = run.length <= 1 ? 0 : run.length - 1;
      if (run.length >= 2 && together && together(run[run.length - 2], run[run.length - 1])) split = run.length - 2;
      run.slice(0, split).forEach(u => syl[k].co.push(u));
      run.slice(split).forEach(u => syl[k + 1].on.push(u));
    }
    return syl;
  }
  const sylText = (s, f) => [...s.on, s.v, ...s.co].map(f).join('');
  function sayJoin(syl, stress, f) {
    return syl.map((s, k) => { const t = sylText(s, f); return k === stress && syl.length > 1 ? t.toUpperCase() : t; }).join('-');
  }
  // Church (ecclesiastical, "Italian") Latin. Stress: the next-to-last syllable when it is heavy (a diphthong, or closed by a
  // consonant), else the one before it.
  // Where that depends on a vowel's length, which the text does not mark, these lists decide: first the words whose next-to-last
  // vowel is short in spite of their ending (tempore, purpura, sabbatum), then the endings and stems where it is long
  // (-orum, virtutis, regina, habere, amicus). Otherwise the third-from-last, the likelier choice.
  const LAT_CASE = '(us|a|ae|am|um|i|o|os|as|is|e|em|es|orum|arum)$';
  const LAT_SHORT_OR = /(temp|corp|pect|pec|lit|nem|frig|memor|mem|rob|marm|arb|aequ|fem|iec|pign|facin|sterc|dec|ebor|ebur|amph|perf|rhet)or[a-z]+$/;
  const LAT_SHORT = /(purp|furf|murm|sat|sulph|sulf|gutt|fulg|aug|turt)ur[a-z]+$|^sabbat|(baptism|stigm|dogm|arom|schism|plasm|holocautom|aenigm|enigm|chrism|charism|phantasm|thymiam|poem|schem)at(a|is|e|um|ibus)$|^nephthali|^later(e|a|is|i|um|ibus)$|(^ari|^pari|^abi|imp|perp|heb|interpr|terr|prep)ete$|^(pot|ad|de|in|super|sub|ab|prod|inter|prae|ob)erunt$|^(organ|liban|cliban|galban|platan|balan|tympan|satan)|(calam|thalam)|scandal|cymbal|cephal|^(caesar|hilar|barbar|nectar|impar|compar)|daemon|canon|diacon|macedon|angel|synod|commod|[^r]put(a|as|e|em|es)$/;
  const LAT_LONG_PENULT = new RegExp([
    '(arum|orum|[aeo]bus|atus|ata|atum|atam|ati|atos|atas|atae|ate|atem|ates|ator|atores|atur|etur|are|ari|aris|arem|aret|amus|emus|atis|etis|abam|abat|abant|ebam|ebat|ebant|[ae]b(it|is|o|or|unt)|[^bh]ib(it|is|o|or|unt)|alis|ale|ales|alem|ali|ire|iri|ivit|avit|avi|evit|evi|amen|umen|[ue]do|utor)$',
    '(os|an|un|ur|iv|ot|ut)' + LAT_CASE, 'on(is|em|es|e|i|um)$', 'or(em|is|es|i|e|um|at|ant|o|as|et|a|ans)$',
    '(reg|medic|div|pisc|vic|peregr|ru|far|sal|mar|vag|cul|cort|sup|matut|vespert|cam|car|lat|repent|clandest|gall|mol)in' + LAT_CASE, '(^sen|gent|puer|vir|serv|host|cub|ov|civ|subt|ex)il' + LAT_CASE,
    '(fid|crud|isra|dani|micha|samu|gabri|rapha|cam|cand|tut|quer|med|caut|loqu)el' + LAT_CASE, '(am|inim|pud|form|lect|ves|umbil|mend|rad|fel|matr|cerv|meretr|nutr|cicatr|peccatr)ic' + LAT_CASE,
    '(mend|ver|cap|aud|ten|forn|sag|pertin|effic|fall|rap|proc|loqu|vel|fer|atr)[ao]c(is|i|e|em|es)$', '(custod|herod)(is|em|e|es|i|it)$', '(idol|synagog|octav|opim|sublim|david|sacerdot|prophet|poet|levit)(at|' + LAT_CASE.slice(1),
    '[flr]us(it|' + LAT_CASE.slice(1), '(div|occ|inc|circumc|conc|exc|praec|absc|succ|el|coll|ill|der|irr|parad)is(it|' + LAT_CASE.slice(1), '(persu|ev|inv)as(it|' + LAT_CASE.slice(1),
    '(magdal|cat|ser|ven|ar|ali|terr|eg|nazar|cyr)en' + LAT_CASE, '(supr|extr|postr|blasph|rac|diad)em(at|' + LAT_CASE.slice(1), '(^av|^am|cl|gn)ar' + LAT_CASE, '(pl|qui|su|cr)et' + LAT_CASE,
    '(aud|pet|fin|vest|mun|erud|cup|quaes|^per|mar|sop|pol|exped|imped|nutr|[nc]esc|obl|part|erem|israel|sodom|moab|ammon|ismael|madian|iebus|gabaon)it(or|u|' + LAT_CASE.slice(1),
    'erunt$', 'ete$', '(aud|ven|nol|custod|dorm|fin|serv|vest|nesc|^ex|^ab|^ad|^red|trans|^per|intro|circu|prod|prodi)ite$', '(mis|fud|rup|liqu|sed|[^l]vic|redem|adem|perem)(it|i)$', '[cgnm]ov(it|i)$', '(cor|pers|matr|annon|patr)on' + LAT_CASE,
    '^(omnino|inique|antiqu[a-z]+)$',
    '(eg|cep|fec|iec)(it|i)$', '^(in|ad|con|per|sub|super)ven(it|i)$', '(duc|confid|occid|quir|sum|clam|(bene|male|contra|inter|^ad|^e)dic)(it|is|o|e|et|at|am|as)$', '(lavacr|simulacr|candelabr|delubr|theatr|aratr|salubr)' + LAT_CASE, '(cal|or|cast|fat|inst|invest)ig(o|at|as|et)$', '(im|vor|prop|vir)ago$', '^(aud|nesc|sent|serv|dorm)imus$',
    '^((per|com|con|ad|ob|re|sub|ex|in|im|de|pro|prae|abs|sus|dis|pos|a|e|o)*(hab|hib|vid|ten|tin|pl|doc|mov|fl|deb|plac|tac|tim|man|sed|sid|miser|iac|luc|mer|mon|noc|par|spond|rid|salv|sil|sol|stud|suad|terr|torqu|val|vig|erc|lic|ard|del|aug|gaud|praeb|splend|horr|pav|cav|fav|fov|vov|mord|pend|dol|flor|car|cens|eg|lug|fulg|ferv|stup|pud|cal))ere$'].join('|'));
  // next-to-last syllable stressed although a vowel follows it: -i-as names, diei, illius
  const LAT_HIATUS = /^(el|isa|ierem|zachar|mess|tob|ezech|ios|sophon|matth|math|anan|azar|sedec|oz|ur|abd|nehem|helc|ochoz|amas|gol|andr|mar)[ie](as|am|ae|a|an)$|iei$|^(ill|ips|ist|un|tot|sol|null|ull|al|utr)ius$/;
  const LAT_STRESS = { inducas: 1, inducat: 1, unicuique: 3, plateis: 1, eliseus: 2, samaria: 2, samariam: 2, samariae: 2, bersabee: 2, cadaver: 1 };   // syllable index where the rules mislead
  function latSay(word) {
    const raw = String(word || '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ë/g, 'E').replace(/ï/g, 'I').replace(/ü/g, 'U')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zEIU]/g, '');
    if (!raw) return '';
    const s = raw.replace(/j/g, 'i'), low = s.toLowerCase(), isV = c => /[aeiouyEIU]/.test(c || '');
    const front = i => /^(e|i|y|E|I|ae|oe)/.test(s.slice(i));
    const U = []; let i = 0;
    const C = (say, l) => U.push({ say, l }), Vw = (say, heavy) => U.push({ v: true, say, heavy });
    while (i < s.length) {
      const c = s[i], n = s[i + 1] || '';
      if (isV(c)) {
        if (c === 'i' && isV(n) && (i === 0 || (isV(s[i - 1]) && s[i - 2] !== 'q')) && !/^isaia/.test(low)) { C('y', 'i'); i++; continue; }   // consonantal i (Iesus, eius)
        if ((c === 'a' || c === 'o') && n === 'e') { Vw('eh', true); i += 2; continue; }
        if (c === 'a' && n === 'u') { Vw('ow', true); i += 2; continue; }
        Vw({ a: 'ah', e: 'eh', i: 'ee', o: 'o', u: 'oo', y: 'ee' }[c.toLowerCase()], false); i++; continue;
      }
      if (c === 'h') { if (/^(mihi|nihil)/.test(low) && i === 2) C('k', 'k'); i++; continue; }   // silent, except mi-hi, ni-hil (mee-kee)
      if (c === 'q' && n === 'u') { C('kw', 'q'); i += 2; continue; }
      if (c === 'g' && n === 'u' && isV(s[i + 2]) && i > 0 && s[i - 1] === 'n') { C('gw', 'g'); i += 2; continue; }   // sanguis, lingua
      if (c === 'g' && n === 'n') { C('', 'g'); C('ny', 'n'); i += 2; continue; }   // agnus: AH-nyoos
      if (c === 'c' && n === 'h') { C('k', 'c'); i += 2; continue; }
      if (c === 'p' && n === 'h') { C('f', 'f'); i += 2; continue; }
      if (c === 't' && n === 'h') { C('t', 't'); i += 2; continue; }
      if (c === 'r' && n === 'h') { C('r', 'r'); i += 2; continue; }
      if (c === 's' && n === 'c' && front(i + 2)) { C('sh', 's'); i += 2; continue; }
      if (c === 'x' && n === 'c' && front(i + 2)) { C('k', 'k'); C('sh', 's'); i += 2; continue; }
      if (c === 'x') { C('k', 'k'); C('s', 's'); i++; continue; }
      if (c === 'c' && n === 'c' && front(i + 2)) { C('t', 't'); i++; continue; }   // ecce: ET-cheh
      if (c === 'c') { C(front(i + 1) ? 'ch' : 'k', 'c'); i++; continue; }
      if (c === 'g') { C(front(i + 1) ? 'j' : 'g', 'g'); i++; continue; }
      if (c === 't' && s[i + 1] === 'i' && isV(s[i + 2]) && !/[stx]/.test(s[i - 1] || '')) { C('ts', 't'); i++; continue; }   // gratia: GRAH-tsee-ah
      if (c === 'z') { C('dz', 'z'); i++; continue; }
      C(c, c); i++;
    }
    const syl = syllables(U, (a, b) => /^[bcdgptkf]$/.test(a.l) && /^[lr]$/.test(b.l));
    if (!syl) return '';
    const n = syl.length; let stress = 0;
    if (LAT_STRESS[low] !== undefined) stress = LAT_STRESS[low];
    else if (n >= 3) {
      const p = syl[n - 2], heavy = p.v.heavy || p.co.length > 0 || (syl[n - 1].on[0] || {}).l === 'i', hiatus = !syl[n - 1].on.length;
      stress = heavy || LAT_HIATUS.test(low) || (!hiatus && !LAT_SHORT_OR.test(low) && (/[oa]rum$/.test(low) || !LAT_SHORT.test(low)) && LAT_LONG_PENULT.test(low)) || (n > 3 && /[aeo]que$/.test(low) && low !== 'itaque') ? n - 2 : n - 3;
    }
    return sayJoin(syl, stress, u => u.say);
  }
  // Greek: the accent marks the stressed syllable. Two respellings: the classroom ("Erasmian") pronunciation and the modern
  // one, which the Greek Church uses in its liturgy (Kyrie eleison: KEE-ree-eh eh-LEH-ee-son).
  function grcSay(word) {
    const d = String(word || '').normalize('NFD').toLowerCase().replace(/ς/g, 'σ');
    const L = [];
    for (const ch of d) {
      if (/[α-ω]/.test(ch)) L.push({ c: ch });
      else if (L.length && /[́̀͂]/.test(ch)) L[L.length - 1].acc = true;
      else if (L.length && ch === '̔') L[L.length - 1].rough = true;
      else if (L.length && ch === '̈') L[L.length - 1].dia = true;
    }
    if (!L.length) return null;
    const VOW = 'αεηιουω', DIPH = ['αι', 'ει', 'οι', 'υι', 'αυ', 'ευ', 'ηυ', 'ου'];
    const U = []; let rough = false;
    for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[i + 1];
      if (VOW.includes(a.c)) {
        let v = a.c, acc = a.acc;
        if (b && VOW.includes(b.c) && !b.dia && DIPH.includes(a.c + b.c)) { v = a.c + b.c; acc = acc || b.acc; if (b.rough) rough = true; i++; }
        if (a.rough) rough = true;
        if (rough && !U.length) U.push({ c: 'h', rough: true });
        rough = false;
        U.push({ v: true, s: v, acc });
      } else U.push({ c: a.c, l: a.c });
    }
    U.forEach((u, i) => { u.i = i; });
    const nextVowel = i => { for (let k = i + 1; k < U.length; k++) if (U[k].v) return U[k].s; return ''; };
    const frontSound = v => /^(ε|η|ι|υ|αι|ει|οι|υι)/.test(v || '');
    const VOICELESS = /^[θκξπσςτφχψ]/;
    const oldV = { α: 'ah', ε: 'eh', η: 'ay', ι: 'ee', ο: 'o', υ: 'ü', ω: 'oh', αι: 'ai', ει: 'ay', οι: 'oy', υι: 'wee', αυ: 'ow', ευ: 'eu', ηυ: 'ayoo', ου: 'oo' };
    const newV = { α: 'ah', ε: 'eh', η: 'ee', ι: 'ee', ο: 'o', υ: 'ee', ω: 'o', αι: 'eh', ει: 'ee', οι: 'ee', υι: 'ee', ου: 'oo' };
    const oldC = { β: 'b', γ: 'g', δ: 'd', ζ: 'z', θ: 'th', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', π: 'p', ρ: 'r', σ: 's', τ: 't', φ: 'f', χ: 'kh', ψ: 'ps', h: 'h' };
    const say = modern => u => {
      const i = u.i, nx = U[i + 1];
      if (u.v) {
        if (!modern) return oldV[u.s] || u.s;
        if (newV[u.s]) return newV[u.s];
        const f = nx && !nx.v && VOICELESS.test(nx.c) || !nx;   // αυ, ευ: af/ef before a voiceless sound, av/ev elsewhere
        return { αυ: f ? 'af' : 'av', ευ: f ? 'ef' : 'ev', ηυ: f ? 'eef' : 'eev' }[u.s] || u.s;
      }
      const c = u.c;
      if (c === 'γ' && nx && /[γκξχ]/.test(nx.c || '')) return 'n';
      if (!modern) return oldC[c] || c;
      if (c === 'h') return '';
      if (c === 'β') return 'v';
      if (c === 'δ') return 'dh';
      if (c === 'γ') return frontSound(nextVowel(i)) && nx && nx.v ? 'y' : 'gh';
      if (c === 'χ') return frontSound(nextVowel(i)) && nx && nx.v ? 'h' : 'kh';
      if (c === 'π' && i > 0 && U[i - 1].c === 'μ') return 'b';
      if (c === 'τ' && i > 0 && U[i - 1].c === 'ν') return 'd';
      return oldC[c] || c;
    };
    const syl = syllables(U, (a, b) => /^[βγδθκπτφχ]$/.test(a.c) && /^[λρμν]$/.test(b.c));
    if (!syl) return null;
    const stress = Math.max(0, syl.findIndex(s => s.v.acc));
    const accented = syl.some(s => s.v.acc);
    const out = modern => sayJoin(syl, accented ? stress : -1, say(modern));
    return { old: out(false), modern: out(true) };
  }
  const sayRow = html => `<div class="say">${html}</div>`;
  function greekSayHTML(w) { const r = grcSay(w); return r ? sayRow(`Say it: <b>${esc(r.old)}</b> <span class="say-alt">· in church Greek <b>${esc(r.modern)}</b></span>`) : ''; }
  function latinSayHTML(w) { const r = latSay(w); return r ? sayRow(`Say it (Church Latin): <b>${esc(r)}</b>`) : ''; }

  // Grammar notes (app/grammar.js): the terms of a parsing description become links that open a short note in the card
  const GRAM_RE = {};
  function gramLinks(lang, html) {
    const G = window.BibliaGrammar;
    if (!G || !G.terms[lang]) return html;
    // no lookbehind, which Safari before iOS 16.4 rejects: the character before a term is matched and put back
    const re = GRAM_RE[lang] || (GRAM_RE[lang] = new RegExp(`(^|[^\\p{L}])(${Object.keys(G.terms[lang]).sort((a, b) => b.length - a.length)
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'giu'));
    return html.replace(re, (m, pre, t) => `${pre}<button type="button" class="gram" data-gram="${G.terms[lang][t.toLowerCase()]}">${t}</button>`);
  }
  function showGrammar(a) {
    const card = a.closest('.card'), G = window.BibliaGrammar, k = a.dataset.gram, x = G && G.notes[k];
    if (!card || !x) return;
    const at = a.closest('.kv') || card, open = card.querySelector('.gramnote');
    if (open) open.remove();
    if (open && open.dataset.k === k && open.gramAt === at) return;   // a second click on the same term closes it
    const box = document.createElement('div'); box.className = 'gramnote'; box.gramAt = at;
    at === card ? card.appendChild(box) : at.after(box);
    box.dataset.k = k;
    const [code, c, v] = x[2].split('.');
    box.innerHTML = `<div class="gn-h"><b>${esc(x[0])}</b><button class="gn-x" aria-label="Close note" title="Close">×</button></div><div>${esc(x[1])}</div>` +
      `<div class="gn-ex"><a href="#/${code}/${c}/${v}">${esc(refName(code))} ${c}:${v}</a> · <span>${esc(x[3])}</span></div>`;
    box.querySelector('.gn-x').onclick = () => box.remove();
  }
  function greekCard(V, gi, primary) {
    const g = V.g[gi], L = lexV(V), ot = V.n >= N0, kind = ot ? 's' : 'g';
    const lx = L.greek[g[1]] || ['', '', '', '', '', ''];
    const morph = L.morph[g[2]] || '';
    const strong = typeof g[1] === 'number' || /^\d+$/.test(g[1]);
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>${ot ? 'Greek (Septuagint)' : 'Greek'}</span><span>${g[1] === '' ? '' : strong ? 'Strong’s G' + g[1] : 'LSJ'}</span></h4>`;
    h += `<div class="big grc">${esc(g[0].replace(/[,.;:·“”‘’()\[\]!?]+$|^[“‘(\[]+/g, ''))}<span class="translit">${esc(g[3])}</span></div>`;
    h += greekSayHTML(g[0]);
    h += `<div class="kv">`;
    if (lx[0]) h += `<div class="k">Lexical form</div><div class="v grc">${esc(lx[0])} <span class="translit">${esc(lx[1])}</span></div>`;
    if (g[2]) h += `<div class="k">Parsing</div><div class="v"><span class="parse">${esc(g[2])}</span> ${gramLinks('grc', esc(morph))}</div>`;
    if (g[4]) h += `<div class="k">${ot ? 'Gloss' : 'Gloss (BSB)'}</div><div class="v">${esc(cleanGloss(g[4]))}</div>`;
    h += `</div>`;
    if (g[1] === '') h += `<div class="none" style="margin-top:6px">No dictionary entry was found for this form (often a proper name or an unusual spelling).</div>`;
    if (lx[2]) h += `<div class="def"><b>${strong ? 'Definition.' : 'Definition (Liddell–Scott–Jones).'}</b> ${esc(lx[2])}${lx[4] ? ` <span class="small">— ${esc(lx[4])}</span>` : ''}</div>`;
    if (strong && WORD_NOTES['G' + g[1]]) h += `<div class="def word-note"><b>Note.</b> ${esc(WORD_NOTES['G' + g[1]])}</div>`;
    if (lx[3]) h += `<div class="def small"><b>KJV renderings:</b> ${esc(lx[3])}</div>`;
    if (lx[5]) h += `<div class="def small"><b>${ot ? 'Renderings in the Old Testament (from the linked Hebrew and Douay-Rheims):' : 'BSB renderings in the NT:'}</b> ${esc(lx[5])}</div>`;
    if (g[5]) h += `<div class="def small"><b>Textual note:</b> this word carries a variant marker for ${esc(g[5].split(',').map(m => ({ TR: 'Textus Receptus', RP: 'Robinson-Pierpont (Byzantine)', WH: 'Westcott-Hort', NE: 'Nestle 1904', NA: 'Nestle-Aland', SBL: 'SBL Greek NT', ECM: 'Editio Critica Maior' }[m] || m)).join(', '))} in the Berean tables (it is absent, bracketed or different in that edition).</div>`;
    const tbl = g[1] !== '' && /^(V|N|Adj|Art|PPro|DPro|RelPro|IPro|RefPro|RecPro)-/.test(g[2]) && g[2] !== 'N-PRI';
    h += `<div class="btnrow">${g[1] !== '' ? occBtn(kind, g[1], esc(lx[0] || g[0])) : ''}${tbl ? `<button data-ptable="${kind}:${g[1]}:${esc(g[2])}">${g[2].startsWith('V-') ? 'Conjugation' : 'Declension'} table</button>` : ''}</div>`;
    return h + '</div>';
  }
  const HEB_MAIN = /(?:^|[|,] )((?:V|N|Adj|Number)-[^|,]*?)(?: [|,]|,|$)/;   // the word itself, without prefixes ("Conj-w | ...") or a pronoun suffix ("... | 3ms")
  function hebrewCard(V, hi, primary) {
    const w = V.hb[hi], L = D.lexOT;
    const lx = L.hebrew[w[1]] || ['', '', '', '', '', ''];
    const aram = /\(Aramaic\)/.test(lx[4]);
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>${aram ? 'Aramaic' : 'Hebrew'}</span><span>${w[1] !== '' ? 'Strong’s H' + w[1] : ''}</span></h4>`;
    h += `<div class="big heb" dir="rtl" lang="he">${esc(w[0].replace(/[׃׀]/g, '').replace(/־$/, ''))}</div><div class="translit" style="margin:-2px 0 4px">${esc(w[3])}</div>`;
    h += `<div class="kv">`;
    if (lx[0]) h += `<div class="k">Lexical form</div><div class="v"><span class="heb" lang="he">${esc(lx[0])}</span> <span class="translit">${esc(lx[1])}</span></div>`;
    h += `<div class="k">Parsing</div><div class="v"><span class="parse">${esc(w[2])}</span> ${gramLinks('heb', esc(L.morph[w[2]] || ''))}${/\|/.test(L.morph[w[2]] || '') ? ' <button type="button" class="gram gram-q" data-gram="h-parts" title="How to read this parsing" aria-label="How to read this parsing">?</button>' : ''}</div>`;
    h += `<div class="k">Gloss (BSB)</div><div class="v">${esc(cleanGloss(w[4]))}</div>`;
    h += `</div>`;
    if (lx[2]) h += `<div class="def"><b>Definition.</b> ${esc(lx[2].replace(/[{}]/g, ''))}${lx[4] ? ` <span class="small">— ${esc(lx[4])}</span>` : ''}</div>`;
    if (lx[3]) h += `<div class="def small"><b>KJV renderings:</b> ${esc(lx[3])}</div>`;
    if (lx[5]) h += `<div class="def small"><b>BSB renderings in the OT:</b> ${esc(lx[5])}</div>`;
    const m = w[2].match(HEB_MAIN);
    const tbl = w[1] !== '' && m && !/proper/.test(m[1]);
    h += `<div class="btnrow">${w[1] !== '' ? occBtn('h', w[1], `<span class="heb" lang="he">${esc(lx[0] || w[0])}</span>`) : ''}${tbl ? `<button data-ptable="h:${w[1]}:${esc(m[1])}">${m[1].startsWith('V-') ? 'Conjugation' : 'Inflection'} table</button>` : ''}</div>`;
    return h + '</div>';
  }
  function latinCard(V, j, primary) {
    const w = LW(V)[j], L = lexV(V), kind = V.n >= N0 ? 'v' : 'l';
    const f = L.latinForms[w[1]];
    const cands = f[1];
    let h = `<div class="card${primary ? ' primary' : ''}"><h4><span>Latin (Vulgate)</span><span>${f[0] ? 'with enclitic -' + esc(f[0]) : ''}</span></h4>`;
    h += `<div class="big lat">${esc(w[0])}</div>`;
    h += latinSayHTML(w[0]);
    if (!cands.length) {
      h += `<div class="none" style="margin-top:6px">${/^[A-ZÆŒ]/.test(w[0]) ? 'No dictionary entry: probably a proper name.' : 'No dictionary entry: a rare or late form.'} Its meaning follows from the linked words in the other languages.</div>`;
      return h + '</div>';
    }
    const order = [w[3] || 0, ...cands.map((_, k) => k).filter(k => k !== (w[3] || 0))];
    const entryHTML = (c, full) => {
      const e = L.latinEntries[c[0]];
      let s = `<div class="kv"><div class="k">Dictionary form</div><div class="v lat">${esc(latCite(e[0]))}</div><div class="k">Part of speech</div><div class="v">${gramLinks('lat', esc(e[1]))}</div>`;
      s += c.length < 2 ? '</div>' : `<div class="k">Parsing</div><div class="v">${c.slice(1).map(p => `<span class="parse">${gramLinks('lat', esc(p))}</span>`).join('')}</div></div>`;
      s += `<div class="def"><b>Meaning.</b> ${esc(e[2])}${f[0] ? ` <span class="small">(+ -${esc(f[0])}: ${({ que: 'and', ne: 'interrogative particle', ve: 'or', ce: 'demonstrative particle', met: 'emphatic: -self' }[f[0]] || '')})</span>` : ''}</div>`;
      const tbl = /^(noun|verb|adjective|pronoun|numeral)/.test(e[1]);
      const ob = occBtn(kind, c[0], esc(latCite(e[0].split(',')[0])));
      if (full && (ob || tbl)) s += `<div class="btnrow">${ob}${tbl ? `<button data-ptable="${kind}:${c[0]}:${encodeURIComponent(f[0] ? w[0].slice(0, -f[0].length) : w[0])}">${/^verb/.test(e[1]) ? 'Conjugation' : 'Declension'} table</button>` : ''}</div>`;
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
    h += words.length ? `<div class="eng-words">${esc(words.join(' … '))}</div>` : `<div class="none">${which === 'bsb' && !V.e.length ? 'This verse is not in the BSB (it is not in the Hebrew Bible).' : 'No corresponding word identified in this translation.'}</div>`;
    return h + '</div>';
  }
  function verseContext(V, noChalloner) {
    const r = VERSES[V.n];
    const ch = !noChalloner && challonerNote(V);
    const gospel = GOSPELS.includes(r.split('.')[0]);
    return `<div class="card"><h4><span>${esc(refOf(V.n))}</span><span><button class="linkish" data-vmenu="${V.n}">verse options</button></span></h4>
      <div class="ctx">${plainVerse(V, 'dra')}</div>${V.hb && V.hb.length ? `<div class="ctx heb small" dir="rtl" lang="he" style="margin-top:6px">${plainVerse(V, 'heb')}</div>` : ''}${V.g.length ? `<div class="ctx grc-txt small" style="margin-top:6px">${plainVerse(V, 'grc')}</div>` : ''}<div class="ctx small" style="margin-top:4px">${plainVerse(V, 'lat')}</div>${notes[r] ? `<div class="def"><b>Your note:</b> ${esc(notes[r])}</div>` : ''}
      ${ch || gospel ? `<div class="btnrow">${ch ? `<button data-chnote="${V.n}">‡ Challoner’s note</button>` : ''}${gospel ? `<button data-catena="${V.n}">Catena Aurea: the Fathers on this verse</button>` : ''}</div>` : ''}</div>`;
  }

  function showWord(n, t, i) {
    const V = verseByN(n);
    if (!V) return;
    selection = { n, t, i };
    reapplyHighlight();
    const R = related(V, t, i), ot = n >= N0, L = lexV(V);
    // remember the word for the flashcard deck "Words I have looked up"
    [...R.heb].slice(0, 1).forEach(hi => V.hb[hi][1] !== '' && noteStudied('h:' + V.hb[hi][1], n));
    [...R.grc].slice(0, 1).forEach(gi => V.g[gi][1] !== '' && noteStudied((ot ? 's:' : 'g:') + V.g[gi][1], n));
    [...R.lat].slice(0, 1).forEach(j => { const w = LW(V)[j], f = w && L.latinForms[w[1]]; if (f && f[1].length) noteStudied((ot ? 'v:' : 'l:') + f[1][w[3] || 0][0], n); });
    const hub = V.hb ? 'heb' : 'grc';
    const none = (title, msg) => `<div class="card"><h4><span>${title}</span></h4><div class="none">${msg}</div></div>`;
    const cards = { grc: '', lat: '', dra: '', bsb: '', heb: '' };
    // a small note under the heading of a card that was reached through a link with little support
    const note = (html, words) => html.replace('</h4>', `</h4><div class="unsure"><b>Uncertain link${words ? ': ' + esc(words) : ''}.</b> This may not be the matching word.</div>`);
    const mark = (k, x, html) => R.unsure[k].has(x) ? note(html) : html;
    const markEnglish = (k, html) => {
      const q = [...R.unsure[k]].sort((a, b) => a - b), w = x => k === 'dra' ? DW(V)[x][0] : cleanGloss(V.e[x].t);
      return !q.length ? html : note(html, q.length < R[k].size ? q.map(x => `“${w(x)}”`).join(', ') : '');
    };
    if (hasText(VERSES[n].split('.')[0], 'heb')) cards.heb = [...R.heb].map(hi => mark('heb', hi, hebrewCard(V, hi, t === 'heb'))).join('') ||
      none('Hebrew', !V.hb || !V.hb.length ? 'This verse is not in the Hebrew Bible; it has come down in Greek.' : t === 'bsb' ? 'This English word is supplied by the translator for sense; it has no separate Hebrew word.' : 'No corresponding Hebrew word was identified. The Vulgate and the Septuagint often render the Hebrew freely, add a word for sense, or follow a different text.');
    cards.grc = [...R.grc].map(gi => mark('grc', gi, greekCard(V, gi, t === 'grc'))).join('') ||
      none(ot ? 'Greek (Septuagint)' : 'Greek', !V.g.length ? 'This verse is not in the Septuagint.'
        : hub === 'heb' ? 'No corresponding Septuagint word was identified. The Septuagint is an ancient translation of the Hebrew and often renders it freely or follows a different Hebrew text.'
        : t === 'lat' || t === 'dra'
          ? (ot ? 'No corresponding Greek word was identified. St. Jerome’s Latin of this book often follows a different text from the Greek.' : 'No corresponding Greek word was identified. The Vulgate (and the Douay-Rheims made from it) sometimes follows a different manuscript tradition from the modern critical Greek text used here, or supplies a word for sense.')
          : 'This English word is supplied by the translator for sense; it has no separate Greek word.');
    cards.lat = [...R.lat].sort((a, b) => a - b).map(j => mark('lat', j, latinCard(V, j, t === 'lat'))).join('') ||
      none('Latin (Vulgate)', `No corresponding Latin word identified (${hub === 'heb' ? 'Latin often expresses Hebrew particles, prefixes and pronoun endings through word endings or word order' : 'Greek articles and particles often have no Latin equivalent, and Latin expresses some Greek words through word endings'}).`);
    cards.dra = markEnglish('dra', englishCard(V, 'dra', R.dra, t === 'dra'));
    if (hasText(VERSES[n].split('.')[0], 'bsb')) cards.bsb = markEnglish('bsb', englishCard(V, 'bsb', R.bsb, t === 'bsb'));
    const order = [t, ...['heb', 'grc', 'lat', 'dra', 'bsb'].filter(x => x !== t)];
    const word = t === 'grc' ? V.g[i][0] : t === 'heb' ? V.hb[i][0].replace(/[׃׀]/g, '') : t === 'lat' ? LW(V)[i][0] : t === 'dra' ? DW(V)[i][0] : cleanGloss(V.e[i].t);
    openPanel(`“⁨${word}⁩” — ${refOf(n)}`, order.map(x => cards[x]).join('') + verseContext(V));   // isolate the word so Hebrew does not flip the quotation marks
  }

  function plainVerse(V, t, mark) {
    // mark: Set of token indices in text t to bold
    if (t === 'grc') return V.g.map((g, i) => mark && mark.has(i) ? `<b>${esc(g[0])}</b>` : esc(g[0])).join(' ');
    if (t === 'heb') return (V.hb || []).map((h, i) => (mark && mark.has(i) ? `<b>${esc(h[0])}</b>` : esc(h[0])) + (/־$/.test(h[0]) ? '' : ' ')).join('').trim();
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
  // indices of the words in verse V that belong to lexicon entry `key` of word kind `kind`
  function wordsOf(V, kind, key) {
    if (kind === 'h') return new Set((V.hb || []).map((h, i) => h[1] == key ? i : -1).filter(i => i >= 0));
    if (kind === 'g' || kind === 's') return new Set(V.g.map((g, i) => g[1] == key ? i : -1).filter(i => i >= 0));
    const L = lexV(V);
    return new Set(LW(V).map((w, j) => { const f = L.latinForms[w[1]]; return f[1].length && f[1][w[3] || 0][0] == key ? j : -1; }).filter(j => j >= 0));
  }
  const KIND_TEXT = { g: 'grc', s: 'grc', h: 'heb', l: 'lat', v: 'lat' };
  async function showConcordance(kind, key) {
    if (KIND[kind].tm === 'OT' && !D.lexOT) {
      openPanel('Concordance', '<div class="small" id="concWait">Loading…</div>');
      const wait = $('#concWait');
      let ok = true;
      try { await loadLexOT(); } catch (e) { ok = false; }
      if (!wait.isConnected) return;   // the reader has opened something else meanwhile
      if (!ok) { openPanel('Concordance', '<div class="none">The Old Testament dictionary is not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings.</div>'); return; } }
    const L = KIND[kind].lex();
    const list = decode(concList(kind, key));
    let title, head;
    if (kind === 'g' || kind === 's') {
      const lx = L.greek[key] || [];
      const id = /^\d+$/.test(key) ? `Strong’s G${key}` : 'LSJ';
      title = `${lx[0] || key} — ${list.length} verses`;
      head = `<div class="card"><div class="big grc">${esc(lx[0] || '')}<span class="translit">${esc(lx[1] || '')}</span></div><div class="small">${kind === 's' ? 'Septuagint. ' : ''}${id}. ${esc(lx[2] || '')}</div></div>`;
    } else if (kind === 'h') {
      const lx = L.hebrew[key] || [];
      title = `${lx[0] || 'H' + key} — ${list.length} verses`;
      head = `<div class="card"><div class="big heb" dir="rtl" lang="he">${esc(lx[0] || '')}</div><div class="translit">${esc(lx[1] || '')}</div><div class="small">Strong’s H${key}. ${esc((lx[2] || '').replace(/[{}]/g, ''))}</div></div>`;
    } else {
      const e = L.latinEntries[key];
      title = `${latCite(e[0].split(",")[0])} — ${list.length} verses`;
      head = `<div class="card"><div class="big lat">${esc(latCite(e[0]))}</div><div class="small">${esc(e[1])}. ${esc(e[2])}${kind === 'v' ? ' (Old Testament)' : ''}</div></div>`;
    }
    openPanel(title, head + '<div id="concList"><div class="small">Loading…</div></div>');
    const codes = [...new Set(list.map(n => VERSES[n].split('.')[0]))];
    const box = $('#concList');
    try { await Promise.all(codes.map(loadBook)); }
    catch (e) { box.innerHTML = '<div class="none">Some books are not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings to keep every book on this device.</div>'; return; }
    if (!box.isConnected) return;   // the panel was replaced while loading
    let shown = 0;
    box.innerHTML = '';
    const mainT = KIND_TEXT[kind];
    const more = () => {
      const chunk = list.slice(shown, shown + 150);
      shown += chunk.length;
      const html = chunk.map(n => {
        const V = verseByN(n);
        if (!V) return '';
        const idx = wordsOf(V, kind, key);
        const dra = new Set();   // the Douay-Rheims words linked to them
        idx.forEach(i => related(V, mainT, i).dra.forEach(k => dra.add(k)));
        return `<div class="conc-item" tabindex="0" role="link" data-goto="${n}"><div class="conc-ref">${esc(refOf(n))}</div>
          <div class="ctx ${mainT === 'grc' ? 'grc-txt' : mainT === 'heb' ? 'heb' : ''}"${mainT === 'heb' ? ' dir="rtl" lang="he"' : ''}>${plainVerse(V, mainT, idx)}</div>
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
  // While a dialog is open the keyboard and screen readers stay inside it; closing it returns to where the reader was.
  let dialogFrom = null;
  const behindDialog = on => $$('#topbar, #locbar, #layout').forEach(e => { e.inert = on; });
  function dialog(html) {
    const d = $('#dialog'), opening = $('#overlay').classList.contains('hidden');
    if (opening) dialogFrom = document.activeElement;
    d.innerHTML = html;
    const h = d.querySelector('h2')?.cloneNode(true);
    if (h) { h.querySelectorAll('button').forEach(b => b.remove()); d.setAttribute('aria-label', h.textContent.trim()); }
    $('#overlay').classList.remove('hidden');
    behindDialog(true);
    if (opening) d.scrollTop = 0;
    d.focus({ preventScroll: true });
    layersChanged();
  }
  function closeDialog() {
    if ($('#overlay').classList.contains('hidden')) return;
    $('#overlay').classList.add('hidden');
    behindDialog(false);
    layersChanged();
    if (dialogFrom && dialogFrom.isConnected && dialogFrom !== document.body) dialogFrom.focus({ preventScroll: true });
    dialogFrom = null;
  }
  const closeBtn = '<button class="icon" data-close aria-label="Close">×</button>';
  // About: the description on the loading screen (kept here before that screen is removed), the author and the year
  const ABOUT = (() => {
    const i = document.querySelector('#loading .intro');
    if (!i) return '';
    const c = i.cloneNode(true);
    c.querySelectorAll('h1, .status, noscript').forEach(e => e.remove());
    return c.innerHTML;
  })();
  function openAbout() {
    dialog(`<h2>About Biblia ${closeBtn}</h2><div class="about"><div class="about-title">Biblia — Catholic Bible Study</div>${ABOUT}
      <p class="about-note">A personal project, not an official publication of the Church. Challoner’s notes keep the approbation of the edition they come from.</p>
      <p class="about-note">No account, no ads, no cookies. Your notes, bookmarks and flashcards stay in this browser on your own device. Visits are counted anonymously, without cookies, by Cloudflare Web Analytics.</p>
      <div class="btnrow about-btns"><button id="aboutSources">Sources &amp; licences</button></div>
      <p class="about-by">Caleb Stickney · 2026</p></div>`);
    // the credits for every text, dictionary and commentary are in Settings, under About the texts
    $('#aboutSources').onclick = () => { openSettings(); const h = $('#setSources'); if (h) h.scrollIntoView({ block: 'start' }); };
  }

  // search scopes, per Testament
  const SCOPES = {
    OT: [['all', 'Whole Old Testament', null], ['law', 'Pentateuch (the Law)', ['GEN', 'EXO', 'LEV', 'NUM', 'DEU']],
      ['hist', 'Historical books', ['JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'TOB', 'JDT', 'EST', '1MA', '2MA']],
      ['wis', 'Wisdom books', ['JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'WIS', 'SIR']],
      ['proph', 'Prophets', ['ISA', 'JER', 'LAM', 'BAR', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL']]],
    NT: [['all', 'Whole New Testament', null], ['gospels', 'Gospels', ['MAT', 'MRK', 'LUK', 'JHN']],
      ['paul', 'Pauline Epistles', ['ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB']]],
  };
  // opts (from a word of a prayer): { text, tm, whole }
  function openSearch(q = '', opts = {}) {
    const tm = opts.tm || tmOf(current.book || 'GEN');
    const texts = ORDER.filter(t => tm === 'OT' || t !== 'heb');
    const cur = opts.text || (S.mode === 'reading' && hasText(current.book, S.text) ? S.text : 'dra');
    const tb = current.book && tmOf(current.book) === tm ? current.book : tm === 'OT' ? 'GEN' : 'MAT';   // names the texts for that Testament
    dialog(`<h2>Search ${closeBtn}</h2>
      <div class="srow"><input type="text" id="sq" aria-label="Search words, a phrase or a reference" placeholder="${tm === 'OT' ? 'Words, phrase or reference — e.g. my shepherd, Ps 23, אֱלֹהִים, H430' : 'Words, phrase or reference — e.g. full of grace, John 3:16, λόγος, G26'}" value="${esc(q)}"></div>
      <div class="srow">
        <select id="st" aria-label="Text to search">${texts.map(t => `<option value="${t}"${t === cur ? ' selected' : ''}>${textLong(t, tb)}</option>`).join('')}</select>
        <select id="sb" aria-label="Part of the Bible to search">${SCOPES[tm].map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}${current.book && tmOf(current.book) === tm ? '<option value="cur">Current book</option>' : ''}</select>
        <label class="small"><input type="checkbox" id="sw"${opts.whole ? ' checked' : ''}> whole words</label>
        <button id="sgo">Search</button>
      </div>
      <div class="small" style="margin-bottom:8px">A reference (<b>John 3:16</b>, <b>1 Cor 13</b>, <b>Ps 23</b>) opens that passage, in either Testament. Words are searched in the ${tm === 'OT' ? 'Old' : 'New'} Testament (switch Testaments with OT / NT, in the ☰ menu on phones). Hebrew, Greek and Latin searches ignore vowel points, accents and spelling variants (æ/ae, j/i, v/u). ${tm === 'OT'
        ? 'A Strong’s number (<b>H430</b> Hebrew, <b>G2316</b> Septuagint Greek) or an exact Hebrew or Greek dictionary form (e.g. <b>אֱלֹהִים</b>) lists every occurrence of that word in any form.'
        : 'A Strong’s number (e.g. <b>G26</b>) or an exact Greek lexical form (e.g. <b>ἀγάπη</b>) lists every occurrence of that word in any form.'}</div>
      <div id="sres"></div>`);
    const run = () => doSearch($('#sq').value.trim(), $('#st').value, $('#sb').value, $('#sw').checked, tm);
    $('#sgo').onclick = run;
    $('#sq').onkeydown = e => { if (e.key === 'Enter') run(); };
    setTimeout(() => $('#sq').focus(), 30);
    if (q) run();
  }
  async function doSearch(q, t, scope, whole, tm) {
    const out = $('#sres');
    if (!q) return;
    out.innerHTML = '';
    const ref = parseRef(q);
    if (ref && ref.error) { out.innerHTML = `<div class="none">${esc(ref.error)}</div>`; return; }
    if (ref) { closeDialog(); go(ref.code, ref.c, ref.v); return; }
    if (tm === 'OT') { try { await loadLexOT(); } catch (e) { out.innerHTML = '<div class="none">The Old Testament is not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings.</div>'; return; } }
    const L = tm === 'OT' ? D.lexOT : LEX;
    // lexical searches: a Strong's number, or an exact Greek / Hebrew dictionary form
    const gk = tm === 'OT' ? 's' : 'g';
    const sm = q.match(/^([GgHh])\s*0*(\d+)$/);   // G26, g 26, G0026
    if (sm) {
      const heb = /[Hh]/.test(sm[1]), kind = heb ? 'h' : gk;
      if (KIND[kind].tm === tm && concList(kind, sm[2])) { closeDialog(); return showConcordance(kind, sm[2]); }
      out.innerHTML = `<div class="none">${heb && tm === 'NT' ? 'Hebrew words are in the Old Testament: switch to it (OT) and search again.' : `Strong’s ${heb ? 'H' : 'G'}${sm[2]} does not occur in the ${tm === 'OT' ? 'Old' : 'New'} Testament of this edition.`}</div>`;
      return;
    }
    const lexHit = (field, kind, re) => {
      if (!re.test(q) || /\s/.test(q)) return;
      const fq = fold(q);
      // every dictionary word spelled so (דבר is both "word" and "plague")
      const hits = Object.keys(L[field] || {}).filter(k => fold(L[field][k][0]) === fq && concList(kind, k));
      if (hits.length) out.innerHTML = hits.map(hit => `<div class="result" tabindex="0" role="link" data-lex="${kind}:${hit}"><div class="ref">Dictionary form match</div><div class="txt ${kind === 'h' ? 'heb' : 'grc'}">${esc(L[field][hit][0])} — every occurrence (${/^\d+$/.test(hit) ? (kind === 'h' ? 'H' : 'G') + hit : 'LSJ'})</div>${L[field][hit][2] ? `<div class="small">${esc(L[field][hit][2].replace(/[{}]/g, '').slice(0, 90))}</div>` : ''}</div>`).join('') + '<div id="sres2"></div>';
    };
    lexHit('greek', gk, /[Ͱ-Ͽἀ-῿]/);
    if (tm === 'OT') lexHit('hebrew', 'h', /[א-ת]/);
    const tgt = $('#sres2') || out;
    tgt.innerHTML = '<div class="small">Searching…</div>';
    try { await loadAll(tm); } catch (e) { tgt.innerHTML = '<div class="none">Search needs every book. Some are not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings to keep every book on this device.</div>'; return; }
    const norm = t === 'lat' ? foldLat : fold;
    // the words of the query, with any punctuation between them ("charity is patient is kind" finds "Charity is patient, is kind")
    const words = norm(q).split(/[^\p{L}\p{N}']+/u).map(x => x.replace(/^'+|'+$/g, '')).filter(Boolean);
    if (!words.length) { tgt.innerHTML = '<div class="none">Type a word or phrase to search for.</div>'; return; }
    const re = new RegExp((whole ? '(^|[^\\p{L}])(' : '()(') + words.join('[^\\p{L}\\p{N}]+') + (whole ? ')(?=$|[^\\p{L}])' : ')'), 'u');
    const sc = SCOPES[tm].find(x => x[0] === scope);
    const inScope = code => isOT(code) === (tm === 'OT') && (scope === 'cur' ? code === current.book : !sc || !sc[2] || sc[2].includes(code));
    const res = [];
    const [lo, hi] = tm === 'OT' ? [N0, VERSES.length] : [0, N0];
    for (let n = lo; n < hi && res.length < 1000; n++) {
      if (!inScope(VERSES[n].split('.')[0])) continue;
      const V = verseByN(n);
      if (!V) continue;
      const plain = plainVerse(V, t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
      const m = norm(plain).match(re);
      if (m) res.push([n, plain, m.index + m[1].length, m[2].length]);
    }
    if (!res.length && tgt.id === 'sres2') { tgt.innerHTML = ''; return; }
    res.sort((a, b) => BOOK_IX[VERSES[a[0]].split('.')[0]] - BOOK_IX[VERSES[b[0]].split('.')[0]] || a[0] - b[0]);
    tgt.innerHTML = `<div class="small" style="margin:6px 0">${res.length >= 1000 ? 'First 1000' : res.length} verse${res.length === 1 ? '' : 's'} found</div>` +
      res.map(([n, p, a, l]) => {
        const mapped = markFolded(p, norm, a, l);
        return `<div class="result" tabindex="0" role="link" data-goto="${n}"><div class="ref">${esc(refOf(n))}</div><div class="txt ${t === 'grc' ? 'grc' : t === 'heb' ? 'heb' : ''}"${t === 'heb' ? ' dir="rtl" lang="he"' : ''}>${mapped}</div></div>`;
      }).join('');
  }
  function markFolded(p, norm, a, l) {
    // build index map from folded string positions to original
    let f = '', map = [];
    for (let i = 0; i < p.length; i++) { const x = norm(p[i]); for (let k = 0; k < x.length; k++) map.push(i); f += x; }
    const s = map[a] ?? 0, e = (map[a + l - 1] ?? p.length - 1) + 1;
    return esc(p.slice(0, s)) + '<mark>' + esc(p.slice(s, e)) + '</mark>' + esc(p.slice(e));
  }

  // Old Testament references follow the verse numbers shown in this app: the Hebrew/BSB numbering, except Tobit, Judith,
  // Esther, the Maccabees, Wisdom, Sirach, Baruch and Daniel, which follow the Vulgate/Douay-Rheims.
  const PASSAGES_OT = [
    ['Creation and Covenant', [
      ['The Creation', 'GEN', 1, 1, 31], ['The Fall, and the first promise of a Redeemer', 'GEN', 3, 1, 15], ['The covenant with Noah', 'GEN', 9, 8, 17],
      ['Melchizedek offers bread and wine', 'GEN', 14, 17, 20], ['The sacrifice of Isaac', 'GEN', 22, 1, 18], ['Jacob’s ladder', 'GEN', 28, 10, 17],
      ['The burning bush: “I am who am”', 'EXO', 3, 1, 15], ['The Passover', 'EXO', 12, 1, 14], ['The crossing of the Red Sea', 'EXO', 14, 15, 31],
      ['The Canticle of Moses', 'EXO', 15, 1, 18], ['Manna from heaven', 'EXO', 16, 1, 15], ['The Ten Commandments', 'EXO', 20, 1, 17],
      ['The priestly blessing', 'NUM', 6, 22, 27], ['Hear, O Israel (the Shema)', 'DEU', 6, 4, 9]]],
    ['Kings and Prophets', [
      ['Ruth: “Whither thou goest, I will go”', 'RUT', 1, 16, 17], ['The Canticle of Hannah', '1SA', 2, 1, 10], ['The call of Samuel', '1SA', 3, 1, 10],
      ['The promise to David', '2SA', 7, 8, 17], ['Elijah on Horeb: the still small voice', '1KI', 19, 9, 13], ['The call of Isaiah: “Holy, holy, holy”', 'ISA', 6, 1, 8],
      ['A virgin shall conceive: Emmanuel', 'ISA', 7, 10, 14], ['Unto us a child is born', 'ISA', 9, 2, 7], ['The shoot from the root of Jesse', 'ISA', 11, 1, 9],
      ['The Suffering Servant', 'ISA', 52, 13, '53:12'], ['The Spirit of the Lord is upon me', 'ISA', 61, 1, 3], ['The new covenant', 'JER', 31, 31, 34],
      ['The valley of dry bones', 'EZK', 37, 1, 14], ['Water flowing from the Temple', 'EZK', 47, 1, 12], ['The Son of Man on the clouds of heaven', 'DAN', 7, 9, 14],
      ['The Spirit poured out on all flesh', 'JOL', 2, 28, 32], ['Bethlehem, out of thee shall he come forth', 'MIC', 5, 2, 5],
      ['Thy king cometh, riding upon an ass', 'ZEC', 9, 9, 10], ['A clean oblation in every place', 'MAL', 1, 11, 11]]],
    ['Psalms, Canticles and Wisdom', [
      ['Psalm 1: Blessed is the man', 'PSA', 1, 1, 6], ['Psalm 22 (21): My God, my God, why hast thou forsaken me?', 'PSA', 22, 1, 31],
      ['Psalm 23 (22): The Lord is my shepherd', 'PSA', 23, 1, 6], ['Psalm 51 (50): The Miserere', 'PSA', 51, 1, 19],
      ['Psalm 110 (109): Dixit Dominus', 'PSA', 110, 1, 7], ['Psalm 130 (129): De profundis', 'PSA', 130, 1, 8],
      ['The Canticle of the Three Young Men (Benedicite)', 'DAN', 3, 57, 88], ['I know that my Redeemer liveth', 'JOB', 19, 25, 27],
      ['Wisdom at the creation of the world', 'PRO', 8, 22, 31], ['A time for every thing', 'ECC', 3, 1, 8], ['Thou art all fair, my love (Tota pulchra)', 'SNG', 4, 7, 7],
      ['The souls of the just are in the hand of God', 'WIS', 3, 1, 9]]],
    ['The Deuterocanonical Books', [
      ['The angel Raphael makes himself known', 'TOB', 12, 6, 15], ['Thou art the glory of Jerusalem', 'JDT', 15, 10, 11],
      ['The mother and her seven sons', '2MA', 7, 1, 41], ['Prayer for the dead', '2MA', 12, 38, 46], ['Wisdom seen upon earth', 'BAR', 3, 36, 38],
      ['Susanna', 'DAN', 13, 1, 64]]],
  ];
  const PASSAGES = [
    ['The Gospels and Our Lord', [
      ['The Prologue of St. John (the “Last Gospel”)', 'JHN', 1, 1, 14], ['The Annunciation', 'LUK', 1, 26, 38], ['The Visitation', 'LUK', 1, 39, 45],
      ['The Nativity', 'LUK', 2, 1, 20], ['The Presentation in the Temple', 'LUK', 2, 22, 40], ['The Finding in the Temple', 'LUK', 2, 41, 52],
      ['The Baptism of the Lord', 'MAT', 3, 13, 17], ['The Wedding at Cana', 'JHN', 2, 1, 11], ['The Sermon on the Mount', 'MAT', 5, 1, 48],
      ['The Transfiguration', 'MAT', 17, 1, 9], ['The Bread of Life Discourse', 'JHN', 6, 22, 71], ['The Good Shepherd', 'JHN', 10, 1, 18],
      ['The Raising of Lazarus', 'JHN', 11, 1, 45], ['The Passion according to St. John', 'JHN', 18, 1, '19:42'], ['The Resurrection', 'MAT', 28, 1, 10],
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
    const tm = tmOf(current.book || 'GEN');
    const list = (title, groups) => `<h3 class="tm-h">${title}</h3>` + groups.map(([h, items]) => `<h3>${esc(h)}</h3>` +
      items.filter(x => BOOK[x[1]]).map(([t, b, c, v1, v2]) => `<a href="#/${b}/${c}/${v1}" data-close>${esc(t)}<span>${esc(navName(BOOK[b]))} ${c}:${v1}${v2 !== v1 ? '–' + v2 : ''}</span></a>`).join('')).join('');
    const ot = OT_BOOKS.length ? list('Old Testament', PASSAGES_OT) : '', nt = list('New Testament', PASSAGES);
    dialog(`<h2>Notable passages ${closeBtn}</h2><div class="plist">${tm === 'OT' ? ot + nt : nt + ot}</div>`);
  }

  function openNotes() {
    const refs = [...new Set([...bookmarks, ...Object.keys(notes)])].filter(r => VNUM[r] !== undefined).sort((a, b) => BOOK_IX[a.split('.')[0]] - BOOK_IX[b.split('.')[0]] || VNUM[a] - VNUM[b]);
    dialog(`<h2>Bookmarks &amp; notes ${closeBtn}</h2>${refs.length ? '' : '<div class="none">No bookmarks or notes yet. Click a verse number to bookmark a verse or write a note.</div>'}
      ${refs.map(r => `<div class="result" tabindex="0" role="link" data-goto="${VNUM[r]}"><div class="ref">${bookmarks.includes(r) ? '★ ' : ''}${esc(refOf(VNUM[r]))}</div>${notes[r] ? `<div class="txt">${esc(notes[r])}</div>` : ''}</div>`).join('')}
      <div class="btnrow" style="margin-top:14px"><button id="exportNotes">Export notes, bookmarks &amp; flashcards (.json)</button><label class="small"><button id="importBtn">Import…</button><input type="file" id="importNotes" accept=".json" class="hidden"></label></div>`);
    $('#exportNotes').onclick = exportBackup;
    $('#importBtn').onclick = () => $('#importNotes').click();
    $('#importNotes').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      e.target.value = '';   // so the same file can be chosen again
      f.text().then(txt => { importBackup(JSON.parse(txt)); openNotes(); refresh(); })
        .catch(() => { let m = $('#importErr'); if (!m) { m = document.createElement('div'); m.id = 'importErr'; m.className = 'none'; m.setAttribute('role', 'alert'); $('#dialog').appendChild(m); } m.textContent = 'That file is not a Biblia backup, so nothing was changed.'; });
    };
  }
  function editNote(n) {
    const r = VERSES[n];
    dialog(`<h2>Note — ${esc(refOf(n))} ${closeBtn}</h2><div class="ctx" style="margin-bottom:10px">${plainVerse(verseByN(n), 'dra')}</div>
      <textarea class="note" id="noteTxt" placeholder="Your reflection, a cross-reference, a point from the Catechism or the Fathers…">${esc(notes[r] || '')}</textarea>
      <div class="btnrow"><button id="noteSave">Save</button>${notes[r] ? '<button id="noteDel">Delete note</button>' : ''}</div>`);
    setTimeout(() => $('#noteTxt').focus(), 30);
    $('#noteSave').onclick = () => { const t = $('#noteTxt').value.trim(); if (t) notes[r] = t; else delete notes[r]; store.set('notes', notes); closeDialog(); refresh(); };
    if ($('#noteDel')) $('#noteDel').onclick = () => { delete notes[r]; store.set('notes', notes); closeDialog(); refresh(); };
  }

  function openSettings() {
    dialog(`<h2>Settings ${closeBtn}</h2>
      <div class="set-grid">
        <label for="setTheme">Theme</label><div><select id="setTheme"><option value="auto">Match system</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></div>
        <label for="setSize">Text size</label><div><input type="range" id="setSize" aria-valuetext="${S.size} pixels" min="15" max="30" value="${S.size}"> <span id="sizeVal">${S.size}px</span></div>
        <label>Interlinear glosses</label><div><label><input type="checkbox" id="setInter"${S.interlinear ? ' checked' : ''}> show English under each Hebrew, Greek and Latin word (with Hebrew and Greek parsing codes)</label></div>
        <label>Section headings</label><div><label><input type="checkbox" id="setHead"${S.headings ? ' checked' : ''}> show section headings and cross-references</label></div>
        <label>Words of Christ</label><div><label><input type="checkbox" id="setRed"${S.red ? ' checked' : ''}> in red (BSB New Testament)</label></div>
        <label>Supplied words</label><div><label><input type="checkbox" id="setSup"${S.supplied ? ' checked' : ''}> show words supplied by the translator in italics (BSB)</label></div>
        <label>Challoner’s notes</label><div><label><input type="checkbox" id="setCh"${S.challoner ? ' checked' : ''}> show the Douay-Rheims book introductions, chapter summaries and notes (‡)</label></div>
      </div>
      <div class="about">
        <h3>Your notes and progress</h3>
        <p id="dataState">Notes, bookmarks and flashcard progress are kept in this browser on this device.</p>
        <div class="btnrow"><button id="setExport">Export a backup (.json)</button></div>
        <p class="small">To restore a backup, or move your notes to another device, use Import… under Bookmarks &amp; notes.</p>
        <h3>Offline use</h3>
        <p id="offlineState">${offlineText()}</p>
        <div class="btnrow" id="offlineBtnRow">${offlineBtnHTML()}</div>
        ${installHTML()}
        <h3 id="setSources">About the texts</h3>
        <p><b>Douay-Rheims Bible</b> (Challoner revision, 1899 American edition) — the traditional Catholic English Bible, translated from the Latin Vulgate. Public domain. <i>The Revised Standard Version (including the RSV–Catholic Edition) is still under copyright and cannot be distributed with this app.</i></p>
        <p><b>Clementine Vulgate</b> (1592/1598) — the Latin Bible of the Church, declared authentic by the Council of Trent. Public domain.</p>
        <p><b>Hebrew Old Testament</b> — the Westminster Leningrad Codex (the Masoretic text, with the Aramaic parts of Ezra, Daniel and Jeremiah 10:11), with parsing and Strong’s numbers from the Berean interlinear tables. Public domain. Tobit, Judith, Wisdom, Sirach, Baruch, 1–2 Maccabees and the Greek parts of Esther and Daniel have come down in Greek, so they have no Hebrew text here.</p>
        <p><b>Greek Septuagint</b> — the ancient Greek Old Testament quoted by the Apostles and the Fathers, in Sir Lancelot Brenton’s edition (1851) of the Sixtine text of 1587, which follows Codex Vaticanus. Public domain (eBible.org). Lemmas and parsing come from the Morpheus analysis of Swete’s Septuagint (QuantForge, CC BY-SA 4.0), applied here word by word. The Septuagint often renders the Hebrew freely or follows a different Hebrew text, and it numbers some books differently; the app matches its verses to the Hebrew by content.</p>
        <p><b>Greek New Testament</b> — the base text of the Berean Interlinear Bible, a modern critical text, with parsing and Strong’s numbers. Public domain. Where the Vulgate follows a different manuscript tradition (for example Luke 1:28 “blessed art thou among women”), a Latin or Douay-Rheims word may have no Greek counterpart.</p>
        <p><b>Berean Standard Bible</b> — a modern English translation made directly from the Hebrew and Greek, with word-for-word links to them. Public domain (2023). It is an ecumenical translation, not an approved Catholic edition; it is included for its exact Hebrew–English and Greek–English word links, and it does not contain the deuterocanonical books.</p>
        <h3>Verse numbers</h3>
        <p>The Old Testament follows the Hebrew and English verse numbers (as the Catholic lectionary and modern Catholic Bibles do: Psalm 23 is “The Lord is my shepherd”). The Vulgate and Douay-Rheims number many Psalms one lower (Psalm 22 there); a note under each chapter heading gives their number, and each Latin verse is placed beside the Hebrew verse it translates. Tobit, Judith, Esther, 1–2 Maccabees, Wisdom, Sirach, Baruch and Daniel follow the Vulgate and Douay-Rheims numbering, which includes the parts found only in Greek (Esther 10:4–16:24, Daniel 3:24–90 and chapters 13–14).</p>
        <h3>How words are linked</h3>
        <p>BSB ↔ Hebrew and BSB ↔ Greek links come from the Berean interlinear tables. The other links (Vulgate ↔ Hebrew, Septuagint ↔ Hebrew, Vulgate ↔ Greek, Douay-Rheims ↔ Vulgate) were computed by statistical word alignment across each Testament; they are reliable for most content words but are machine-made, so treat an occasional odd link with caution. A link with little support is marked “Uncertain link” on the word card. The links of the four Gospels, the Acts of the Apostles, all the Epistles, the Apocalypse, Genesis, Exodus, Leviticus, Numbers, Deuteronomy, Joshua and the book of Ruth were read and corrected one by one, by an AI.</p>
        <h3>Notes and commentary</h3>
        <p><b>Challoner’s notes</b>: the annotations, book introductions and chapter summaries printed with the Douay-Rheims, for both Testaments (from the Project Gutenberg edition, public domain). <b>Catena Aurea</b>: St. Thomas Aquinas’s chain of patristic commentary on the four Gospels, translated under John Henry Newman (Oxford, 1841–45; public domain; text from isidore.co).</p>
        <h3>Lexicons</h3>
        <p>Hebrew: <i>Strong’s Exhaustive Concordance</i> Hebrew dictionary (1890; Open Scriptures edition, CC BY-SA) plus the BSB interlinear glosses. Greek: Strong’s Greek dictionary (Open Scriptures, CC BY-SA) and, for Septuagint words not in Strong’s, the Liddell–Scott–Jones lexicon (Perseus Digital Library, CC BY-SA 4.0). Latin: William Whitaker’s <i>WORDS</i> dictionary and inflection tables, with the Latin forms analysed by this app.</p>
        <h3>Fonts</h3>
        <p>EB Garamond, Gentium Book Plus and Noto Serif Hebrew, under the SIL Open Font License (<a href="fonts/OFL.txt" target="_blank" rel="noopener">licence</a>).</p>
        <h3>Keyboard</h3>
        <p>← / → previous / next chapter · / search · Esc close panels.</p>
      </div>`);
    $('#setTheme').value = S.theme;
    updateOfflineUI();
    const showDataState = () => dataStateText().then(t => { if ($('#dataState')) $('#dataState').textContent = t; });
    $('#setExport').onclick = () => { exportBackup(); showDataState(); };
    showDataState();
    if ($('#installBtn')) $('#installBtn').onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; openSettings(); };
    $('#setTheme').onchange = e => { S.theme = e.target.value; applySettings(); };
    $('#setSize').oninput = e => { S.size = +e.target.value; $('#sizeVal').textContent = S.size + 'px'; e.target.setAttribute('aria-valuetext', S.size + ' pixels'); applySettings(); };
    $('#setInter').onchange = e => { S.interlinear = e.target.checked; applySettings(); };
    $('#setHead').onchange = e => { S.headings = e.target.checked; applySettings(); refresh(); };
    $('#setRed').onchange = e => { S.red = e.target.checked; applySettings(); };
    $('#setSup').onchange = e => { S.supplied = e.target.checked; applySettings(); };
    $('#setCh').onchange = e => { S.challoner = e.target.checked; applySettings(); refresh(); };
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

  // a short message at the bottom of the screen
  function toast(msg) {
    $('#toast')?.remove();
    const t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2500);
  }
  function copyText(txt, done) {
    const ok = () => toast(done), fail = () => toast('This browser did not allow copying. Select the text and copy it yourself.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fail); else fail();
  }
  // verse menu
  function verseMenu(n, x, y) {
    $('.menu')?.remove();
    const r = VERSES[n], from = document.activeElement;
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
    m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
    const back = () => { if (from && from.isConnected && from !== document.body) from.focus({ preventScroll: true }); };
    m.querySelector('button').focus({ preventScroll: true });
    m.onkeydown = e => {
      const bs = [...m.querySelectorAll('button')], step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); bs[(bs.indexOf(document.activeElement) + step + bs.length) % bs.length].focus(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); m.remove(); back(); }
      if (e.key !== 'Enter' && e.key !== ' ') e.stopPropagation();   // the arrows do not turn the chapter
    };
    m.onclick = e => {
      const a = e.target.dataset.a; if (!a) return;
      m.remove(); back();
      const V = verseByN(n);
      if (a === 'bm') { bookmarks = bookmarks.includes(r) ? bookmarks.filter(b => b !== r) : [...bookmarks, r]; store.set('bookmarks', bookmarks); refresh(); }
      if (a === 'note') editNote(n);
      if (a === 'chnote') showChalloner(n);
      if (a === 'catena') showCatena(n);
      if (a === 'copy') {
        const strip = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        const code = r.split('.')[0];
        const txt = [`${refOf(n)}`, `Douay-Rheims: ${strip(plainVerse(V, 'dra'))}`, `Vulgate: ${strip(plainVerse(V, 'lat'))}`,
          V.hb && V.hb.length ? `Hebrew: ${strip(plainVerse(V, 'heb'))}` : '', V.g.length ? `${isOT(code) ? 'Septuagint' : 'Greek'}: ${strip(plainVerse(V, 'grc'))}` : '',
          V.e.length ? `BSB: ${strip(plainVerse(V, 'bsb'))}` : ''].filter(Boolean).join('\n');
        copyText(txt, `${refOf(n)} copied in every text`);
      }
      if (a === 'link') { const [b, c, v] = r.split('.'); copyText(location.href.split('#')[0].split('?')[0] + `#/${b}/${c}/${v}`, `Link to ${refOf(n)} copied`); }
    };
    setTimeout(() => document.addEventListener('click', function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', h); } }), 0);
  }

  // ------------------------------------------------------------------ parsing tables (declensions and conjugations)
  // Latin tables are generated from Whitaker's stems and endings; Greek and Hebrew tables show every form found in that Testament.
  const CASES_L = ['NOM', 'GEN', 'DAT', 'ACC', 'ABL', 'VOC'];
  const CASE_NAME = { NOM: 'Nominative', GEN: 'Genitive', DAT: 'Dative', ACC: 'Accusative', ABL: 'Ablative', VOC: 'Vocative', LOC: 'Locative',
    N: 'Nominative', G: 'Genitive', D: 'Dative', A: 'Accusative', V: 'Vocative' };
  const FREQ_SCORE = { A: 6, B: 5, C: 4, D: 3, E: 2, F: 1, I: 1, M: 1, N: 1, X: 3 };
  // Whitaker stores Latin with u and i only; show the Clementine spelling (v, j) as the Vulgate text does. A u or i before a
  // vowel is a consonant at the start of a word, after a vowel, and after a prefix; u also after l or r in the stems listed.
  // (Checked against the Vulgate's own spelling of every dictionary form that occurs in it.)
  const LAT_PRE = '(^|^adin|^incon|^animad|^(?:ad|con|in|ob|sub|per|dis|ab|inter|circum|trans|super))';
  const LAT_JUV = new RegExp(LAT_PRE + 'iuu(?=[aeio])'), LAT_PRE_J = new RegExp(LAT_PRE + 'i(?=u[rdgx]|un[gcx]|ut[iou]|ucu|us[ts]|ac|ect?[iort]|oc)'), LAT_PRE_V = new RegExp(LAT_PRE + 'u(?=[aeiou])');
  const LAT_V = [
    /^((?:ad|ab|con|in|ob|sub|prae|re|de|dis)?(?:ser|sal|sol|vul|uul|pul))u(?=[aeiou])/,
    /^((?:in|re|de|co|ex)?(?:sil|par|cal|cor|cur|ner|ar|fer|fur|cer|acer|cater|lar|miner|proter|tor|hel|ful|gil|mil|mal))u(?=[ao]|[ui]s$|um$|i$|est|ic|ix$|itium|in|ul|e[cnorsx]|ill)/,
    /^((?:ad|con|in|de|re|pro|e|per|ob)?uol)u(?=[aou]|ere$|en|eb|it$|is$|i$)/];
  const LAT_U = /^(uolui|uolo.*|.*[^s]alui|parui(t|sti|mus)|(de|in|as|dis)serui(t|sti|mus)?|siluit?|arui|ceruis)$/;   // perfects in -ui
  function latSpell(w) {
    if (/[jv]/.test(w)) return w;
    let s = w;
    if (!LAT_U.test(s)) for (const re of LAT_V) s = s.replace(re, '$1v');
    s = s.replace(/^i(us|uris)iur/, 'j$1jur').replace(/^al(?=ue)u/, 'alv').replace(/^quamuis$/, 'quamvis')
      .replace(LAT_JUV, '$1juv').replace(/^uu(?=[aeiou])/, 'uv').replace(/(^|[^q])iic(?=[ei])/, '$1jic').replace(/^diiu/, 'diju')
      .replace(LAT_PRE_J, '$1j').replace(LAT_PRE_V, '$1v');
    const V = /[aeiou]/;
    let out = '', after = true;   // after: at the start of the word or after a vowel
    for (let i = 0; i < s.length; i++) {
      const c = s[i], next = s[i + 1] || '', glide = c === 'u' && V.test(next) && (s[i - 1] === 'q' || /ng$/.test(s.slice(0, i)));   // qu, ngu
      // not the i of -ivi (i before a consonantal u), nor aio, eia
      const cons = !glide && after && V.test(next) && (c === 'u' || (c === 'i' && next !== 'i' && s[i - 1] !== 'y' && !(next === 'u' && V.test(s[i + 2] || '')) && !/^(aio|aiunt|eia|heia)$/.test(w)));
      out += cons ? (c === 'u' ? 'v' : 'j') : c;
      after = !cons && !glide && /[aeiouy]/.test(c);
    }
    return out;
  }
  const latCite = s => s.replace(/[A-Za-z]+/g, w => /^[A-Z]/.test(w) ? w : latSpell(w));   // dictionary forms in Vulgate spelling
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
  function latinParadigm(ix, hiForm, ot) {
    const P = (ot ? D.paradigmsOT : D.paradigms).latin, e = P.ent[ix], L = (ot ? D.lexOT : LEX).latinEntries[ix];
    if (!e) return '<div class="none">There is no table for this word: it is irregular, or not in Whitaker’s dictionary.</div>';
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
  function greekParadigm(strong, hiMorph, ot) {
    const forms = Object.assign({}, (ot ? D.paradigmsOT : D.paradigms).greek[strong] || {});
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
    const lx = (ot ? D.lexOT : LEX).greek[strong] || [];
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
    const where = ot ? "the Septuagint" : "the New Testament";
    if (!h) h = `<div class="none">This word does not change its form (or has only one form in ${where}).</div>`;
    return `<div class="para-head"><span class="big grc">${esc(lx[0] || "")}</span> <span class="small">${/^\d+$/.test(strong) ? "G" + strong : "LSJ"} — ${esc((lx[2] || "").slice(0, 140))}</span></div>` + h +
      `<p class="small">Every form of this word that occurs in ${where}, arranged by its parsing. A dash means the form does not occur in ${where} (it still exists in Greek).</p>`;
  }
  // Hebrew: every form of the word found in the Old Testament (without prefixes or pronoun suffixes), by its parsing.
  const H_STEMS = ['Qal', 'QalPass', 'Nifal', 'Piel', 'Pual', 'Hifil', 'Hofal', 'Hitpael', 'Hitpoel', 'Hitpolel', 'Polel', 'Polal', 'Poel', 'Pilpel', 'Hishtafel', 'Peal', 'Peil', 'Pael', 'Haphel', 'Aphel', 'Hithpeel', 'Hithpaal', 'Ithpeel', 'Ithpaal', 'Shaphel'];
  const H_CONJ = [['Perf', 'Perfect'], ['Imperf', 'Imperfect'], ['ConsecImperf', 'Imperfect with waw consecutive (wayyiqtol)'], ['ConjPerf', 'Perfect with waw (weqatal)'],
    ['ConjImperf', 'Imperfect with waw'], ['Imperf.Jus', 'Jussive'], ['Imperf.Cohort', 'Cohortative'], ['Imp', 'Imperative']];
  const H_PGN = ['3ms', '3fs', '3cs', '2ms', '2fs', '1cs', '3mp', '3fp', '3cp', '2mp', '2fp', '1cp'];
  const H_PGN_LBL = { '3ms': '3rd m. sg.', '3fs': '3rd f. sg.', '3cs': '3rd c. sg.', '2ms': '2nd m. sg.', '2fs': '2nd f. sg.', '1cs': '1st sg.', '3mp': '3rd m. pl.', '3fp': '3rd f. pl.', '3cp': '3rd pl.', '2mp': '2nd m. pl.', '2fp': '2nd f. pl.', '1cp': '1st pl.', ms: 'masc. sg.', fs: 'fem. sg.', mp: 'masc. pl.', fp: 'fem. pl.', md: 'masc. du.', fd: 'fem. du.', cs: 'common sg.', cp: 'common pl.', cd: 'common du.', bs: 'sg.', bp: 'pl.' };
  function hebrewParadigm(strong, hiMorph) {
    const forms = D.paradigmsOT.hebrew[strong] || {}, lx = D.lexOT.hebrew[strong] || [];
    const codes = Object.keys(forms);
    const cell = code => { const f = code && forms[code]; return `<td${code && code === hiMorph ? ' class="hit"' : ''}>${f ? `<span class="heb" lang="he">${esc(f)}</span>` : '<span class="nf">—</span>'}</td>`; };
    const table = (head, rows) => `<div class="para-wrap"><table class="para"><thead><tr><th></th>${head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, cs]) => `<tr><th>${esc(l)}</th>${cs.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
    let h = '';
    // imperatives are coded by gender and number only (V-Qal-Imp-ms): file them under the 2nd person
    const verbs = codes.map(c => { const m = c.match(/^V-([A-Za-z]+)-([A-Za-z.]+)(?:-(\w+))?$/); if (m && /^Imp/.test(m[2]) && /^[mfc][sp]$/.test(m[3] || '')) { m[3] = '2' + m[3]; m.code = c; } return { c, m }; }).filter(x => x.m);
    const stems = [...new Set(verbs.map(x => x.m[1]))].sort((a, b) => (H_STEMS.indexOf(a) + 1 || 99) - (H_STEMS.indexOf(b) + 1 || 99));
    for (const st of stems) {
      const mine = verbs.filter(x => x.m[1] === st);
      const fin = mine.filter(x => x.m[3] && /^[123]/.test(x.m[3]));
      const cols = H_PGN.filter(p => fin.some(x => x.m[3] === p));
      h += `<h3>${esc(st)}</h3>`;
      if (fin.length) {
        const conj = [...H_CONJ.filter(([k]) => fin.some(x => x.m[2] === k)), ...[...new Set(fin.map(x => x.m[2]))].filter(k => !H_CONJ.some(([q]) => q === k)).map(k => [k, k])];
        const codeAt = (k, p) => { const x = fin.find(y => y.m[2] === k && y.m[3] === p); return x ? x.c : null; };
        h += table(cols.map(p => H_PGN_LBL[p] || p), conj.map(([k, l]) => [l, cols.map(p => codeAt(k, p))]));
      }
      const non = mine.filter(x => !(x.m[3] && /^[123]/.test(x.m[3]))).sort((a, b) => a.c.localeCompare(b.c));
      if (non.length) h += table(['Form'], non.map(x => [`${{ Inf: 'Infinitive construct', InfAbs: 'Infinitive absolute', Prtcpl: 'Participle', QalPassPrtcpl: 'Passive participle' }[x.m[2]] || x.m[2]}${x.m[3] ? ', ' + (H_PGN_LBL[x.m[3].replace(/c$/, '')] || x.m[3]) + (/[sdp]c$/.test(x.m[3]) ? ' construct' : '') : ''}`, [x.c]]));
    }
    // nouns, adjectives, numerals: gender x state (absolute / construct) by number
    const noms = codes.map(c => ({ c, m: c.match(/^(N|Adj|Number)-(?:proper-)?([mfcbo]?)([sdp])(c?)$/) })).filter(x => x.m);
    if (noms.length) {
      const rows = [];
      for (const g of [...new Set(noms.map(x => x.m[2]))].sort((a, b) => 'mfcbo'.indexOf(a) - 'mfcbo'.indexOf(b))) {
        for (const stt of ['', 'c']) {
          const cs = ['s', 'p', 'd'].map(n => { const x = noms.find(y => y.m[2] === g && y.m[3] === n && y.m[4] === stt); return x ? x.c : null; });
          if (cs.some(Boolean)) rows.push([`${{ m: 'Masculine', f: 'Feminine', c: 'Common', b: '', o: 'Ordinal' }[g] || ''} ${stt ? 'construct' : 'absolute'}`.trim(), cs]);
        }
      }
      const used = ['s', 'p', 'd'].map((n, k) => rows.some(r => r[1][k]));
      h += table(['Singular', 'Plural', 'Dual'].filter((_, k) => used[k]), rows.map(([l, cs]) => [l, cs.filter((_, k) => used[k])]));
    }
    if (!h) h = '<div class="none">This word does not change its form in the Old Testament (or occurs only with prefixes or suffixes).</div>';
    return `<div class="para-head"><span class="big heb" lang="he">${esc(lx[0] || '')}</span> <span class="small">H${strong} — ${esc((lx[2] || '').replace(/[{}]/g, '').slice(0, 140))}</span></div>` + h +
      '<p class="small">Every form of this word that occurs in the Hebrew Old Testament on its own (without prefixes such as “and”, “in”, “the”, or pronoun endings), arranged by its parsing, with the accents removed. A dash means the form does not occur.</p>';
  }
  async function openParadigm(spec) {
    const [kind, key, extra] = spec.split(':');
    const ot = KIND[kind].tm === 'OT';
    dialog(`<h2>${{ g: 'Greek', s: 'Greek (Septuagint)', h: 'Hebrew', l: 'Latin', v: 'Latin' }[kind]} parsing table ${closeBtn}</h2><div id="paraBody" class="small">Loading…</div>`);
    const body = $('#paraBody');
    try { await loadParadigms(ot); if (ot) await loadLexOT(); } catch (e) { body.innerHTML = '<div class="none">Could not load the tables. They are not saved on this device yet. When you have a connection, choose “Save everything for offline use” in Settings.</div>'; return; }
    if (!body.isConnected) return;   // another dialog was opened meanwhile
    body.className = '';
    body.innerHTML = kind === 'h' ? hebrewParadigm(key, extra) : kind === 'g' || kind === 's' ? greekParadigm(key, extra, ot) : latinParadigm(+key, extra && decodeURIComponent(extra), ot);
    const hit = $("#paraBody .hit"), dlg = $("#dialog");
    if (hit) {
      dlg.scrollTop += hit.getBoundingClientRect().top - dlg.getBoundingClientRect().top - dlg.clientHeight / 2;
      const wrap = hit.closest('.para-wrap');   // on a phone the table may scroll sideways: bring the form into view
      if (wrap) wrap.scrollLeft += hit.getBoundingClientRect().right - wrap.getBoundingClientRect().right + 12;
    }
  }

  // ------------------------------------------------------------------ vocabulary flashcards (spaced repetition)
  // Card keys: "<kind>:<id>" (see KIND: g/l New Testament Greek/Latin, h/s/v Old Testament Hebrew/Septuagint/Vulgate). Review state lives in localStorage.
  let srs = store.get('srs', {});           // word key (see wordKey) -> {due, ivl, ef, reps, lapses}
  let studied = store.get('studied', {});   // key -> {n: verse where looked up, t: time}
  let srsDay = store.get('srsDay', { day: 0, fresh: {} });   // fresh: new cards started today, per language key
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  // New cards per day is set separately for each language (S.newPerLang); a language never set uses the old single value S.newPerDay.
  const newLimit = lang => (S.newPerLang && S.newPerLang[lang] !== undefined) ? S.newPerLang[lang] : S.newPerDay;
  function rollDay() {   // start a fresh day's counters (and upgrade the older single-number counter)
    const d = today();
    if (srsDay.day !== d || typeof srsDay.fresh !== 'object' || !srsDay.fresh) srsDay = { day: d, fresh: {} };
    return d;
  }
  const freshToday = lang => (srsDay.fresh && srsDay.fresh[lang]) || 0;
  function noteStudied(key, n) {
    if (!key) return;
    studied[key] = { n, t: Date.now() };
    const ks = Object.keys(studied);
    if (ks.length > 3000) { ks.sort((a, b) => studied[a].t - studied[b].t).slice(0, ks.length - 3000).forEach(k => delete studied[k]); }
    store.set('studied', studied);
  }
  // One word, one review record, whichever deck it is studied in: the 100 / 300 / 1000 decks of a language share their keys,
  // and the same word in both Testaments is linked — Greek by its Strong's number (the Septuagint's "s:2316" is the New
  // Testament's "g:2316"), Latin by its dictionary entry (the Vulgate Old Testament's entry for "dominus" is the New
  // Testament's). Words found only in the Old Testament keep their own key.
  // Latin entries are the same word when their dictionary form, part of speech and meaning agree (Whitaker's dictionary also
  // lists a few words twice): each maps to the first such entry, the New Testament's where there is one.
  let latNT = null, latOT = null;   // entry index -> word key
  function latLinks(ot) {
    if (!latNT) {
      const first = new Map();
      latNT = new Map();
      LEX.latinEntries.forEach((e, i) => { if (!e) return; const sig = e.join('|'); if (!first.has(sig)) first.set(sig, i); latNT.set(String(i), 'l:' + first.get(sig)); });
      latNT.first = first;
    }
    if (!ot) return latNT;
    if (!latOT && D.lexOT) {
      const first = new Map();
      latOT = new Map();
      D.lexOT.latinEntries.forEach((e, j) => {
        if (!e) return;
        const sig = e.join('|'), i = latNT.first.get(sig);
        if (i !== undefined) { latOT.set(String(j), 'l:' + i); return; }
        if (!first.has(sig)) first.set(sig, j);
        latOT.set(String(j), 'v:' + first.get(sig));
      });
    }
    return latOT;
  }
  function wordKey(k) {
    const [lang, id] = k.split(':');
    if (lang === 's' && /^\d+$/.test(id)) return 'g:' + id;
    if (lang === 'l') return latLinks(false).get(id) || k;
    if (lang === 'v') { const m = latLinks(true); return (m && m.get(id)) || k; }
    return k;
  }
  const getS = k => srs[wordKey(k)];
  // records saved under a deck's own key before the words were linked (or imported from such a copy) join their word's record,
  // keeping the further-advanced of two
  function linkSrs() {
    let changed = false;
    for (const k of Object.keys(srs)) {
      const w = wordKey(k);
      if (w === k) continue;
      const a = srs[k], b = srs[w];
      if (!b || (a.ivl || 0) > (b.ivl || 0) || ((a.ivl || 0) === (b.ivl || 0) && (a.due || 0) > (b.due || 0))) srs[w] = a;
      delete srs[k];
      changed = true;
    }
    if (changed) store.set('srs', srs);
  }
  const vcount = s => (s ? s.split(',').length : 0);
  let freqCache = {};
  function freqList(lang) {
    if (freqCache[lang]) return freqCache[lang];
    const L = KIND[lang].lex(); if (!L) return [];
    const src = L[KIND[lang].conc];
    return freqCache[lang] = Object.keys(src).map(k => [k, vcount(src[k])]).sort((a, b) => b[1] - a[1]).map(x => lang + ':' + x[0]);
  }
  // Cards that would show nothing useful (no word or no meaning in the dictionary) are left out of every deck.
  const usableCache = {};
  function cardUsable(key) {
    if (key in usableCache) return usableCache[key];
    const c = cardText(key);
    return usableCache[key] = !!(c.word && c.mean);
  }
  function deckKeys(lang, deck) {
    const seen = new Set(), once = k => !seen.has(wordKey(k)) && seen.add(wordKey(k));
    if (deck === 'studied') return Object.keys(studied).filter(k => k[0] === lang && cardUsable(k)).sort((a, b) => studied[b].t - studied[a].t).filter(once);
    const out = [];
    for (const k of freqList(lang)) { if (cardUsable(k) && once(k)) { out.push(k); if (out.length >= +deck) break; } }
    return out;
  }
  function deckStats(keys) {
    const d = today();
    let due = 0, fresh = 0, learned = 0;
    for (const k of keys) { const s = getS(k); if (!s) fresh++; else { learned++; if (s.due <= d) due++; } }
    return { due, fresh, learned };
  }
  // ---- flashcard wording. The dictionaries come from Strong's / LSJ / Whitaker and some entries are cut off, garbled or empty,
  // so the text shown on a card is tidied here, and a few hand-checked glosses replace entries that cannot be rescued.
  // Keys: Greek Strong's number (New Testament and Septuagint share it) or "s:L123" for an LSJ-only Septuagint entry.
  const FC_GLOSS = {
    846: 'he, she, it, they; self; the same (αὐτός with the article)', 1473: 'I, me (first person pronoun)', 3756: 'not, no (absolute negative)',
    3004: 'to say, speak, tell', 3361: 'not, lest (negative of will and condition)', 1537: 'out of, from (+ genitive)',
    2443: 'in order that, so that', 444: 'man, human being, person', 3326: 'with (+ genitive); after (+ accusative)',
    3708: 'to see, look at, perceive; passive: to appear', 80: 'brother (also fellow believer)', 1492: 'to know (οἶδα); to see (εἶδον)',
    2983: 'to take, receive', 5259: 'by (+ genitive); under (+ accusative)', 2309: 'to wish, want, desire', 5037: 'and, both (connecting particle)',
    3844: 'from beside (+ genitive); beside, at (+ dative); alongside, than (+ accusative)', 3303: 'indeed; on the one hand (answered by δέ)',
    32: 'messenger, angel', 3972: 'Paul', 302: 'untranslatable particle: “-ever”, “would”; marks something conditional or uncertain',
    4074: 'Peter (“rock”)', 2992: 'people, nation', 863: 'to let go, leave, forgive, permit', 4862: 'with, together with (+ dative)',
    2919: 'to judge, decide, condemn', 2046: 'to say, speak (future of λέγω)', 5087: 'to place, put, set, appoint', 5590: 'soul, life, self',
    2570: 'good, beautiful, noble', 2521: 'to sit, be seated', 5117: 'place, location, room', 5620: 'so that, with the result that; therefore',
    2504: 'and I, I also, I too', 3123: 'more, rather', 3992: 'to send', 4190: 'evil, wicked, bad; the Evil One', 2411: 'temple (the whole sacred precinct)',
    5083: 'to keep, guard, observe', 1122: 'scribe, secretary', 3735: 'mountain, hill', 1380: 'to think, suppose; to seem',
    5225: 'to exist, be at hand; (participle) possessions', 5457: 'light', 2068: 'to eat', 5550: 'time, period of time',
    2048: 'desert, wilderness; desolate, solitary', 2556: 'bad, evil, harmful', 1377: 'to pursue, persecute', 4572: 'yourself (reflexive, 2nd person)',
    1683: 'myself (reflexive, 1st person)', 4238: 'to do, practise, accomplish', 2537: 'new (fresh, of a new kind)', 4434: 'poor; a beggar',
    2246: 'sun', 1451: 'near, close', 1832: 'it is lawful, it is permitted', 4159: 'from where? whence? how?', 3983: 'to be hungry, hunger',
    4053: 'abundant, superfluous; more, excessive', 5368: 'to love (as a friend), to like; to kiss', 5506: 'military tribune, commander of a thousand soldiers',
    1911: 'to lay on, throw upon, put on', 4735: 'crown, wreath (of victory or honor)', 5118: 'so great, so much, so many', 1887: 'tomorrow, the next day',
    3360: 'until, as far as', 5046: 'perfect, complete, mature', 5143: 'to run', 5273: 'hypocrite, pretender (literally an actor)',
    2647: 'to destroy, tear down; to lodge', 1065: 'indeed, at least, even (emphatic particle)', 2579: 'and if, even if, at least',
    3606: 'from where, whence; therefore', 4506: 'to rescue, deliver', 5111: 'to dare, be bold', 2359: 'hair', 3113: 'from afar, at a distance',
    5429: 'prudent, wise, sensible', 509: 'from above; again; from the beginning', 839: 'tomorrow', 2081: 'from within, inside', 4441: 'to inquire, ask',
    5177: 'to happen, obtain, attain', 5180: 'to strike, beat', 58: 'marketplace, public square', 1388: 'deceit, treachery, guile', 1646: 'least, smallest',
    1848: 'to despise, treat with contempt', 2289: 'to put to death', 4970: 'very, exceedingly, greatly', 2479: 'strength, might, power', 716: 'chariot',
    2073: 'evening', 5053: 'to die, come to an end', 561: 'opposite, in front of, before', 2943: 'all around, round about', 4769: 'pillar, column',
    4496: 'to throw, cast', 5147: 'path, track', 5603: 'song', 2530: 'as, inasmuch as, because', 3741: 'holy, devout, pious', 5007: 'talent (a large weight of silver or gold)',
    3727: 'oath', 5567: 'to sing praise; to play a stringed instrument', 3068: 'to wash, bathe', 3565: 'bride; daughter-in-law', 2524: 'to let down, lower',
    's:L25': 'to say (aorist εἶπον of λέγω)', 's:L13': 'to know', 's:L94': 'to leave behind, forsake', 's:L523': 'to pity, have mercy on',
    's:L711': 'to love, desire', 's:L2550': 'Elam; (in Ezekiel) porch, vestibule', 's:L221': 'north wind; the north', 's:L1055': 'Jesus (Joshua)',
  };
  const FC_WORD = { 's:L25': 'εἶπον', 's:L221': 'Βορέας', 's:L1055': 'Ἰησοῦς' };   // εἶπον is filed under the unrelated εἶπος; the others have a stray “-πλ” or a final σ
  const FC_STOP = new Set('and of to the a an so then but for in with by from when as that is are was were o his her their its my your our he she it they i we you not moreover now also however him them himself there here this these those what who which yet still just even all one two'.split(' '));
  const fcShorten = (m, max) => {   // cut a long definition at a clause break outside any bracket
    if (m.length <= max) return m;
    let depth = 0, cut = -1;
    for (let i = 0; i < m.length && i < max; i++) { const c = m[i]; if (c === '(') depth++; else if (c === ')') depth--; else if (depth === 0 && (c === ';' || c === ',')) cut = i; }
    let t = (cut > 40 ? m.slice(0, cut) : m.slice(0, max).replace(/\s+\S*$/, '')).replace(/[\s,;(]+$/, '');
    let open = 0;
    for (const c of t) { if (c === '(') open++; else if (c === ')') open--; }
    return t + ')'.repeat(Math.max(0, open)) + '…';
  };
  function fcClean(m, kjv) {   // kjv: a list of King James renderings, where Strong's marks idiom with "X" and "+"
    m = (m || '').replace(/[{}]/g, '').replace(/\s*\(compare [GH]\d+\)/g, '').replace(/\b[GH]\d{1,4} \(([^()]*)\)/g, '$1').replace(/^(?:perhaps|probably|apparently)\s+/i, '').replace(/\[(?:idiom|phrase)\]\s*/g, '');
    if (kjv) m = m.replace(/(^|[\s(,])[X+]\s+/g, '$1');
    let depth = 0, bad = -1;
    for (let i = 0; i < m.length; i++) { if (m[i] === '(') depth++; else if (m[i] === ')') { if (depth === 0) { bad = i; break; } depth--; } }
    if (bad >= 0 && !m.slice(0, bad).includes(';')) m = m.slice(bad + 1);    // the front is a fragment of a cut-off etymology
    let out = '';
    depth = 0;
    for (const c of m) { if (c === '(') depth++; if (c === ')') { if (depth === 0) continue; depth--; } out += c; }
    out = out.replace(/\s+([,;])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^[\s,;.:]+|[\s,;:]+$/g, '').replace(/\(\s*\)/g, '');
    return fcShorten(out + ')'.repeat(depth), 170);
  }
  const fcJunk = m => !m || /[a-z]\)\s*[\/=]|[a-z]\/[a-z]|, ,|\bB\.C\.|\bv\. \*/.test(m);   // LSJ beta-code left in a definition
  function fcRender(lx5, name) {   // a meaning made from how the word is rendered in English (for names and entries with no definition)
    if (!lx5) return '';
    const seen = [];
    for (let r of lx5.replace(/ \(\d+\)/g, '').split('; ')) {
      r = r.replace(/[{}()]/g, '').replace(/[’']s$/, '').trim().toLowerCase();
      const w = r.split(/\s+/);
      while (w.length > 1 && FC_STOP.has(w[0])) w.shift();
      r = w.join(' ');
      if (!r || FC_STOP.has(r) || /^v+$|^-$|[;),’']/.test(r) || (name && w.length > 1) || seen.includes(r)) continue;
      seen.push(r);
      if (seen.length === 3) break;
    }
    if (!seen.length) return '';
    const cap = s => s.replace(/(^|[ -])(\S)/g, (m, a, b) => a + b.toUpperCase());
    return name ? 'Proper name: ' + seen.map(cap).join(', ') : seen.join(', ');
  }
  const fcWord = w => (w || '').replace(/-πλ$/, '').replace(/σ$/, 'ς');
  function cardText(key) {   // just the word and its meaning (shared by the card and by the “is this card usable” check)
    const [lang, id] = key.split(':');
    const L = KIND[lang].lex();
    if (!L) return { word: '', mean: '' };
    if (lang === 'g' || lang === 's') {
      const lx = L.greek[id] || [];
      const gk = /^\d+$/.test(id) ? +id : lang + ':' + id;
      const word = FC_WORD[lang + ':' + id] || fcWord(lx[0]);
      const mean = FC_GLOSS[gk] || (fcJunk(lx[2]) ? '' : fcClean(lx[2])) || fcClean(lx[3], true) || fcRender(lx[5], /^\p{Lu}/u.test(word));
      return { word, mean };
    }
    if (lang === 'h') {
      const lx = L.hebrew[id] || [];
      return { word: lx[0] || '', mean: fcClean(lx[2]) || fcClean(lx[3], true) || fcRender(lx[5], false) };
    }
    const e = L.latinEntries[id] || ['', '', ''];
    return { word: latCite(e[0] || ''), mean: fcClean(e[2]), pos: e[1] };
  }
  function cardInfo(key) {
    const [lang, id] = key.split(':');
    const L = KIND[lang].lex(), occ = vcount(concList(lang, id));
    const renderings = (lx, label) => lx[5] ? label + ': ' + lx[5].replace(/ \(\d+\)/g, '').split('; ').filter(x => !/^v+$|^-$/.test(x)).join('; ') : '';
    const t = cardText(key);
    if (lang === 'g' || lang === 's') {
      const lx = L.greek[id] || [];
      return { lang, id, word: t.word || id, sub: lx[1] || '', cls: 'grc', pos: '', mean: t.mean, extra: renderings(lx, lang === 'g' ? 'BSB' : 'Renderings'), occ };
    }
    if (lang === 'h') {
      const lx = L.hebrew[id] || [];
      return { lang, id, word: t.word || 'H' + id, sub: lx[1] || '', cls: 'heb', pos: '', mean: t.mean, extra: renderings(lx, 'BSB'), occ };
    }
    return { lang, id, word: t.word, sub: "", cls: "lat", pos: t.pos, mean: t.mean, extra: '', occ };
  }
  function nextIvl(s, grade) {
    s = s || { ivl: 0, ef: 2.5, reps: 0 };
    if (grade === 0) return 0;
    if (grade === 1) return Math.max(1, Math.round((s.ivl || 1) * 1.2));
    if (grade === 2) return s.reps === 0 ? 1 : s.reps === 1 ? Math.max(3, Math.round(s.ivl * s.ef)) : Math.round(s.ivl * s.ef);
    return s.reps === 0 ? 4 : Math.round(Math.max(s.ivl, 1) * s.ef * 1.3);
  }
  const ivlLabel = d => d === 0 ? '<1 day' : d < 30 ? d + (d === 1 ? ' day' : ' days') : d < 365 ? Math.round(d / 30) + ' mo' : (d / 365).toFixed(1) + ' yr';
  function gradeCard(key, grade) {
    const s = getS(key) || { ivl: 0, ef: 2.5, reps: 0, lapses: 0 };
    const ivl = nextIvl(s, grade);
    if (grade === 0) { s.lapses = (s.lapses || 0) + 1; s.reps = 0; s.ef = Math.max(1.3, s.ef - 0.2); }
    else { s.reps++; s.ef = Math.max(1.3, s.ef + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0)); }
    s.ivl = ivl; s.due = today() + ivl;
    srs[wordKey(key)] = s;
    store.set('srs', srs);
  }

  let fc = { lang: 'g', deck: '100' };
  async function openCards() {
    fc = Object.assign(fc, store.get('fcPrefs', {}));
    if (!KIND[fc.lang] || (KIND[fc.lang].tm === 'OT' && !OT_BOOKS.length)) fc.lang = 'g';
    if (KIND[fc.lang].tm === 'OT' && !D.lexOT) {
      dialog(`<h2>Vocabulary flashcards ${closeBtn}</h2><div class="small">Loading the Old Testament dictionary…</div>`);
      try { await loadLexOT(); } catch (e) { fc.lang = 'g'; }
    }
    if (OT_BOOKS.length && !D.lexOT && Object.keys(srs).some(k => k[0] === 'v')) { try { await loadLexOT(); } catch (e) { } }
    linkSrs();
    const nStudied = l => deckKeys(l, 'studied').length;
    const keys = deckKeys(fc.lang, fc.deck), st = deckStats(keys);
    const d = rollDay();
    const limit = newLimit(fc.lang), newLeft = Math.max(0, limit - freshToday(fc.lang));
    const moreOk = !newLeft && (st.fresh > 0 || st.learned > st.due);   // today's new-card limit is used up but there is more to study
    dialog(`<h2>Vocabulary flashcards ${closeBtn}</h2>
      <div class="srow">
        <select id="fcLang" aria-label="Flashcard language">${OT_BOOKS.length ? '<optgroup label="Old Testament"><option value="h">Hebrew</option><option value="s">Greek (Septuagint)</option><option value="v">Latin (Vulgate)</option></optgroup>' : ''}<optgroup label="New Testament"><option value="g">Greek</option><option value="l">Latin</option></optgroup></select>
        <select id="fcDeck" aria-label="Flashcard deck">
          <option value="studied">Words I have looked up (${nStudied(fc.lang)})</option>
          <option value="100">Most frequent 100</option><option value="300">Most frequent 300</option>
          <option value="1000">Most frequent 1000</option>
        </select>
      </div>
      <div class="fc-stats"><div><b>${st.due}</b><span>due for review</span></div><div><b>${Math.min(st.fresh, newLeft)}</b><span>new today (of ${st.fresh} unseen)</span></div><div><b>${st.learned}</b><span>in progress or learned</span></div></div>
      <div class="btnrow"><button id="fcStart" class="primary"${st.due + Math.min(st.fresh, newLeft) ? '' : ' disabled'}>Study now</button>
        ${moreOk ? '<button id="fcMore">Keep studying</button>' : ''}
        <label class="small">New ${esc(KIND[fc.lang].name)} cards per day <input type="number" id="fcNew" min="0" max="200" value="${limit}" style="width:4.5em"></label></div>
      ${moreOk ? `<p class="small">You have reached today’s limit of ${limit} new ${esc(KIND[fc.lang].name)} cards. “Keep studying” goes on with ${st.fresh > 0 ? 'more new cards' : 'cards that are not due yet'}.</p>` : ''}
      <p class="small">Cards come back on a spaced-repetition schedule: the better you know a word, the longer until you see it again. Your progress is saved in this browser (and included in Notes → Export). Clicking any word while reading adds its Hebrew, Greek and Latin words to “Words I have looked up” for that Testament. Frequency lists count the verses each word appears in.</p>`);
    $('#fcLang').value = fc.lang; $('#fcDeck').value = fc.deck;
    const re = () => { fc.lang = $('#fcLang').value; fc.deck = $('#fcDeck').value; store.set('fcPrefs', fc); openCards(); };
    $('#fcLang').onchange = re; $('#fcDeck').onchange = re;
    $('#fcNew').onchange = e => { S.newPerLang = Object.assign({}, S.newPerLang, { [fc.lang]: Math.max(0, Math.min(200, +e.target.value || 0)) }); saveSettings(); openCards(); };
    $('#fcStart').onclick = () => startSession(keys, fc.lang);
    if ($('#fcMore')) $('#fcMore').onclick = () => startSession(keys, fc.lang, true);
  }
  // The cards a "Keep studying" round adds beyond today's limit: more new cards, or, when none are left unseen, those due soonest.
  function extraBatch(keys, lang, d) {
    const batch = Math.max(5, Math.min(newLimit(lang) || 10, 50));
    const fresh = keys.filter(k => !getS(k)).slice(0, batch);
    if (fresh.length) return fresh;
    return keys.filter(k => getS(k) && getS(k).due > d).sort((a, b) => getS(a).due - getS(b).due).slice(0, batch);
  }
  function startSession(keys, lang, extra) {
    const d = rollDay();
    const due = keys.filter(k => getS(k) && getS(k).due <= d).sort((a, b) => getS(a).due - getS(b).due);
    const fresh = extra ? extraBatch(keys, lang, d) : keys.filter(k => !getS(k)).slice(0, Math.max(0, newLimit(lang) - freshToday(lang)));
    const queue = [...due, ...fresh];
    let done = 0;
    const show = () => {
      const key = queue.shift();
      if (!key) {
        const more = extraBatch(keys, lang, today()).length > 0;
        dialog(`<h2>Flashcards ${closeBtn}</h2><div class="fc-done">Done for now — ${done} card${done === 1 ? '' : 's'} reviewed.${more ? ' Want to go on? Keep studying adds a few more cards, or come back tomorrow for the next ones.' : ' Come back tomorrow for the next ones.'}</div><div class="btnrow">${more ? '<button id="fcMore" class="primary">Keep studying</button>' : ''}<button id="fcBack">Back to decks</button></div>`);
        $('#fcBack').onclick = openCards;
        if ($('#fcMore')) $('#fcMore').onclick = () => startSession(keys, lang, true);
        return;
      }
      const c = cardInfo(key), isNew = !getS(key);
      dialog(`<h2>Flashcards <span class="small" style="font-weight:400">${queue.length + 1} left</span> ${closeBtn}</h2>
        <div class="fc-card">${isNew ? '<span class="fc-new">new</span>' : ''}
          <div class="fc-word ${c.cls}">${esc(c.cls === 'lat' ? c.word.split(',')[0] : c.word)}</div>
          <div class="fc-sub">${c.cls === 'lat' ? esc(c.word) : esc(c.sub)}</div>
          <div id="fcBack" class="hidden">
            <div class="fc-mean">${c.pos ? `<i>${esc(c.pos)}.</i> ` : ''}${esc(c.mean)}</div>
            ${c.extra ? `<div class="small">${esc(c.extra)}</div>` : ''}
            <div class="small">In ${c.occ} verse${c.occ === 1 ? '' : 's'} of ${tmWords(c.lang)}.</div>
            <div id="fcEx" class="fc-ex"></div>
          </div>
        </div>
        <div class="btnrow fc-btns" id="fcShowRow"><button id="fcShow" class="primary">Show answer <span class="kbd">Space</span></button></div>
        <div class="btnrow fc-btns hidden" id="fcGrades">${['Again', 'Hard', 'Good', 'Easy'].map((l, g) => `<button data-grade="${g}" class="g${g}">${l}<span>${ivlLabel(nextIvl(getS(key), g))}</span></button>`).join('')}</div>`);
      const reveal = () => { $('#fcBack').classList.remove('hidden'); $('#fcShowRow').classList.add('hidden'); $('#fcGrades').classList.remove('hidden'); example(key); };
      $('#fcShow').onclick = reveal;
      $$('#fcGrades [data-grade]').forEach(b => b.onclick = () => grade(+b.dataset.grade));
      const grade = g => {
        if (isNew) { rollDay(); srsDay.fresh[lang] = freshToday(lang) + 1; store.set('srsDay', srsDay); }
        gradeCard(key, g); done++;
        if (g === 0) queue.splice(Math.min(3, queue.length), 0, key);   // see it again shortly
        show();
      };
      keyHandler = e => {
        if ($('#overlay').classList.contains('hidden') || !$('#fcShowRow')) { keyHandler = null; return; }
        if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button') && e.target.id !== 'fcShow') return;   // Close, or a grade reached with Tab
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
    const list = decode(concList(lang, id));
    const n = st && st.n !== undefined ? st.n : list[0];
    if (n === undefined) return;
    const box = $('#fcEx');                 // this card's box: by the time the book loads, another card may be showing
    if (!box) return;
    try { await loadBook(VERSES[n].split('.')[0]); } catch (e) { return; }
    const V = verseByN(n);
    if (!V || !box.isConnected) return;
    const t = KIND_TEXT[lang], idx = wordsOf(V, lang, id);
    const dra = new Set(); idx.forEach(i => related(V, t, i).dra.forEach(k => dra.add(k)));
    box.innerHTML = `<div class="conc-ref">${esc(refOf(n))}</div><div class="ctx ${t === 'grc' ? 'grc-txt' : t === 'heb' ? 'heb' : ''}"${t === 'heb' ? ' dir="rtl" lang="he"' : ''}>${plainVerse(V, t, idx)}</div><div class="conc-sub">${plainVerse(V, 'dra', dra)}</div>`;
  }

  // ------------------------------------------------------------------ backups of notes and progress
  const hasUserData = () => Object.keys(notes).length > 0 || bookmarks.length > 0 || Object.keys(srs).length > 0;
  function exportBackup() {
    const blob = new Blob([JSON.stringify({ notes, bookmarks, flashcards: { srs, studied } }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'biblia-backup-' + todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    store.set('lastExport', Date.now()); store.set('unsavedSince', 0);
    const bar = $('#backupBar'); if (bar) bar.remove();
  }
  async function dataStateText() {
    const kept = await storageKept(), last = store.get('lastExport', 0);
    return (kept ? 'They are kept in this browser on this device, and the browser has agreed not to clear them. '
      : 'They are kept only in this browser on this device, and the browser may clear them if the app goes unused for a while (Safari does after about a week unless the app is added to the Home Screen). ')
      + (last ? `Last backup: ${new Date(last).toLocaleDateString()}.` : 'No backup has been exported yet.');
  }
  // Adds a backup to what is here and never loses anything: two different notes on a verse are both kept, and of two records
  // of a flashcard the further-advanced one.
  function importBackup(x) {
    const obj = o => o && typeof o === 'object' && !Array.isArray(o);
    const fcs = obj(x) && obj(x.flashcards) ? x.flashcards : {};
    if (!obj(x) || !(obj(x.notes) || Array.isArray(x.bookmarks) || obj(x.flashcards))) throw new Error('not a backup');
    for (const [r, t] of Object.entries(obj(x.notes) ? x.notes : {})) {
      if (VNUM[r] === undefined || typeof t !== 'string' || !t.trim()) continue;
      const mine = notes[r];
      notes[r] = !mine || t.includes(mine) ? t : mine.includes(t) ? mine : `${mine}\n\n${t}`;
    }
    bookmarks = [...new Set([...bookmarks, ...(Array.isArray(x.bookmarks) ? x.bookmarks : []).filter(r => VNUM[r] !== undefined)])];
    const key = k => /^[glhsv]:\w+$/.test(k), num = v => Number.isFinite(v);
    for (const [k, s] of Object.entries(obj(fcs.srs) ? fcs.srs : {})) {
      if (!key(k) || !obj(s) || !num(s.ivl) || !num(s.due) || !num(s.ef) || !num(s.reps)) continue;
      const a = srs[k];
      if (!a || s.ivl > a.ivl || (s.ivl === a.ivl && s.due > a.due)) srs[k] = s;
    }
    for (const [k, s] of Object.entries(obj(fcs.studied) ? fcs.studied : {})) if (key(k) && obj(s) && num(s.n) && VERSES[s.n] && num(s.t) && !(studied[k] && studied[k].t >= s.t)) studied[k] = s;
    linkSrs();
    store.set('notes', notes); store.set('bookmarks', bookmarks); store.set('srs', srs); store.set('studied', studied);
  }
  // A quiet reminder at the bottom of the screen once changes have gone unsaved for a while: 3 days where the browser
  // may clear them, 30 where it has agreed to keep them. "Later" asks again after the same time.
  // The old address (GitHub Pages). index.html forwards everyone who has nothing saved there; the others are shown how to take
  // their notes along, since a browser keeps them per address. Once exported and moved, they are forwarded too.
  const OLD_HOST = location.hostname === 'calebstickney.github.io';
  function movedBar() {
    if ($('#movedBar')) return;
    const bar = document.createElement('div'); bar.id = 'movedBar'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span><b>Biblia has moved to biblia-catholica.com.</b> Your notes, bookmarks and flashcards here do not move by themselves: 1. export them, 2. open the new site, 3. choose Notes → Import… there.</span><span class="bb-btns"><button id="mbExport">Export</button><button id="mbGo">Open the new site</button></span>';
    document.body.appendChild(bar);
    $('#mbExport').onclick = exportBackup;
    $('#mbGo').onclick = () => {
      if (hasUserData() && (store.get('unsavedSince', 0) || !store.get('lastExport', 0))) { toast('Export your notes first, so you can import them on the new site.'); return; }
      store.set('moved', true);
      location.href = 'https://biblia-catholica.com/' + location.hash;
    };
  }
  async function backupReminder() {
    if (!store.get('unsavedSince', 0) && !store.get('lastExport', 0) && hasUserData()) store.set('unsavedSince', Date.now());   // data saved before reminders existed
    const since = store.get('unsavedSince', 0);
    if (!since || !hasUserData() || $('#backupBar') || $('#offlineBar')) return;
    const kept = await storageKept(), wait = (kept ? 30 : 3) * 864e5;
    if (Date.now() - since < wait || Date.now() < store.get('backupSnooze', 0)) return;
    const bar = document.createElement('div'); bar.id = 'backupBar'; bar.setAttribute('role', 'status');
    bar.innerHTML = `<span>Your notes, bookmarks and flashcard progress are saved only in this browser${kept ? '' : ', which may clear them'}. Export a backup file?</span><span class="bb-btns"><button id="bbExport">Export</button><button id="bbLater">Later</button></span>`;
    document.body.appendChild(bar);
    $('#bbExport').onclick = exportBackup;
    $('#bbLater').onclick = () => { store.set('backupSnooze', Date.now() + wait); bar.remove(); };
  }

  // ------------------------------------------------------------------ offline use (installable app)
  const DATA_CACHE = 'nt-data-4', FONT_CACHE = 'nt-fonts-2';   // keep in step with sw.js
  // New Testament first (it is smaller), then the Old Testament
  const DATA_FILES = () => ['paradigms', 'lectionary', ...NT_BOOKS.map(b => 'book_' + b.code), ...NT_BOOKS.map(b => 'notes_' + b.code), ...GOSPELS.map(c => 'catena_' + c),
    ...(OT_BOOKS.length ? ['lexicon_ot', 'paradigms_ot'] : []), ...OT_BOOKS.map(b => 'book_' + b.code), ...OT_BOOKS.map(b => 'notes_' + b.code)].map(k => 'data/' + k + '.js');
  // the fonts style.css uses (checked against it by build/checks/offline.js)
  const FONT_FILES = 'eb-garamond-greek eb-garamond-greek-ext eb-garamond-greek-ext-italic eb-garamond-greek-italic eb-garamond-latin eb-garamond-latin-ext eb-garamond-latin-ext-italic eb-garamond-latin-italic eb-garamond-vietnamese eb-garamond-vietnamese-italic gentium-book-plus-greek gentium-book-plus-greek-bold gentium-book-plus-greek-ext gentium-book-plus-greek-ext-bold gentium-book-plus-greek-ext-italic gentium-book-plus-greek-italic gentium-book-plus-latin gentium-book-plus-latin-bold gentium-book-plus-latin-ext gentium-book-plus-latin-ext-bold gentium-book-plus-latin-ext-italic gentium-book-plus-latin-italic gentium-book-plus-vietnamese gentium-book-plus-vietnamese-bold gentium-book-plus-vietnamese-italic noto-serif-hebrew-hebrew noto-serif-hebrew-latin noto-serif-hebrew-latin-ext'.split(' ').map(f => 'fonts/' + f + '.woff2');
  const offline = { state: 'off', done: 0, total: 0 };
  const installed = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
  // The full copy is about 35 MB to download, so it waits to be asked for: the installed app saves it by itself, and in a
  // browser tab the reader chooses it (Settings, or the bar shown from the second day). Once chosen, later visits keep it
  // complete. With Data Saver on (or on a 2G connection) only the button starts it. Books opened are always saved as they are read.
  async function offlineSync(force) {
    if (!('caches' in window) || !navigator.serviceWorker || location.protocol === 'file:' || offline.running) return;
    const files = [...DATA_FILES(), ...FONT_FILES], conn = navigator.connection;
    if (force) { store.set('offlineOK', true); $('#offlineBar')?.remove(); }
    else {
      const texts = DATA_FILES().length; let have = 0, haveTexts = 0;
      for (let i = 0; i < files.length; i++) if (await caches.match(files[i])) { have++; if (i < texts) haveTexts++; }
      if (offline.running) return;   // started by the button meanwhile
      if (haveTexts === texts && !store.get('offlineOK', false)) store.set('offlineOK', true);   // saved in full before the app asked
      const agreed = installed() || store.get('offlineOK', false), saver = conn && (conn.saveData || /2g/.test(conn.effectiveType || ''));
      if (have < files.length && (!agreed || saver)) {
        offline.total = files.length; offline.done = have; offline.state = agreed ? 'waiting' : 'ask'; updateOfflineUI();
        if (!agreed) offlineOffer();
        return;
      }
    }
    offline.running = true;
    offline.total = files.length; offline.state = 'saving';
    const c = await caches.open(DATA_CACHE), fonts = await caches.open(FONT_CACHE);
    let done = 0;
    for (const f of files) {
      if (!(await caches.match(f))) {
        try { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); await (f.startsWith('fonts/') ? fonts : c).put(f, r); } catch (e) { offline.state = e.name === 'QuotaExceededError' ? 'full' : 'paused'; offline.running = false; updateOfflineUI(); return; }   // no signal: try again next time
      }
      offline.done = ++done; updateOfflineUI();
    }
    offline.running = false;
    offline.state = 'ready'; updateOfflineUI();
    if (force) toast('Everything is saved. The app now works with no connection.');
  }
  // Offered once, from the second day the app is used; the button in Settings is always there.
  function offlineOffer() {
    if (OLD_HOST) return;
    const first = store.get('firstDay', 0);
    if (!first) { store.set('firstDay', today()); return; }
    if (first >= today() || store.get('offlineAsked', false) || $('#offlineBar') || $('#backupBar')) return;
    const bar = document.createElement('div'); bar.id = 'offlineBar'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>Save the whole Bible on this device, to read it with no connection? About 35 MB to download; it takes 125 MB of space.</span><span class="bb-btns"><button id="obSave">Save</button><button id="obNo">No thanks</button></span>';
    document.body.appendChild(bar);
    $('#obSave').onclick = () => { store.set('offlineAsked', true); toast('Saving. You can go on reading; Settings shows the progress.'); offlineSync(true); };
    $('#obNo').onclick = () => { store.set('offlineAsked', true); bar.remove(); };
  }
  function offlineText() {
    if (location.protocol === 'file:') return 'Opened from a file: offline saving works on the website version (install it from there).';
    if (!navigator.serviceWorker) return 'This browser cannot save the app for offline use.';
    if (offline.state === 'ready') return '✓ Everything is saved on this device. The app works with no connection.';
    if (offline.state === 'saving') return `Saving for offline use… ${offline.done} of ${offline.total} files.`;
    if (offline.state === 'paused') return `Saving paused (no connection) at ${offline.done} of ${offline.total} files. It continues next time you open the app online.`;
    if (offline.state === 'ask') return `The books you open are saved as you read them (${offline.done} of ${offline.total} files so far). To read everything with no connection, save it all: about 35 MB to download, 125 MB of space.`;
    if (offline.state === 'full') return `This device has no room for the full offline copy (about 125 MB); ${offline.done} of ${offline.total} files are saved.`;
    if (offline.state === 'waiting') return `Data Saver is on, so the full offline copy (about 35 MB to download) is not downloaded automatically; ${offline.done} of ${offline.total} files are saved, and books you open are saved as you read them.`;
    return 'Preparing offline copy…';
  }
  const offlineBtnHTML = () => ['ask', 'waiting', 'paused', 'full'].includes(offline.state) ? '<button id="offlineNow">Save everything for offline use</button>' : '';
  function updateOfflineUI() {
    const el = $('#offlineState'); if (el) el.textContent = offlineText();
    const b = $('#offlineBtnRow'); if (b) { b.innerHTML = offlineBtnHTML(); const n = $('#offlineNow'); if (n) n.onclick = () => offlineSync(true); }
  }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  window.addEventListener('appinstalled', () => offlineSync(true));
  function installHTML() {
    if (installed()) return '<p class="small">Running as an installed app.</p>';
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    return `<div class="btnrow">${installEvt ? '<button id="installBtn">Install the app</button>' : ''}</div>
      <p class="small">${ios ? 'On iPhone or iPad: open this site in Safari, tap the Share button, then <b>Add to Home Screen</b>.' : installEvt ? '' : 'To install: use your browser’s menu and choose <b>Install app</b> or <b>Add to Home screen</b>.'}</p>`;
  }

  // The first page opened after an update is still drawn from the files saved before it. When the service worker says that
  // corrected files have replaced them, load the page again: at once if the reader has not touched it yet, else by a button.
  function freshPage() {
    let touched = false; const touch = () => { touched = true; }, evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    evs.forEach(e => window.addEventListener(e, touch, { passive: true }));
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data !== 'data-refreshed' || $('#freshBar')) return;
      let again = true; try { again = !!sessionStorage.getItem('freshened'); sessionStorage.setItem('freshened', '1'); } catch (err) {}   // never by itself twice: no endless loading
      if (!touched && !again) { location.reload(); return; }
      const bar = document.createElement('div'); bar.id = 'freshBar'; bar.setAttribute('role', 'status');
      bar.innerHTML = '<span>The texts have been corrected. Load the page again to see the new version.</span><span class="bb-btns"><button id="fbGo">Reload</button><button id="fbNo">Later</button></span>';
      document.body.appendChild(bar);
      $('#fbGo').onclick = () => location.reload();
      $('#fbNo').onclick = () => bar.remove();
    });
    navigator.serviceWorker.startMessages?.();
  }

  // ------------------------------------------------------------------ wiring
  function init() {
    applySettings();
    if (!OT_BOOKS.length) $$('.testament').forEach(t => t.hidden = true);
    $$('.testament .seg').forEach(b => b.onclick = () => {
      const tm = b.dataset.tm;
      closeMenu();
      if (tm === 'MASS') { showMass(todayISO()); return; }
      if ((massDate || prayerId) && current.book && tm === tmOf(current.book)) { go(current.book, current.c); return; }
      if (!massDate && !prayerId && current.book && tm === tmOf(current.book)) return;
      const last = store.get('last' + tm, null);   // return to where you were reading in that Testament
      if (last && BOOK[last[0]]) go(last[0], last[1]); else go(tm === 'OT' ? 'GEN' : 'MAT', 1);
    });
    $('#textTabs').innerHTML = ORDER.map(t => `<button class="tab" data-t="${t}" role="tab">${t === "dra" ? `<span class="full">Douay-Rheims</span><span class="phone-only">Douay</span>` : TEXTS[t].short}</button>`).join('');
    $('#bookSel').onchange = e => go(e.target.value, 1);
    $('#chapSel').onchange = e => go(current.book, +e.target.value);
    $('#prevBtn').onclick = () => { if (massDate) return showMass(shiftDay(massDate, -1)); if (prayerId) return stepPrayer(-1); const p = prevChapter(current.book, current.c); if (p) go(p[0], p[1]); };
    $('#nextBtn').onclick = () => { if (massDate) return showMass(shiftDay(massDate, 1)); if (prayerId) return stepPrayer(1); const p = nextChapter(current.book, current.c); if (p) go(p[0], p[1]); };
    $('#massDate').onchange = e => { if (e.target.value) showMass(e.target.value); };
    $('#todayBtn').onclick = () => showMass(todayISO());
    $('#textTabs').onclick = e => {
      const t = e.target.closest("[data-t]")?.dataset.t; if (!t) return;
      if (S.mode === 'reading') { S.text = t; closeMenu(); }
      else { S.parallel = S.parallel.includes(t) ? S.parallel.filter(x => x !== t) : [...S.parallel, t]; if (!S.parallel.length) S.parallel = [t]; }
      saveSettings();
      refresh();
    };
    $$('.modes .seg').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; saveSettings(); refresh(); });
    $('#searchBtn').onclick = () => openSearch();
    $('#passagesBtn').onclick = openPassages;
    $('#prayersBtn').onclick = openPrayers;
    // the prayer view's way back: the chapter last read (or where the app was last left)
    $('#backBible').onclick = () => { closeMenu(); go(current.book || S.book || 'MAT', current.c || S.chapter || 1); };
    $('#cardsBtn').onclick = openCards;
    $('#notesBtn').onclick = openNotes;
    $('#aboutBtn').onclick = openAbout;
    $('#settingsBtn').onclick = openSettings;
    // phones: ☰ opens the menu (testament, text, view, tools); a tool or a tap elsewhere closes it
    $('#menuBtn').onclick = e => { e.stopPropagation(); const open = document.body.classList.toggle('menu-open'); $('#menuBtn').setAttribute('aria-expanded', open); if (open) showBar(); };
    $$('#menu .tools button, #menu .tools a').forEach(b => b.addEventListener('click', closeMenu));
    document.addEventListener('click', e => { if (!e.target.closest('#menu, #menuBtn')) closeMenu(); }, true);
    initPhoneBar();
    initKeys();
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
      const gr = e.target.closest('[data-gram]');
      if (gr) { showGrammar(gr); return; }
      const ni = e.target.closest('.note-ico');
      if (ni) { editNote(+ni.dataset.note); return; }
      const cc = e.target.closest('[data-conc]');
      if (cc) { const [k, id] = cc.dataset.conc.split(':'); showConcordance(k, id); return; }
      const lg = e.target.closest('[data-lex]');
      if (lg) { const [k, id] = lg.dataset.lex.split(':'); closeDialog(); showConcordance(k, id); return; }
      const gt = e.target.closest('[data-goto]');
      if (gt) { const [b, c, v] = VERSES[+gt.dataset.goto].split('.'); if (gt.closest('#dialog')) closeDialog(); go(b, +c, +v); return; }
      const vm = e.target.closest('[data-vmenu]');
      if (vm) { const r = vm.getBoundingClientRect(); verseMenu(+vm.dataset.vmenu, r.left - 120, r.bottom + 4); e.stopPropagation(); return; }
      const prb = e.target.closest('button[data-prayer]');
      if (prb) { showPrayer(prb.dataset.prayer); return; }
      if (e.target.closest('[data-prayers]')) { openPrayers(); return; }
      const prl = e.target.closest('[data-prlang]');
      if (prl) { const l = prl.dataset.prlang; if (l === 'all') pv.par = !pv.par; else { pv.lang = l; pv.par = false; } savePV(); refresh(); return; }
      const prt = e.target.closest('[data-prtext]');
      if (prt) { const t = prt.dataset.prtext; if (t === 'all') pv.par = !pv.par; else { pv.text = t; pv.par = false; } savePV(); refresh(); return; }
      const pw = e.target.closest('.pw');
      if (pw) { prayerWord(pw); return; }
      const pws = e.target.closest('[data-pwsearch]');
      if (pws) { const [l, w, tm] = pws.dataset.pwsearch.split('|'); openSearch(w, { text: LANG_TEXT[l], tm, whole: true }); return; }
      const md = e.target.closest('[data-massday]');
      if (md) { showMass(md.dataset.massday); return; }
      const al = e.target.closest('[data-alt]');
      if (al) { const [d, mi, ri, k] = al.dataset.alt.split('|'); massAlt[`${d}|${mi}|${ri}`] = +k; if (massDay) { const top = $('#reader').scrollTop; renderMass(massDay); $('#reader').scrollTop = top; } return; }
      const g = e.target.closest('[data-go]');
      if (g) { const [b, c] = g.dataset.go.split('/'); go(b, +c); return; }
    });
    window.addEventListener('storage', e => { if (e.key === null || ['notes', 'bookmarks', 'srs', 'studied', 'srsDay'].some(k => e.key === KEY + k)) syncUserData(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncUserData(); });   // a sleeping tab may have missed the event
    window.addEventListener('hashchange', routeFromHash);
    // a link to the address already shown changes no address, so follow it here (a passage the reader has scrolled away from)
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const h = a.getAttribute('href');
      if (h === location.hash) { e.preventDefault(); routeFromHash(); }
      else if (depth() || traversing) { e.preventDefault(); whenAtPage(() => { location.hash = h; }); }   // the new page follows this one, not the window's entry
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches?.('.result, .conc-item, sup.fn, .note-ico, .ch-ico')) { e.preventDefault(); e.target.click(); return; }
      if (keyHandler && e.key !== 'Escape' && !$('#overlay').classList.contains('hidden') && !e.target.matches?.('input, textarea, select')) { keyHandler(e); if (keyHandler) return; }
      if (e.target.matches?.('input, textarea, select')) { if (e.key === 'Escape') { e.target.blur(); closeDialog(); } return; }
      const open = !$('#overlay').classList.contains('hidden'), menu = $('.menu');
      if (e.key === 'Escape') { if (menu) menu.remove(); else if (open) closeDialog(); else closePanel(); }
      else if (open) return;   // the page behind a dialog stays put
      else if (e.key === 'ArrowLeft' && !e.metaKey && !e.altKey) $('#prevBtn').click();
      else if (e.key === 'ArrowRight' && !e.metaKey && !e.altKey) $('#nextBtn').click();
      else if (e.key === '/') { e.preventDefault(); openSearch(); }
    });
    $("#panelBody").innerHTML = PANEL_HINT;
    initLayers();
    routeFromHash() || go(S.book, S.chapter, null, { fromHash: true, home: true });   // the first page replaces, never adds, a history entry
    setTimeout(() => { navReady = true; }, 0);
    $('#content').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pw')) { e.preventDefault(); e.target.click(); } });
    $('#loading').remove();
    if ('serviceWorker' in navigator && location.protocol !== 'file:' && !SELFTEST) {
      // an update may drop saved files that have changed: fetch them again now, not at the next visit
      const updating = !!navigator.serviceWorker.controller;
      if (updating) freshPage();
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) setTimeout(offlineSync, 1500); });
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(offlineSync, 1500)).catch(() => {});
      // an installed app can stay open for days: look for corrections when it comes back to the front, at most once an hour
      let asked = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden || Date.now() - asked < 36e5) return;
        asked = Date.now(); navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
      });
    }
    if (OLD_HOST && hasUserData()) movedBar();
    else if (!SELFTEST) setTimeout(backupReminder, 4000);
  }
  // #/JHN/3/16; also book names ("#/john/3"), and anything unusable is corrected to a real passage
  const bookKey = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let BOOK_BY_KEY = null;
  function findBook(s) {
    if (!s) return null;
    if (BOOK[s.toUpperCase()]) return s.toUpperCase();
    if (!BOOK_BY_KEY) {
      BOOK_BY_KEY = {};
      for (const b of BOOKS) for (const nm of [b.name, navName(b), b.latin]) if (nm) BOOK_BY_KEY[bookKey(nm)] ??= b.code;
      for (const [nm, code] of Object.entries(XREF_NAMES)) BOOK_BY_KEY[bookKey(nm)] ??= code;
    }
    const k = bookKey(s.replace(/^\s*(I{1,3}|IV)(?=[\s._-])/i, x => ({ I: 1, II: 2, III: 3, IV: 4 })[x.trim().toUpperCase()]));   // II Cor
    if (BOOK_BY_KEY[k]) return BOOK_BY_KEY[k];
    if (BOOK_ABBR[k]) return BOOK_ABBR[k];
    if (k.replace(/^\d/, '').length < 3) return null;
    const hits = new Set(Object.keys(BOOK_BY_KEY).filter(x => x.startsWith(k)).map(x => BOOK_BY_KEY[x]));   // the start of one book's name: Eph, 1 Thess
    return hits.size === 1 ? [...hits][0] : null;
  }
  // Abbreviations that are not the start of a name, or could be the start of several; and the Douay-Rheims names
  const BOOK_ABBR = Object.fromEntries(('GEN gn;EXO ex;LEV lv;NUM nm nb;DEU dt;JOS jsh;JDG jgs jg judg;RUT ru;1SA 1sm 1sam;2SA 2sm 2sam;1KI 1kgs 1kg 3kings 3kgs;2KI 2kgs 2kg 4kings 4kgs;1CH 1chr 1chron 1paralipomenon 1par;'
    + '2CH 2chr 2chron 2paralipomenon 2par;EZR 1esdras;NEH 2esdras;TOB tb tobias;JDT jth;EST esth;1MA 1mc 1mac 1macc 1machabees;2MA 2mc 2mac 2macc 2machabees;JOB jb;PSA ps pss;PRO prv prov pr;ECC eccl eccles qoh qoheleth;SNG sg song ct cant canticle canticles canticleofcanticles;'
    + 'WIS ws;SIR ecclus ecclesiasticus;ISA is isaias;JER jeremias;EZK ez ezek ezechiel;DAN dn;HOS osee;JOL jl;AMO am;OBA ob abdias;JON jonas;MIC mi micheas;NAM na;HAB hb habacuc;ZEP zp sophonias;HAG hg aggeus;ZEC zc zach zacharias;MAL ml malachias;'
    + 'MAT mt matt;MRK mk mr;LUK lk lu;JHN jn jo;ACT ac actsoftheapostles;ROM rm;1CO 1cor;2CO 2cor;GAL gl;PHP phil;PHM phlm philem;1TH 1thes;2TH 2thes;1TI 1tm 1tim;2TI 2tm 2tim;TIT ti;JAS jm;1PE 1pt 1pet;2PE 2pt 2pet;1JN 1jo;2JN 2jo;3JN 3jo;JUD jude;REV rv apoc apocalypse')
    .split(';').flatMap(x => { const [code, ...as] = x.split(' '); return as.map(a => [a, code]); }));
  // "John 3:16", "1 Cor 13", "Ps 23,1-3" => { code, c, v } ; { error } when that book has no such place; null when it is not a reference
  function parseRef(q) {
    const m = q.trim().match(/^((?:\d\s*|I{1,3}\s+|IV\s+)?\p{L}[\p{L}\s.]*?)\.?\s*(\d{1,3})(?:\s*[:.,]\s*(\d{1,3})[a-z]{0,2})?(?:\s*[-–—]\s*\d{1,3}[a-z]?(?::\d{1,3})?)?$/iu);
    const code = m && findBook(m[1]);
    if (!code) return null;
    const b = BOOK[code], name = refName(code);
    let c = +m[2], v = m[3] ? +m[3] : 0;
    if (b.chapters.length === 1 && !v && c > 1) { v = c; c = 1; }   // Jude 5
    if (c < 1 || c > b.chapters.length) return { error: code === 'PSA' ? 'There are 150 Psalms.' : `${b.name} has ${b.chapters.length} chapter${b.chapters.length === 1 ? '' : 's'}.` };
    if (m[3] && VNUM[`${code}.${c}.${v}`] === undefined) return { error: `${name} ${c} has no verse ${v} in this edition.` };
    return { code, c, v: v && VNUM[`${code}.${c}.${v}`] !== undefined ? v : null };
  }
  function routeFromHash() {
    let h = location.hash.replace(/^#\/?/, '');
    try { h = decodeURIComponent(h); } catch (e) { }
    const [b, c, v] = h.split('/');
    if (/^mass$/i.test(b)) { showMass(c, { fromHash: true }); return true; }
    if (/^prayers?$/i.test(b)) { showPrayer(c || store.get('lastPrayer', 'our-father'), { fromHash: true }); return true; }
    const code = findBook(b);
    if (!code) {   // nothing usable: stay where we are and say so in the address bar
      if (current.book) { history.replaceState(null, '', `#/${current.book}/${current.c}`); return true; }
      return false;
    }
    const ch = Math.max(1, Math.min(BOOK[code].chapters.length, parseInt(c, 10) || 1));
    const vs = parseInt(v, 10);
    go(code, ch, vs > 0 && VNUM[`${code}.${ch}.${vs}`] !== undefined ? vs : null, { fromHash: true });
    return true;
  }

  if (!LEX) { document.querySelector('#loading .status').textContent = 'Could not load data/lexicon.js — keep the “data” folder next to index.html.'; return; }
  init();
})();
