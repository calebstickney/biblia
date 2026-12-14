/* Corrections to the sources of data/lectionary.js, checked entry by entry against the tables of the Lectionary for Mass (USA) at
 * https://catholic-resources.org/Lectionary/ . Most replace a weekday psalm that the sources had taken from another Mass.
 * Run after build_lect.pl, from the main folder: osascript -l JavaScript build/lectionary/corrections.js
 * E: Lectionary number => { reading type: citation, or one per weekday cycle (the other cycle keeps what it has) }
 * S: the titles of fixed-date celebrations; DROP: dates that are not fixed celebrations (Christ the King is the last Sunday). */
ObjC.import('Foundation');
const E = {
  49: {"P": "Ps 23:1-3a, 3b-4, 5, 6"},
  83: {"1": "Hos 2:16b, 17b, 21-22", "2": "2 Cor 3:1b-6", "P": "Ps 103:1-2, 3-4, 8, 10, 12-13", "G": "Mk 2:18-22"},
  86: {"1": "Dt 5:12-15", "2": "2 Cor 4:6-11", "P": "Ps 81:3-4, 5-6, 7-8, 10-11", "G": "Mk 2:23—3:6 or Mk 2:23-28"},
  87: {"1": "1 Kgs 8:41-43", "2": "Gal 1:1-2, 6-10", "P": "Ps 117:1, 2", "G": "Lk 7:1-10"},
  88: {"1": "Hos 6:3-6", "2": "Rom 4:18-25", "P": "Ps 50:1, 8, 12-13, 14-15", "G": "Mt 9:9-13"},
  131: {"1": "Is 50:5-9a"},
  164: {"P": "Dn 3:52, 53, 54, 55"},
  191: {"P": "Ps 67:2-3, 5, 7-8"},
  207: {"P": "Ps 98:1, 7-8, 9"},
  208: {"P": "Ps 100:1b-2, 3, 4, 5"},
  209: {"P": "Ps 147:12-13, 14-15, 19-20"},
  210: {"P": "Ps 149:1-2, 3-4, 5-6a, 9b"},
  260: {"P": "Ps 89:21-22, 25, 27"},
  294: {"P": "Ps 98:1, 2-3ab, 3cd-4"},
  317: {"P": {"I": "Ps 98:1, 2-3ab, 3cd-4, 5-6", "II": "Ps 89:20, 21-22, 25-26"}},
  318: {"P": {"I": "Ps 40:2, 4ab, 7-8a, 10, 11"}},
  323: {"P": {"I": "Ps 31:20, 21, 22, 23, 24", "II": "Ps 3:2-3, 4-5, 6-7"}},
  324: {"P": {"I": "Ps 22:26b-27, 28, 30, 31-32"}},
  331: {"P": {"I": "Ps 104:1-2a, 27-28, 29bc-30"}},
  332: {"P": {"I": "Ps 128:1-2, 3, 4-5"}},
  333: {"P": {"I": "Ps 32:1-2, 5, 6, 7"}},
  334: {"P": {"I": "Ps 90:2, 3-4abc, 5-6, 12-13"}},
  335: {"P": {"I": "Ps 50:1, 8, 16bc-17, 20-21"}},
  336: {"P": {"I": "Ps 29:1a, 2, 3ac-4, 3b, 9c-10"}},
  337: {"P": {"I": "Ps 116:12-13, 14-15, 18-19", "II": "Ps 15:2-3a, 3bc-4ab, 5"}},
  338: {"P": {"I": "Ps 102:16-18, 19-21, 29, 22-23", "II": "Ps 34:2-3, 4-5, 6-7"}},
  339: {"P": {"I": "Ps 33:10-11, 12-13, 14-15", "II": "Ps 112:1-2, 3-4, 5-6"}},
  340: {"P": {"I": "Ps 145:2-3, 4-5, 10-11", "II": "Ps 12:2-3, 4-5, 7-8"}},
  341: {"P": {"I": "Ps 93:1ab, 1cd-2, 5", "II": "Ps 19:8, 9, 10, 15"}},
  342: {"P": {"II": "Ps 55:7-8, 9-10a, 10b-11a, 23"}},
  343: {"P": {"II": "Ps 49:2-3, 6-7, 8-10, 11"}},
  344: {"P": {"II": "Ps 49:14-15ab, 15cd-16, 17-18, 19-20"}},
  345: {"P": {"II": "Ps 103:1-2, 3-4, 8-9, 11-12"}},
  346: {"P": {"II": "Ps 141:1-2, 3, 8"}},
  347: {"P": {"II": "Ps 111:1-2, 5-6, 9, 10c"}},
  352: {"P": {"II": "Ps 63:2, 3-4, 5-6"}},
  353: {"P": {"I": "Ps 112:1b-2, 3b-4, 5-6"}},
  357: {"P": {"I": "Ps 146:1b-2, 6c-7, 8-9a, 9bc-10"}},
  362: {"P": {"II": "Ps 65:10, 11, 12-13"}},
  363: {"P": {"I": "Ps 116:10-11, 15-16, 17-18", "II": "Ps 27:7-8a, 8b-9abc, 13-14"}},
  373: {"P": {"II": "Ps 119:33, 34, 35, 36, 37, 40"}},
  374: {"P": {"I": "Ps 106:1b-2, 3-4a, 4b-5"}},
  377: {"P": {"II": "Ps 50:16bc-17, 18-19, 20-21, 22-23"}},
  378: {"P": {"I": "Ps 26:2-3, 9-10, 11-12", "II": "Ps 5:4b-6a, 6b-7, 8"}},
  381: {"P": {"II": "Ps 119:2, 10, 20, 30, 40, 131"}},
  382: {"P": {"I": "Ps 135:1b-2, 3-4, 5-6"}},
  397: {"P": {"II": "Ps 71:1-2, 3-4a, 5-6ab, 15, 17"}},
  398: {"P": {"I": "Dn 3:52, 53, 54, 55, 56"}},
  400: {"P": {"II": "Ps 84:3, 4, 5-6a, 8a, 11"}},
  410: {"P": {"II": "Ps 51:12-13, 14-15, 18-19"}},
  411: {"P": {"I": "Ps 77:12-13, 14-15, 16, 21"}},
  413: {"P": {"II": "Ps 148:1-2, 11-12, 13, 14"}},
  414: {"P": {"I": "Dt 32:3-4ab, 7, 8, 9, 12"}},
  418: {"P": {"II": "Ps 51:12-13, 14-15, 18-19"}},
  419: {"1": {"II": "Ez 24:15-23"}},
  425: {"P": {"II": "Ps 96:1-2a, 2b-3, 4-5"}},
  438: {"P": {"II": "Ps 149:1b-2, 3-4, 5-6a, 9b"}},
  443: {"P": {"II": "Ps 40:7-8a, 8b-9, 10, 17"}},
  449: {"P": {"II": "Ps 15:2-3a, 3bc-4ab, 5"}},
  456: {"P": {"II": "Ps 88:2-3, 4-5, 6, 7-8"}},
  473: {"P": {"I": "Lk 1:69-70, 71-72, 73-75"}},
  481: {"P": {"II": "Ps 145:10-11, 12-13ab, 13cd-14"}},
  485: {"P": {"II": "Ps 131:1bcde, 2, 3"}},
  491: {"P": {"II": "Ps 24:1b-2, 3-4ab, 5-6"}},
  494: {"P": {"II": "Ps 146:7, 8-9a, 9bc-10"}},
  495: {"P": {"II": "Ps 119:1, 2, 10, 11, 17, 18"}},
  496: {"P": {"II": "Ps 112:1-2, 3-4, 5-6"}},
  506: {"P": {"I": "Dn 3:68, 69, 70, 71, 72, 73, 74", "II": "Ps 100:1b-2, 3, 4, 5"}},
  564: {"P": "Ps 113:1-2, 3-4, 5-6, 7-8"},
  586: {"P": "Ps 71:1-2, 3-4a, 5-6ab, 15ab, 17"},
  590: {"P": "Ps 19:2-3, 4-5"},
};
const S = {
  "01-04": "Saint Elizabeth Ann Seton, Religious",
  "01-05": "Saint John Neumann, Bishop",
  "03-07": "Saints Perpetua and Felicity, Martyrs",
  "03-19": "Saint Joseph, Spouse of the Blessed Virgin Mary",
  "03-25": "The Annunciation of the Lord",
  "06-24": "The Nativity of Saint John the Baptist",
  "06-28": "Saint Irenaeus, Bishop, Martyr and Doctor of the Church",
  "06-29": "Saints Peter and Paul, Apostles",
  "07-14": "Saint Kateri Tekakwitha, Virgin",
  "07-29": "Saints Martha, Mary and Lazarus",
  "08-15": "The Assumption of the Blessed Virgin Mary",
  "09-09": "Saint Peter Claver, Priest",
  "10-19": "Saints John de Brébeuf and Isaac Jogues, Priests, and Companions, Martyrs",
  "11-01": "All Saints",
  "11-13": "Saint Frances Xavier Cabrini, Virgin",
  "12-08": "The Immaculate Conception of the Blessed Virgin Mary",
  "12-12": "Our Lady of Guadalupe",
  "12-26": "Saint Stephen, the First Martyr",
};
const DROP = ['11-20'];

const path = 'data/lectionary.js';
let L; const NTDATA = { setLectionary(x) { L = x; } };
eval(ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(path, 4, null)));
const ORDER = { PG: 0, 1: 1, P: 2, 2: 3, E: 11, G: 12 };
for (const n in E) {
  const entry = L.E[n] = L.E[n] || [];
  for (const type in E[n]) {
    const now = E[n][type];
    let r = entry.find(x => x[0] === type);
    if (!r) entry.push(r = [type, null]);
    if (typeof now === 'string') r[1] = now;
    else r[1] = Object.assign(typeof r[1] === 'string' ? { I: r[1], II: r[1] } : r[1] || {}, now);
  }
  entry.sort((a, b) => (ORDER[a[0]] ?? 4) - (ORDER[b[0]] ?? 4));
}
for (const d in S) L.S[d][0] = S[d];
for (const d of DROP) delete L.S[d];
$.NSString.alloc.initWithUTF8String('NTDATA.setLectionary(' + JSON.stringify(L) + ');\n').writeToFileAtomicallyEncodingError(path, true, 4, null);
`${Object.keys(E).length} entries corrected`;
