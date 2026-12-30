// The offline copy (sw.js) agrees with the app and the files on disk.
//   osascript -l JavaScript build/checks/offline.js <repository dir>
// - every file in the service worker's SHELL list exists;
// - every file named in DATA_REFRESH exists, and the refresh ids are unique;
// - DATA_CACHE is the same name in sw.js and app/app.js (they must change together);
// - every data file the app saves for offline use (books, notes, Catena, tables, lectionary) exists.
// - the message by which sw.js tells an open page that saved files were replaced is one app.js answers;
// - the fonts app.js saves are those style.css uses, they exist, and nothing is loaded from another site's font service.
// Whether a release that changes files also bumps SHELL_CACHE / adds a DATA_REFRESH entry is checked by build/check.sh,
// which knows what changed since the last push.
ObjC.import('Foundation');
const read = p => { const s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); return s.isNil() ? null : s.js; };
const exists = p => $.NSFileManager.defaultManager.fileExistsAtPath(p);
function run(argv) {
  const root = argv[0], bad = [];
  const sw = read(root + '/sw.js');
  const stub = { addEventListener() { }, registration: { scope: 'https://example.org/' } };
  const C = new Function('self', 'caches', 'location', sw + '\n;return { SHELL_CACHE, DATA_CACHE, FONT_CACHE, SHELL, DATA_REFRESH };')(stub, {}, { origin: '' });
  for (const f of C.SHELL) if (f !== './' && !exists(root + '/' + f)) bad.push(`sw.js SHELL lists a missing file: ${f}`);
  const ids = new Set();
  for (const r of C.DATA_REFRESH) {
    if (ids.has(r.id)) bad.push(`sw.js DATA_REFRESH id used twice: ${r.id}`); ids.add(r.id);
    for (const f of r.files || []) if (!exists(root + '/' + f)) bad.push(`sw.js DATA_REFRESH ${r.id} lists a missing file: ${f}`);
  }
  const app = read(root + '/app/app.js');
  const m = app.match(/const DATA_CACHE = '([^']+)'/);
  if (!m) bad.push('app/app.js: DATA_CACHE not found');
  else if (m[1] !== C.DATA_CACHE) bad.push(`DATA_CACHE differs: sw.js ${C.DATA_CACHE}, app/app.js ${m[1]} (they must match)`);
  if (!app.includes(`FONT_CACHE = '${C.FONT_CACHE}'`)) bad.push(`FONT_CACHE differs: sw.js has ${C.FONT_CACHE} (they must match)`);
  const books = ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError(root + '/data', null)).filter(n => /^book_.*\.js$/.test(n)).map(n => n.slice(5, -3));
  const want = ['paradigms', 'lectionary', 'lexicon_ot', 'paradigms_ot', ...['MAT', 'MRK', 'LUK', 'JHN'].map(c => 'catena_' + c), ...books.map(b => 'notes_' + b)];
  for (const k of want) if (!exists(`${root}/data/${k}.js`)) bad.push(`data file the offline copy needs is missing: data/${k}.js`);
  const css = read(root + '/app/style.css'), used = [...css.matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)].map(x => x[1]).sort();
  const saved = ((app.match(/const FONT_FILES = '([^']+)'/) || [])[1] || '').split(' ').map(f => `fonts/${f}.woff2`).sort();
  if (!used.length || used.join() !== saved.join()) bad.push('the fonts in app/style.css and FONT_FILES in app/app.js differ');
  for (const f of used) if (!exists(`${root}/${f}`)) bad.push(`font file is missing: ${f}`);
  if (/fonts\.(googleapis|gstatic)\.com/.test(read(root + '/index.html') + css)) bad.push('a font is loaded from Google');
  if (!sw.includes("postMessage('data-refreshed')") || !app.includes("e.data !== 'data-refreshed'")) bad.push('sw.js and app.js no longer agree on the message data-refreshed: the first page after an update would show the old texts');
  if (bad.length) throw new Error('offline copy:\n  ' + bad.join('\n  '));
  return `offline copy: ${C.SHELL.length} app files, ${C.DATA_REFRESH.length} data refreshes, ${books.length} books with notes; caches ${C.SHELL_CACHE} / ${C.DATA_CACHE}`;
}
