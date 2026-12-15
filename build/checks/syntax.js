// Every script the browser runs parses (a syntax error would stop the whole app), and the small data files parse as data.
//   osascript -l JavaScript build/checks/syntax.js <repository dir>
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
function run(argv) {
  const root = argv[0], bad = [];
  const scripts = ['app/app.js', 'app/mass.js', 'app/prayers.js', 'app/grammar.js', 'sw.js'];
  // the inline script in index.html too
  const html = read(root + '/index.html');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  for (const f of scripts) {
    const s = read(root + '/' + f);
    if (s === null || s === undefined) { bad.push(`${f}: missing`); continue; }
    try { new Function(s); } catch (e) { bad.push(`${f}: ${e.message}`); }
  }
  inline.forEach((s, i) => { try { new Function(s); } catch (e) { bad.push(`index.html inline script ${i + 1}: ${e.message}`); } });
  for (const f of ['data/lexicon.js', 'data/books_ot.js']) {
    const s = read(root + '/' + f);
    try { JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'))); } catch (e) { bad.push(`${f}: ${e.message}`); }
  }
  if (bad.length) throw new Error('syntax:\n  ' + bad.join('\n  '));
  return `syntax: ${scripts.length} scripts, ${inline.length} inline script(s) and the shell data files parse`;
}
