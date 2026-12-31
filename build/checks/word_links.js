// Word links verified by hand: a rebuild of the links must not undo them.
//   osascript -l JavaScript build/checks/word_links.js [data dir]
// Each line: verse, Douay-Rheims word, its Vulgate word, the start of the Hebrew or Greek word behind that ("" = not checked,
// "-" = the Vulgate word must have no Hebrew or Greek link: these once pointed to an unrelated word).
// A word that comes more than once in its verse is given with its number: "love#2".
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, 4, null).js;
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
const LINKS = [
  ['GEN 1:1', 'created', 'creavit', 'ברא'], ['GEN 1:2', 'moved', 'ferebatur', 'מרחפת'], ['GEN 1:2', 'of#1', 'abyssi', 'תהום'], ['GEN 1:2', 'darkness', 'tenebræ', 'וחשך'],
  ['JDG 16:26', 'lad', 'puero', ''], ['NEH 9:19', 'way#2', 'iter', ''], ['1CH 26:29', 'business', 'opera', ''], ['GEN 8:3', 'going', 'euntes', ''],
  ['PSA 23:1', 'ruleth', 'regit', 'רעי'], ['PSA 23:1', 'want', 'deerit', 'אחסר'], ['PSA 147:16', 'scattereth', 'spargit', ''], ['MIC 5:15', 'execute', 'faciam', ''],
  ['JHN 21:15', 'love', 'amo', 'φιλῶ'], ['JHN 21:15', 'lovest', 'diligis', 'ἀγαπᾷς'], ['JHN 3:16', 'loved', 'dilexit', 'ἠγάπησεν'], ['JHN 3:16', 'world', 'mundum', 'κόσμον'],
  ['MAT 6:12', 'debts', 'debita', 'ὀφειλήματα'], ['MAT 9:17', 'new#1', 'novum', 'νέον'], ['LUK 18:34', 'understood#2', 'intelligebant', 'ἐγίνωσκον'], ['ACT 7:36', 'doing', 'faciens', ''],
  ['ACT 2:35', 'make', 'ponam', ''], ['HAB 1:14', 'ruler', 'principem', ''], ['WIS 8:3', 'glorifieth', 'glorificat', ''], ['1CO 4:20', 'of', 'Dei', ''],
  ['SNG 8:5', 'apple', 'malo', 'התפוח'], ['2KI 20:12', 'heard', 'audierat', 'שמע'],
  ['PSA 37:35', 'cedars', 'cedros', '-'], ['EXO 12:31', 'sacrifice', 'immolate', 'עבדו'], ['GEN 38:8', 'son', 'filium', '-'], ['LAM 4:11', 'Caph', 'Caph', '-'],
  ['RUT 1:13', 'distress', 'angustia', 'מר'], ['RUT 1:16', 'people#1', 'Populus', 'עמך'], ['RUT 4:4', 'buy#2', 'emam', 'אגאל'], ['RUT 2:14', 'heaped', 'congessit', 'ויצבט'],
  ['GEN 1:16', 'lesser', 'minus', 'הקטן'], ['GEN 3:6', 'behold', 'aspectuque', 'להשכיל'], ['GEN 6:3', 'remain', 'permanebit', 'ידון'], ['GEN 6:14', 'pitch', 'linies', 'וכפרת'], ['GEN 1:11', 'bring', 'Germinet', 'תדשא'],   // read by hand (build/links/hand/)
  ['MRK 1:4', 'penance', 'pœnitentiæ', 'μετανοίας'], ['MRK 1:13', 'beasts', 'bestiis', 'θηρίων'], ['MRK 2:26', 'who', 'qui', 'τοῖς'], ['MRK 5:7', 'What', 'Quid', 'Τί'], ['MRK 6:24', 'to', 'matri', 'μητρὶ'],
  ['MRK 8:33', 'that#1', 'quæ', 'τὰ'], ['MRK 9:14', 'his', 'suos', '-'], ['MRK 10:29', 'father', 'patrem', 'πατέρα'], ['MRK 10:43', 'greater', 'major', 'μέγας'], ['MRK 12:17', 'Caesar', 'Cæsari', 'Καίσαρι'],
  ['MRK 12:24', 'power', 'virtutem', 'δύναμιν'], ['MRK 14:4', 'waste', 'perditio', 'ἀπώλεια'], ['MRK 14:41', 'sinners', 'peccatorum', 'ἁμαρτωλῶν'], ['MRK 14:72', 'began', 'cœpit', 'ἐπιβαλὼν'], ['MRK 15:34', 'why', 'quid', 'τί'],
  ['MRK 15:44', 'already#2', 'jam', 'πάλαι'], ['MRK 16:18', 'recover', 'bene', 'καλῶς'], ['MRK 14:27', 'night', 'nocte', '-'], ['MRK 13:17', 'child', 'prægnantibus', 'γαστρὶ'],
  ['MAT 22:21', 'Caesar’s#1', 'Cæsaris', 'Καίσαρος'], ['MAT 22:21', 'Caesar', 'Cæsari', 'Καίσαρι'], ['MAT 19:18', 'steal', 'furtum', 'κλέψεις'], ['MAT 6:14', 'offences#2', 'delicta', '-'],
  ['MAT 9:18', 'As', 'loquente', 'λαλοῦντος'], ['MAT 25:42', 'gave#2', 'dedistis', 'ἐποτίσατέ'], ['MAT 26:74', 'he#2', 'novisset', 'οἶδα'], ['MAT 25:44', 'did#2', 'ministravimus', 'διηκονήσαμέν'], ['MAT 7:22', 'name#1', 'nomine', 'ὀνόματι'],
  ['MAT 5:8', 'heart', 'corde', 'καρδίᾳ'], ['MAT 5:43', 'hate', 'odio', 'μισήσεις'], ['MAT 6:30', 'faith', 'fidei', 'ὀλιγόπιστοι'], ['MAT 16:18', 'rock', 'petram', 'πέτρᾳ'], ['MAT 28:19', 'baptizing', 'baptizantes', 'βαπτίζοντες'],
  ['MAT 21:5', 'yoke', 'subjugalis', 'ὑποζυγίου'], ['MRK 6:5', 'he#1', 'poterat', 'ἐδύνατο'],
  ['LUK 1:11', 'altar', 'altaris', 'θυσιαστηρίου'], ['LUK 1:28', 'blessed', 'benedicta', '-'], ['LUK 6:38', 'measure#2', 'mensura', 'μέτρῳ'], ['LUK 8:40', 'were', 'erant', 'ἦσαν'], ['LUK 10:3', 'I', 'ego', '-'],
  ['LUK 11:39', 'full', 'plenum', 'γέμει'], ['LUK 14:32', 'peace', 'pacis', 'εἰρήνην'], ['LUK 15:18', 'heaven', 'cælum', 'οὐρανὸν'], ['LUK 16:6', 'bill', 'cautionem', 'γράμματα'], ['LUK 22:7', 'necessary', 'necesse', 'ἔδει'],
  ['LUK 23:7', 'those', 'illis', 'ταύταις'], ['LUK 23:34', 'not', 'non', 'οὐ'], ['LUK 23:40', 'thou#2', 'es', 'εἶ'], ['LUK 24:36', 'not', 'nolite', '-'], ['LUK 24:44', 'while', 'cum', 'ὢν'],
  ['JHN 1:27', 'preferred', 'factus', '-'], ['JHN 2:10', 'then', 'tunc', '-'], ['JHN 3:30', 'I', 'me', 'ἐμὲ'], ['JHN 4:21', 'nor', 'neque', 'οὔτε'], ['JHN 5:13', 'he', 'Is', 'Ὁ'], ['JHN 7:52', 'also', 'et', 'καὶ'],
  ['JHN 9:7', 'pool', 'natatoria', 'κολυμβήθραν'], ['JHN 11:39', 'stinketh', 'fœtet', 'ὄζει'], ['JHN 12:29', 'thundered', 'tonitruum', 'Βροντὴν'], ['JHN 13:26', 'dipped#2', 'intinxisset', 'βάψας'], ['JHN 14:27', 'as', 'quomodo', 'καθὼς'],
  ['JHN 15:4', 'bear', 'ferre', 'φέρειν'], ['JHN 15:9', 'Abide', 'Manete', 'μείνατε'], ['JHN 18:32', 'die', 'moriturus', 'ἀποθνήσκειν'], ['JHN 19:29', 'hyssop', 'hyssopo', 'ὑσσώπῳ'], ['JHN 19:36', 'bone', 'Os', 'Ὀστοῦν'], ['JHN 21:9', 'As', 'Ut', 'Ὡς'],
  ['ACT 2:26', 'my#2', 'mea', 'μου'], ['ACT 9:11', 'Strait', 'Rectus', 'Εὐθεῖαν'], ['ACT 10:11', 'by', 'initiis', 'ἀρχαῖς'], ['ACT 16:27', 'keeper', 'custos', 'δεσμοφύλαξ'], ['ACT 17:26', 'appointed', 'statuta', 'προστεταγμένους'],
  ['ACT 20:16', 'determined', 'Proposuerat', 'Κεκρίκει'], ['ACT 21:1', 'day', 'die', 'ἑξῆς'], ['ACT 21:13', 'my', 'meum', 'μου'], ['ACT 23:20', 'certain', 'certius', 'ἀκριβέστερον'], ['ACT 25:22', 'he', 'inquit', 'φησίν'],
  ['ACT 26:22', 'aided', 'adjutus', 'τυχὼν'], ['ACT 27:3', 'day', 'die', 'ἑτέρᾳ'], ['ACT 27:28', 'fathoms#1', 'passus', 'ὀργυιὰς'], ['ACT 5:31', 'Prince', 'principem', 'Ἀρχηγὸν'], ['ACT 23:15', 'know', 'cognituri', 'διαγινώσκειν'],
  ['ROM 1:20', 'world', 'mundi', 'κόσμου'], ['ROM 3:25', 'propitiation', 'propitiationem', 'ἱλαστήριον'], ['ROM 5:14', 'figure', 'forma', 'τύπος'], ['ROM 7:24', 'body', 'corpore', 'σώματος'], ['ROM 8:13', 'deeds', 'facta', 'πράξεις'],
  ['ROM 9:21', 'potter', 'figulus', 'κεραμεὺς'], ['ROM 11:20', 'unbelief', 'incredulitatem', 'ἀπιστίᾳ'], ['ROM 11:33', 'depth', 'altitudo', 'βάθος'], ['ROM 12:6', 'different', 'differentes', 'διάφορα'], ['ROM 12:16', 'minding', 'sapientes', 'φρονοῦντες'],
  ['ROM 13:4', 'sword', 'gladium', 'μάχαιραν'], ['ROM 13:7', 'tribute#1', 'tributum', 'φόρον'], ['ROM 13:12', 'passed', 'præcessit', 'προέκοψεν'], ['ROM 16:14', 'Hermes', 'Hermen', 'Ἑρμῆν'], ['ROM 16:9', 'Urbanus', 'Urbanum', 'Οὐρβανὸν'],
  ['1CO 2:9', 'entered', 'ascendit', 'ἀνέβη'], ['1CO 2:10', 'his', 'suum', '-'], ['1CO 3:8', 'are', 'sunt', 'εἰσιν'], ['1CO 3:22', 'come', 'futura', 'μέλλοντα'], ['1CO 4:9', 'appointed', 'destinatos', 'ἐπιθανατίους'],
  ['1CO 10:17', 'being', 'sumus', 'ἐσμεν'], ['1CO 11:31', 'would', 'dijudicaremus', 'διεκρίνομεν'], ['1CO 13:12', 'manner', 'ænigmate', 'αἰνίγματι'], ['1CO 14:10', 'example', 'puta', 'τύχοι'], ['1CO 15:24', 'nought', 'evacuaverit', 'καταργήσῃ'],
  ['1CO 15:41', 'stars', 'stellarum', 'ἀστέρων'], ['1CO 16:2', 'laying', 'recondens', 'θησαυρίζων'], ['1CO 16:8', 'tarry', 'Permanebo', 'ἐπιμενῶ'], ['1CO 7:35', 'power', 'facultatem', '-'], ['2CO 1:24', 'your#1', 'vestræ', 'ὑμῶν'],
  ['2CO 3:18', 'beholding', 'speculantes', 'κατοπτριζόμενοι'], ['2CO 4:18', 'While', 'contemplantibus', 'σκοπούντων'], ['2CO 5:9', 'labour', 'contendimus', 'φιλοτιμούμεθα'], ['2CO 7:7', 'mourning', 'fletum', 'ὀδυρμόν'], ['2CO 7:12', 'did', 'fecit', 'ἀδικήσαντος'],
  ['2CO 8:9', 'through', 'inopia', 'πτωχείᾳ'], ['2CO 9:1', 'superfluous', 'abundanti', 'περισσόν'], ['2CO 10:13', 'measured', 'mensus', 'ἐμέρισεν'], ['2CO 11:27', 'often', 'multis', 'πολλάκις'], ['2CO 12:15', 'spent', 'impendar', 'ἐκδαπανηθήσομαι'],
  ['2CO 12:20', 'animosities', 'animositates', 'θυμοί'],
  ['GAL 2:14', 'livest', 'vivis', 'ζῇς'], ['GAL 5:26', 'one', 'invicem', 'ἀλλήλους'], ['GAL 5:23', 'continency', 'continentia', 'ἐγκράτεια'], ['EPH 1:12', 'in', 'in', 'ἐν'], ['EPH 4:28', 'need', 'necessitatem', 'χρείαν'],
  ['EPH 6:12', 'powers', 'potestates', 'ἐξουσίας'], ['EPH 4:16', 'joint', 'juncturam', 'ἁφῆς'], ['PHP 1:20', 'whether', 'sive', 'εἴτε'], ['PHP 3:12', 'had', 'acceperim', 'ἔλαβον'], ['PHP 4:15', 'giving', 'dati', 'δόσεως'],
  ['PHP 2:3', 'esteem', 'arbitrantes', 'ἡγούμενοι'], ['COL 1:24', 'sufferings#2', 'passionum', 'θλίψεων'], ['COL 4:10', 'Barnabas', 'Barnabæ', 'Βαρνάβα'], ['COL 2:19', 'joints', 'nexus', 'ἁφῶν'], ['1TH 4:11', 'endeavour', 'operam', 'φιλοτιμεῖσθαι'],
  ['1TH 2:17', 'taken', 'desolati', 'ἀπορφανισθέντες'], ['2TH 1:3', 'thanks', 'Gratias', 'Εὐχαριστεῖν'], ['1TI 1:9', 'manslayers', 'homicidis', 'ἀνδροφόνοις'], ['1TI 1:9', 'murderers#2', 'matricidis', 'μητρολῴαις'], ['1TI 2:9', 'pearls', 'margaritis', 'μαργαρίταις'],
  ['1TI 5:22', 'not', 'nemini', 'μηδενὶ'], ['2TI 2:2', 'shall', 'erunt', 'ἔσονται'], ['2TI 1:5', 'that#1', 'ejus', '-'], ['TIT 1:4', 'beloved', 'dilecto', 'γνησίῳ'], ['PHM 1:8', 'though', 'habens', 'ἔχων'],
  ['HEB 1:12', 'as', 'velut', 'ὡσεὶ'], ['HEB 9:14', 'Holy', 'Sanctum', 'αἰωνίου'], ['HEB 11:38', 'caves', 'cavernis', 'ὀπαῖς'], ['HEB 4:6', 'did', 'introierunt', 'εἰσῆλθον'], ['JAS 3:4', 'turned', 'circumferuntur', 'μετάγεται'],
  ['JAS 5:10', 'suffering', 'exitus', 'κακοπαθίας'], ['1PE 4:15', 'coveter', 'appetitor', 'ἀλλοτριεπίσκοπος'], ['2PE 2:16', 'yoke', 'subjugale', 'ὑποζύγιον'], ['2PE 3:4', 'were', 'perseverant', 'διαμένει'], ['1JN 5:15', 'request#1', 'postulamus', 'ᾐτήκαμεν'],
  ['2JN 1:2', 'dwelleth', 'permanet', 'μένουσαν'], ['3JN 1:9', 'eminence', 'primatum', 'φιλοπρωτεύων'], ['JUD 1:12', 'plucked', 'eradicatæ', 'ἐκριζωθέντα'],
  ['REV 1:16', 'edged', 'parte', 'δίστομος'], ['REV 2:21', 'penance', 'pœnitentiam', 'μετανοήσῃ'], ['REV 3:18', 'fire', 'ignitum', 'πεπυρωμένον'], ['REV 5:11', 'thousands#1', 'millia', 'χιλιάδες'], ['REV 8:8', 'became', 'facta', 'ἐγένετο'],
  ['REV 11:17', 'art#1', 'es', 'ὢν'], ['REV 12:15', 'carried', 'trahi', 'ποταμοφόρητον'], ['REV 14:14', 'one', 'sedentem', 'καθήμενον'], ['REV 17:2', 'wine', 'vino', 'οἴνου'], ['REV 18:22', 'musicians', 'musicorum', 'μουσικῶν'],
  ['REV 20:6', 'is', 'Beatus', 'μακάριος'], ['REV 22:5', 'ever#1', 'sæcula', 'αἰῶνας'], ['REV 22:15', 'servers', 'servientes', 'εἰδωλολάτραι'],
  ['GEN 1:16', 'light#1', 'luminare', 'המאור'], ['GEN 2:7', 'slime', 'limo', 'עפר'], ['GEN 3:15', 'crush', 'conteret', 'ישופך'], ['GEN 4:7', 'lust', 'appetitus', 'תשוקתו'], ['GEN 12:6', 'noble', 'illustrem', 'מורה'],
  ['GEN 14:23', 'latchet', 'corigiam', 'שרוך'], ['GEN 15:6', 'reputed', 'reputatum', 'ויחשבה'], ['GEN 18:12', 'laughed', 'risit', 'ותצחק'], ['GEN 24:14', 'pitcher', 'hydriam', 'כדך'], ['GEN 28:12', 'ladder', 'scalam', 'סלם'],
  ['GEN 30:37', 'poplar', 'populeas', 'לבנה'], ['GEN 33:15', 'accompany', 'socii', 'עמך'], ['GEN 37:3', 'coat', 'tunicam', 'כתנת'], ['GEN 38:14', 'veil', 'theristrum', 'בצעיף'], ['GEN 41:56', 'famine', 'fames', 'והרעב'],
  ['GEN 44:5', 'cup', 'scyphus', '-'], ['GEN 45:26', 'awaked', 'evigilans', 'ויפג'], ['GEN 49:10', 'sceptre', 'sceptrum', 'שבט'], ['GEN 49:22', 'growing', 'accrescens', 'פרת'], ['GEN 50:26', 'embalmed', 'conditus', 'ויחנטו'],
  ['EXO 2:3', 'bulrushes', 'scirpeam', 'גמא'], ['EXO 3:2', 'bush', 'rubi', 'הסנה'], ['EXO 7:17', 'rod', 'virga', 'במטה'], ['EXO 8:16', 'sciniphs', 'sciniphes', 'לכנם'], ['EXO 9:9', 'boils', 'ulcera', 'לשחין'],
  ['EXO 12:15', 'leaven', 'fermentum', 'שאר'], ['EXO 12:22', 'hyssop', 'hyssopi', 'אזוב'], ['EXO 15:1', 'canticle', 'carmen', 'השירה'], ['EXO 16:13', 'quails', 'coturnix', 'השלו'], ['EXO 17:5', 'Go', 'Antecede', 'עבר'],
  ['EXO 20:4', 'graven', 'sculptile', 'פסל'], ['EXO 21:6', 'ear', 'aurem', 'אזנו'], ['EXO 25:18', 'cherubims', 'cherubim', 'כרבים'], ['EXO 25:31', 'candlestick', 'candelabrum', 'מנרת'], ['EXO 28:29', 'judgment', 'judicii', 'המשפט'],
  ['EXO 29:17', 'pieces', 'frusta', 'לנתחיו'], ['EXO 30:6', 'ark', 'arcam', 'ארן'], ['EXO 30:18', 'laver', 'labrum', 'כיור'], ['EXO 33:1', 'Go', 'Vade', 'לך'], ['EXO 34:29', 'horned', 'cornuta', 'קרן'],
  ['LEV 1:14', 'turtles', 'turturibus', 'התרים'], ['LEV 2:4', 'oven', 'clibano', 'תנור'], ['LEV 4:9', 'liver', 'jecoris', 'הכבד'], ['LEV 7:30', 'breast', 'pectusculum', 'החזה'], ['LEV 8:8', 'rational', 'rationali', 'החשן'],
  ['LEV 10:1', 'censers', 'thuribulis', 'מחתתו'], ['LEV 11:7', 'swine', 'sus', 'החזיר'], ['LEV 13:45', 'mouth', 'os', 'שפם'], ['LEV 14:4', 'hyssop', 'hyssopum', 'ואזב'], ['LEV 16:21', 'sins', 'peccata', 'חטאתם'],
  ['LEV 18:18', 'rival', 'pellicatum', 'לצרר'], ['LEV 19:18', 'friend', 'amicum', 'לרעך'], ['LEV 19:32', 'hoary', 'cano', 'שיבה'], ['LEV 23:10', 'sheaves', 'manipulos', 'עמר'], ['LEV 23:40', 'palm', 'palmarum', 'תמרים'],
  ['LEV 24:7', 'frankincense', 'thus', 'לבנה'], ['LEV 25:10', 'remission', 'remissionem', 'דרור'], ['LEV 25:28', 'jubilee', 'jubilæum', 'היובל'], ['LEV 26:30', 'high', 'excelsa', 'במתיכם'], ['LEV 27:30', 'tithes', 'decimæ', 'מעשר'],
  ['NUM 1:3', 'war', 'fortium', 'צבא'], ['NUM 5:14', 'jealousy', 'zelotypiæ', 'קנאה'], ['NUM 6:5', 'razor', 'novacula', 'תער'], ['NUM 7:89', 'voice', 'vocem', 'הקול'], ['NUM 10:2', 'trumpets', 'tubas', 'חצוצרת'],
  ['NUM 11:5', 'garlic', 'allia', 'השומים'], ['NUM 11:7', 'coriander', 'coriandri', 'גד'], ['NUM 13:33', 'locusts', 'locustæ', 'כחגבים'], ['NUM 16:32', 'mouth', 'os', 'פיה'], ['NUM 17:8', 'almonds', 'amygdalas', 'שקדים'],
  ['NUM 19:2', 'red', 'rufam', 'אדמה'], ['NUM 20:11', 'rod', 'virga', 'במטהו'], ['NUM 21:9', 'serpent', 'serpentem', 'נחש'], ['NUM 22:28', 'ass', 'asinæ', 'האתון'], ['NUM 25:7', 'dagger', 'pugione', 'רמח'],
  ['NUM 31:22', 'tin', 'stannum', 'הבדיל'], ['NUM 33:55', 'nails', 'clavi', 'לשכים'], ['NUM 35:1', 'plains', 'campestribus', 'בערבת'], ['NUM 35:6', 'refuge', 'auxilia', 'המקלט'], ['NUM 35:19', 'kinsman', 'Propinquus', 'גאל'],
  ['DEU 1:31', 'carried', 'portavit', 'נשאך'], ['DEU 3:5', 'gates', 'portisque', 'דלתים'], ['DEU 4:12', 'voice', 'Vocem', 'קול'], ['DEU 6:5', 'strength', 'fortitudine', 'מאדך'], ['DEU 6:7', 'children', 'filiis', 'לבניך'],
  ['DEU 7:20', 'hornets', 'crabrones', 'הצרעה'], ['DEU 8:3', 'bread', 'pane', 'הלחם'], ['DEU 8:17', 'might', 'Fortitudo', 'כחי'], ['DEU 8:17', 'strength', 'robur', 'ועצם'], ['DEU 9:21', 'calf', 'vitulum', 'העגל'],
  ['DEU 11:14', 'oil', 'oleum', 'ויצהרך'], ['DEU 14:13', 'vulture', 'vulturem', 'האיה'], ['DEU 19:5', 'axe', 'securis', 'בגרזן'], ['DEU 21:17', 'double', 'duplicia', 'שנים'], ['DEU 23:4', 'Beor', 'Beor', 'בעור'],
  ['DEU 25:4', 'muzzle', 'os', 'תחסם'], ['DEU 28:49', 'eagle', 'aquilæ', 'הנשר'], ['DEU 32:10', 'apple', 'pupillam', 'כאישון'], ['DEU 32:15', 'kicked', 'recalcitravit', 'ויבעט'], ['DEU 33:27', 'arms', 'brachia', 'זרעת'],
  ['JOS 1:8', 'mouth', 'ore', 'מפיך'], ['JOS 2:15', 'cord', 'funem', 'בחבל'], ['JOS 2:18', 'scarlet', 'coccineus', 'השני'], ['JOS 4:6', 'sign', 'signum', 'אות'], ['JOS 5:12', 'manna', 'manna', 'המן'],
  ['JOS 6:20', 'walls', 'muri', 'החומה'], ['JOS 7:21', 'garment', 'pallium', 'אדרת'], ['JOS 8:18', 'shield', 'clypeum', 'בכידון'], ['JOS 9:4', 'bottles', 'utres', 'ונאדות'], ['JOS 10:11', 'hailstones', 'grandinis', 'הברד'],
  ['JOS 10:13', 'enemies', 'inimicis', 'איביו'], ['JOS 13:22', 'soothsayer', 'ariolum', 'הקוסם'], ['JOS 14:8', 'heart', 'cor', 'לב'], ['JOS 14:11', 'strong', 'valens', 'חזק'], ['JOS 15:18', 'ass', 'asino', 'החמור'],
  ['JOS 17:18', 'cut', 'succides', 'ובראתו'], ['JOS 22:22', 'knoweth', 'novit', 'ידע'], ['JOS 24:12', 'hornets', 'crabrones', 'הצרעה'], ['JOS 24:15', 'house', 'domus', 'וביתי'], ['JOS 24:32', 'bones', 'Ossa', 'עצמות'],
  ['JOS 7:3', 'city', 'civitatem', 'העי'],
  ['MRK 14:24', 'new', 'novi', '-'], ['MRK 14:68', 'crew', 'cantavit', 'ἐφώνησεν'], ['MAT 11:23', 'wrought', 'factæ', 'ἐγενήθησαν'], ['JHN 13:14', 'one', 'alter', 'ἀλλήλων'],
  ['MAT 1:2', 'And#1', 'autem', 'δὲ'], ['MAT 1:3', 'And#1', 'autem', 'δὲ'], ['GAL 3:21', 'God#2', 'Absit', ''], ['ROM 13:9', 'shalt#5', 'concupisces', ''],
];
// Vulgate words tied directly to a Septuagint word (V.lg), "-" = not tied; and whether the word card calls the link uncertain
const DIRECT = [['JOS 7:3', 'sed', 'ἀλλʼ', false], ['JER 1:2', 'tertiodecimo', 'τρισκαιδεκάτου', false], ['PSA 107:27', 'Turbati', 'ἐταράχθησαν', false], ['RUT 1:18', 'suos', '-', false], ['GEN 4:9', 'num', 'μὴ', false], ['RUT 1:13', 'magis', 'ὑπὲρ', true]];
const DOUBT = [['RUT 4:6', 'l', 'carere', true], ['RUT 1:1', 'l', 'fames', false], ['GEN 1:1', 'l', 'creavit', false], ['GEN 3:6', 'l', 'aspectuque', false], ['GEN 1:1', 'd', 'created', false]];
function run(argv) {
  const dir = argv[0] || 'data', books = {}, bad = [];
  const plain = s => s.normalize('NFD').replace(/[\u0591-\u05c7]/g, '').normalize('NFC');
  for (const [ref, dw, lw, hw] of LINKS) {
    const [code, cv] = ref.split(' '), [c, v] = cv.split(':').map(Number);
    const B = books[code] ||= parseData(read(`${dir}/book_${code}.js`)), V = B.chapters[c - 1].find(x => x.v === v);
    const D = V.d.filter(Array.isArray), L = V.l.filter(Array.isArray), [w, k] = dw.split('#');
    const d = D.filter(x => x[0] === w)[(k || 1) - 1];
    if (!d) { bad.push(`${ref}: no “${dw}”`); continue; }
    const l = L[d[1]];
    if (!l || l[0] !== lw) { bad.push(`${ref} ${dw} → ${l ? l[0] : 'nothing'}, not ${lw}`); continue; }
    if (hw === '-') { if (l[2] >= 0) bad.push(`${ref} ${lw} is linked again, though nothing stands behind it`); continue; }
    if (hw) { const h = (V.hb && V.hb.length ? V.hb : V.g)[l[2]]; if (!h || !plain(h[0]).startsWith(hw)) bad.push(`${ref} ${lw} → ${h ? h[0] : 'nothing'}, not ${hw}`); }
  }
  const verse = ref => { const [code, cv] = ref.split(' '), [c, v] = cv.split(':').map(Number); return (books[code] ||= parseData(read(`${dir}/book_${code}.js`))).chapters[c - 1].find(x => x.v === v); };
  const marked = (V, k, i) => !!(V.uq && V.uq[k] && V.uq[k].includes(i));
  for (const [ref, lw, gw, q] of DIRECT) {
    const V = verse(ref), j = V.l.filter(Array.isArray).findIndex(x => x[0] === lw), at = (V.lg || []).findIndex((x, k) => k % 2 === 0 && x === j), g = at < 0 ? '-' : V.g[V.lg[at + 1]][0];
    if (j < 0 || !g.normalize('NFC').startsWith(gw.normalize('NFC'))) bad.push(`${ref} ${lw} → ${g} in the Septuagint, not ${gw}`);
    else if (marked(V, 'x', j) !== q) bad.push(`${ref} ${lw} → ${g}: ${q ? 'not ' : ''}marked uncertain`);
  }
  for (const [ref, k, w, q] of DOUBT) {
    const V = verse(ref), i = V[k].filter(Array.isArray).findIndex(x => x[0] === w);
    if (i < 0 || marked(V, k, i) !== q) bad.push(`${ref} ${w}: ${i < 0 ? 'not found' : q ? 'not marked uncertain' : 'marked uncertain'}`);
  }
  // One Latin word must not collect the same English word from several parts of its verse ("et: And And and"); an unbroken run ("as long as") is fine.
  // A few are right (one Latin word, said twice in English); read by hand: at most 80 words in a book; all books together: at most 6000 (there were 55,000)
  const files = ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError(dir, null)).map(f => f.match(/^book_(\w+)\.js$/)).filter(Boolean).map(m => m[1]);
  let all = 0;
  for (const code of files) {
    const B = books[code] ||= parseData(read(`${dir}/book_${code}.js`)); let n = 0;
    for (const V of B.chapters.flat()) {
      if (!V.d || !V.l) continue;
      const D = V.d.filter(Array.isArray), by = {};
      D.forEach((w, i) => { if (w[1] >= 0) (by[w[1]] ||= []).push(i); });
      for (const ii of Object.values(by)) if (ii[ii.length - 1] - ii[0] + 1 !== ii.length && new Set(ii.map(i => D[i][0].toLowerCase())).size < ii.length) n += ii.length;
    }
    all += n;
    if (['MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV'].includes(code) && n > 80) bad.push(`${code}: ${n} English words repeated under one Latin word`);
  }
  if (all > 6000) bad.push(`${all} English words repeated under one Latin word in the whole Bible`);
  if (bad.length) throw new Error(`word links: ${bad.length} hand-checked link(s) lost:\n  ` + bad.join('\n  '));
  return `word links: all ${LINKS.length + DIRECT.length + DOUBT.length} hand-checked links hold; ${all} English words repeated under one Latin word`;
}
