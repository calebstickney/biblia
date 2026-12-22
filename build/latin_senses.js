// Corrects the dictionary sense shown for Latin words. Run from the app's main folder after build.pl / build_ot.pl and the link scripts:
//   osascript -l JavaScript build/latin_senses.js          (add "dry" to see the figures without writing)
// 1. Rewrites dictionary meanings that were wrong or missed the biblical sense (MEANINGS, LEAD).
// 2. Adds entries for common words Whitaker's list left out: numbers, quidam, mecum, quod "because", contracted perfects (audierunt), …
// 3. Gives proper names that were matched to a common word (Edom = "kid", Silas = "snub-nosed") an entry of their own.
// 4. Chooses, for each word, the dictionary entry that agrees with the Douay-Rheims words linked to it
//    (sum = "am", not "take up"; mandatum = "commandment"; Paulus = "Paul").
// 5. Rebuilds the Latin concordance to match.
// Existing entries keep their numbers, so saved flashcards still point at the right word. Safe to run again.
'use strict';
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, 4, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, 4, null);
const norm = s => s.toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ë/g, 'e').replace(/j/g, 'i').replace(/v/g, 'u');

// ---- 1. Meanings: [citation starts with, part of speech starts with, old meaning starts with, new meaning] ----
const MEANINGS = [
  ['thronus', 'noun', 'Lamentations', 'throne, royal seat; (pl.) Thrones, an order of angels'],
  ['salomon', 'noun', 'David', 'Solomon, son of David, king of Israel'],
  ['isai', 'noun', 'Isaiah', 'Isai (Jesse), father of David'],
  ['saul', 'noun', 'Saul', 'Saul, first king of Israel; also the earlier name of St. Paul'],
  ['sex', 'noun', 'Sextus', 'six'],
  ['palatium', 'noun', 'Palatine', 'palace; the Palatine Hill in Rome'],
  ['marcus', 'noun', 'Marcus', 'Mark; Marcus (Roman first name)'],
  ['titus', 'noun', 'Titus', 'Titus, companion of St. Paul; Titus (Roman first name)'],
  ['gaius', 'noun', 'Gaius', 'Gaius, Caius (name)'],
  ['iris', 'noun', '', 'rainbow; iris'],
  ['phoebe', 'noun', 'Diana', 'Phoebe (name)'],
  ['secum', 'noun', 'suet', 'with himself/herself/itself/themselves (se + cum)'],
  ['uermiculus', 'noun', 'grub', 'scarlet (dye), crimson; grub, worm'],
  ['ariel', 'noun', 'altar', 'Ariel, a name for Jerusalem and for men; altar hearth of God'],
];
// Biblical sense put in front of the classical one when the entry lacks it: [citation, part of speech, words to lead with]
const LEAD = [
  ['iniquitas', 'noun', 'iniquity, wickedness, sin'], ['spiritus', 'noun', 'spirit, the Holy Spirit'], ['gratia', 'noun', 'grace, favor; thanks'],
  ['salus', 'noun', 'salvation, safety'], ['atrium', 'noun', 'court, courtyard'], ['persona', 'noun', 'person, face'], ['sacramentum', 'noun', 'mystery, sacred secret; sacrament'],
  ['contritio', 'noun', 'destruction, breaking; contrition'], ['languor', 'noun', 'sickness, disease'], ['claritas', 'noun', 'glory, splendor'],
  ['confundo', 'verb', 'confound, put to shame'], ['cognosco', 'verb', 'know'], ['nuntio', 'verb', 'tell'], ['indico', 'verb', 'tell, show'], ['pereo', 'verb', 'perish, be lost'],
  ['ostendo', 'verb', 'show'], ['libero', 'verb', 'deliver'], ['recipio', 'verb', 'receive, take back'], ['sustineo', 'verb', 'bear, endure; wait for'], ['eruo', 'verb', 'deliver, rescue'],
  ['primitia', 'noun', 'firstfruits'], ['magnifico', 'verb', 'magnify'], ['turbo', 'verb', 'trouble'], ['conturbo', 'verb', 'trouble'], ['vinco', 'verb', 'overcome'], ['uinco', 'verb', 'overcome'],
  ['uelum', 'noun', 'veil, curtain'], ['psalterium', 'noun', 'psaltery, harp'], ['cithara', 'noun', 'harp'], ['tunica', 'noun', 'coat, tunic'], ['candelabrus', 'noun', 'candlestick, lampstand'], ['candelabrum', 'noun', 'candlestick, lampstand'],
  ['manipulus', 'noun', 'sheaf, handful'], ['publicanus', 'noun', 'publican, tax collector'], ['suburbanus', 'noun', 'suburbs, pasture lands around a city'], ['statio', 'noun', 'garrison'], ['infidelis', 'adjective', 'unbelieving'],
  ['acetabulum', 'noun', 'dish, small bowl'], ['intendo', 'verb', 'attend, give heed'], ['simulacrum', 'noun', 'idol'], ['uolatilis', 'adjective', 'winged; (as noun) bird, fowl'], ['conuersor', 'verb', 'live, behave; keep company'],
  ['ops', 'noun', 'riches, wealth'], ['saeculum', 'noun', 'age, world; (in saecula) for ever'], ['dominus', 'noun', 'Lord, master'], ['nascor', 'verb', 'be born'], ['fio', 'verb', 'be made, become, be done'], ['tento', 'verb', 'tempt, try, test'], ['oro', 'verb', 'pray'], ['credo', 'verb', 'believe, trust'], ['egredior', 'verb', 'go out'], ['transeo', 'verb', 'pass over, pass by'], ['aufero', 'verb', 'take away'], ['respicio', 'verb', 'look upon, regard'], ['gens', 'noun', 'nation, people; (pl.) the Gentiles'], ['caro', 'noun', 'flesh'], ['finis', 'noun', 'end'], ['foedus', 'noun', 'covenant, treaty'], ['hostia', 'noun', 'sacrifice, victim'], ['calix', 'noun', 'chalice, cup'], ['misereo', 'verb', 'have mercy on'], ['princeps', 'noun', 'prince, chief, ruler'], ['aemulor', 'verb', 'envy, be jealous; be zealous for'], ['anima', 'noun', 'soul, life'], ['uirga', 'noun', 'rod, staff, branch'], ['praecipio', 'verb', 'command, order'], ['pactum', 'noun', 'covenant, agreement'], ['uero', 'adverb', 'but, and; truly, indeed'], ['arx', 'noun', 'castle, fortress'], ['uincio', 'verb', 'bind'], ['repleo', 'verb', 'fill'], ['pronus', 'adjective', 'flat on the face'], ['paueo', 'verb', 'fear, be dismayed'], ['aduentus', 'noun', 'coming, arrival'], ['ministerium', 'noun', 'ministry, service'], ['impietas', 'noun', 'ungodliness, wickedness'], ['immunditia', 'noun', 'uncleanness'], ['vanitas', 'noun', 'vanity'], ['uanitas', 'noun', 'vanity'], ['firmamentum', 'noun', 'firmament; strength'],
  ['angustia', 'noun', 'distress, anguish'], ['reputo', 'verb', 'reckon, count as'], ['exerceo', 'verb', 'practise, meditate on'], ['propitiatorium', 'noun', 'mercy seat, propitiatory'], ['tympanum', 'noun', 'timbrel'],
  ['insipio', 'verb', 'be foolish'], ['stupor', 'noun', 'astonishment'], ['calumnia', 'noun', 'oppression; calumny'], ['offensio', 'noun', 'offence, stumbling'], ['offendiculum', 'noun', 'stumblingblock'], ['sculptilis', 'adjective', 'graven, carved; (as noun) idol'],
  ['sapio', 'verb', 'be wise, mind'], ['regulus', 'noun', 'basilisk, serpent; petty king, ruler'], ['uirtus', 'noun', 'power, might; mighty work; virtue'], ['pertinax', 'adjective', 'persevering; obstinate'], ['denarius', 'noun', 'denarius, penny'],
  ['extermino', 'verb', 'destroy'], ['exactor', 'noun', 'taskmaster, oppressor'], ['propitius', 'adjective', 'merciful'], ['splendor', 'noun', 'brightness'], ['numquid', 'adverb', '(asks a question expecting "no")'], ['porro', 'adverb', 'but, now, moreover'],
  ['iudas', 'noun', 'Judas, Juda'], ['festino', 'verb', 'make haste'], ['renuntio', 'verb', 'bring back word'], ['confirmo', 'verb', 'confirm, strengthen'], ['testamentum', 'noun', 'testament, covenant'], ['intermissio', 'noun', 'ceasing'],
];
const NUMBER = 'number';

