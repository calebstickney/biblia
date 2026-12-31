/* Service worker: lets the app open and run with no connection.
 * - App files (page, script, styles, icons): network first, so updates arrive when online; cached copy when offline.
 * - Data files (data/*.js): cache first. The app itself downloads all of them into DATA_CACHE in the background
 *   (see offlineSync in app/app.js). Bump DATA_CACHE here and in app.js after a large rebuild of data/; for a few files, list them in DATA_REFRESH.
 * - Fonts (fonts/*.woff2): cache first, saved when first used, or all at once with the offline copy. A changed font needs a new file name. */
const SHELL_CACHE = 'nt-shell-55';
const DATA_CACHE = 'nt-data-4';
const FONT_CACHE = 'nt-fonts-2';
// Data files rebuilt since the cache was named: dropped from saved copies on update (the app then fetches them again),
// so a small rebuild does not re-download everything. At each such rebuild, add an entry with a new id and its files.
// Each refresh runs once per device: a marker entry in DATA_CACHE records it, so later app updates do not download the files again.
const DATA_REFRESH = [
  { id: 'lexicon-typos-2026-11', files: ['data/lexicon.js', 'data/lexicon_ot.js'] },
  { id: 'bsb-markup-2026-11', files: ['MAT', 'MRK', 'LUK', 'JHN', '1CO', 'DEU', '1CH', 'PSA'].map(b => `data/book_${b}.js`) },   // HTML left in the BSB text; red letters
  { id: 'strongs-fill-2026-12', files: ['data/lexicon.js', 'data/lexicon_ot.js'] },   // Greek words and Hebrew references restored in Strong's
  { id: 'links-2026-12', match: /\/data\/book_[^/]+\.js$/ },   // every book: word links between the texts realigned
  { id: 'links-2026-12b', match: /\/data\/book_[^/]+\.js$/ },   // every book: link audit repairs; Latin put back in the right verse in 13 passages
  { id: 'ot-links-2026-12c', files: '1CH 1KI 1SA 2CH 2KI 2SA AMO DAN DEU ECC EST EXO EZK EZR GEN HAB HOS ISA JDG JER JOB JOL JOS LAM LEV MAL MIC NAM NEH NUM OBA PRO PSA RUT SNG ZEC ZEP'.split(' ').map(b => `data/book_${b}.js`) },   // Old Testament: Vulgate ↔ Hebrew links through the Septuagint; misplaced "and" links
  { id: 'latin-senses-2026-12', match: /\/data\/(book_[^/]+|lexicon|lexicon_ot|lectionary)\.js$/ },   // every book: the right dictionary entry for each Vulgate word; missing words added; Mass reading citations corrected
  { id: 'text-fixes-2026-12', match: /\/data\/book_[^/]+\.js$/ },   // Douay-Rheims typing mistakes; Vulgate spacing before ! and ?
  { id: 'notes-fixes-2026-12', files: 'catena_JHN catena_LUK catena_MAT catena_MRK notes_1JN notes_GEN notes_JDG notes_JHN notes_MAL notes_PSA notes_REV notes_ROM notes_ZEC'.split(' ').map(k => `data/${k}.js`) },   // scanning mistakes in Challoner's notes and the Catena Aurea
  { id: 'links-2026-12d', match: /\/data\/(book_[^/]+|lexicon|lexicon_ot|lectionary)\.js$/ },   // every book: word links retrained with all the texts as evidence; Latin senses and Septuagint glosses to match
  { id: 'links-2026-12e', files: '1CH 1KI 1SA 2CH 2KI 2SA AMO DAN DEU ECC EST EXO EZK EZR GEN HAB HAG HOS ISA JDG JER JOB JOL JON JOS LAM LEV MAL MIC NAM NEH NUM OBA PRO PSA RUT SNG ZEC ZEP'.split(' ').map(b => `data/book_${b}.js`) },   // Old Testament: unsupported Latin-Hebrew links taken back
  { id: 'links-2026-12f', match: /\/data\/book_[^/]+\.js$/ },   // every book: Vulgate words tied directly to the Septuagint; uncertain links marked; Ruth corrected by hand
  { id: 'links-2026-12g', files: ['data/book_GEN.js'] },   // Genesis 1-11: uncertain links read and corrected by hand
  { id: 'links-2026-12h', files: ['data/book_MRK.js'] },   // Mark: every link read and corrected by hand; four Douay-Rheims misprints
  { id: 'links-2026-12i', files: ['data/book_MAT.js', 'data/book_MRK.js'] },   // Matthew: every link read and corrected by hand, seven misprints; a few more links of Mark
  { id: 'links-2026-12j', match: /\/data\/book_[^/]+\.js$/ },   // every book: English words no longer repeated under one Latin word; Luke: every link read and corrected by hand, fifteen misprints
  { id: 'links-2026-12k', files: ['data/book_JHN.js'] },   // John: every link read and corrected by hand, ten misprints
  { id: 'links-2026-12l', files: ['data/book_ACT.js'] },   // Acts: every link read and corrected by hand, eight misprints
  { id: 'links-2026-12m', files: ['data/book_ROM.js', 'data/book_MAT.js', 'data/book_MRK.js', 'data/book_JHN.js'] },   // Romans: every link read and corrected by hand, three misprints; one or two links in Matthew, Mark and John
  { id: 'links-2026-12n', files: ['data/book_1CO.js', 'data/book_2CO.js'] },   // 1 and 2 Corinthians: every link read and corrected by hand, six misprints
  { id: 'links-2026-12o', files: 'GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD MAT LUK JHN ROM 1CO 2CO'.split(' ').map(b => `data/book_${b}.js`) },   // Galatians to Jude: every link read and corrected by hand, eleven misprints; prior as an adjective in six books read before
  { id: 'links-2026-12p', files: 'REV MAT MRK LUK JHN ACT GAL TIT HEB 2PE'.split(' ').map(b => `data/book_${b}.js`) },   // Apocalypse: every link read and corrected by hand, one misprint; post as a preposition in nine books read before
  { id: 'links-2026-12q', files: ['data/book_GEN.js', 'data/lexicon_ot.js'] },   // Genesis: every link read and corrected by hand, two misprints; names and words without a dictionary entry
  { id: 'links-2026-12r', files: ['data/book_EXO.js', 'data/lexicon_ot.js'] },   // Exodus: every link read and corrected by hand, misprints; names and words without a dictionary entry
  { id: 'links-2026-12s', files: ['data/book_LEV.js', 'data/lexicon_ot.js'] },   // Leviticus: every link read and corrected by hand, misprints; words without a dictionary entry
  { id: 'links-2026-12t', files: ['data/book_NUM.js', 'data/book_LEV.js', 'data/lexicon_ot.js'] },   // Numbers: every link read and corrected by hand, misprints; names of people, places and clans in the dictionary
  { id: 'text-2026-12u', files: '1CH 1KI 1MA 1SA 2CH 2KI 2MA 2SA AMO BAR DAN DEU ECC EST EZK EZR HAG HOS ISA JDG JDT JER JOB JOS MAL NAM NEH PRO PSA SIR SNG TOB ZEC'.split(' ').map(b => `data/book_${b}.js`) },   // misprints of the Douay-Rheims text, Deuteronomy to 2 Maccabees
  { id: 'links-2026-12v', files: '1CH 1KI DEU GEN JOS MIC NUM'.split(' ').map(b => `data/book_${b}.js`).concat('data/lexicon_ot.js') },   // Deuteronomy and Joshua: every link read and corrected by hand, misprints; names in the dictionary (Beor also in five other books)
];
const SHELL = ['./', 'index.html', 'app/app.js', 'app/mass.js', 'app/prayers.js', 'app/grammar.js', 'app/style.css', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/icon-maskable-512.png', 'data/lexicon.js', 'data/books_ot.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  const keep = [SHELL_CACHE, DATA_CACHE, FONT_CACHE];
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('nt-') && !keep.includes(k)).map(k => caches.delete(k))))
    .then(() => caches.open(DATA_CACHE)).then(async c => {
      let dropped = false;
      for (const r of DATA_REFRESH) {
        const mark = new URL('__refreshed/' + r.id, self.registration.scope).href;
        if (await c.match(mark)) continue;
        await Promise.all((r.files || []).map(f => c.delete(new URL(f, self.registration.scope).href, { ignoreSearch: true })));
        if (r.match) for (const req of await c.keys()) if (r.match.test(new URL(req.url).pathname)) await c.delete(req);   // a whole family of files
        await c.put(mark, new Response('1'));
        dropped = true;
      }
      await self.clients.claim();
      // pages already open were drawn from the old files: tell them (app.js then loads the page again, or offers to)
      if (dropped) for (const page of await self.clients.matchAll({ type: 'window' })) page.postMessage('data-refreshed');
    }));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin !== location.origin) return;

  if (url.pathname.includes('/fonts/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(FONT_CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
    return;
  }

  // Data: cache first (lexicon.js and books_ot.js live in the shell cache, everything else in the data cache).
  if (url.pathname.includes('/data/')) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(DATA_CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
    return;
  }

  // App files and the page itself: network first, fall back to the cache when offline.
  // On a weak signal, give the network 4 seconds before using the saved copy.
  e.respondWith((async () => {
    // Hosts that redirect index.html to ./ (Cloudflare Pages) leave a redirected copy, which a browser refuses as a page:
    // hand back its contents as a plain response instead.
    const plain = r => r && r.redirected ? r.blob().then(b => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers })) : r;
    const cached = () => caches.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : undefined)).then(plain);
    // 'no-cache' revalidates with the server (a tiny 304 when unchanged) instead of trusting the 10-minute HTTP cache.
    const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(SHELL_CACHE).then(c => c.put(req, copy)); }
      return plain(r);
    });
    const timeout = new Promise(res => setTimeout(res, 4000)).then(cached);
    try {
      const r = await Promise.race([net, timeout]);
      return r || await net;
    } catch (err) {
      return (await cached()) || Response.error();
    }
  })());
});
