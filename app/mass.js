/* Mass readings: which Mass is celebrated on a given day, and its Lectionary readings.
 * The calendar is the General Roman Calendar with the proper calendar of the United States (Epiphany, Ascension and
 * Corpus Christi on Sundays), as the USCCB publishes it. The readings (citations only) come from data/lectionary.js:
 *   E: Lectionary number => [[type, citation], ...], a citation being a string or one per cycle {A,B,C} / {I,II}
 *   S: "MM-DD" => [title, rank S|F|M, Lectionary number of the proper readings or 0]
 * Pure functions, no page access: BibliaMass.day(date, L) and BibliaMass.parse(citation). */
(function () {
  const DAY = 86400000;
  const U = (y, m, d) => Date.UTC(y, m - 1, d);
  const parts = t => { const d = new Date(t); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  const dow = t => new Date(t).getUTCDay();
  const mmdd = t => { const [, m, d] = parts(t); return String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); };
  function easter(y) {   // the Gregorian computus
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      n = h + l - 7 * m + 114;
    return U(y, Math.floor(n / 31), (n % 31) + 1);
  }
  const sundayOnOrAfter = t => { while (dow(t) !== 0) t += DAY; return t; };
  const advent1 = y => sundayOnOrAfter(U(y, 11, 27));
  const epiphany = y => sundayOnOrAfter(U(y, 1, 2));                       // USA: the Sunday from January 2 to 8
  const baptism = y => { const e = epiphany(y); return parts(e)[2] >= 7 ? e + DAY : e + 7 * DAY; };   // Monday after, if Epiphany is the 7th or 8th

  const ORD = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth',
    'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth', 'Twentieth'];
  const ordinal = k => k <= 20 ? ORD[k] : k === 30 ? 'Thirtieth' : (k > 30 ? 'Thirty-' : 'Twenty-') + ORD[k % 10].toLowerCase();
  const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // Precedence (Universal Norms on the Liturgical Year, no. 59), lower is higher:
  // 1 Triduum · 2 Christmas, Epiphany, Ascension, Pentecost; Sundays of Advent, Lent, Easter; Ash Wednesday; Holy Week; Easter Octave
  // 3 solemnities · 5 feasts of the Lord · 6 Sundays of Christmas and Ordinary Time · 7 feasts · 9 weekdays Dec 17-24, the
  // Christmas Octave and Lent · 10 obligatory memorials · 13 other weekdays
  function temporal(t) {
    const [y, m, d] = parts(t), w = dow(t);
    const E = easter(y), A1 = advent1(y), X = U(y, 12, 25);
    const ly = t >= A1 ? y + 1 : y;
    const ci = (ly - 1) % 3, cyc = 'ABC'[ci], wc = ly % 2 ? 'I' : 'II';
    const T = (n, title, rank, season, extra) => Object.assign({ masses: n == null ? [] : Array.isArray(n) ? n : [{ label: '', n: String(n) }], title, rank, season, cyc, wc, ly }, extra);
    // Advent
    if (t >= A1 && t < X) {
      const k = Math.floor((t - A1) / (7 * DAY)) + 1;
      if (w === 0) return T(1 + 3 * (k - 1) + ci, `${ORD[k]} Sunday of Advent`, 2, 'Advent');
      if (m === 12 && d >= 17) return T(193 + d - 17, `${DAYN[w]} of the ${ORD[k]} Week of Advent (December ${d})`, 9, 'Advent');
      return T(175 + 6 * (k - 1) + w - 1, `${DAYN[w]} of the ${ORD[k]} Week of Advent`, 13, 'Advent');
    }
    // Christmas
    if (t >= X) {
      if (d === 25) return T([{ label: 'Vigil', n: '13' }, { label: 'Night', n: '14' }, { label: 'Dawn', n: '15' }, { label: 'Day', n: '16' }], 'The Nativity of the Lord (Christmas)', 2, 'Christmas');
      const hf = dow(X) === 0 ? U(y, 12, 30) : sundayOnOrAfter(X + DAY);
      if (t === hf) return T(17, 'The Holy Family of Jesus, Mary and Joseph', 5, 'Christmas');
      const octave = ['', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'][d - 25];
      return T(d >= 29 ? 202 + d - 29 : null, `${octave} Day within the Octave of the Nativity of the Lord`, 9, 'Christmas');
    }
    const epi = epiphany(y), bap = baptism(y);
    if (t <= bap) {
      if (m === 1 && d === 1) return T(18, 'Mary, the Holy Mother of God', 3, 'Christmas');
      if (t === epi) return T(20, 'The Epiphany of the Lord', 2, 'Christmas');
      if (t === bap) return T(21, 'The Baptism of the Lord', 5, 'Christmas');
      if (t < epi) return T(205 + d - 2, `Christmas Weekday (January ${d})`, 13, 'Christmas');
      return T(212 + w - 1, `${DAYN[w]} after Epiphany`, 13, 'Christmas');
    }
    const AW = E - 46 * DAY, P = E + 49 * DAY;
    // Ordinary Time before Lent
    if (t < AW) {
      const base = dow(bap) === 0 ? bap : epi;
      const k = Math.floor((t - base) / (7 * DAY)) + 1;
      if (w === 0) return T(64 + 3 * (k - 2) + ci, `${ordinal(k)} Sunday in Ordinary Time`, 6, 'Ordinary Time', { week: k });
      return T(305 + 6 * (k - 1) + w - 1, `${DAYN[w]} of the ${ordinal(k)} Week in Ordinary Time`, 13, 'Ordinary Time', { week: k, weekday: true });
    }
    // Lent and Holy Week
    if (t < E) {
      if (t === AW) return T(219, 'Ash Wednesday', 2, 'Lent');
      if (t < AW + 4 * DAY) return T(220 + (t - AW) / DAY - 1, `${DAYN[w]} after Ash Wednesday`, 9, 'Lent');
      if (t >= E - 7 * DAY) {
        if (w === 0) return T([{ label: 'At the Procession with Palms', n: '37' }, { label: 'At the Mass', n: '38' }], 'Palm Sunday of the Passion of the Lord', 2, 'Lent');
        if (w <= 3) return T(257 + w - 1, `${DAYN[w]} of Holy Week`, 2, 'Lent');
        if (w === 4) return T([{ label: 'Chrism Mass', n: '260' }, { label: 'Evening Mass of the Lord’s Supper', n: '39' }], 'Thursday of Holy Week (Holy Thursday)', 1, 'Triduum');
        if (w === 5) return T(40, 'Friday of the Passion of the Lord (Good Friday)', 1, 'Triduum');
        return T([{ label: 'The Easter Vigil in the Holy Night', n: '41' }], 'Holy Saturday', 1, 'Triduum');
      }
      const k = Math.floor((t - (AW + 4 * DAY)) / (7 * DAY)) + 1;
      if (w === 0) return T(22 + 3 * (k - 1) + ci, `${ORD[k]} Sunday of Lent`, 2, 'Lent');
      return T((k === 1 ? 224 : 230 + 7 * (k - 2)) + w - 1, `${DAYN[w]} of the ${ORD[k]} Week of Lent`, 9, 'Lent');
    }
    // Easter
    if (t <= P) {
      if (t === E) return T(42, 'Easter Sunday of the Resurrection of the Lord', 1, 'Easter');
      if (t === P) return T([{ label: 'Vigil', n: '62' }, { label: 'Mass during the Day', n: '63' }], 'Pentecost Sunday', 2, 'Easter');
      if (t < E + 7 * DAY) return T(261 + w - 1, `${DAYN[w]} within the Octave of Easter`, 2, 'Easter');
      const k = Math.floor((t - E) / (7 * DAY)) + 1;
      if (w === 0) {
        if (k === 7) return T(58, 'The Ascension of the Lord', 2, 'Easter');   // USA (most provinces): on the Seventh Sunday of Easter
        return T(43 + 3 * (k - 2) + ci, k === 2 ? 'Second Sunday of Easter (Sunday of Divine Mercy)' : `${ORD[k]} Sunday of Easter`, 2, 'Easter');
      }
      return T(267 + 6 * (k - 2) + w - 1, `${DAYN[w]} of the ${ORD[k]} Week of Easter`, 13, 'Easter');
    }
    // Ordinary Time after Pentecost: weeks counted back from Christ the King (week 34)
    const CK = A1 - 7 * DAY;
    const k = 34 - Math.round((CK - (t - w * DAY)) / (7 * DAY));
    const ot = { week: k };
    if (t === P + 7 * DAY) return T(164 + ci, 'The Most Holy Trinity', 3, 'Ordinary Time', ot);
    if (t === P + 14 * DAY) return T(167 + ci, 'The Most Holy Body and Blood of Christ (Corpus Christi)', 3, 'Ordinary Time', ot);
    if (t === P + 19 * DAY) return T(170 + ci, 'The Most Sacred Heart of Jesus', 3, 'Ordinary Time', ot);
    if (t === CK) return T(160 + ci, 'Our Lord Jesus Christ, King of the Universe', 3, 'Ordinary Time', ot);
    if (w === 0) return T(64 + 3 * (k - 2) + ci, `${ordinal(k)} Sunday in Ordinary Time`, 6, 'Ordinary Time', ot);
    const wk = T(305 + 6 * (k - 1) + w - 1, `${DAYN[w]} of the ${ordinal(k)} Week in Ordinary Time`, 13, 'Ordinary Time', { ...ot, weekday: true });
    // two memorials that move with Pentecost
    if (t === P + DAY) wk.memorial = { title: 'The Blessed Virgin Mary, Mother of the Church', n: '572A' };
    if (t === P + 20 * DAY) wk.memorial = { title: 'The Immaculate Heart of the Blessed Virgin Mary', n: '573' };
    return wk;
  }

  const LORD = { '02-02': 1, '08-06': 1, '09-14': 1, '11-09': 1 };            // feasts of the Lord (and the Lateran) displace Sundays
  const VIGIL = { 586: '587', 590: '591', 621: '622' };                        // solemnities with a Vigil Mass and a Mass during the Day
  const RANK = { S: 3, F: 7, M: 10 };
  // the fixed-date celebration of a day, with the transfers of solemnities that fall on days of higher rank
  function sanctoral(t, L) {
    const [y] = parts(t), E = easter(y);
    const fixed = md => {
      if (md === '11-02') return { title: 'The Commemoration of All the Faithful Departed (All Souls’ Day)', rank: 3, n: '668' };
      const s = L.S[md];
      if (!s) return null;
      return { title: s[0], rank: s[1] === 'F' && LORD[md] ? 5 : RANK[s[1]], n: s[2] ? String(s[2]) : null, solemnity: s[1] === 'S' };
    };
    // where each solemnity that can be impeded lands this year
    const placed = md => {
      const [mm, dd] = md.split('-').map(Number);
      let at = U(y, mm, dd);
      const tp = temporal(at);
      if (md === '03-25' && at >= E - 7 * DAY && at <= E + 7 * DAY) return E + 8 * DAY;   // Holy Week or the Easter Octave: Monday after the Octave
      if (md === '03-19' && at >= E - 7 * DAY && at < E) return E - 8 * DAY;               // Holy Week: the Saturday before Palm Sunday
      if (md === '06-24' && tp.rank === 3) return at - DAY;                                // the Sacred Heart: the day before
      if (tp.rank <= 2) { do { at += DAY; } while (temporal(at).rank <= 2); }              // a Sunday of Advent or Lent: the next day
      return at;
    };
    const md = mmdd(t);
    for (const s of ['03-19', '03-25', '12-08', '06-24']) {
      const at = placed(s);
      if (at === t && s !== md) return fixed(s);                // transferred here
      if (s === md && at !== t) return null;                    // transferred away
    }
    return fixed(md);
  }

  // The celebration of a day and its Masses: [{label, readings: [[type, citation, Lectionary number], ...]}]
  function day(date, L) {
    const t = typeof date === 'number' ? date : U(...date.split('-').map(Number));
    const tp = temporal(t), sc = sanctoral(t, L);
    let title = tp.title, rank = tp.rank, masses = tp.masses, over = null, alsoTitle = '';
    if (sc && sc.rank < tp.rank && !(sc.rank === 10 && tp.memorial && tp.memorial.n === '572A')) {
      title = sc.title; rank = sc.rank;
      if (sc.n && sc.rank <= 7) masses = VIGIL[sc.n] ? [{ label: 'Vigil', n: sc.n }, { label: 'Mass during the Day', n: VIGIL[sc.n] }] : [{ label: '', n: sc.n }];
      else if (sc.n) over = sc.n;                                // a memorial with some proper readings, the rest from the weekday
      alsoTitle = tp.title;
    } else if (tp.memorial && !(sc && (sc.rank < 10 || (sc.rank === 10 && tp.memorial.n === '573')))) {   // Mother of the Church outranks other memorials; the Immaculate Heart yields to them
      title = tp.memorial.title; rank = 10; over = tp.memorial.n; alsoTitle = tp.title;
    }
    const pick = v => v == null ? null : typeof v === 'string' ? v : (v[tp.cyc] ?? v[tp.wc] ?? null);
    const read = n => (L.E[n] || []).map(([type, c]) => [type, pick(c), n]).filter(r => r[1]);
    const out = masses.map(ms => {
      let r = read(ms.n);
      if (over && L.E[over]) {
        const o = read(over), types = new Set(o.map(x => x[0]));
        // the memorial's own first reading brings its own psalm
        if (types.has('1')) types.add('P');
        r = r.filter(x => !types.has(x[0])).concat(o);
        const ORDR = { PG: 0, 1: 1, P: 2, 2: 3, E: 11, G: 12 };
        r.sort((a, b) => (ORDR[a[0]] ?? 4) - (ORDR[b[0]] ?? 4));
      }
      return { label: ms.label, readings: r };
    });
    const [yy, mo, dd] = parts(t);
    return { date: `${yy}-${String(mo).padStart(2, '0')}-${String(dd).padStart(2, '0')}`, long: `${DAYN[dow(t)]}, ${MONTHS[mo - 1]} ${dd}, ${yy}`,
      title, rank, also: alsoTitle !== title ? alsoTitle : '', season: tp.season, cycle: tp.cyc, weekdayCycle: tp.wc, masses: out,
      numbers: [...new Set(out.flatMap(x => x.readings.map(r => r[2])))] };
  }

  // ---- citations: "Is 30:19-21, 23-26", "Mt 9:35—10:1, 5a, 6-8", "Heb 4:14-16; 5:7-9", "Est C:12, 14-16", "Phlm 9-10"
  // => {book (NAB abbreviation), spans: [[c1, v1, c2, v2]], partial} for each alternative ("or")
  const ONE_CHAPTER = new Set(['Phlm', 'Jude', 'Ob', '2 Jn', '3 Jn']);
  function parse(cit) {
    return cit.split(/\s+or\s+/).map(alt => {
      const m = alt.match(/^((?:[123] )?[A-Z][a-z]+)\s+(.*)$/);
      if (!m) return null;
      const book = m[1];
      let rest = m[2].replace(/\s*\[[^\]]*\]/g, '').replace(/\s+and\s+|\s*&\s*/g, ', ').replace(/:\s+/g, ':').replace(/\.\s*$/, '');
      while (/(\d+)-\d+-(\d+)/.test(rest)) rest = rest.replace(/(\d+)-\d+-(\d+)/, '$1-$2');   // "9-10-11-12" (a typo in the sources)
      const spans = []; let ch = ONE_CHAPTER.has(book) ? '1' : null, partial = /\d[a-zA-G]/.test(rest);
      rest = rest.replace(/(\d)[a-zA-G]+/g, '$1');
      for (const grp of rest.split(/\s*;\s*/)) {
        for (let item of grp.split(/\s*,\s*/)) {
          item = item.trim(); if (!item) continue;
          let mm;
          if ((mm = item.match(/^([A-F\d]+):(\d+)(?:\s*[-—]\s*(?:([A-F\d]+):)?(\d+))?$/))) {
            ch = mm[1];
            spans.push([ch, +mm[2], mm[3] || ch, mm[4] ? +mm[4] : +mm[2]]);
            if (mm[3]) ch = mm[3];
          } else if ((mm = item.match(/^(\d+)(?:\s*[-—]\s*(?:([A-F\d]+):)?(\d+))?$/)) && ch) {
            spans.push([ch, +mm[1], mm[2] || ch, mm[3] ? +mm[3] : +mm[1]]);
            if (mm[2]) ch = mm[2];
          }
        }
      }
      return { book, text: alt, spans, partial };
    }).filter(Boolean);
  }

  window.BibliaMass = { day, parse, temporal, easter, U, DAY };
})();