// ---- 2. Words missing from the dictionary ----
const ADJ12 = { us: ['nominative singular masculine'], a: ['nominative singular feminine', 'ablative singular feminine', 'nominative plural neuter', 'accusative plural neuter'],
  um: ['accusative singular masculine', 'nominative singular neuter', 'accusative singular neuter'], i: ['genitive singular masculine', 'genitive singular neuter', 'nominative plural masculine'],
  ae: ['genitive singular feminine', 'dative singular feminine', 'nominative plural feminine'], o: ['dative singular masculine', 'ablative singular masculine', 'dative singular neuter', 'ablative singular neuter'],
  am: ['accusative singular feminine'], e: ['vocative singular masculine'], orum: ['genitive plural masculine', 'genitive plural neuter'], arum: ['genitive plural feminine'], is: ['dative plural', 'ablative plural'], os: ['accusative plural masculine'], as: ['accusative plural feminine'] };
const THIRD = { '': ['nominative singular'], is: ['genitive singular'], i: ['dative singular'], em: ['accusative singular'], e: ['ablative singular'], es: ['nominative plural', 'accusative plural'], um: ['genitive plural'], ibus: ['dative plural', 'ablative plural'] };
const table = (stem, ends, only) => Object.entries(ends).map(([e, ps]) => [stem + e, ps.filter(p => !only || only.test(p)).map(p => only ? p.replace(/ (masculine|feminine|neuter)$/, '') : p)]).filter(x => x[1].length);
const fam = s => s.split(' ').map(x => { const [f, c] = x.split(':'); return [f, (c || '').split('+').filter(Boolean).map(k => k.replace(/^([ngdab])([sp])([mfn]?)$/, (_, a, b, g) => ({ n: 'nominative', g: 'genitive', d: 'dative', a: 'accusative', b: 'ablative' })[a] + ({ s: ' singular', p: ' plural' })[b] + ({ m: ' masculine', f: ' feminine', n: ' neuter', '': '' })[g]))]; });
const QUI = 'qui:nsm+npm quae:nsf+npf+npn quod:nsn+asn quid:nsn+asn quis:nsm cuius:gs cui:ds quem:asm quam:asf quo:bsm+bsn qua:bsf quorum:gpm+gpn quarum:gpf quibus:dp+bp quos:apm quas:apf';
const suff = x => QUI.split(' ').map(f => f.replace(':', x + ':')).join(' ');
const ADD = [];   // [citation, part of speech, meaning, [[normalised form, [parsings]], …], prefer (always use this entry), or a test on the linked English]
const add = (cite, pos, mean, forms, use) => ADD.push([cite, pos, mean, forms, use]);
const ord = (w, m) => add(`${w}us, ${w}a, ${w}um`, 'ordinal number (adjective)', m, table(norm(w), ADJ12), true);
[['terti', 'third'], ['quart', 'fourth'], ['quint', 'fifth'], ['sext', 'sixth'], ['septim', 'seventh'], ['octav', 'eighth'], ['undecim', 'eleventh'], ['duodecim', 'twelfth'], ['vigesim', 'twentieth'], ['trigesim', 'thirtieth'],
  ['quadragesim', 'fortieth'], ['quinquagesim', 'fiftieth'], ['sexagesim', 'sixtieth'], ['septuagesim', 'seventieth'], ['octogesim', 'eightieth'], ['nonagesim', 'ninetieth'], ['centesim', 'hundredth'], ['sexcentesim', 'six hundredth'], ['quadringentesim', 'four hundredth'], ['quingentesim', 'five hundredth'], ['ducentesim', 'two hundredth'], ['trecentesim', 'three hundredth'], ['octingentesim', 'eight hundredth'], ['millesim', 'thousandth']].forEach(x => ord(...x));
