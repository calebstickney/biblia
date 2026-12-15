/* Typing mistakes in the Douay-Rheims source (eBible engDRA), put right in data/book_*.js after the books are built and linked;
 * also the space the Vulgate source leaves before some ! and ? (“Heu !”), which most of it does not.
 * Run from the main folder: osascript -l JavaScript build/text_fixes.js        (add "dry" to only show the changes)
 * Each fix: [book, chapter, verse, the words as the source has them, the words as the 1899 edition prints them].
 * Words kept from the source keep their links to the Vulgate; new words have none. Running it again changes nothing. */
ObjC.import('Foundation');
const FIX = [
  ['JER', 6, 10, 'reproach: and and they', 'reproach: and they'],
  ['JER', 26, 2, 'thee to to speak', 'thee to speak'],
  ['JER', 32, 8, 'son cam to me', 'son came to me'],
  ['JER', 32, 8, 'word of the to the entry', 'word of the Lord to the entry'],
  ['JER', 32, 8, 'and said me: Buy my held, which is in in the land', 'and said to me: Buy my field, which is in Anathoth in the land'],
  ['JER', 32, 8, 'inheritance is thins', 'inheritance is thine'],
  ['JER', 32, 8, 'I understood this was', 'I understood that this was'],
  ['1CO', 8, 3, 'if any any love', 'if any man love'],
  ['2CH', 32, 4, 'come, and And abundance', 'come, and find abundance'],
  ['HOS', 11, 1, 'king of Israel Israel was', 'king of Israel passed away. Israel was'],
  ['JER', 7, 6, 'opress', 'oppress'], ['JER', 7, 19, 'contenance', 'countenance'], ['JER', 13, 2, 'accoding', 'according'],
  ['JER', 15, 15, 'sufferred', 'suffered'], ['JER', 19, 8, 'astonishent', 'astonishment'], ['JER', 22, 21, 'properity', 'prosperity'],
  ['TOB', 7, 4, 'captiveof', 'captive of'], ['EZR', 8, 29, 'beep', 'keep'], ['HEB', 7, 8, 'thithes', 'tithes'], ['MRK', 2, 16, 'disiples', 'disciples'],
  ['2MA', 6, 30, 'grevious', 'grievous'], ['LUK', 17, 35, 'keft', 'left'], ['LUK', 9, 57, 'withersoever', 'whithersoever'], ['PSA', 76, 3, 'battie', 'battle'],
  ['ISA', 5, 2, 'broutht', 'brought'], ['ISA', 5, 5, 'wnat', 'what'], ['ISA', 25, 9, 'joyfull', 'joyful'], ['BAR', 3, 35, 'cheerfu', 'cheerful'],
  ['MAT', 8, 6, 'grieviously', 'grievously'], ['2KI', 14, 28, 'velour', 'valour'], ['2CO', 7, 1, 'sactification', 'sanctification'],
  ['2CO', 10, 5, 'exhalteth', 'exalteth'], ['1TH', 2, 14, 'coutrymen', 'countrymen'], ['BAR', 1, 18, 'harkened', 'hearkened'],
];
const DRY = $.NSProcessInfo.processInfo.arguments.js.map(a => a.js).includes('dry');
const rd = p => ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(p, 4, null));
const tokens = s => s.match(/[A-Za-z’']+|[^A-Za-z’']+/g);
const isWord = t => /^[A-Za-z’']+$/.test(t);
const log = [];
const byBook = {};
for (const f of FIX) (byBook[f[0]] = byBook[f[0]] || []).push(f);
const files = ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError('data', null));
for (const f of files) { const m = f.match(/^book_(\w+)\.js$/); if (m) byBook[m[1]] = byBook[m[1]] || []; }
for (const [code, fixes] of Object.entries(byBook)) {
  const path = `data/book_${code}.js`, src = rd(path);
  const m = src.match(/^([\s\S]*?addBook\()([\s\S]*)(\);?\s*)$/);
  if (!m) throw new Error('unexpected format: ' + path);
  const book = JSON.parse(m[2]);
  let changed = 0, spaces = 0;
  for (const ch of book.chapters) for (const V of ch) V.l = V.l.map(t => typeof t === 'string' && /\s+[!?]/.test(t) ? (spaces++, t.replace(/\s+(?=[!?])/g, '')) : t);
  if (spaces) { changed++; log.push(`${code}: ${spaces} space${spaces > 1 ? 's' : ''} before ! or ? in the Vulgate`); }
  for (const [, c, v, from, to] of fixes) {
    const V = book.chapters[c - 1].find(x => x.v == v);
    const words = () => V.d.map((t, i) => [t, i]).filter(([t]) => Array.isArray(t));
    const fw = tokens(from).filter(isWord), seps = tokens(from);
    const W = words();
    let at = -1;
    for (let k = 0; k + fw.length <= W.length && at < 0; k++) if (fw.every((w, j) => W[k + j][0][0] === w)) at = k;
    if (at < 0) { if (!words().map(x => x[0][0]).join(' ').includes(tokens(to).filter(isWord).join(' '))) log.push(`not found: ${code} ${c}:${v} “${from}”`); continue; }
    const i0 = W[at][1], i1 = W[at + fw.length - 1][1];
    const old = V.d.slice(i0, i1 + 1);
    if (old.map(t => Array.isArray(t) ? t[0] : t).join('') !== seps.join('')) { log.push(`spacing differs: ${code} ${c}:${v} “${from}”`); continue; }
    // the new words: a word kept from the source (same text, in order) keeps its Vulgate link and its place in the links
    const oldW = old.filter(Array.isArray), nt = tokens(to);
    const keep = new Map(); let p = 0;
    const neu = nt.map(t => {
      if (!isWord(t)) return t;
      let q = p; while (q < oldW.length && oldW[q][0] !== t) q++;
      if (q < oldW.length) { keep.set(oldW[q], true); p = q + 1; return oldW[q]; }
      // a corrected spelling in the same place takes over that word's link
      const same = oldW.length === nt.filter(isWord).length ? oldW[nt.filter(isWord).indexOf(t)] : null;
      if (same && !keep.has(same)) { keep.set(same, true); same[0] = t; return same; }
      return [t, -1];
    });
    // renumber the Vulgate words' links to the Douay-Rheims words
    const before = words().map(x => x[0]);
    V.d.splice(i0, i1 - i0 + 1, ...neu);
    const after = words().map(x => x[0]);
    const idx = new Map();   // the same word objects, at their new places
    before.forEach((t, i) => { const j = after.indexOf(t); if (j >= 0) idx.set(i, j); });
    for (const t of V.l) if (Array.isArray(t) && t[4]) t[4] = t[4].map(k => idx.get(k)).filter(k => k !== undefined);
    changed++;
    log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
  }
  if (changed && !DRY) {
    const s = $.NSString.alloc.initWithUTF8String(m[1] + JSON.stringify(book) + m[3]);
    s.writeToFileAtomicallyEncodingError(path, true, 4, null);
  }
}
log.join('\n')
