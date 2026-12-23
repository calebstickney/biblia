// Data integrity of every book file: each verse's word links point at words that exist, and the links kept in both
// directions agree. Exit status 1 (an exception) when anything is wrong.
//   osascript -l JavaScript build/checks/data_integrity.js <data dir>
// Checked, per verse:
//   d[i][1]  Douay-Rheims word → Latin word: within the Latin words (or -1)
//   l[j][2]  Latin word → Greek (NT) / Hebrew (OT) word: within those words (or -1)
//   l[j][4]  each Latin word's list of Douay-Rheims words is exactly the Douay-Rheims words linked to it
//   ga       each original word's list of Latin words is exactly the Latin words linked to it (empty where the Latin
//            is printed with another verse: vp)
//   gh       Septuagint word → Hebrew word: one per Greek word, within the Hebrew words
//   e[k].g   BSB segment → original word: within range
// and per book: no verse number twice in a chapter, no global verse number (n) used twice, no verse without text in
// any column unless it is printed with the previous one (vp).
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
function run(argv) {
  const dir = argv[0];
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  if (names.length < 73) throw new Error(`data integrity: expected 73 book files, found ${names.length}`);
  const issues = {}; const add = (k, s) => { (issues[k] = issues[k] || []).push(s); };
  let verses = 0; const allN = new Map();
  for (const nm of names) {
    let B;
    try { B = parseData(read(dir + '/' + nm)); } catch (e) { add('file does not parse', nm + ': ' + e.message); continue; }
    const code = nm.slice(5, -3);
    if (!Array.isArray(B.chapters) || !B.chapters.length) { add('no chapters', code); continue; }
    B.chapters.forEach((ch, ci) => {
      const seen = new Set();
      if (!ch.length) add('empty chapter', `${code} ${ci + 1}`);
      ch.forEach(V => {
        verses++; const ref = `${code} ${ci + 1}:${V.v}`;
        if (seen.has(String(V.v))) add('duplicate verse', ref); seen.add(String(V.v));
        if (typeof V.n === 'number') { if (allN.has(V.n)) add('verse number n used twice', `${ref} and ${allN.get(V.n)}`); allN.set(V.n, ref); }
        const lw = (V.l || []).filter(Array.isArray), dw = (V.d || []).filter(Array.isArray), H = V.hb || V.g || [];
        if (!V.vp && !lw.length && !dw.length && !(V.g || []).length && !(V.hb || []).length && !(V.e || []).length) add('empty verse', ref);
        dw.forEach(w => { if (!(Number.isInteger(w[1]) && w[1] >= -1 && w[1] < lw.length)) add('Douay-Rheims → Latin out of range', `${ref} ${w[0]}→${w[1]}`); });
        lw.forEach((w, j) => {
          if (w[2] != null && !(Number.isInteger(w[2]) && w[2] >= -1 && w[2] < H.length)) add('Latin → original out of range', `${ref} ${w[0]}→${w[2]}`);
          const should = dw.map((x, i) => x[1] === j ? i : -1).filter(i => i >= 0).join(',');
          if ((w[4] || []).join(',') !== should) add('Latin word’s Douay-Rheims list disagrees', `${ref} ${w[0]}`);
        });
        if (V.ga) {
          if (V.ga.length !== H.length && !(V.ga.length === 0 && !lw.length)) add('ga length', `${ref} ${V.ga.length}/${H.length}`);
          V.ga.forEach((js, k) => js.forEach(j => { if (!lw[j] || lw[j][2] !== k) add('ga disagrees with the Latin links', `${ref} ${k}→${j}`); }));
          if (V.ga.length) lw.forEach((w, j) => { if (w[2] >= 0 && !(V.ga[w[2]] || []).includes(j)) add('Latin link missing from ga', `${ref} ${w[0]}`); });
        }
        if (V.gh) {
          if (V.gh.length !== (V.g || []).length) add('gh length', ref);
          V.gh.forEach((k, i) => { if (!(Number.isInteger(k) && k >= -1 && k < (V.hb || []).length)) add('Septuagint → Hebrew out of range', `${ref} ${i}→${k}`); });
        }
        if (V.lg) {
          if (V.lg.length % 2 || !V.lg.length) add('lg length', ref);
          if (!(V.hb || []).length) add('lg without Hebrew', ref);
          const seenL = new Set();
          for (let k = 0; k < V.lg.length; k += 2) {
            const j = V.lg[k], g = V.lg[k + 1];
            if (!lw[j] || !(V.g || [])[g] || seenL.has(j)) add('Latin → Septuagint out of range or twice', `${ref} ${j}→${g}`);
            else if (lw[j][2] >= 0 && (V.gh || []).includes(lw[j][2])) add('Latin → Septuagint where the Hebrew already leads there', `${ref} ${lw[j][0]}`);
            seenL.add(j);
          }
        }
        if (V.uq) Object.entries(V.uq).forEach(([k, xs]) => {
          const linked = { d: i => dw[i] && dw[i][1] >= 0, l: i => lw[i] && lw[i][2] >= 0, g: i => V.gh && V.gh[i] >= 0, x: i => (V.lg || []).some((x, q) => q % 2 === 0 && x === i) }[k];
          if (!linked || !xs.length || new Set(xs).size !== xs.length || !xs.every(linked)) add('uncertain mark on a word without a link', `${ref} ${k} ${xs}`);
        });
        (V.e || []).forEach(s => { if (s.g !== undefined && !(s.g >= 0 && s.g < H.length)) add('BSB segment out of range', `${ref} ${s.t}`); });
      });
    });
  }
  const out = Object.entries(issues).map(([k, v]) => `  ${k}: ${v.length} — ${v.slice(0, 5).join('; ')}`);
  if (out.length) throw new Error(`data integrity: ${names.length} books, ${verses} verses, problems:\n` + out.join('\n'));
  return `data integrity: ${names.length} books, ${verses} verses, all links consistent`;
}