add('nonus, nona, nonum', 'ordinal number (adjective)', 'ninth; (as noun, f.) the ninth hour, about three in the afternoon', table('non', ADJ12).filter(x => x[0] !== 'non'), true);
add('decimus, decima, decimum', 'ordinal number (adjective)', 'tenth', table('decim', ADJ12), d => d.has('tenth') && !d.has('tithe'));
[['tert', 'i', 'thirteenth'], ['quart', '', 'fourteenth'], ['quint', '', 'fifteenth'], ['sext', '', 'sixteenth'], ['septim', '', 'seventeenth'], ['octau', '', 'eighteenth'], ['non', '', 'nineteenth']].forEach(([s, i, m]) => {
  const w = s.replace('au', 'av') + i;
  add(`${w}us decimus`, 'ordinal number (adjective)', m, Object.keys(ADJ12).flatMap(e => [...new Set([e, 'o'])].map(e1 => [s + i + e1 + 'decim' + e, ADJ12[e]])), true);
});
[['quinque', 'five'], ['septem', 'seven'], ['octo', 'eight'], ['novem', 'nine'], ['decem', 'ten'], ['undecim', 'eleven'], ['duodecim', 'twelve'], ['tredecim', 'thirteen'], ['quatuordecim', 'fourteen'], ['quindecim', 'fifteen'], ['sedecim', 'sixteen'], ['viginti', 'twenty'], ['triginta', 'thirty'], ['quadraginta', 'forty'],
  ['quinquaginta', 'fifty'], ['sexaginta', 'sixty'], ['septuaginta', 'seventy'], ['octoginta', 'eighty'], ['nonaginta', 'ninety'], ['centum', 'a hundred']].forEach(([w, m]) => add(w, NUMBER, m, [[norm(w), ['indeclinable']]], true));
add('duo, duae, duo', NUMBER, 'two', fam('duo:npm+npn+apn duae:npf duos:apm duas:apf duobus:dp+bp duabus:dpf+bpf duorum:gpm+gpn duarum:gpf'), true);
add('tres, tria', NUMBER, 'three', fam('tres:npm+npf+apm+apf tria:npn+apn trium:gp tribus:dp+bp'), d => ![...d].some(x => /^(trib|famil)/.test(x)));
[['ducent', 'two'], ['trecent', 'three'], ['quadringent', 'four'], ['quingent', 'five'], ['sexcent', 'six'], ['septingent', 'seven'], ['octingent', 'eight'], ['nongent', 'nine']].forEach(([w, m]) => add(`${w}i, ${w}ae, ${w}a`, NUMBER, m + ' hundred', table(w, ADJ12, /plural/).map(([f, p]) => [f, p]), true));
[['semel', 'once'], ['bis', 'twice'], ['quinquies', 'five times'], ['decies', 'ten times'], ['septuagies', 'seventy times'], ['centies', 'a hundred times'], ['millies', 'a thousand times']].forEach(([w, m]) => add(w, 'adverb', m, [[w, []]], true));
add('deni, denae, dena', NUMBER, 'ten each, by tens; ten', table('den', ADJ12, /plural/), true);
add('quinquageni, quinquagenae, quinquagena', NUMBER, 'fifty each, by fifties', table('quinquagen', ADJ12, /plural/), true);
add('septeni, septenae, septena', NUMBER, 'seven each, by sevens; seven', table('septen', ADJ12, /plural/), true);
[['me', 'me'], ['te', 'you (thee)'], ['nobis', 'us'], ['vobis', 'you (pl.)']].forEach(([w, m]) => add(w + 'cum', 'pronoun + preposition', `with ${m} (${w} + cum)`, [[norm(w) + 'cum', ['ablative — pronoun']]], true));
add('quidam, quaedam, quoddam', 'pronoun', 'a certain (one); (pl.) some, certain', fam(suff('dam') + ' quendam:asm quandam:asf quorundam:gpm'), true);
add('quisquam, quidquam', 'pronoun', 'anyone, anything (mostly in negative sentences)', fam(suff('quam') + ' quicquam:nsn+asn'), true);
add('quispiam, quidpiam', 'pronoun', 'someone, anyone', fam(suff('piam')), true);
add('quicumque, quaecumque, quodcumque', 'pronoun', 'whoever, whatever; whosoever, whatsoever', fam(suff('cumque')), 'new');
add('quilibet, quaelibet, quodlibet', 'pronoun', 'anyone or anything at all; any', fam(suff('libet')), true);
add('quivis, quaevis, quodvis', 'pronoun', 'anyone or anything you like; any', fam(suff('uis')).filter(x => x[0] !== 'quiuis' || 1), true);
add('quisnam, quaenam, quidnam', 'pronoun', 'who, pray? what, pray?', fam(suff('nam')).filter(x => !/^(quam|qui|quo)nam$/.test(x[0]) || x[0] === 'quinam'), true);
add('siquis, siqua, siquid', 'pronoun', 'if anyone, if anything (si + quis)', fam('siquis:nsm siqua:nsf+npn siquid:nsn+asn siquem:asm'), true);
add('unusquisque, unaquaeque, unumquodque', 'pronoun', 'each one, every one', fam('unusquisque:nsm unaquaeque:nsf unumquodque:nsn+asn unumquidque:nsn+asn uniuscuiusque:gs unicuique:ds unumquemque:asm unamquamque:asf unoquoque:bsm+bsn unaquaque:bsf'), true);
add('quisque, quaeque, quodque', 'pronoun', 'each, every one', fam('quisque:nsm cuiusque:gs cuique:ds quemque:asm'), true);
add('uterque, utraque, utrumque', 'pronoun', 'each of two, both', fam('uterque:nsm utraque:nsf+bsf+npn+apn utrumque:asm+nsn+asn utriusque:gs utrique:ds+npm utroque:bsm+bsn utramque:asf utrisque:dp+bp utrosque:apm utrasque:apf utraeque:npf utrorumque:gpm'), true);
add('idem, eadem, idem', 'pronoun', 'the same', fam('idem:nsm+nsn+asn eadem:nsf+bsf+npn+apn eiusdem:gs eidem:ds+npm eumdem:asm eundem:asm eamdem:asf eandem:asf eodem:bsm+bsn iidem:npm eaedem:npf eorumdem:gpm+gpn earumdem:gpf eisdem:dp+bp iisdem:dp+bp isdem:dp+bp eosdem:apm easdem:apf'), true);
[['memet', 'myself', 'me'], ['mei', 'myself', 'me'], ['temet', 'yourself (thyself)', 'te'], ['te', 'yourself (thyself)', 'te'], ['nosmet', 'ourselves', 'nos'], ['vosmet', 'yourselves', 'vos'], ['sibimet', 'himself, themselves', 'sibi']].forEach(([w, m, b]) =>
  add(`${w === 'mei' ? 'me' : w}ipse`.replace('meipse', 'meipsum').replace(/^te?ipse$/, 'teipsum'), 'pronoun', `${m} (emphatic)`, ['ipsum', 'ipso', 'ipsam', 'ipsa', 'ipsos', 'ipsis', 'ipsi', 'ipsas'].map(x => [norm(w === 'mei' ? 'me' : w) + x, []]).concat(w === 'nosmet' ? [['nobismetipsis', []]] : w === 'vosmet' ? [['uobismetipsis', []]] : w === 'memet' ? [['mihimetipsi', []]] : []), true));
