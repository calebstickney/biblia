// Every citation in the Lectionary (data/lectionary.js) is found in this edition, through the same code the app uses
// (BibliaMass.parse in app/mass.js, then nabVerse and massPassage in app/app.js). Exit status 1 (an exception) when a
// citation cannot be read, names an unknown book, loses a span, or gives a responsorial psalm far fewer verses than it asks for.
//   osascript -l JavaScript build/checks/readings.js <repository dir>
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
function run(argv) {
  const root = argv[0];
  const lect = parseData(read(`${root}/data/lectionary.js`));
  const window = {};
  eval(read(`${root}/app/mass.js`));
  const M = window.BibliaMass;
  const D = { books: {} };
  for (const f of ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError(`${root}/data`, null)))
    if (/^book_\w+\.js$/.test(f)) { const b = parseData(read(`${root}/data/${f}`)); D.books[b.code] = b; }
  const app = read(`${root}/app/app.js`), a = app.indexOf('  const NAB_BOOK'), z = app.indexOf('  const READING_NAME');
  if (a < 0 || z < a) throw new Error('readings: could not find the Mass reading code in app/app.js');
  const lib = new Function('D', 'refName', app.slice(a, z) + '\nreturn { NAB_BOOK, nabVerse, massPassage };')(D, code => code);
  const issues = [];
  let n = 0;
  for (const [num, rs] of Object.entries(lect.E)) for (const [type, c] of rs) {
    for (const cit of typeof c === 'string' ? [c] : Object.values(c)) for (const alt of M.parse(cit)) {
      n++;
      if (!alt) { issues.push(`${num} ${type} cannot be read: ${cit}`); continue; }
      const code = lib.NAB_BOOK[alt.book];
      if (!code) { issues.push(`${num} ${type} unknown book “${alt.book}”: ${cit}`); continue; }
      const b = D.books[code];
      const lost = alt.spans.filter(([c1, v1, c2, v2]) => !lib.nabVerse(b, c1, v1, false) || !lib.nabVerse(b, c2, v2, true));
      const P = lib.massPassage(alt);
      if (!P) { issues.push(`${num} ${type} not found: ${cit}`); continue; }
      if (lost.length) { issues.push(`${num} ${type} part not found (${lost.map(s => s.join('.')).join(', ')}): ${cit}`); continue; }
      if (code === 'PSA' && alt.spans.every(s => s[0] === s[2])) {
        const want = new Set(); for (const [c1, v1, , v2] of alt.spans) for (let v = v1; v <= v2; v++) want.add(`${c1}.${v}`);
        if (P.verses.length < want.size - 1) issues.push(`${num} psalm gives ${P.verses.length} verses for ${want.size}: ${cit} → ${P.ref}`);
      }
    }
  }
  if (issues.length) throw new Error(`readings: ${issues.length} of ${n} citations have problems:\n  ` + issues.slice(0, 20).join('\n  '));
  return `readings: all ${n} Lectionary citations found in this edition`;
}
