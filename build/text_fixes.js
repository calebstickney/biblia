/* Typing mistakes in the Douay-Rheims source (eBible engDRA), put right in data/book_*.js after the books are built and linked;
 * also the space the Vulgate source leaves before some ! and ? (“Heu !”), which most of it does not; and the mistakes of the
 * scanned Challoner notes and Catena Aurea (NOTE_FIX).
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
  ['MRK', 2, 18, 'disiples', 'disciples'], ['MRK', 9, 31, 'taught his disciple', 'taught his disciples'], ['MRK', 9, 44, 'Where there worm', 'Where their worm'], ['MRK', 14, 39, 'A going', 'And going'],
  ['MAT', 1, 10, 'Manesses', 'Manasses'], ['MAT', 7, 3, 'Any why', 'And why'], ['MAT', 9, 18, 'And he was', 'As he was'], ['MAT', 10, 36, 'And as a man’s', 'And a man’s'], ['MAT', 15, 22, 'grieviously', 'grievously'],
  ['MAT', 16, 1, 'Sadduccees', 'Sadducees'],
  ['LUK', 1, 11, 'alter', 'altar'], ['LUK', 3, 16, 'mightier that', 'mightier than'], ['LUK', 5, 37, 'old bottle', 'old bottles'], ['LUK', 7, 28, 'prophet that', 'prophet than'],
  ['LUK', 10, 18, 'lightening', 'lightning'], ['LUK', 11, 51, 'alter', 'altar'], ['LUK', 13, 7, 'Cut it done', 'Cut it down'], ['LUK', 16, 25, 'Lazareth', 'Lazarus'],
  ['LUK', 17, 24, 'lightening', 'lightning'], ['LUK', 18, 14, 'rather that', 'rather than'], ['LUK', 24, 28, 'drew night', 'drew nigh'],
  ['JHN', 4, 21, 'not in Jerusalem', 'nor in Jerusalem'], ['JHN', 9, 17, 'opened they eyes', 'opened thy eyes'], ['JHN', 10, 35, 'whom to word', 'whom the word'], ['JHN', 15, 6, 'and case him', 'and cast him'],
  ['JHN', 15, 6, 'and be burneth', 'and he burneth'], ['JHN', 15, 9, 'loved you', 'loved you. Abide in my love'], ['JHN', 19, 29, 'vinegar and hyssop', 'vinegar about hyssop'],
  ['ACT', 2, 26, 'and any tongue', 'and my tongue'], ['ACT', 8, 28, 'sitting in this chariot', 'sitting in his chariot'], ['ACT', 9, 11, 'called Stait', 'called Strait'],
  ['ACT', 10, 25, 'came to meet him, Cornelius came to meet him', 'came to meet him'], ['ACT', 18, 9, 'in the nights', 'in the night'], ['ACT', 21, 25, 'things strangles', 'things strangled'],
  ['ACT', 21, 37, 'May speak something', 'May I speak something'], ['ROM', 9, 8, 'children of God; buy they', 'children of God; but they'],
  ['1CO', 2, 10, 'by this Spirit', 'by his Spirit'], ['1CO', 3, 8, 'that watereth, ate one', 'that watereth, are one'], ['1CO', 3, 22, 'things to some', 'things to come'], ['1CO', 13, 12, 'I know I part', 'I know in part'],
  ['2CO', 7, 12, 'for his sake that I did', 'for his sake that did'],
  ['GAL', 5, 26, 'envying on another', 'envying one another'], ['EPH', 1, 12, 'hoped Christ', 'hoped in Christ'], ['EPH', 6, 12, 'principalities and power', 'principalities and powers'],
  ['PHP', 1, 20, 'wither', 'whether'], ['PHP', 3, 12, 'though I has', 'though I had'], ['COL', 4, 10, 'Barnabus', 'Barnabas'], ['HEB', 11, 38, 'caved', 'caves'],
  ['REV', 17, 2, 'whine', 'wine'],
];
// The same for the Vulgate: [book, chapter, verse, the source’s word, the right word]; the right word must stand elsewhere in the book, whose dictionary form it takes.
// (A rebuilt lexicon.js must be made after this: its Latin concordance counts these words.) 'name': a proper name with no dictionary entry, only its spelling is put right.
const LATIN_FIX = [['MAT', 25, 42, 'desistis', 'dedistis'], ['LUK', 3, 1, 'Galiææ', 'Galilææ'], ['LUK', 3, 27, 'Salatheil', 'Salathiel', 'name'], ['LUK', 8, 2, 'infirmatibus', 'infirmitatibus'],
  ['LUK', 8, 40, 'erunt', 'erant'], ['JHN', 10, 3, 'ovas', 'oves'],
  ['JHN', 6, 10, 'Discumberunt', 'Discubuerunt', [4377, 0]], ['JHN', 15, 4, 'fere', 'ferre', [11333, 0]], ['ACT', 2, 9, 'Mespotamiam', 'Mesopotamiam', 'name'],
  ['ROM', 13, 9, 'adultabis', 'adulterabis', [2778, 0]], ['ROM', 13, 7, 'tribulatum', 'tributum', [2618, 1]], ['2CO', 1, 24, 'vestæ', 'vestræ'],
  ['COL', 1, 24, 'passionem', 'passionum', [11836, 0]], ['1TH', 4, 11, 'opera', 'operam', [6160, 0]], ['1TI', 2, 9, 'margaritas', 'margaritis', [15504, 0]], ['2TI', 2, 2, 'erant', 'erunt', [1029, 0]],
  ['GEN', 33, 15, 'socri', 'socii', [17524, 0]]];
// And for the Greek: [book, chapter, verse, the source’s word, the right word, Strong’s number, form]. The Septuagint source has scanning mistakes; and a word it has only with a second accent (ὥρκισέ με), or
// spelt as in the printed editions (λήψομαι), had no number: there the two words are the same.
const GREEK_FIX = [['GEN', 43, 20, 'κατέβηεν', 'κατέβημεν', 2597, 'V-AIA-1P'],
  ['GEN', 5, 9, 'ἐννεήκοντα·', 'ἐννενήκοντα·', '', ''], ['GEN', 5, 10, 'ἑπτκόσια·', 'ἑπτακόσια·', 2035, 'Adj-ANP'], ['GEN', 11, 25, 'εἰκοσιπὲντε,', 'εἰκοσιπέντε,', '', ''], ['GEN', 13, 6, 'αὐτοὺδ', 'αὐτοὺς', 846, 'Adj-AMP'],
  ['GEN', 16, 2, 'ὑπήκουσελ', 'ὑπήκουσε', 5219, 'V-AIA-3S'], ['GEN', 16, 13, 'ἐτιδών', 'ἐπιδών', 1896, 'V-APA-NMS'], ['GEN', 18, 11, 'γυναικεια.', 'γυναικεῖα.', 1134, 'Adj-NNP'], ['GEN', 18, 21, 'ἐρχομενεην', 'ἐρχομένην', 2064, 'V-PPM-AFS'],
  ['GEN', 20, 5, 'ἀδφή', 'ἀδελφή', 79, 'N-NFS'], ['GEN', 21, 8, 'ἀπεκγαλακτίσθη', 'ἀπεγαλακτίσθη', '', ''], ['GEN', 22, 16, 'ἀγαπτοῦ', 'ἀγαπητοῦ', 27, 'N-GMS'], ['GEN', 24, 18, 'ἕων', 'ἕως', 2193, 'Conj'],
  ['GEN', 25, 7, 'ἑβδομηκονταπεντε', 'ἑβδομηκονταπέντε', '', ''], ['GEN', 29, 17, 'σφάδρα.', 'σφόδρα.', 4970, 'Adv'], ['GEN', 31, 23, 'ἑαντοῦ,', 'ἑαυτοῦ,', 1438, 'Adj-GNS'], ['GEN', 35, 8, 'τρόφος', 'τροφὸς', 5162, 'N-NFS'],
  ['GEN', 38, 13, 'ἀπηγγέλε', 'ἀπηγγέλη', 518, 'V-AIP-3S'], ['GEN', 39, 23, 'εὐώδο', 'εὐώδου', 2137, 'V-IIA-3S'], ['GEN', 41, 24, 'ἐξῆγηταῖς,', 'ἐξηγηταῖς,', '', ''], ['GEN', 43, 11, 'τερέινθον,', 'τερέβινθον,', '', ''],
  ['GEN', 46, 9, 'γἱοὶ', 'υἱοὶ', 5207, 'N-NMP'], ['GEN', 3, 11, 'ἀνήγγειλέ', 'ἀνήγγειλέ', 312, 'V-AIA-3S'], ['GEN', 3, 13, 'ἠπάτησέ', 'ἠπάτησέ', 538, 'V-AIA-3S'], ['GEN', 3, 24, 'στρεφομένην,', 'στρεφομένην,', 4762, 'V-PPM-AFS'],
  ['GEN', 4, 17, 'ἐπῳνόμασε', 'ἐπῳνόμασε', 2028, 'V-AIA-3S'], ['GEN', 6, 3, 'εἴκοσιν', 'εἴκοσιν', 1501, 'Adj-NNP'], ['GEN', 6, 7, 'ἐνεθυμήθην,', 'ἐνεθυμήθην,', 1760, 'V-AIP-1S'],
  ['GEN', 7, 17, 'ἐπῇρε', 'ἐπῇρε', 1869, 'V-AIA-3S'], ['GEN', 12, 12, 'ἴδωσί', 'ἴδωσί', 1492, 'V-ASA-3P'], ['GEN', 13, 11, 'ἀπῇρε', 'ἀπῇρε', 522, 'V-AIA-3S'], ['GEN', 14, 23, 'λήψομαι', 'λήψομαι', 2983, 'V-FIM-1S'],
  ['GEN', 14, 24, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['GEN', 16, 2, 'συνέκλεισέ', 'συνέκλεισέ', 4788, 'V-AIA-3S'], ['GEN', 18, 5, 'λήψομαι', 'λήψομαι', 2983, 'V-FIM-1S'],
  ['GEN', 20, 13, 'ἐξήγαγέ', 'ἐξήγαγέ', 1806, 'V-AIA-3S'], ['GEN', 24, 30, 'λελάληκέ', 'λελάληκέ', 2980, 'V-RIA-3S'], ['GEN', 24, 37, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S'], ['GEN', 25, 31, 'πρωτοτόκιά', 'πρωτοτόκιά', 4415, 'N-ANP'],
  ['GEN', 26, 29, 'ἐχρησάμεθά', 'ἐχρησάμεθά', 5530, 'V-AIM-1P'], ['GEN', 27, 29, 'προσκυνήσουσί', 'προσκυνήσουσί', 4352, 'V-FIA-3P'], ['GEN', 27, 36, 'πρωτοτόκιά', 'πρωτοτόκιά', 4415, 'N-ANP'], ['GEN', 30, 6, 'ἔκρινέ', 'ἔκρινέ', 2919, 'V-AIA-3S'],
  ['GEN', 30, 13, 'μακαριοῦσί', 'μακαριοῦσί', 3106, 'V-FIA-3P'], ['GEN', 30, 18, 'δέδωκέ', 'δέδωκέ', 1325, 'V-RIA-3S'], ['GEN', 31, 42, 'ἤλεγξέ', 'ἤλεγξέ', 1651, 'V-AIA-3S'], ['GEN', 32, 4, 'παρῴκησα,', 'παρῴκησα,', 3939, 'V-AIA-1S'],
  ['GEN', 34, 16, 'ληψόμεθα', 'ληψόμεθα', 2983, 'V-FIM-1P'], ['GEN', 34, 21, 'ληψόμεθα', 'ληψόμεθα', 2983, 'V-FIM-1P'], ['GEN', 35, 3, 'διέσωσέ', 'διέσωσέ', 1295, 'V-AIA-3S'], ['GEN', 41, 52, 'ηὔξησέ', 'ηὔξησέ', 837, 'V-AIA-3S'],
  ['GEN', 44, 27, 'ἔτεκέ', 'ἔτεκέ', 5088, 'V-AIA-3S'], ['GEN', 49, 8, 'προσκυνήσουσί', 'προσκυνήσουσί', 4352, 'V-FIA-3P'], ['GEN', 49, 25, 'ἐβοήθησέ', 'ἐβοήθησέ', 997, 'V-AIA-3S'], ['GEN', 50, 5, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S'],
  ['GEN', 50, 6, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S']];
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
    const W = words(), plain = s => ` ${tokens(s).filter(isWord).join(' ')} `;
    if (plain(to).includes(plain(from)) && ` ${W.map(x => x[0][0]).join(' ')} `.includes(plain(to))) continue; // a row that only adds words is already in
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
  for (const [, c, v, from, to, name] of LATIN_FIX.filter(x => x[0] === code)) {
    const t = book.chapters[c - 1].find(x => x.v == v).l.find(x => x[0] === from);
    if (!t) continue;
    if (Array.isArray(name)) { t[0] = to; t[1] = name[0]; t[3] = name[1]; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`); continue; } // [form, sense] of a word that stands in another book only
    if (name) { t[0] = to; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`); continue; }
    const same = book.chapters.flat().flatMap(x => x.l).find(x => x[0] === to);
    if (!same) { log.push(`not found: ${code} “${to}”`); continue; }
    t[0] = to; t[1] = same[1]; t[3] = same[3]; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
  }
  for (const [, c, v, from, to, strong, form] of GREEK_FIX.filter(x => x[0] === code)) {
    for (const t of book.chapters[c - 1].find(x => x.v == v).g.filter(x => x[0] === from && (from !== to || x[1] !== strong))) {
      t.splice(0, 3, to, strong, form); changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
    }
  }
  if (changed && !DRY) {
    const s = $.NSString.alloc.initWithUTF8String(m[1] + JSON.stringify(book) + m[3]);
    s.writeToFileAtomicallyEncodingError(path, true, 4, null);
  }
}

// ---- Challoner's notes and the Catena Aurea: mistakes of the scanned sources (exact text → corrected text)
const NOTE_FIX = {
  catena_MAT: [['tberefore', 'therefore'], ['straighway', 'straightway'], ['forerunnner', 'forerunner'], ['in the deaert', 'in the desert'],
    ['aid of the counsoler', 'aid of the Consoler'], ['Josias in intepreted', 'Josias is interpreted'], ['intepretation', 'interpretation'],
    ['any futher', 'any further'], ['moveover', 'moreover'], ['afficted with any sort disease', 'afflicted with any sort of disease'],
    ['sicknessess', 'sicknesses'], ['earthlinees', 'earthliness'], ['swellinga', 'swellings'], ['The Lord herefore', 'The Lord therefore'],
    ['h aug htily', 'haughtily'], ['h aug htiness', 'haughtiness'], ['sequitur hune Graece', 'sequitur hunc Graece'], ['the boundry', 'the boundary'],
    ['He had a deamon', 'He had a demon'], ['“alabastruin”', '“alabastrum”'], ['and illuminatia', 'and illuminatio'], ['a per noctation', 'a pernoctation'],
    ['“ Greg orius', '“Gregorius'], ['C leo bius', 'Cleobius'], ['Pseudo-Athan asius', 'Pseudo-Athanasius'], ['C leo patra', 'Cleopatra'],
    ['there- fore', 'therefore'], ['thirty- fold', 'thirty-fold'], ['merchant- man', 'merchantman'], ['head- money', 'head-money'],
    ['out- skirts', 'outskirts'], ['self- satisfied', 'self-satisfied'], ['for all,as He', 'for all, as He']],
  catena_LUK: [['were siners', 'were sinners'], ['Lord as gluttonness', 'Lord as gluttonous'], ['mattershe', 'matters he'],
    ['fitted to rereceive', 'fitted to receive'], ['the probitor', 'the prohibitor'], ['not only for- him', 'not only for him'],
    ['Chief Shepherd,as', 'Chief Shepherd, as'], ['comes;it', 'comes it']],
  catena_MRK: [['righteouness', 'righteousness'], ['superflous', 'superfluous'], ['trangressing', 'transgressing'], ['neccesity', 'necessity'],
    ['de eura, past.', 'de cura past.'], ['Chrys ologum', 'Chrysologum'], ['(gererat)', '(generat)'], ['dilueulo', 'diluculo'],
    ['osculaius', 'osculatus'], ['spikenard very ;', 'spikenard very precious;'], ['of the the earth', 'of the earth']],
  catena_JHN: [['beginning of of miracles', 'beginning of miracles']],
  notes_PSA: [['auribul', 'auribus'], ['staylographia', 'stelographia']], notes_MAL: [['partiarchs', 'patriarchs']],
  notes_JDG: [['valient', 'valiant'], ['accomodated', 'accommodated']], notes_1JN: [['recomended', 'recommended']],
  notes_JHN: [['comdemnation', 'condemnation'], ['sacarament', 'sacrament'], ['profitedus', 'profited us']],
  notes_ROM: [['ressurection', 'resurrection']], notes_REV: [['be inposed on', 'be imposed on']], notes_ZEC: [['seige', 'siege']],
  notes_GEN: [['... xtremos', '... extremos']],
};
for (const [key, fixes] of Object.entries(NOTE_FIX)) {
  const path = `data/${key}.js`;
  let s = rd(path), n = 0;
  for (const [from, to] of fixes) {
    const k = s.split(from).length - 1;
    if (k) { s = s.split(from).join(to); n += k; log.push(`${key}: “${from}” → “${to}”${k > 1 ? ` (${k}×)` : ''}`); }
    else if (!s.includes(to)) log.push(`not found: ${key} “${from}”`);
  }
  // a space left before punctuation by the scan: “Pharisees !”, “expresses , in”
  s = s.replace(/(\w) ([!?,;:])(?=[\s"”])/g, (m, a, b) => (n++, a + b));
  if (n && !DRY) $.NSString.alloc.initWithUTF8String(s).writeToFileAtomicallyEncodingError(path, true, 4, null);
}
log.join('\n')