add('hujusmodi', 'pronoun (genitive phrase)', 'of this kind, such', [['huiusmodi', []], ['huiuscemodi', []]], true);
add('totidem', 'adjective (indeclinable)', 'just as many, the same number of', [['totidem', []]], true);
add('quot', 'adjective (indeclinable)', 'how many; as many as', [['quot', []]], true);
add('necesse', 'adjective (indeclinable)', 'necessary', [['necesse', []]], true);
add('nequam, nequior, nequissimus', 'adjective (indeclinable)', 'wicked, worthless, evil', [['nequam', []], ['nequius', ['comparative']], ['nequiores', ['comparative']], ['nequiorem', ['comparative']], ...table('nequissim', ADJ12).map(([f, p]) => [f, p.map(x => x + ' superlative')])], true);
add('pessimus, pessima, pessimum', 'adjective (superlative of malus)', 'very bad, worst; very wicked, evil', table('pessim', ADJ12), true);
add('summus, summa, summum', 'adjective (superlative of superus)', 'highest, greatest; the top of; (summus sacerdos) high priest', [['summus', ADJ12.us], ['summos', ADJ12.os]], true);
add('pharisaeus, pharisaei (M)', 'noun (decl. 2)', 'Pharisee', table('pharisae', ADJ12, /masculine|^(dative|ablative) plural$/), true);
add('sadducaeus, sadducaei (M)', 'noun (decl. 2)', 'Sadducee', table('sadducae', ADJ12, /masculine|^(dative|ablative) plural$/), true);
add('herodiani, herodianorum (M pl.)', 'noun (decl. 2)', 'Herodians, supporters of Herod', table('herodian', ADJ12, /masculine|^(dative|ablative) plural$/), true);
add('gazophylacium, gazophylacii (N)', 'noun (decl. 2)', 'treasury; chamber of the Temple', table('gazophylaci', ADJ12, /neuter|^(dative|ablative) plural$/), true);
add('thuribulum, thuribuli (N)', 'noun (decl. 2)', 'censer', table('thuribul', ADJ12, /neuter|^(dative|ablative) plural$/), true);
add('superhumerale, superhumeralis (N)', 'noun (decl. 3)', 'ephod, the priest’s shoulder garment', [['superhumerale', ['nominative singular', 'accusative singular']], ['superhumeralis', ['genitive singular']], ['superhumerali', ['dative singular', 'ablative singular']]], true);
add('haeres, haeredis (C)', 'noun (decl. 3)', 'heir', [['haeres', ['nominative singular']], ...table('haered', THIRD).filter(x => x[0] !== 'haered')], true);
add('struthio, struthionis (M)', 'noun (decl. 3)', 'ostrich', [['struthio', ['nominative singular']], ...table('struthion', THIRD).filter(x => x[0] !== 'struthion')], true);
add('responsio, responsionis (F)', 'noun (decl. 3)', 'answer', [['responsio', ['nominative singular']], ...table('responsion', THIRD).filter(x => x[0] !== 'responsion')], true);
add('paterfamilias, patrisfamilias (M)', 'noun', 'householder, master of the house', fam('paterfamilias:ns patrisfamilias:gs patrifamilias:ds patremfamilias:as patrefamilias:bs'), true);
add('setim', 'noun (indeclinable)', 'setim wood, acacia', [['setim', []]], true);
add('theraphim', 'noun (indeclinable)', 'teraphim, household idols', [['theraphim', []]], true);
add('torus (thorus), tori (M)', 'noun (decl. 2)', 'bed, marriage bed', table('thor', ADJ12, /masculine/), true);
add('supersperavi', 'verb (perfect of superspero)', 'hope greatly, trust wholly in', [['superspera' + 'ui', ['perfect active indicative 1st person singular']]], true);
add('interior, interius', 'adjective (comparative)', 'inner, inward; (n. pl.) inner parts', [['interiora', ['nominative plural neuter', 'accusative plural neuter']]], true);
const VERB1 = { o: '', as: '', at: '', amus: '', atis: '', ant: '', are: '', abo: '', abis: '', abit: '', abimus: '', abitis: '', abunt: '', auit: '', auerunt: '', aui: '', asti: '', astis: '', et: '', ent: '', emus: '', ans: '', antes: '', ata: '', atus: '', atum: '', atur: '', antur: '', abitur: '' };
add('haeredito, haereditare, haereditavi, haereditatus', 'verb (conj. 1)', 'inherit, possess', Object.keys(VERB1).map(e => ['haeredit' + e, []]), 'new');
add('foenero, foenerare, foeneravi, foeneratus', 'verb (conj. 1)', 'lend, lend at interest', Object.keys(VERB1).map(e => ['foener' + e, []]), 'new');
add('reaedifico, reaedificare, reaedificavi, reaedificatus', 'verb (conj. 1)', 'rebuild, build again', Object.keys(VERB1).map(e => ['reaedific' + e, []]), 'new');
// assumo and its forms (Whitaker spells it adsumo)
add('assumo, assumere, assumpsi, assumptus', 'verb (conj. 3)', 'take, take up, take to oneself; receive, adopt', [
  ...Object.entries({ o: 'present active indicative 1st person singular', is: 'present active indicative 2nd person singular', it: 'present active indicative 3rd person singular', imus: 'present active indicative 1st person plural', unt: 'present active indicative 3rd person plural', e: 'present active imperative 2nd person singular', ite: 'present active imperative 2nd person plural', ere: 'present active infinitive', am: 'future active indicative 1st person singular', es: 'future active indicative 2nd person singular', et: 'future active indicative 3rd person singular', ent: 'future active indicative 3rd person plural', as: 'present active subjunctive 2nd person singular', at: 'present active subjunctive 3rd person singular', ant: 'present active subjunctive 3rd person plural', erem: 'imperfect active subjunctive 1st person singular', etur: 'future passive indicative 3rd person singular', itur: 'present passive indicative 3rd person singular', ens: 'present active participle', entes: 'present active participle', entem: 'present active participle' }).map(([e, p]) => ['assum' + e, [p]]),
  ...Object.entries({ i: 'perfect active indicative 1st person singular', it: 'perfect active indicative 3rd person singular', imus: 'perfect active indicative 1st person plural', istis: 'perfect active indicative 2nd person plural', isti: 'perfect active indicative 2nd person singular', erunt: 'perfect active indicative 3rd person plural', erit: 'future perfect active indicative 3rd person singular', erim: 'perfect active subjunctive 1st person singular', isset: 'pluperfect active subjunctive 3rd person singular' }).map(([e, p]) => ['assumps' + e, [p]]),
  ...table('assumpt', ADJ12).map(([f, ps]) => [f, ps.map(p => 'perfect passive ' + p)])], true);
