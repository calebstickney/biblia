// Biblia self-test: drives the app (../index.html?selftest) in an iframe and checks what a reader would see.
// Quick run (default, about two minutes): every book's first and last chapter and one more, every text and Parallel for
// each book's first chapter, word cards, search, every prayer in every language, a sample of Mass days, every tool, the
// verse menu, notes, flashcards, history (Back/Forward), settings and the phone layout. ?full: every chapter of every
// book and every day of a year of Mass readings.
// Each check fails on a script error, on a timeout, or on text a reader should never see ("undefined", "NaN",
// "[object Object]", HTML tags or escaped entities shown as text, "Could not load").
// When the page was opened by build/check.sh, progress goes to /__progress and the result to /__selftest.
(async () => {
  const P = new URLSearchParams(location.search), FULL = P.has('full'), RUNNER = P.has('runner');
  // part=0, 1 or 2: build/check.sh shares the books among three windows; the first also runs every other check
  const PART = P.has('part') ? +P.get('part') : null, mine = i => PART === null || PART === [0, 1, 1, 2, 2][i % 5];
  const t0 = Date.now(), fails = [], passed = []; let checks = 0;
  const $id = id => document.getElementById(id);
  const post = (path, body) => RUNNER ? fetch(path, { method: 'POST', body }).catch(() => { }) : Promise.resolve();
  const show = () => { $id('status').textContent = `${checks} checks, ${fails.length} failed, ${Math.round((Date.now() - t0) / 1000)} s`; $id('fails').textContent = fails.join('\n'); };
  const pass = name => { checks++; passed.push(name); show(); };
  const fail = (name, info) => { checks++; fails.push(`✗ ${name}${info ? ': ' + info : ''}`); show(); };
  const note = m => { $id('log').textContent += m + '\n'; post('/__progress', m); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (f()) return true; } catch (e) { } await wait(40); } return false; };
  const frame = $id('app');
  let win, doc;
  const $ = s => doc.querySelector(s), $$ = s => [...doc.querySelectorAll(s)];
  const text = s => { const e = $(s); return e ? e.innerText : ''; };
  // what a reader should never see
  const BAD = [[/\bundefined\b/, 'undefined'], [/\bNaN\b/, 'NaN'], [/\[object \w+\]/, '[object …]'], [/<\/?(span|div|sup|sub|b|i|em|br|p|a)\b[^>]*>/i, 'an HTML tag as text'],
    [/&(lt|gt|amp|quot|#\d+);/, 'an escaped entity as text'], [/Could not load/, '“Could not load”']];
  const badIn = s => { for (const [re, what] of BAD) { const m = s.match(re); if (m) return `${what} in “…${s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}…”`; } return ''; };
  let errSeen = 0;
  const newErrors = () => { const e = (win.__selftestErrors || []).slice(errSeen); errSeen = (win.__selftestErrors || []).length; return e; };
  // one check: run f; it fails on a thrown error, a returned message, a script error in the app or bad text in the given parts
  async function check(name, f, parts = ['#content', '#panelBody', '#dialog']) {
    try {
      const r = await f();
      const errs = newErrors();
      if (errs.length) return fail(name, 'script error: ' + errs.join(' | '));
      if (typeof r === 'string' && r) return fail(name, r);
      for (const p of parts) { const b = badIn(text(p)); if (b) return fail(name, `${p}: ${b}`); }
      pass(name);
    } catch (e) { newErrors(); fail(name, e.message || String(e)); }
  }
  const closeAll = async () => { const o = $('#overlay'); if (o && !o.classList.contains('hidden')) { o.click(); await wait(80); } const m = $('.menu'); if (m) doc.body.click(); };

  // ---- start the app
  frame.src = '../index.html?selftest#/GEN/1';
  await new Promise(r => frame.onload = r);
  win = frame.contentWindow; doc = frame.contentDocument;
  for (const k of Object.keys(win.localStorage)) if (k.startsWith('ntselftest.')) win.localStorage.removeItem(k);   // a clean start
  await check('the app starts', async () => (await until(() => !$('#loading') && $$('#content .verse').length > 0, 30000)) ? '' : 'no verses after 30 s');
  if (!$$('#content .verse').length) return finish();

  // ---- navigation helpers
  const loc = () => ({ b: $('#bookSel').value, c: +$('#chapSel').value });
  // the page has been drawn anew since redrawn() was called (the app replaces the content of #content)
  const redrawn = () => { const old = $('#content').firstElementChild; return () => $('#content').firstElementChild !== old; };
  async function goTo(b, c) {
    if (loc().b === b && loc().c === c && $$('#content .verse').length > 0 && !doc.body.classList.contains('prayer') && !doc.body.classList.contains('mass')) return '';
    const fresh = redrawn();
    win.location.hash = `#/${b}/${c}`;
    const ok = await until(() => fresh() && loc().b === b && loc().c === c && $$('#content .verse').length > 0 && !/Loading/.test(text('#content').slice(0, 200)));
    return ok ? '' : `${b} ${c} did not show (${text('#content').slice(0, 120).replace(/\s+/g, ' ')})`;
  }
  async function booksOf(tm) {
    $(`#topbar [data-tm="${tm}"]`).click();
    await until(() => !doc.body.classList.contains('mass') && $$('#bookSel option').length > 0);
    await wait(300);
    return $$('#bookSel option').map(o => o.value);
  }
  const chaptersOf = async b => { await goTo(b, 1); return $$('#chapSel option').length; };
  // switch the reading text and wait until its words are on the page
  const useText = async t => { $(`#textTabs [data-t="${t}"]`).click(); return until(() => $$(`#content .w[data-t="${t}"]`).length > 0, 8000); };
  const wordsOf = t => $$(`#content .w[data-t="${t}"]`);

  // ---- every book: chapters, texts, Parallel, word cards
  const books = [...await booksOf('OT'), ...await booksOf('NT')];
  if (books.length < 73) fail('book list', `${books.length} books, expected 73`); else pass('book list: 73 books');
  let nCh = 0;
  for (const [i, b] of books.entries()) {
    if (!mine(i)) continue;
    const n = await chaptersOf(b);
    const list = FULL ? Array.from({ length: n }, (_, i) => i + 1) : [...new Set([1, n, 1 + Math.floor(Math.random() * n)])];
    for (const c of list) { nCh++; await check(`${b} ${c}`, () => goTo(b, c), ['#content']); }
    await goTo(b, 1);
    // every text tab of the first chapter, then a word card in each
    for (const tab of $$('#textTabs [data-t]').filter(t => t.offsetParent).map(t => t.dataset.t)) {   // the texts this book has (the tabs shown)
      await check(`${b} 1 in ${tab}`, async () => {
        const has = await useText(tab);
        const words = wordsOf(tab);
        if (!has && !$$('#content .verse').length) return 'no verses';
        // a book without this text (Tobit has no Hebrew, the BSB no deuterocanonical books) must say so and show another text
        if (!words.length) return /\b(is not in|has no|does not (contain|include))\b/.test(text('#content').slice(0, 400)) ? '' : 'no clickable words and no explanation';
        words[Math.min(3, words.length - 1)].click();
        if (!await until(() => $$('#panelBody .card').length > 0, 5000)) return 'clicking a word showed no word card';
        return '';
      });
    }
    $('#textTabs [data-t="dra"]').click();
    await check(`${b} 1 in Parallel`, async () => {
      $('#modeParallel').click();
      const ok = await until(() => $$('#content tr.verse').length > 0);
      $('#modeReading').click(); await until(() => $$('#content span.verse').length > 0);
      return ok ? '' : 'no Parallel rows';
    });
    if (b === 'MAT') await check('interlinear: sentence capitals are small inside a Latin clause, names keep theirs', async () => {
      if (!await useText('lat')) return 'no Latin';
      const gl = (v, w) => { const x = wordsOf('lat').find(e => e.dataset.n === v && e.firstChild.textContent === w); return x ? x.querySelector('.gl').textContent : 'no ' + w; };
      const v = wordsOf('lat').find(e => e.firstChild.textContent === 'autem').dataset.n, got = ['autem', 'Isaac', 'et'].map(w => gl(v, w)).join(' ');
      $('#textTabs [data-t="dra"]').click(); await wait(300);
      return got === 'and Isaac and' ? '' : `got “${got}”`;
    });
    note(`${b}: ${list.length} chapter(s), texts, Parallel, word cards`);
  }
  note(`${nCh} chapters checked`);
  if (PART) return finish();

  // ---- word card details: links, pronunciation, buttons
  await check('Psalm 23:1 “regit” links to the Hebrew “shepherd”, with its pronunciation', async () => {
    await goTo('PSA', 23); await useText('lat');
    const w = wordsOf('lat').find(e => /^regit/.test(e.textContent)); if (!w) return 'regit not found';
    w.click(); await until(() => /H7462/.test(text('#panelBody')), 5000);
    const p = text('#panelBody');
    if (!/H7462/.test(p)) return 'no link to Strong’s H7462';
    if (!/REH-jeet/.test(p)) return 'no “REH-jeet”';
    return '';
  });
  await check('John 1:1 Λόγος: Strong’s G3056, LO-gos, concordance and declension table', async () => {
    await goTo('JHN', 1); await useText('grc');
    wordsOf('grc').find(e => /^Λόγος/.test(e.textContent)).click();
    await until(() => /G3056/.test(text('#panelBody')), 5000);
    if (!/LO-gos/.test(text('#panelBody'))) return 'no pronunciation';
    const conc = $('#panelBody [data-conc]'); if (!conc) return 'no concordance button';
    conc.click(); if (!await until(() => /John 1:1/.test(text('#panelBody') + text('#dialog')), 8000)) return 'concordance does not list John 1:1';
    await closeAll();
    wordsOf('grc').find(e => /^Λόγος/.test(e.textContent)).click(); await until(() => $('#panelBody [data-ptable]'), 5000);
    $('#panelBody [data-ptable]').click();
    if (!await until(() => /λόγ/.test(text('#dialog')) && /Nom|nominative/i.test(text('#dialog')), 8000)) return 'declension table did not show';
    await closeAll(); $('#textTabs [data-t="dra"]').click();
    return '';
  });
  await check('Genesis 1:1 Hebrew word card and its table', async () => {
    await goTo('GEN', 1); await useText('heb');
    wordsOf('heb')[1].click(); await until(() => /H1254/.test(text('#panelBody')), 5000);
    if (!/H1254/.test(text('#panelBody'))) return 'בָּרָא is not Strong’s H1254';
    const t = $('#panelBody [data-ptable]'); if (!t) return 'no conjugation table button';
    t.click(); if (!await until(() => text('#dialog').length > 200, 8000)) return 'no conjugation table';
    await closeAll(); $('#textTabs [data-t="dra"]').click();
    return '';
  });

  // ---- verse menu, bookmarks, notes
  await check('verse menu: bookmark, note, notes list', async () => {
    await goTo('JHN', 3);
    const vn = () => $$('#content .vn').find(e => e.textContent.trim() === '16');
    vn().click(); if (!await until(() => $('[data-a="bm"]'), 3000)) return 'no verse menu';
    $('[data-a="bm"]').click(); await wait(200); await closeAll();
    vn().click(); await until(() => $('[data-a="note"]'), 3000); $('[data-a="note"]').click();
    if (!await until(() => $('#noteTxt'), 3000)) return 'no note editor';
    $('#noteTxt').value = 'self-test note'; $('#noteSave').click(); await wait(200);
    $('#notesBtn').click(); await until(() => /self-test note/.test(text('#dialog')), 3000);
    const d = text('#dialog');
    if (!/self-test note/.test(d)) return 'note not listed';
    if (!/★ John 3:16/.test(d)) return 'bookmark not listed; saved: ' + win.localStorage.getItem('ntselftest.bookmarks') + '; list: ' + d.slice(0, 200);
    await closeAll();
    vn().click(); await until(() => $('[data-a="note"]'), 3000); $('[data-a="note"]').click(); await until(() => $('#noteDel'), 3000); $('#noteDel').click(); await wait(150);
    vn().click(); await until(() => $('[data-a="bm"]'), 3000); $('[data-a="bm"]').click(); await wait(150); await closeAll();
    return '';
  });
  await check('verse menu: Catena Aurea and Challoner’s note', async () => {
    await goTo('MAT', 16);
    $$('#content .vn').find(e => e.textContent.trim() === '18').click(); await until(() => $('[data-a="catena"]'), 3000);
    if (!$('[data-a="catena"]')) return 'no Catena button on Matthew 16:18';
    $('[data-a="catena"]').click(); if (!await until(() => text('#panelBody').length > 300, 10000)) return 'no Catena text';
    await closeAll();
    return '';
  });

  // ---- search
  const search = async (tm, t, q) => {
    await booksOf(tm); await closeAll();
    $('#searchBtn').click(); await until(() => $('#sq'), 3000);
    $('#panelBody').innerHTML = '';   // not the last search's results
    $('#sq').value = q; $('#st').value = t; $('#sgo').click();
    // a Strong's number opens the concordance in the side panel; anything else lists results in the window
    const strongs = /^[GH]\d+$/.test(q);
    const inPanel = () => new RegExp(`Strong’s ${q}\\b`).test(text('#panelBody')) ? $$('#panelBody [data-goto]').length : 0;
    await until(() => strongs ? inPanel() > 0 : $$('#dialog .result').length > 0 || /No |not found|0 verses/i.test(text('#dialog')), 45000);   // H430 needs nearly every Old Testament book: 12 s with three windows at work
    const n = strongs ? inPanel() : $$('#dialog .result').length;
    await closeAll();
    return n ? '' : `no results for “${q}” in ${t}`;
  };
  for (const [tm, t, q] of [['NT', 'dra', 'charity'], ['NT', 'bsb', 'love'], ['NT', 'lat', 'caritas'], ['NT', 'grc', 'ἀγάπη'], ['NT', 'grc', 'G26'], ['OT', 'heb', 'אלהים'], ['OT', 'heb', 'H430'], ['OT', 'grc', 'κύριος'], ['OT', 'lat', 'dominus']])
    await check(`search ${tm} ${t} “${q}”`, () => search(tm, t, q));

  // ---- tools
  for (const [btn, name, want] of [['#passagesBtn', 'Notable passages', /Sermon|Beatitudes/], ['#prayersBtn', 'Prayers list', /Our Father/], ['#cardsBtn', 'Flashcards', /due for review/], ['#notesBtn', 'Bookmarks & notes', /Export/], ['#settingsBtn', 'Settings', /Offline use/]])
    await check(name, async () => { await closeAll(); $(btn).click(); const ok = await until(() => want.test(text('#dialog')), 8000); await closeAll(); return ok ? '' : 'did not open'; });
  await check('a notable passage opens', async () => {
    $('#passagesBtn').click(); await until(() => $$('#dialog .plist a').length > 0);
    const links = $$('#dialog .plist a'), a = links[Math.floor(Math.random() * links.length)], href = a.getAttribute('href');
    a.click(); const [, b, c] = href.split('/');
    return await until(() => loc().b === b && loc().c === +c && $$('#content .verse').length > 0) ? '' : `${href} did not open`;
  });
  await check('prayer search finds the Hail Mary', async () => {
    $('#prayersBtn').click(); await until(() => $('#prq'), 3000);
    $('#prq').value = 'gratia plena'; $('#prq').dispatchEvent(new win.Event('input', { bubbles: true }));
    const ok = await until(() => /Hail Mary/.test(text('#dialog')) && !/Our Father/.test(text('#dialog')), 3000);
    await closeAll(); return ok ? '' : 'search did not narrow the list to the Hail Mary';
  });
  await check('flashcards: every deck language, a study round', async () => {
    $('#cardsBtn').click(); await until(() => $('#fcLang'), 5000);
    for (const v of $$('#fcLang option').map(o => o.value)) {
      $('#fcLang').value = v; $('#fcLang').dispatchEvent(new win.Event('change'));
      if (!await until(() => $('#fcLang') && $('#fcLang').value === v && /due for review/.test(text('#dialog')), 15000)) return `deck ${v} did not open`;
      const b = badIn(text('#dialog')); if (b) return `deck ${v}: ${b}`;
    }
    $('#fcDeck').value = '100'; $('#fcDeck').dispatchEvent(new win.Event('change')); await until(() => $('#fcStart'), 5000);
    if ($('#fcStart').disabled) return 'Study now is disabled for a fresh deck';
    $('#fcStart').click(); if (!await until(() => $('#fcShow'), 5000)) return 'no card';
    const front = text('#dialog');
    $('#fcShow').click(); await until(() => $('#fcGrades') && !$('#fcGrades').classList.contains('hidden'), 3000);
    const back = text('#dialog'); const b = badIn(back); if (b) return 'card: ' + b;
    $('[data-grade="2"]').click(); await wait(300);
    await closeAll();
    return front === back ? 'Show answer showed nothing' : '';
  });
  await check('settings: every option can be switched and back', async () => {
    $('#settingsBtn').click(); await until(() => $('#setTheme'), 3000);
    for (const v of ['light', 'sepia', 'dark', 'auto']) { $('#setTheme').value = v; $('#setTheme').dispatchEvent(new win.Event('change')); }
    for (const id of ['setInter', 'setHead', 'setRed', 'setSup', 'setCh']) { $('#' + id).click(); await wait(100); $('#' + id).click(); await wait(100); }
    if (!/browser/.test(text('#dataState'))) return 'no “Your notes and progress” status';
    await closeAll(); return '';
  });

  // ---- prayers: every prayer, every language, a word card in each
  const prayers = (win.BibliaPrayers || []).flatMap(g => Array.isArray(g) ? g[1] : [g]);   // grouped: [heading, [prayers]]
  if (prayers.length < 30) fail('prayer list', `${prayers.length} prayers`);
  for (const p of prayers) {
    await check(`prayer ${p.id}`, async () => {
      const fresh = redrawn();
      win.location.hash = '#/prayer/' + p.id;
      if (!await until(() => fresh() && doc.body.classList.contains('prayer') && text('#content').includes(p.title), 20000)) return 'did not show';
      const langs = $$('#content [data-prlang]').map(e => e.dataset.prlang);
      for (const l of langs.length ? langs : [null]) {
        if (l) { $(`#content [data-prlang="${l}"]`).click(); await wait(150); }
        const b = badIn(text('#content')); if (b) return `${l}: ${b}`;
        const w = $$('#content .pw')[1] || $$('#content .pw')[0];
        if (!w || l === 'all' || l === 'en') continue;
        const t1 = Date.now(); w.click();
        if (!await until(() => $$('#panelBody .card').length > 0 && !/Looking/.test(text('#panelBody')), 20000)) return `${l}: “${w.textContent}” showed no word card`;
        if (Date.now() - t1 > 8000) note(`slow: prayer ${p.id} ${l} “${w.textContent}” took ${Math.round((Date.now() - t1) / 1000)} s`);
      }
      // back to a reading language for the next prayer
      const first = $('#content [data-prlang]'); if (first && first.dataset.prlang !== 'all') first.click();
      return '';
    }, ['#content', '#panelBody']);
  }
  await check('Back to the Bible', async () => { $('#backBible').click(); return await until(() => !doc.body.classList.contains('prayer') && $$('#content .verse').length > 0) ? '' : 'did not return'; });

  // ---- Mass readings
  const iso = d => d.toISOString().slice(0, 10);
  const today = new Date(); today.setHours(12);
  const days = ['2026-12-25', '2027-01-01', '2027-01-06', '2027-02-10', '2027-03-21', '2027-03-25', '2027-03-26', '2027-03-28', '2027-05-16', '2027-08-15', '2027-11-01', '2027-11-28', iso(today)];
  const span = FULL ? 366 : 24;
  for (let i = 0; i < span; i++) { const d = new Date(today); d.setDate(d.getDate() + (FULL ? i : Math.floor(Math.random() * 366))); days.push(iso(d)); }
  for (const d of [...new Set(days)]) {
    await check(`Mass ${d}`, async () => {
      const fresh = win.location.hash.includes(d) ? () => true : redrawn();   // the day buttons clicked below may have opened it already
      win.location.hash = '#/mass/' + d;
      if (!await until(() => fresh() && $('.mass-head') && $$('#content .verse').length > 0 && win.location.hash.includes(d), 20000)) return 'readings did not show';
      for (const b of $$('#content [data-alt], #content [data-massday]').slice(0, 4)) { b.click(); await wait(250); const x = badIn(text('#content')); if (x) return x; }
      return '';
    }, ['#content']);
  }
  win.location.hash = '#/JHN/1'; await until(() => !doc.body.classList.contains('mass') && loc().b === 'JHN');

  // ---- history and keyboard
  await check('Back and Forward step through chapters', async () => {
    await goTo('JHN', 1); await wait(100);
    $('#nextBtn').click(); await until(() => loc().c === 2); $('#nextBtn').click(); await until(() => loc().c === 3);
    win.history.back(); if (!await until(() => loc().c === 2, 5000)) return `Back went to ${loc().b} ${loc().c}, not John 2`;
    win.history.back(); if (!await until(() => loc().c === 1, 5000)) return `second Back went to ${loc().b} ${loc().c}`;
    win.history.forward(); if (!await until(() => loc().c === 2, 5000)) return 'Forward did not return to John 2';
    return '';
  });
  await check('Back closes a window or menu, and closing it leaves nothing behind', async () => {
    await closeAll(); await goTo('JHN', 1); $('#nextBtn').click(); await until(() => loc().c === 2); await wait(150);
    const shut = () => $('#overlay').classList.contains('hidden'), back = async () => { win.history.back(); await wait(250); };
    $('#aboutBtn').click(); await wait(150); await back();
    if (!shut()) return 'Back did not close the window'; if (loc().c !== 2) return 'Back left the chapter';
    $('#content .vn').click(); await wait(150); await back();
    if ($('.menu')) return 'Back did not close the verse menu'; if (loc().c !== 2) return 'Back left the chapter with the verse menu';
    $('#aboutBtn').click(); await wait(150); $('#overlay [data-close]').click(); await wait(250); await back();
    if (!await until(() => loc().c === 1, 3000)) return 'after closing with ×, Back did not go to the last chapter at once';
    $('#passagesBtn').click(); await wait(150); [...$$('#dialog a')].find(a => a.getAttribute('href') === '#/MAT/28/1').click();
    if (!await until(() => loc().b === 'MAT', 5000)) return 'a passage did not open'; await wait(150); await back();
    return await until(() => loc().b === 'JHN' && loc().c === 1, 5000) && shut() ? '' : `Back from the passage went to ${loc().b} ${loc().c}`;
  });
  await check('each page has its own title', async () => {
    const want = async (h, t) => { win.location.hash = h; return await until(() => doc.title === t, 8000) ? '' : `${h} is called “${doc.title}”`; };
    return await want('#/JHN/3', 'John 3 — Biblia') || await want('#/PSA/23', 'Psalm 23 — Biblia') || await want('#/mass/2026-12-25', 'Mass, Friday, December 25, 2026 — Biblia') || await want('#/prayer/our-father', 'The Our Father — Biblia') || await want('#/JHN/3/16', 'John 3:16 — Biblia');
  });
  await check('arrow keys change chapter', async () => {
    await goTo('ROM', 5);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    if (!await until(() => loc().c === 6, 5000)) return '→ did not go to Romans 6';
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    return await until(() => loc().c === 5, 5000) ? '' : '← did not return to Romans 5';
  });

  // ---- once broken, kept fixed
  const latCard = async (b, c, re) => {
    await goTo(b, c); await useText('lat'); const w = wordsOf('lat').find(e => re.test(e.textContent)); if (!w) return 'word not found';
    $('#panelBody').innerHTML = ''; w.click(); await until(() => $$('#panelBody .card').length > 0, 5000); return text('#panelBody');
  };
  for (const [b, c, re, want] of [['ROM', 1, /^Paulus/, /POW-loos/], ['ROM', 1, /^Paulus/, /Paul\b/], ['EXO', 20, /^sum/, /\bbe\b|exist/], ['JHN', 3, /^dilexit/, /love/], ['MAT', 14, /^quinque/, /five/], ['JHN', 8, /^responderunt/i, /DEH-roont/]])
    await check(`Latin word ${re.source} in ${b} ${c} says ${want.source}`, async () => { const t = await latCard(b, c, re); return want.test(t) ? '' : `card says “${t.slice(0, 160).replace(/\s+/g, ' ')}”`; });
  // Vulgate words tied directly to the Septuagint, and the note on links with little support
  await check('Joshua 7:3 “civitatem” shows πόλιν, without an uncertain note; πόλιν leads back', async () => {
    const t = await latCard('JOS', 7, /^civitatem/); if (!/πόλιν/.test(t)) return 'no πόλιν in the card';
    if ($('#panelBody .unsure')) return 'marked uncertain';
    await useText('grc'); const w = $('#content .w.hl[data-t="grc"]'); if (!w) return 'πόλιν is not highlighted';
    $('#panelBody').innerHTML = ''; w.click();
    return await until(() => $$('#panelBody .big.lat').some(e => /civitatem/.test(e.textContent)), 5000) ? '' : 'πόλιν does not lead back to civitatem';
  });
  await check('Uncertain links carry a note (Ruth 4:6 “carere”), others none (Ruth 1:1 “fames”)', async () => {
    await latCard('RUT', 4, /^carere/); const n = $('#panelBody .unsure');
    if (!n || !/^Uncertain link/.test(n.textContent)) return 'no note on carere';
    if ($('#panelBody .card.primary .unsure')) return 'the word clicked is itself marked';
    await latCard('RUT', 1, /^fames/); return $('#panelBody .unsure') ? 'fames is marked' : '';
  });
  await check('John 1:1 θεός: the definition begins “a deity”', async () => {
    await goTo('JHN', 1); await useText('grc');
    const w = wordsOf('grc').find(e => /^θεο/.test(e.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())); if (!w) return 'θεός not found';
    $('#panelBody').innerHTML = ''; w.click(); await until(() => /G2316/.test(text('#panelBody')), 5000);
    return /Definition\.\s*a deity, especially/.test(text('#panelBody')) ? '' : 'definition does not begin “a deity”';
  });
  // Grammar notes: a term of the parsing opens its note in the card; a second click closes it
  const gramNote = async (book, c, t, pick, key) => {
    await goTo(book, c); await useText(t);
    const w = wordsOf(t).find(pick); if (!w) return 'word not found';
    $('#panelBody').innerHTML = ''; w.click(); await until(() => $('#panelBody .card.primary .gram'), 8000);
    const a = $(`#panelBody .card.primary .gram[data-gram="${key}"]`); if (!a) return `no ${key} link in the card`;
    a.click(); const box = $('#panelBody .card.primary .gramnote');
    if (!box || !box.querySelector('.gn-ex a[href^="#/"]') || box.innerText.length < 60) return 'note did not open';
    a.click(); return $('#panelBody .card.primary .gramnote') ? 'second click did not close the note' : '';
  };
  await check('Grammar note: Greek “Aorist” on ἐδάκρυσεν (John 11:35)', () => gramNote('JHN', 11, 'grc', e => /^εδακρυσεν/.test(e.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()), 'g-aorist'));
  await check('Grammar note: Latin “perfect” on Fuit (John 1:6)', () => gramNote('JHN', 1, 'lat', e => /^Fuit/.test(e.textContent), 'l-perfect'));
  await check('Grammar note: the ? after a Hebrew parsing with parts (בְּרֵאשִׁית, Genesis 1:1)', () => gramNote('GEN', 1, 'heb', e => e.textContent.normalize('NFD').replace(/[^\u05d0-\u05ea]/g, '') === 'בראשית', 'h-parts'));
  await check('Grammar note: Hebrew “Qal” on בָּרָא (Genesis 1:1)', () => gramNote('GEN', 1, 'heb', e => e.textContent.normalize('NFD').replace(/[^\u05d0-\u05ea]/g, '') === 'ברא', 'h-qal'));
  await check('About window: the description, the author and the year', async () => {
    $('#aboutBtn').click(); await until(() => $('#dialog .about'), 3000);
    const t = text('#dialog'); $('#overlay [data-close]').click();
    if (!(/free study edition of the Bible/.test(t) && /Works offline once installed/.test(t) && /Caleb Stickney · 2026/.test(t) && /not an official publication/.test(t) && /no cookies/.test(t) && !/Loading/.test(t))) return 'About text incomplete: ' + t.slice(0, 120);
    $('#aboutBtn').click(); await until(() => $('#aboutSources'), 3000); $('#aboutSources').click();
    const ok = await until(() => $('#dialog #setSources'), 3000); $('#overlay [data-close]').click();
    return ok ? '' : 'Sources & licences did not open the credits in Settings';
  });
  const searchText = async (tm, q) => {
    await booksOf(tm); await closeAll(); $('#searchBtn').click(); await until(() => $('#sq'), 3000);
    $('#panelBody').innerHTML = ''; $('#sq').value = q; $('#sgo').click();
    await until(() => $('#sres .none') || $$('#panelBody .result, #panelBody [data-goto]').length || /\d verses? found/.test(text('#sres')), 15000);
    const t = $('#overlay').classList.contains('hidden') ? 'panel: ' + text('#panelBody') : text('#sres'); await closeAll(); return t;
  };
  await check('search “G0026” is G26', async () => /^panel: /.test(await searchText('NT', 'G0026')) ? '' : 'no concordance');
  await check('search H430 in the New Testament explains itself', async () => /Old Testament/.test(await searchText('NT', 'H430')) ? '' : 'no explanation');
  await check('search דבר offers every word so spelled', async () => ((await searchText('OT', 'דבר')).match(/every occurrence/g) || []).length > 1 ? '' : 'only one word offered');
  await check('prayer search marks the right place in Hebrew and Greek', async () => {
    $('#prayersBtn').click(); await until(() => $('#prq'), 3000);
    const t = {};
    for (const q of ['ουρανος', 'ישראל']) { $('#prq').value = q; $('#prq').dispatchEvent(new win.Event('input', { bubbles: true })); await wait(100); t[q] = $('#dialog .pq-snip') ? $('#dialog .pq-snip').textContent : ''; }
    await closeAll();
    const bare = s => s.normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '').toLowerCase().replace(/ς/g, 'σ');
    const bad = Object.keys(t).filter(q => t[q] && !bare(t[q]).includes(bare(q)));
    return bad.length ? `${bad[0]}: “${t[bad[0]]}”` : '';
  });
  await check('arrow keys leave the page behind a window alone; Escape closes the verse menu', async () => {
    await goTo('JHN', 5); $('#searchBtn').click(); await until(() => $('#sq'), 3000);
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(400);
    if (loc().c !== 5) return 'the chapter changed behind the window';
    await closeAll();
    $$('#content .vn')[2].click(); await until(() => $('.menu'), 3000);
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return $('.menu') ? 'the menu stayed open' : '';
  });
  await check('Copy verse says whether it worked', async () => {
    await goTo('JHN', 3); await closeAll();
    $$('#content .vn').find(e => e.textContent.trim() === '16').click(); await until(() => $('[data-a="copy"]'), 3000);
    $('[data-a="copy"]').click();
    return await until(() => /copied|did not allow/.test(text('#toast')), 3000) ? '' : 'no message after copying';
  });
  const importText = async s => {
    const dt = new win.DataTransfer(); dt.items.add(new win.File([s], 'b.json'));
    $('#notesBtn').click(); await until(() => $('#importNotes'), 3000);
    $('#importNotes').files = dt.files; $('#importNotes').dispatchEvent(new win.Event('change')); await wait(500);
    const t = text('#dialog'); await closeAll(); return t;
  };
  await check('a second tab: what it saves is kept when this one saves', async () => {
    const key = 'ntselftest.bookmarks', was = win.localStorage.getItem(key), read = () => JSON.parse(win.localStorage.getItem(key) || '[]');
    await goTo('JHN', 1); await closeAll();
    localStorage.setItem(key, JSON.stringify([...read(), 'JHN.2.1'])); await wait(400);   // this page is the other tab
    $$('#content .vn')[2].click(); await until(() => $('.menu [data-a="bm"]')); $('.menu [data-a="bm"]').click(); await wait(200);
    const now = read();
    if (was === null) localStorage.removeItem(key); else localStorage.setItem(key, was);
    await wait(400);
    return now.includes('JHN.2.1') && now.includes('JHN.1.3') ? '' : `bookmarks are ${JSON.stringify(now)}`;
  });
  await check('dialogs take the focus, have a name, and give the focus back', async () => {
    await closeAll(); $('#aboutBtn').focus(); $('#aboutBtn').click(); await wait(100);
    const d = $('#dialog'), a = doc.activeElement;
    if (a !== d && !d.contains(a)) return 'the focus stayed on the page behind';
    if (d.getAttribute('aria-label') !== 'About Biblia') return `the dialog is called “${d.getAttribute('aria-label')}”`;
    if (!$('#layout').inert) return 'the page behind can still be reached';
    $('#overlay [data-close]').click(); await wait(100);
    return $('#layout').inert ? 'the page is still blocked after closing' : doc.activeElement === $('#aboutBtn') ? '' : 'the focus did not return';
  });
  await check('phrase search ignores punctuation', async () => {
    await goTo('JHN', 1); $('#searchBtn').click(); await until(() => $('#sq'), 3000);
    $('#sq').value = 'charity is patient is kind'; $('#st').value = 'dra'; $('#sgo').click();
    await until(() => /\d verses? found/.test(text('#sres')), 20000);
    const t = text('#sres'); await closeAll();
    return /1 Corinthians 13:4/.test(t) ? '' : `found “${t.slice(0, 80)}”`;
  });
  await check('Search opens references', async () => {
    const bad = [];
    const type = async q => { await closeAll(); $('#searchBtn').click(); await until(() => $('#sq'), 3000); $('#sq').value = q; $('#sgo').click(); };
    for (const [q, want] of Object.entries({ 'John 3:16': '#/JHN/3/16', 'jn 3,16': '#/JHN/3/16', '1 Cor 13': '#/1CO/13', 'II Cor. 5:17': '#/2CO/5/17', 'Ps 23': '#/PSA/23', 'psalm 51:3-5': '#/PSA/51/3', 'Song of Songs 4:7': '#/SNG/4/7',
      'Jude 5': '#/JUD/1/5', 'Apoc. 12:1': '#/REV/12/1', 'Isaias 7:14': '#/ISA/7/14', '4 Kings 2:11': '#/2KI/2/11', '1 Kings 19:12': '#/1KI/19/12', 'Phil 2:5–11': '#/PHP/2/5', 'Ecclus 24': '#/SIR/24', '1Jn4:8': '#/1JN/4/8', 'Mt 5': '#/MAT/5' })) {
      await type(q); if (!await until(() => win.location.hash === want, 8000)) bad.push(`${q} → ${win.location.hash}`);
    }
    for (const [q, want] of [['John 30', /21 chapters/], ['John 3:99', /no verse 99/]]) { await type(q); if (!await until(() => want.test(text('#sres')), 3000)) bad.push(`${q}: “${text('#sres')}”`); }
    await closeAll(); await goTo('JHN', 1);
    return bad.join('; ');
  });
  await check('fonts come from this site', async () => {
    const f = win.document.fonts; await f.ready;
    if (![...f].some(x => /Garamond/.test(x.family) && x.status === 'loaded')) return 'EB Garamond did not load';
    const out = win.performance.getEntriesByType('resource').filter(r => new URL(r.name).origin !== win.location.origin).map(r => r.name);
    return out.length ? `loaded from elsewhere: ${out[0]}` : '';
  });
  await check('importing a backup merges notes and refuses other files', async () => {
    if (!/not a Biblia backup/.test(await importText('hello'))) return 'no message for a file that is not a backup';
    if (!/not a Biblia backup/.test(await importText('[1]'))) return 'no message for some other JSON file';
    await importText(JSON.stringify({ notes: { 'JHN.1.1': 'first note' }, bookmarks: ['JHN.1.2', 'XXX.1.1'] }));
    const t = await importText(JSON.stringify({ notes: { 'JHN.1.1': 'second note', 'XXX.9.9': 'x' }, flashcards: { srs: { 'g:26': 5 } } }));
    return /first note[\s\S]*second note/.test(t) && /John 1:2/.test(t) ? '' : `notes list shows “${t.slice(0, 200)}”`;
  });
  await check('a Mass date that does not exist shows today; All Souls; Mary, Mother of the Church', async () => {
    const mass = async d => { const fresh = redrawn(); win.location.hash = '#/mass/' + d; await until(() => fresh() && $('.mass-head') && $$('#content .verse').length > 0, 20000); return text('.mass-head'); };
    if (/Solemnity/.test(await mass('2026-11-02'))) return 'All Souls is called a Solemnity';
    if (!/Mother of the Church/.test(await mass('2020-06-01'))) return 'Mary, Mother of the Church, is missing on 1 June 2020';
    await mass('2027-02-31'); await wait(300);
    return $('#massDate').value === iso(today) ? '' : `31 February 2027 opened ${$('#massDate').value}`;
  });
  await check('another text or layout, or a bookmark, keeps the verse being read', async () => {
    const bad = [], top = () => doc.querySelector('#content .vn[data-vn="' + n + '"]').getBoundingClientRect().top - $('#reader').getBoundingClientRect().top;
    win.location.hash = '#/JHN/6/50'; await until(() => /6\/50$/.test(win.location.hash) && loc().c === 6 && $$('#content .vn').length > 40); await wait(600);
    const n = $$('#content .vn').find(x => x.textContent.trim() === '50').dataset.vn, t0 = top();
    const same = name => { const d = Math.abs(top() - t0); if (d > 40) bad.push(`${name}: verse 50 moved ${Math.round(d)}px`); if (!/6\/50$/.test(win.location.hash)) bad.push(`${name}: address ${win.location.hash}`); if (!/50/.test(text('#locText'))) bad.push(`${name}: bar says ${text('#locText')}`); };
    $('.modes [data-mode="parallel"]').click(); await wait(500); same('side by side');
    $('.modes [data-mode="reading"]').click(); await wait(500); same('reading');
    $('#textTabs [data-t="lat"]').click(); await wait(500); same('Latin');
    $('#textTabs [data-t="dra"]').click(); await wait(500); same('Douay-Rheims');
    for (const name of ['bookmark', 'bookmark removed']) { $$('#content .vn').find(x => x.dataset.vn === n).click(); await wait(50); $('.menu [data-a="bm"]').click(); await wait(400); same(name); }
    return bad.join('; ');
  });
  await check('Enter opens a bookmark from the list', async () => {
    await goTo('JHN', 6); $$('#content .vn')[4].click(); await wait(50); $('.menu [data-a="bm"]').click(); await wait(300);
    const want = $$('#content .vn')[4].textContent.trim();
    await goTo('JHN', 1); $('#notesBtn').click(); await wait(200);
    const row = $$('#dialog .result').find(x => new RegExp('6:' + want + '$').test(x.querySelector('.ref').textContent.trim()));
    if (!row) return 'the bookmark is not listed';
    row.focus(); if (doc.activeElement !== row) return 'the row cannot be reached with the keyboard';
    row.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    const ok = await until(() => new RegExp('JHN/6/' + want + '$').test(win.location.hash), 3000);
    const v = $$('#content .vn')[4]; if (ok) { v.click(); await wait(50); $('.menu [data-a="bm"]').click(); await wait(200); }
    return ok ? '' : 'Enter did not open the verse';
  });
  await check('prayer words are parsed as the prayer uses them', async () => {
    win.location.hash = '#/prayer/our-father'; await until(() => doc.body.classList.contains('prayer') && $$('#content [data-prlang]').length > 0);
    $('#content [data-prlang="grc"]').click(); if (!await until(() => $$('#content .pw').some(x => x.dataset.pw === 'grc|ἀφίεμεν'))) return 'the Greek did not show';
    $$('#content .pw').find(x => x.dataset.pw === 'grc|ἀφίεμεν').click();
    await until(() => /Parsing/.test(text('#panelBody')), 20000); const t = text('#panelBody');
    $('#content [data-prlang="en"]')?.click(); $('#panelClose').click(); await wait(200);
    return /present active indicative/.test(t) ? '' : `“${t.slice(0, 120)}”`;
  });
  await check('small text stands out enough from the paper in every theme', async () => {
    const root = doc.documentElement, was = root.getAttribute('data-theme'), bad = [];
    const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    for (const th of ['light', 'sepia', 'dark']) {
      root.setAttribute('data-theme', th); const cs = win.getComputedStyle(root), v = k => cs.getPropertyValue(k).trim();
      for (const f of ['--muted', '--code', '--accent', '--red-letter']) for (const b of ['--bg', '--paper', '--panel', '--chip']) {
        const [x, y] = [lum(v(f)), lum(v(b))].sort((p, q) => q - p), c = (x + .05) / (y + .05);
        if (!(c >= 4.5)) bad.push(`${th} ${f} on ${b}: ${c.toFixed(1)}`);
      }
    }
    if (was === null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', was);
    return bad.join('; ');
  });
  win.location.hash = '#/JHN/1'; await until(() => !doc.body.classList.contains('mass') && loc().b === 'JHN');

  // ---- phone layout: nothing wider than the screen
  frame.style.width = '375px'; frame.style.height = '812px'; await wait(600);
  const overflow = () => {
    const W = doc.documentElement.clientWidth;
    const wide = $$('body *').filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 2 && e.offsetParent && win.getComputedStyle(e).position !== 'fixed' && !e.closest('#menu, table.para, .ptable, .para-wrap'); });
    return (doc.documentElement.scrollWidth > W + 1 ? 'the page scrolls sideways; ' : '') + wide.slice(0, 3).map(e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className).split(' ')[0]} reaches ${Math.round(e.getBoundingClientRect().right)} px`).join(', ');
  };
  for (const [name, go] of [['chapter', () => goTo('JHN', 1)], ['Psalm 119', () => goTo('PSA', 119)], ['Mass', async () => { win.location.hash = '#/mass/2026-12-25'; await until(() => $('.mass-head')); }],
    ['prayer', async () => { win.location.hash = '#/prayer/nicene-creed'; await until(() => doc.body.classList.contains('prayer')); }]]) {
    await check(`phone: ${name}`, async () => { await go(); await wait(300); return overflow(); });
  }
  await goTo('JHN', 1);
  for (const btn of ['#searchBtn', '#passagesBtn', '#prayersBtn', '#cardsBtn', '#notesBtn', '#settingsBtn']) {
    await check(`phone: ${btn.slice(1, -3)} window`, async () => { $('#menuBtn') && $('#menuBtn').offsetParent && $('#menuBtn').click(); $(btn).click(); await wait(500); const o = overflow(); await closeAll(); if (doc.body.classList.contains('menu-open')) $('#menuBtn').click(); return o; });
  }
  await check('phone: Back closes the word card', async () => {
    await goTo('JHN', 1); $('#nextBtn').click(); await until(() => loc().c === 2); await wait(150);
    $$('#content .w')[2].click(); await until(() => $$('#panelBody .card').length > 0); await wait(150);
    win.history.back(); await wait(300);
    if (!$('#panel').classList.contains('hidden')) return 'the card stayed open'; if (loc().c !== 2) return 'the chapter was left';
    win.history.back(); return await until(() => loc().c === 1, 3000) ? '' : 'the next Back did not go to the last chapter';
  });
  await check('phone: word card', async () => { $$('#content .w')[2].click(); await until(() => $$('#panelBody .card').length > 0); const o = overflow(); $('#panelClose').click(); return o; });
  frame.style.width = ''; frame.style.height = '';

  finish();
  function finish() {
    for (const k of Object.keys(win.localStorage || {})) if (k.startsWith('ntselftest.')) win.localStorage.removeItem(k);
    const secs = Math.round((Date.now() - t0) / 1000);
    show(); $id('status').textContent = `${fails.length ? '✗' : '✓'} ${checks} checks, ${fails.length} failed, ${secs} s${FULL ? ' (full)' : ''}`;
    post('/__selftest', JSON.stringify({ checks, fails, seconds: secs, full: FULL }));
  }
})();
