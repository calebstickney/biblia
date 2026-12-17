// The grammar notes (app/grammar.js): every term points at a note, and every note's example is real. Its verse exists, the
// words quoted before the dash are in that verse, and one of them is parsed with the term the note explains. Exit status 1
// (an exception) when anything is wrong.
//   osascript -l JavaScript build/checks/grammar.js <repository dir>
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
// compare words without accents, breathings, vowel points and cantillation, and with Latin i/j, u/v alike
const bare = s => s.normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/j/g, 'i').replace(/v/g, 'u').replace(/[^\p{L}]/gu, '');
// notes whose example shows something other than one parsed word
const NO_PARSE = new Set(['h-parts', 'l-decl', 'l-conj', 'g-article', 'h-dom', 'h-waw', 'h-article']);
function run(argv) {
  const root = argv[0];
  const window = {};
  eval(read(`${root}/app/grammar.js`));
  const G = window.BibliaGrammar;
  const lex = parseData(read(`${root}/data/lexicon.js`)), lexOT = parseData(read(`${root}/data/lexicon_ot.js`));
  const books = {};
  const book = code => books[code] || (books[code] = parseData(read(`${root}/data/book_${code}.js`)));
  const issues = [];
  for (const [lang, terms] of Object.entries(G.terms)) for (const [t, k] of Object.entries(terms)) if (!G.notes[k]) issues.push(`term “${t}” (${lang}) has no note ${k}`);
  const reached = new Set(['h-parts'].concat(...Object.values(G.terms).map(o => Object.values(o))));   // h-parts: the ? after a Hebrew parsing with parts
  for (const k of Object.keys(G.notes)) if (!reached.has(k)) issues.push(`note ${k} cannot be opened: no term points to it`);
  for (const [k, [title, body, ref, example]] of Object.entries(G.notes)) {
    if (!title || !body || !ref || !example) { issues.push(`${k}: incomplete`); continue; }
    const [code, c, v] = ref.split('.');
    let V;
    try { V = book(code).chapters[c - 1].find(x => x.v == v); } catch (e) { }
    if (!V) { issues.push(`${k}: no verse ${ref}`); continue; }
    const ot = !lex.books.some(b => b[0] === code), L = ot ? lexOT : lex;
    const lang = k[0] === 'g' ? 'grc' : k[0] === 'h' ? 'heb' : 'lat';
    // the verse's words in that language, each with what its parsing says
    const words = lang === 'grc' ? V.g.map(g => [g[0], `${L.morph[g[2]] || ''}`])
      : lang === 'heb' ? (V.hb || []).map(h => [h[0], `${L.morph[h[2]] || ''}`])
      : V.l.filter(Array.isArray).map(w => { const f = L.latinForms[w[1]]; const p = f && f[1].length ? f[1][w[3] || 0] : null; return [w[0], p ? `${p.slice(1).join(' ')} ${(L.latinEntries[p[0]] || [])[1] || ''}` : '']; });
    const quoted = example.split(' — ')[0].split(/[\s…]+/).map(bare).filter(Boolean);
    const hits = words.filter(([w]) => quoted.includes(bare(w)));
    const missing = quoted.filter(q => !words.some(([w]) => bare(w) === q));
    if (missing.length) { issues.push(`${k}: ${ref} has no word ${missing.join(', ')}`); continue; }
    if (NO_PARSE.has(k)) continue;
    const terms = Object.entries(G.terms[lang]).filter(([, key]) => key === k).map(([t]) => t);
    const has = s => terms.some(t => new RegExp(`(^|[^a-z])${t.replace(/[.]/g, '\\.')}([^a-z]|$)`, 'i').test(s));
    if (!hits.some(([, p]) => has(p))) issues.push(`${k}: in ${ref} no quoted word is parsed “${terms.join('/')}” (${hits.map(([w, p]) => `${w}: ${p}`).join('; ')})`);
  }
  if (issues.length) throw new Error(`grammar notes: ${issues.length} problem(s):\n  ` + issues.join('\n  '));
  return `grammar notes: ${Object.keys(G.notes).length} notes, every example found in its verse`;
}