const THAN = new Set(['than', 'how', 'as']);
// quam, quod, quo are also used without any noun before them
const CONJ = [
  ['quod', 'conjunction', 'because; that, the fact that; in that; (quod si) but if', 'quod'],
  ['quam', 'adverb', 'how, how much; than (after a comparative); as (after tam)', 'quam'],
  ['quo', 'adverb', 'where, whither, to what place; whereby', 'quo'],
];

// ---- 3. Proper names ----
const NAMES_SKIP = new Set('heth beth ain zain thau teth caph samech coph uau sen niniue azotus chanaan salomon cephas caluaria phoenice abba didymus paraclitus haceldama uah rabboni talitha lithostrotus euroaquilo libertinus melita habacuc phase casleu sabath zio adonai manhu maheleth maeleth iota arcturus lebnitica odollames iemineus ezra palmyra belga hieronymus infatuo recupero marcus cous iconium'.split(' '));
const NAMES_ALSO = { Amasias: 'Amasias', Sennaar: 'Sennaar', Levi: 'Levi', Abram: 'Abram' };

// ---- 4. Choosing the sense ----
const IRR = {};
('me my mine:i us our ours:we him his:he her hers:she them their theirs:they its:it whom whose:who thy thine thee thou ye your yours:you hath hast had has having:have art is was wast were are am been being:be went gone goeth going:go came cometh:come said saith saying:say men:man women:woman unto:to ' +
 'took taken:take gave given:give saw seen:see made:make spoke spoken:speak brought:bring children:child did done doth:do told:tell knew known:know found:find fell fallen:fall stood:stand sat:sit ate eaten:eat slew slain slay:kill left:leave kept:keep built:build sent:send cities:city thought:think taught:teach sought:seek ' +
 'heard:hear held:hold led:lead lost:lose bought:buy sold:sell fled:flee chose chosen:choose wrote written:write began begun:begin drank drunk:drink ran:run arose rose risen arise:rise feet:foot teeth:tooth oxen:ox upon:on nigh:near dwelt:dwell bore borne born:bear begot begotten:beget wives:wife lives:life died dying:die ' +
 'threw thrown:throw might:may should:shall would:will blessed blest:bless clothed:clothe laid:lay lay lain:lie fought:fight wept:weep swore sworn:swear caught:catch drew drawn:draw grew grown:grow met:meet sang sung:sing struck stricken smote smitten:strike').replace(/([^:]+):(\S+) ?/g, (_, a, b) => { a.trim().split(' ').forEach(w => IRR[w] = b); return ''; });
