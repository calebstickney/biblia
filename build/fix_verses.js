// Put the Vulgate back in the right verses where its source divides verses differently from the Douay-Rheims.
//
// The Latin source (eBible latVUC) numbers a few passages differently from the Douay-Rheims; the build matched them by number,
// so the Latin runs one verse early or late there (found by a scan for Douay-Rheims verses that match a neighbouring verse's
// Latin better than their own). Each fix below lists, for consecutive verses starting at "from", the Latin each verse should
// hold, by the verse that holds it now: "13" (that verse's Latin), "18<⁽" / "18>⁽" (before / after the "⁽n⁾" mark in it),
// "3<At" / "3>At" (before / from the word "At"; "non#2" its second occurrence), "5+6" (the two joined), "" (none; the verse is
// part of the previous one). Run it once, on freshly built data.
// The links of the changed verses are cleared; relink them with align_links.js (dra and lat) given the verse list written here.
//   osascript -l JavaScript build/fix_verses.js <in dir> <out dir> <verse list out.json>
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
const FIXES = [
  // the Latin runs one verse late: the first verse was left empty, the last holds two Latin verses
  { book: '1TH', ch: 4, from: 12, units: ['13', '14', '15', '16', '17', '18<⁽', '18>⁽'] },
  { book: '2TH', ch: 2, from: 11, units: ['12', '13', '14', '15', '16', '17<⁽', '17>⁽'] },
  // the Latin divides one Douay-Rheims verse in two (Judith 4:5, Sirach 29:16), and so runs one verse late after it
  { book: 'JDT', ch: 4, from: 5, units: ['5+6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', ''] },
  { book: 'SIR', ch: 29, from: 16, units: ['16+17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', ''] },
  // the Latin puts two Douay-Rheims verses into one (Tobit 7:3–4) and divides another (7:7)
  { book: 'TOB', ch: 7, from: 3, units: ['3<At', '3>At', '4', '5', '6+7', '8'] },
  // the Latin holds 45:23 and 45:24 in one verse, and so its 45:25 sits at 45:24
  { book: 'ISA', ch: 45, from: 23, units: ['23<⁽', '23>⁽', '24'] },
  // the Latin holds the next verse's text at the end of a verse, and the next verse is left empty
  { book: '2CO', ch: 1, from: 23, units: ['23<non#2', '23>non#2'] },
  { book: 'JHN', ch: 11, from: 56, units: ['56<Dederant', '56>Dederant'] },
  { book: 'GEN', ch: 5, from: 31, units: ['31<Noë', '31>Noë'] },
  { book: 'PSA', ch: 16, from: 10, units: ['10<Notas', '10>Notas'] },
  { book: 'PSA', ch: 126, from: 5, units: ['5<Venientes', '5>Venientes'] },
  // divided differently: Acts 8:7 holds the healings of 8:8, whose "great joy" opens 8:9; Psalm 39:10 begins with the Latin of 39:11
  { book: 'ACT', ch: 8, from: 7, units: ['7<Multi#2', '7>Multi#2', '8+9'] },
  { book: 'PSA', ch: 39, from: 10, units: ['10+11<propter', '11>propter'] },
];
const trim = a => { let i = 0, j = a.length; while (i < j && !Array.isArray(a[i]) && !/[\p{L}\[]/u.test(a[i])) i++; while (j > i && !Array.isArray(a[j - 1]) && !/[\p{L}\]]/u.test(a[j - 1])) j--; return a.slice(i, j).concat(j < a.length && !Array.isArray(a[j]) && /[.;:!?]/.test(a[j]) ? [a[j].trim()] : []); };
function run(argv) {
  const [dir, outDir, listFile] = argv;
  const keys = [], log = [];
  const byBook = {};
  for (const f of FIXES) (byBook[f.book] = byBook[f.book] || []).push(f);
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  for (const n of names) {
    const code = n.slice(5, -3), orig = read(dir + '/' + n);
    if (!byBook[code]) { if (outDir !== dir) write(outDir + '/' + n, orig); continue; }
    const B = parseData(orig);
    for (const f of byBook[code]) {
      const ch = B.chapters[f.ch - 1], at = v => ch.find(V => V.v == v);
      const piece = spec => {
        if (spec === '') return [];
        if (spec.includes('+')) return spec.split('+').flatMap((s, k) => (k ? [' '] : []).concat(piece(s)));
        const m = spec.match(/^(\d+)(?:([<>])(.+))?$/); const l = (at(m[1]).l || []).slice();
        if (!m[2]) return trim(l);
        const [word, nth] = m[3].split('#'); let seen = 0;
        let cut = word === '⁽' ? l.findIndex(x => typeof x === 'string' && x.includes('⁽')) : l.findIndex(x => Array.isArray(x) && x[0] === word && ++seen === (+nth || 1));
        if (cut < 0) throw new Error(`${code} ${f.ch}:${m[1]}: no "${m[3]}"`);
        return trim(m[2] === '<' ? l.slice(0, cut) : l.slice(word === '⁽' ? cut + 1 : cut));
      };
      const newL = f.units.map(piece);   // all pieces first, from the verses as they are
      newL.forEach((l, k) => {
        const V = at(f.from + k);
        const before = (V.l || []).filter(Array.isArray).map(w => w[0]).join(' ');
        V.l = l.map(x => Array.isArray(x) ? [x[0], x[1], -1, x[3], []] : x);
        if (!l.length) V.vp = 1;
        if (V.d) V.d.forEach(x => { if (Array.isArray(x)) x[1] = -1; });
        if (V.ga) V.ga = V.ga.map(() => []);
        keys.push(`${code} ${f.ch}:${V.v}`);
        log.push(`${code} ${f.ch}:${V.v}  ${V.l.filter(Array.isArray).map(w => w[0]).join(' ').slice(0, 70)}   | DR: ${(V.d || []).filter(Array.isArray).map(w => w[0]).join(' ').slice(0, 60)}`);
      });
    }
    write(outDir + '/' + n, orig.slice(0, orig.indexOf('(') + 1) + JSON.stringify(B) + orig.slice(orig.lastIndexOf(')')));
  }
  write(listFile, JSON.stringify(keys));
  return log.join('\n');
}