const stems = new Map(), st = w => {
  let r = stems.get(w); if (r !== undefined) return r;
  r = w.toLowerCase().replace(/[^a-z]/g, '');
  if (Object.prototype.hasOwnProperty.call(IRR, r)) r = IRR[r];
  else if (r.length > 4) r = r.replace(/our$/, 'or').replace(/ies$/, 'y').replace(/(eth|est|ing|ed|es|s)$/, '').replace(/e$/, '').replace(/(.)\1$/, '$1').replace(/y$/, 'i');
  else if (r.length === 4) r = r.replace(/s$/, '').replace(/e$/, '');
  stems.set(w, r); return r;
};
// Entries never to choose when there is another: noun doubles of ordinary adjectives, Roman abbreviations, doubtful homographs
const BAN = [/^ueneo,/, /^omnis, omnis|^omne,|^omnia\|/, /^cunct(us|a|um)(, [^|]*)?\|noun/, /^beatus, beati|^beatum, beati|^beo,/, /^benedictus, benedicti|^benedictum/, /^sepultus,/, /^suus[^|]*\|noun|^suum[^|]*\|noun/, /^scriptum, |^scriptus, scriptus/,
  /^collectus,|^datus, datus|^uetus[^|]*\|noun|^uolans|\|ministry \(of state|^adductus,|^abstractus,|^constitutum,/, /^nec\|adverb|^neque\|adverb|^itaque\|conj|^ait\|/, /^munero|^plus[^|]*\|noun/, /\|Nones \(pl\.\)|\|ante, abb|Aulus|\|Venus,|Germans \(pl/, /^secum, /, /^cateno|^contreo|^eo, eare|^sumo, sumere, sumsi/, /^tertio, |^nouo, /, /^spurius[^|]*\|noun|^sers?es/];
const LEADIN = /^(in|de|a|ab|ad|ex|e|cum|per|pro|propter|sub|super|et|sed|aut|uel|nam|contra|post|ante|apud|o|ob|sine)$/;
const ESSE = /^(est|sunt|erat|erant|erit|erunt|fuit|fuerunt|fuerat|fuerit|sit|sint|esset|essent|esse|sum|es)$/;

function run() {
  const dry = $.NSProcessInfo.processInfo.arguments.js.some(a => a.js === 'dry');
  let D;
  const NTDATA = { setLexicon: x => { D = x; }, setLexiconOT: x => { D = x; }, addBook: x => { D = x; } };
  const load = p => { const src = read(p); (new Function('NTDATA', src))(NTDATA); return { p, src, data: D }; };
  const save = f => { if (!dry) write(f.p, f.src.slice(0, f.src.indexOf('(') + 1) + JSON.stringify(f.data) + f.src.slice(f.src.lastIndexOf(')'))); };
  const LN = load('data/lexicon.js'), LO = load('data/lexicon_ot.js');
  const ntCodes = new Set(LN.data.books.map(b => b[0]));
  const files = $.NSFileManager.defaultManager.contentsOfDirectoryAtPathError('data', null).js.map(x => x.js).filter(f => /^book_.*\.js$/.test(f)).sort().map(f => load('data/' + f));
  const verseNo = {}; LN.data.verses.forEach((r, i) => verseNo[r] = i);
  const other = { N: LO.data, O: LN.data }, rep = {};
  const strip = e => [e[0], e[1], e[2]];

  for (const [T, LX] of [['N', LN], ['O', LO]]) {
    const X = LX.data, E = X.latinEntries, F = X.latinForms, R = rep[T] = { meanings: 0, words: 0, noEntryBefore: 0, noEntryAfter: 0, changed: 0 };
    const books = files.filter(f => ntCodes.has(f.data.code) === (T === 'N'));
    const surf = {};   // form number → [first spelling, tokens]
    for (const f of books) for (const ch of f.data.chapters) for (const V of ch) {
      const dw = V.d.filter(Array.isArray);
      V.l.forEach((w, p) => { if (Array.isArray(w)) (surf[w[1]] = surf[w[1]] || []).push({ w, V, p, en: (w[4] || []).map(i => dw[i] && dw[i][0]).filter(Boolean) }); });
    }
    // 1. meanings
    E.forEach(e => {
      if (!e) return;
      const c = e[0].split(',')[0];
      for (const [cite, pos, old, nw] of MEANINGS) if (c === cite && e[1].startsWith(pos) && e[2].startsWith(old) && e[2] !== nw) { if (dry) R.log = (R.log || '') + c + ':' + e[2].slice(0, 30) + '>' + nw.slice(0, 20) + '; '; e[2] = nw; if (cite === 'sex') e[1] = NUMBER; R.meanings++; }
      for (const [cite, pos, lead] of LEAD) if (c === cite && e[1].startsWith(pos) && !e[2].startsWith(lead)) { e[2] = lead + '; ' + e[2]; R.meanings++; }
    });
    // 2. missing words
    const ids = new Map(E.map((e, i) => [e && e.join('|'), i]));
    const entry = e => { const k = e.join('|'); if (!ids.has(k)) { ids.set(k, E.length); E.push(e); } return ids.get(k); };
    const force = {};   // form → [[candidate, test]]
    const addCand = (fi, ent, parses, use) => {
      const cs = F[fi][1], ix = entry(ent);
      let k = cs.findIndex(c => c[0] === ix);
      if (k < 0) { k = cs.length; cs.push([ix, ...parses]); }
      if (use && use !== 'new') (force[fi] = force[fi] || []).push([k, use]);
    };
    const byForm = new Map();
    for (const a of ADD) for (const [f, ps] of a[3]) { if (!byForm.has(f)) byForm.set(f, []); byForm.get(f).push([a, ps]); }
    const contracted = new Map();   // contracted perfect → [[entry, parsing]]
    const END = { i: 'perfect active indicative 1st person singular', isti: 'perfect active indicative 2nd person singular', it: 'perfect active indicative 3rd person singular', imus: 'perfect active indicative 1st person plural', istis: 'perfect active indicative 2nd person plural', erunt: 'perfect active indicative 3rd person plural',
      eram: 'pluperfect active indicative 1st person singular', eras: 'pluperfect active indicative 2nd person singular', erat: 'pluperfect active indicative 3rd person singular', erant: 'pluperfect active indicative 3rd person plural', ero: 'future perfect active indicative 1st person singular', erim: 'perfect active subjunctive 1st person singular',
      eris: 'future perfect active indicative 2nd person singular', erit: 'future perfect active indicative 3rd person singular', erimus: 'future perfect active indicative 1st person plural', eritis: 'future perfect active indicative 2nd person plural', erint: 'future perfect active indicative 3rd person plural',
      isse: 'perfect active infinitive', issem: 'pluperfect active subjunctive 1st person singular', isses: 'pluperfect active subjunctive 2nd person singular', isset: 'pluperfect active subjunctive 3rd person singular', issemus: 'pluperfect active subjunctive 1st person plural', issetis: 'pluperfect active subjunctive 2nd person plural', issent: 'pluperfect active subjunctive 3rd person plural' };
    for (const src of [X, other[T]]) src.latinEntries.forEach(e => {
      const m = e && /^verb/.test(e[1]) && norm(e[0]).split(/,\s*/);
      if (!m || m.length < 3 || !/i$/.test(m[2])) return;
      const s = m[2].slice(0, -1), put = (f, p) => { if (!contracted.has(f)) contracted.set(f, []); const L = contracted.get(f); if (!L.some(x => x[0][0] === e[0] && x[0][2] === e[2])) L.push([strip(e), p + ' — verb']); };
      if (/iu$/.test(s)) for (const k in END) { put(s.slice(0, -1) + k, END[k]); if (/^iss?/.test(k) && k !== 'it') put(s.slice(0, -1) + k.slice(1), END[k]); }
      else if (/[aeo]u$/.test(s)) for (const k in END) if (/^(er|is)/.test(k)) put(s.slice(0, -1) + k.slice(1), END[k]);
      else if (/i$/.test(s)) for (const k in END) put(s + k, END[k]);
    });
    for (const fi in surf) {
      const T0 = surf[fi], s = norm(T0[0].w[0]), f = F[fi];
      if (!f[1].length) R.noEntryBefore += T0.length;
      const hand = byForm.get(s);
      const had = f[1].length > 0;
      if (hand) { if (/^(quinque|totidem|uterque|utr.*que|quisque|cui(us)?que|quemque)$|dem$/.test(s)) f[0] = ''; for (const [a, ps] of hand) if (a[4] !== 'new' || !had) addCand(fi, [a[0], a[1], a[2]], ps.map(p => / — /.test(p) ? p : `${p} — ${a[1].replace(/ \(.*/, '').replace(/^ordinal number$/, 'adjective')}`), a[4]); }
      if (!f[1].length) {
        for (const enc of ['', 'que', 'ne']) {
          if (enc && !s.endsWith(enc)) continue;
          const hit = contracted.get(enc ? s.slice(0, -enc.length) : s);
          if (hit) { hit.slice(0, 6).forEach(([e, p]) => addCand(fi, e, [p])); if (enc) f[0] = enc; break; }
        }
      }
      for (const [cite, pos, mean, w] of CONJ) if (s === w) addCand(fi, [cite, pos, mean], [pos]);
    }
    // 3. names
    const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
    const found = {};
    for (const fi in surf) {
      const L = surf[fi], f = F[fi];
      const cap = L.filter(t => /^[A-ZÆŒ]/.test(t.w[0])).length;   // abram is also “maid” (accusative)
      if (!f[1].length || cap < L.length * .6) continue;
      const n = {}; L.forEach(t => t.en.forEach(x => { x = x.replace(/[’']s?$/, ''); if (/^[A-Z][a-zë]/.test(x)) n[x] = (n[x] || 0) + 1; }));
      const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
      if (!top || f[1].some(c => NAMES_SKIP.has(E[c[0]][0].split(',')[0]))) continue;
      const a = norm(top[0]), b = norm(L[0].w[0]), gl = f[1].map(c => E[c[0]][2]).join(' ').toLowerCase();
      const known = Object.values(NAMES_ALSO).includes(top[0]);
      if (a[0] !== b[0] || 1 - lev(a, b) / Math.max(a.length, b.length) < .5 || (!known && gl.includes(top[0].toLowerCase().slice(0, 5)) && !/^(Felix|Aquila|Heli|Asa|Zelotes|Dorcas|Crispus|Amos|Gaza|Anna|Silo|Cedar|Thema|Azanias)$/.test(top[0]))) continue;
      if (/^(Paul|Christ|Jesus|The|And|Lord|God|Sage|Most|My)$/.test(top[0]) || top[1] < L.length * .4) continue;
      (found[top[0]] = found[top[0]] || []).push([fi, L[0].w[0], lev(a, b)]);
    }
    for (const nm in found) {
      const obl = x => /(um|am|em|i|o|ae|e)$/.test(norm(x)) ? 1.5 : 0, best = found[nm].slice().sort((x, y) => x[2] + obl(x[1]) - y[2] - obl(y[1]))[0], cite = obl(best[1]) && best[2] ? nm : best[1];
      const old = E.find(e => e && e[1] === 'proper name' && e[2].startsWith(nm + ' ('));
      found[nm].forEach(([fi]) => addCand(+fi, old ? strip(old) : [cite, 'proper name', `${nm} (name of a person or place)`], [], (d, t) => /^[A-ZÆŒ]/.test(t.w[0]) && (!t.en.length || t.en.some(x => x.startsWith(nm)) || found[nm].length === 1 && surf[fi].length < 3)));
    }
    R.names = Object.keys(found).length; R.nameList = Object.keys(found).join(' ');
    // 4. choose
    const df = new Map(), gl = new Map();
    E.forEach((e, i) => {
      if (!e) return; const m = new Map();
      e[2].replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').split(/[;,]/).forEach((p, k) => p.split(/[^A-Za-z]+/).filter(Boolean).forEach(x => { const s = st(x), v = k < 3 ? 1 : .7; if (s && !(m.get(s) >= v)) m.set(s, v); }));
      e[2].split(/[^A-Za-z]+/).filter(Boolean).forEach(x => { const s = st(x); if (s && !m.has(s)) m.set(s, .35); });
      gl.set(i, m); for (const k of m.keys()) df.set(k, (df.get(k) || 0) + 1);
    });
    const NE = E.length, idf = s => Math.max(.12, Math.min(1, Math.log(NE / (df.get(s) || 1)) / Math.log(NE) * 1.25 - .15));
    const moves = {};
    for (const fi in surf) {
      const L = surf[fi], cs = F[fi][1], s = norm(L[0].w[0]);
      R.words += L.length;
      if (!cs.length) { R.noEntryAfter += L.length; continue; }
      const at = re => cs.findIndex(c => re.test(E[c[0]].join('|')));
      const ban = cs.map(c => { const k = E[c[0]].join('|'), m = E[c[0]][2].match(/^\(w\/-(\w+)/); return (m && !s.includes(norm(m[1]))) || BAN.some(r => r.test(k)); });
      if (ban.every(Boolean)) ban.fill(false);
      const partic = cs.map(c => /^verb/.test(E[c[0]][1]) && c.length > 1 && c.slice(1).every(p => /perfect passive.*participle|supine/.test(p)));
      for (const t of L) {
        t.dr = [...new Set(t.en.map(st).filter(Boolean))];
        const near = [-1, 1].some(d => { for (let i = t.p + d; t.V.l[i]; i += d) if (Array.isArray(t.V.l[i])) return ESSE.test(norm(t.V.l[i][0])); else if (/[.,:;?]/.test(t.V.l[i])) return false; return false; });
        t.s = cs.map((c, i) => { if (ban[i] || (E[c[0]][1] === 'proper name' && !/^[A-ZÆŒ]/.test(t.w[0])) || (/^datum, dati/.test(E[c[0]][0]) && !t.dr.includes('gift'))) return -1; let v = 0; const m = gl.get(c[0]); for (const x of t.dr) if (m.has(x)) v += m.get(x) * idf(x); return Math.min(1.2, v) + (partic[i] ? (near ? .25 : -.2) : 0); });
      }
      const pri = cs.map((c, i) => ban[i] ? -9 : L.reduce((a, t) => a + t.s[i], 0) / L.length);
      const keep = s === 'in' || cs.length < 2;
      for (const t of L) {
        const was = Math.min(t.w[3] || 0, cs.length - 1);
        let b = was;
        if (!keep) { const sc = cs.map((c, i) => t.s[i] + .8 * pri[i] + (i === was ? .25 : 0) - (/^verb/.test(E[c[0]][1]) && !/^verb/.test(E[cs[was][0]][1]) ? .2 : 0)); sc.forEach((v, i) => { if (v > sc[b] + 1e-9) b = i; }); }
        t.b = b;
      }
      // qui, quis: relative, question, or "any" after si / ne / num
      const rel = at(/^qui[^|]*\|pronoun\|who; that; which/), int = at(/^qui[^|]*\|pronoun\|who\/what\/which\?/), ind = at(/^qui[^|]*\|pronoun\|(any; anyone|anyone\/anybody)/), cj = cs.findIndex(c => CONJ.some(k => k[0] === s && k[2] === E[c[0]][2]));
      if (rel >= 0 || int >= 0) for (const t of L) {
        const l = t.V.l, dw = t.V.d.filter(Array.isArray);
        let q = false, n = 0, prev = '', next = '';
        for (let i = t.p + 1; i < l.length; i++) if (!Array.isArray(l[i])) { if (/\?/.test(l[i])) { q = true; break; } if (/[.:;!]/.test(l[i])) break; } else if (!next) next = norm(l[i][0]);
        for (let i = t.p - 1; i >= 0; i--) if (Array.isArray(l[i])) { n++; if (!prev) prev = norm(l[i][0]); if (n > 1) break; } else if (/[.,:;?!«"]/.test(l[i])) break;
        const pq = /^(quis|quid)$/.test(s), lead = !n || (n === 1 && LEADIN.test(prev)), d = new Set(t.dr);
        if (cj >= 0) {
          // the Greek or Hebrew word behind the linked English settles quod = because/that or who/which
          const strongs = (t.w[4] || []).map(k => dw[k] && dw[k][1]).filter(x => x >= 0).map(x => (T === 'N' ? t.V.g : t.V.hb || [])).length ? (t.w[4] || []).map(k => { const gi = dw[k] && dw[k][1], G = (T === 'N' ? t.V.g : t.V.hb || []).filter(Array.isArray); return gi >= 0 && G[gi] ? String(G[gi][1]) : ''; }) : [];
          let c = false;
          if (s === 'quod') c = next === 'si' || d.has('becaus') || d.has('for') || d.has('if') || /^(eo|propterea|idcirco|pro|nisi)$/.test(prev) || strongs.some(x => T === 'N' ? /^(3754|1360|1063|1437|3739x)$/.test(x) : /^3588$/.test(x));
          if (s === 'quam') c = t.dr.some(x => THAN.has(x) || x === st('than') || x === st('how')) || /(ior|ius|iores|iora|iorem|ioris|iori|iore)$|^(magis|plus|potius|minus|prius|melius|tam|ante|post|postea|aliud|alius|priusquam)$/.test(prev) || /^(mult|magn|bon|pulchr|dilect|plurim|suau|specios|terribil|admirabil|angust)/.test(next);
          if (s === 'quo') c = !LEADIN.test(prev) && (d.has(st('whither')) || d.has('where') || d.has(st('where')));
          if (c) { t.b = cj; continue; }
        }
        if (!/^qui[,|]/.test(E[cs[t.b][0]][0] + '|') && t.b !== cj) continue;
        if (ind >= 0 && /^(si|ne|nisi|num|siue)$/.test(prev) && s !== 'qui' && s !== 'quae') t.b = ind;
        else if (pq && int >= 0) t.b = int;
        else if (q && lead && int >= 0 && !d.has('that') && !(s === 'qui' && d.has('he'))) t.b = int;
        else if (rel >= 0) t.b = rel; else if (int >= 0) t.b = int;
      }
      // in: "into" with the accusative, "in, on" with the ablative, judged by the next word that has a case
      const inAbl = s === 'in' ? at(/^in\|preposition\|in, on, at/) : -1, inAcc = s === 'in' ? at(/^in\|preposition\|into/) : -1;
      if (inAbl >= 0 && inAcc >= 0) for (const t of L) {
        let kind = '';
        for (const x of t.V.l.slice(t.p + 1, t.p + 8)) {
          if (!Array.isArray(x)) { if (/[.:;?]/.test(x)) break; continue; }
          const c = F[x[1]][1][x[3] || 0], ps = c && !/^verb/.test(E[c[0]][1]) ? c.slice(1).join(' ') : c ? c.slice(1).filter(p => /participle/.test(p)).join(' ') : '';
          const ac = /accusative/.test(ps), ab = /ablative/.test(ps);
          if (ac !== ab) { kind = ac ? 'acc' : 'abl'; break; }
          if (/genitive|nominative/.test(ps)) continue;
        }
        const en = t.en.map(x => x.toLowerCase());
        if (en.includes('into')) kind = 'acc';
        if (!kind) kind = en.some(x => /^(into|unto|to|against|for|toward|towards)$/.test(x)) ? 'acc' : 'abl';
        t.b = kind === 'acc' ? inAcc : inAbl;
      }
      // eo quod = "because": the adverb
      const eoAdv = s === 'eo' ? at(/^eo\|adverb/) : -1;
      if (eoAdv >= 0) for (const t of L) { const nx = t.V.l.slice(t.p + 1).find(Array.isArray); if (nx && norm(nx[0]) === 'quod') t.b = eoAdv; }
      for (const [k, use] of force[fi] || []) for (const t of L) if (use === true || use(new Set(t.en.map(x => x.toLowerCase())), t)) t.b = k;
      for (const t of L) {
        const was = t.w[3] || 0;
        if (was !== t.b) { R.changed++; const k = `${t.w[0]}: ${E[cs[Math.min(was, cs.length - 1)][0]][0].split(',')[0]}=${E[cs[Math.min(was, cs.length - 1)][0]][2].slice(0, 22)} → ${E[cs[t.b][0]][0].split(',')[0]}=${E[cs[t.b][0]][2].slice(0, 26)}`; (moves[k] = moves[k] || []).push(t.dr.join('+') || '-'); t.w[3] = t.b; }
      }
    }
    R.moves = moves;
    // 5. concordance
    const conc = {};
    for (const f of books) for (const ch of f.data.chapters) for (const V of ch) for (const w of V.l) if (Array.isArray(w)) { const c = F[w[1]][1][w[3] || 0]; if (c) { const a = conc[c[0]] = conc[c[0]] || []; a.push(V.n); } }
    const enc = a => { const u = [...new Set(a)].sort((x, y) => x - y); return u.map((x, i) => i ? x - u[i - 1] : x).join(','); };
    const out = {}; Object.keys(conc).map(Number).sort((a, b) => a - b).forEach(k => out[k] = enc(conc[k]));
    R.concBefore = Object.keys(X.concLatin).length; R.concAfter = Object.keys(out).length; R.same = Object.keys(out).filter(k => out[k] === X.concLatin[k]).length;
    X.concLatin = out;
    save(LX); books.forEach(save);
  }
  const lines = [];
  for (const T in rep) { const { moves, nameList, ...r } = rep[T]; lines.push(T + ' ' + JSON.stringify(r)); if (dry) { lines.push('names: ' + nameList); Object.entries(moves).sort((a, b) => b[1].length - a[1].length).forEach(([k, v]) => { const c = {}; v.forEach(x => c[x] = (c[x] || 0) + 1); lines.push(`${T} ${v.length} ${k} | ${Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x.join(' ')).join(', ')}`); }); } }
  return lines.join('\n');
}
