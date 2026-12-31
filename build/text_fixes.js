/* Typing mistakes in the Douay-Rheims source (eBible engDRA), put right in data/book_*.js after the books are built and linked;
 * also the space the Vulgate source leaves before some ! and ? (“Heu !”), which most of it does not; and the mistakes of the
 * scanned Challoner notes and Catena Aurea (NOTE_FIX).
 * Run from the main folder: osascript -l JavaScript build/text_fixes.js        (add "dry" to only show the changes)
 * Each fix: [book, chapter, verse, the words as the source has them, the words as the 1899 edition prints them].
 * Words kept from the source keep their links to the Vulgate; new words have none. Running it again changes nothing. */
ObjC.import('Foundation');
const FIX = [
  ['JER', 6, 10, 'reproach: and and they', 'reproach: and they'],
  ['JER', 26, 2, 'thee to to speak', 'thee to speak'],
  ['JER', 32, 8, 'son cam to me', 'son came to me'],
  ['JER', 32, 8, 'word of the to the entry', 'word of the Lord to the entry'],
  ['JER', 32, 8, 'and said me: Buy my held, which is in in the land', 'and said to me: Buy my field, which is in Anathoth in the land'],
  ['JER', 32, 8, 'inheritance is thins', 'inheritance is thine'],
  ['JER', 32, 8, 'I understood this was', 'I understood that this was'],
  ['1CO', 8, 3, 'if any any love', 'if any man love'],
  ['2CH', 32, 4, 'come, and And abundance', 'come, and find abundance'],
  ['HOS', 11, 1, 'king of Israel Israel was', 'king of Israel passed away. Israel was'],
  ['JER', 7, 6, 'opress', 'oppress'], ['JER', 7, 19, 'contenance', 'countenance'], ['JER', 13, 2, 'accoding', 'according'],
  ['JER', 15, 15, 'sufferred', 'suffered'], ['JER', 19, 8, 'astonishent', 'astonishment'], ['JER', 22, 21, 'properity', 'prosperity'],
  ['TOB', 7, 4, 'captiveof', 'captive of'], ['EZR', 8, 29, 'beep', 'keep'], ['HEB', 7, 8, 'thithes', 'tithes'], ['MRK', 2, 16, 'disiples', 'disciples'],
  ['2MA', 6, 30, 'grevious', 'grievous'], ['LUK', 17, 35, 'keft', 'left'], ['LUK', 9, 57, 'withersoever', 'whithersoever'], ['PSA', 76, 3, 'battie', 'battle'],
  ['ISA', 5, 2, 'broutht', 'brought'], ['ISA', 5, 5, 'wnat', 'what'], ['ISA', 25, 9, 'joyfull', 'joyful'], ['BAR', 3, 35, 'cheerfu', 'cheerful'],
  ['MAT', 8, 6, 'grieviously', 'grievously'], ['2KI', 14, 28, 'velour', 'valour'], ['2CO', 7, 1, 'sactification', 'sanctification'],
  ['2CO', 10, 5, 'exhalteth', 'exalteth'], ['1TH', 2, 14, 'coutrymen', 'countrymen'], ['BAR', 1, 18, 'harkened', 'hearkened'],
  ['MRK', 2, 18, 'disiples', 'disciples'], ['MRK', 9, 31, 'taught his disciple', 'taught his disciples'], ['MRK', 9, 44, 'Where there worm', 'Where their worm'], ['MRK', 14, 39, 'A going', 'And going'],
  ['MAT', 1, 10, 'Manesses', 'Manasses'], ['MAT', 7, 3, 'Any why', 'And why'], ['MAT', 9, 18, 'And he was', 'As he was'], ['MAT', 10, 36, 'And as a man’s', 'And a man’s'], ['MAT', 15, 22, 'grieviously', 'grievously'],
  ['MAT', 16, 1, 'Sadduccees', 'Sadducees'],
  ['LUK', 1, 11, 'alter', 'altar'], ['LUK', 3, 16, 'mightier that', 'mightier than'], ['LUK', 5, 37, 'old bottle', 'old bottles'], ['LUK', 7, 28, 'prophet that', 'prophet than'],
  ['LUK', 10, 18, 'lightening', 'lightning'], ['LUK', 11, 51, 'alter', 'altar'], ['LUK', 13, 7, 'Cut it done', 'Cut it down'], ['LUK', 16, 25, 'Lazareth', 'Lazarus'],
  ['LUK', 17, 24, 'lightening', 'lightning'], ['LUK', 18, 14, 'rather that', 'rather than'], ['LUK', 24, 28, 'drew night', 'drew nigh'],
  ['JHN', 4, 21, 'not in Jerusalem', 'nor in Jerusalem'], ['JHN', 9, 17, 'opened they eyes', 'opened thy eyes'], ['JHN', 10, 35, 'whom to word', 'whom the word'], ['JHN', 15, 6, 'and case him', 'and cast him'],
  ['JHN', 15, 6, 'and be burneth', 'and he burneth'], ['JHN', 15, 9, 'loved you', 'loved you. Abide in my love'], ['JHN', 19, 29, 'vinegar and hyssop', 'vinegar about hyssop'],
  ['ACT', 2, 26, 'and any tongue', 'and my tongue'], ['ACT', 8, 28, 'sitting in this chariot', 'sitting in his chariot'], ['ACT', 9, 11, 'called Stait', 'called Strait'],
  ['ACT', 10, 25, 'came to meet him, Cornelius came to meet him', 'came to meet him'], ['ACT', 18, 9, 'in the nights', 'in the night'], ['ACT', 21, 25, 'things strangles', 'things strangled'],
  ['ACT', 21, 37, 'May speak something', 'May I speak something'], ['ROM', 9, 8, 'children of God; buy they', 'children of God; but they'],
  ['1CO', 2, 10, 'by this Spirit', 'by his Spirit'], ['1CO', 3, 8, 'that watereth, ate one', 'that watereth, are one'], ['1CO', 3, 22, 'things to some', 'things to come'], ['1CO', 13, 12, 'I know I part', 'I know in part'],
  ['2CO', 7, 12, 'for his sake that I did', 'for his sake that did'],
  ['GAL', 5, 26, 'envying on another', 'envying one another'], ['EPH', 1, 12, 'hoped Christ', 'hoped in Christ'], ['EPH', 6, 12, 'principalities and power', 'principalities and powers'],
  ['PHP', 1, 20, 'wither', 'whether'], ['PHP', 3, 12, 'though I has', 'though I had'], ['COL', 4, 10, 'Barnabus', 'Barnabas'], ['HEB', 11, 38, 'caved', 'caves'],
  ['REV', 17, 2, 'whine', 'wine'],
  ['EXO', 6, 14, 'sons of Rubel', 'sons of Ruben'], ['EXO', 7, 17, 'with the rods that', 'with the rod that'], ['EXO', 8, 7, 'and the brought forth', 'and they brought forth'], ['EXO', 8, 22, 'in that lay', 'in that day'],
  ['EXO', 8, 24, 'into he houses', 'into the houses'], ['EXO', 10, 2, 'of they grandsons', 'of thy grandsons'], ['EXO', 10, 21, 'out they hand', 'out thy hand'], ['EXO', 10, 22, 'Moses stretch forth', 'Moses stretched forth'],
  ['EXO', 14, 26, 'forth they hand', 'forth thy hand'], ['EXO', 15, 7, 'of they glory', 'of thy glory'], ['EXO', 15, 8, 'the depth were', 'the depths were'], ['EXO', 16, 20, 'an it putrified', 'and it putrified'],
  ['EXO', 17, 5, 'Moses: God before', 'Moses: Go before'], ['EXO', 21, 29, 'an his owner', 'and his owner'], ['EXO', 23, 33, 'perhaps thy make', 'perhaps they make'], ['EXO', 23, 33, 'serve their god', 'serve their gods'],
  ['EXO', 26, 16, 'breadth on cubit', 'breadth one cubit'], ['EXO', 28, 29, 'judgement', 'judgment'], ['EXO', 29, 28, 'Aarons share', 'Aaron’s share'], ['EXO', 29, 34, 'consecrated flash', 'consecrated flesh'],
  ['EXO', 30, 36, 'thou has beaten', 'thou hast beaten'], ['EXO', 31, 14, 'do my work', 'do any work'], ['EXO', 32, 13, 'give to you seed', 'give to your seed'], ['EXO', 33, 1, 'saying: God, get', 'saying: Go, get'],
  ['EXO', 33, 1, 'thou has brought', 'thou hast brought'], ['EXO', 36, 12, 'meet on against', 'meet one against'], ['EXO', 39, 10, 'topaz, and emerald', 'topaz, and an emerald'],
  ['LEV', 1, 10, 'hocks', 'flocks'], ['LEV', 4, 9, 'hanks', 'flanks'], ['LEV', 5, 18, 'hocks', 'flocks'], ['LEV', 7, 12, 'leaves', 'loaves'],
  ['LEV', 7, 13, 'leaves', 'loaves'], ['LEV', 8, 27, 'wile', 'while'], ['LEV', 8, 32, 'leaves', 'loaves'], ['LEV', 11, 23, 'dying', 'flying'],
  ['LEV', 13, 51, 'it if grown', 'it is grown'], ['LEV', 13, 51, 'a Axed', 'a fixed'], ['LEV', 14, 3, 'shall And that', 'shall find that'], ['LEV', 14, 17, 'left band', 'left hand'],
  ['LEV', 14, 21, 'hour', 'flour'], ['LEV', 15, 5, 'ally', 'any'], ['LEV', 19, 7, 'ally', 'any'], ['LEV', 20, 20, 'mall', 'man'],
  ['LEV', 21, 8, 'leaves', 'loaves'], ['LEV', 23, 11, 'shed', 'sheaf'], ['LEV', 23, 13, 'hour', 'flour'], ['LEV', 23, 16, 'marrow', 'morrow'],
  ['LEV', 23, 17, 'leaves', 'loaves'], ['LEV', 23, 18, 'leaves', 'loaves'], ['LEV', 23, 18, 'libations far', 'libations for'], ['LEV', 23, 20, 'leaves', 'loaves'],
  ['LEV', 23, 24, 'with she sound', 'with the sound'], ['LEV', 23, 32, 'you shell', 'you shall'], ['LEV', 24, 2, 'dearest', 'clearest'], ['LEV', 24, 5, 'hour', 'flour'],
  ['LEV', 24, 5, 'leaves', 'loaves'], ['LEV', 24, 7, 'dearest', 'clearest'], ['LEV', 25, 19, 'mall’s', 'man’s'], ['LEV', 26, 3, 'rein', 'rain'],
  ['LEV', 26, 9, 'shell', 'shall'], ['LEV', 26, 22, 'held', 'field'], ['LEV', 27, 3, 'sides', 'sicles'], ['LEV', 27, 6, 'sides', 'sicles'],
  ['LEV', 27, 7, 'aisles', 'sicles'], ['LEV', 27, 8, 'pay tile estimation', 'pay the estimation'], ['LEV', 27, 8, 'before tile priest', 'before the priest'], ['LEV', 27, 9, 'ally', 'any'],
  ['LEV', 27, 11, 'if my man', 'if any man'], ['LEV', 27, 16, 'sides', 'sicles'], ['LEV', 27, 25, 'side', 'sicle'],
];
// The same for the Vulgate: [book, chapter, verse, the source’s word, the right word]; the right word must stand elsewhere in the book, whose dictionary form it takes.
// (A rebuilt lexicon.js must be made after this: its Latin concordance counts these words.) 'name': a proper name with no dictionary entry, only its spelling is put right.
const LATIN_FIX = [['MAT', 25, 42, 'desistis', 'dedistis'], ['LUK', 3, 1, 'Galiææ', 'Galilææ'], ['LUK', 3, 27, 'Salatheil', 'Salathiel', 'name'], ['LUK', 8, 2, 'infirmatibus', 'infirmitatibus'],
  ['LUK', 8, 40, 'erunt', 'erant'], ['JHN', 10, 3, 'ovas', 'oves'],
  ['JHN', 6, 10, 'Discumberunt', 'Discubuerunt', [4377, 0]], ['JHN', 15, 4, 'fere', 'ferre', [11333, 0]], ['ACT', 2, 9, 'Mespotamiam', 'Mesopotamiam', 'name'],
  ['ROM', 13, 9, 'adultabis', 'adulterabis', [2778, 0]], ['ROM', 13, 7, 'tribulatum', 'tributum', [2618, 1]], ['2CO', 1, 24, 'vestæ', 'vestræ'],
  ['COL', 1, 24, 'passionem', 'passionum', [11836, 0]], ['1TH', 4, 11, 'opera', 'operam', [6160, 0]], ['1TI', 2, 9, 'margaritas', 'margaritis', [15504, 0]], ['2TI', 2, 2, 'erant', 'erunt', [1029, 0]],
  ['GEN', 33, 15, 'socri', 'socii', [17524, 0]], ['EXO', 29, 17, 'frustra', 'frusta', [8596, 0]], ['EXO', 30, 6, 'arcum', 'arcam']];
// And for the Greek: [book, chapter, verse, the source’s word, the right word, Strong’s number, form]. The Septuagint source has scanning mistakes; and a word it has only with a second accent (ὥρκισέ με), or
// spelt as in the printed editions (λήψομαι), had no number: there the two words are the same.
const GREEK_FIX = [['GEN', 43, 20, 'κατέβηεν', 'κατέβημεν', 2597, 'V-AIA-1P'],
  ['GEN', 5, 9, 'ἐννεήκοντα·', 'ἐννενήκοντα·', '', ''], ['GEN', 5, 10, 'ἑπτκόσια·', 'ἑπτακόσια·', 2035, 'Adj-ANP'], ['GEN', 11, 25, 'εἰκοσιπὲντε,', 'εἰκοσιπέντε,', '', ''], ['GEN', 13, 6, 'αὐτοὺδ', 'αὐτοὺς', 846, 'Adj-AMP'],
  ['GEN', 16, 2, 'ὑπήκουσελ', 'ὑπήκουσε', 5219, 'V-AIA-3S'], ['GEN', 16, 13, 'ἐτιδών', 'ἐπιδών', 1896, 'V-APA-NMS'], ['GEN', 18, 11, 'γυναικεια.', 'γυναικεῖα.', 1134, 'Adj-NNP'], ['GEN', 18, 21, 'ἐρχομενεην', 'ἐρχομένην', 2064, 'V-PPM-AFS'],
  ['GEN', 20, 5, 'ἀδφή', 'ἀδελφή', 79, 'N-NFS'], ['GEN', 21, 8, 'ἀπεκγαλακτίσθη', 'ἀπεγαλακτίσθη', '', ''], ['GEN', 22, 16, 'ἀγαπτοῦ', 'ἀγαπητοῦ', 27, 'N-GMS'], ['GEN', 24, 18, 'ἕων', 'ἕως', 2193, 'Conj'],
  ['GEN', 25, 7, 'ἑβδομηκονταπεντε', 'ἑβδομηκονταπέντε', '', ''], ['GEN', 29, 17, 'σφάδρα.', 'σφόδρα.', 4970, 'Adv'], ['GEN', 31, 23, 'ἑαντοῦ,', 'ἑαυτοῦ,', 1438, 'Adj-GNS'], ['GEN', 35, 8, 'τρόφος', 'τροφὸς', 5162, 'N-NFS'],
  ['GEN', 38, 13, 'ἀπηγγέλε', 'ἀπηγγέλη', 518, 'V-AIP-3S'], ['GEN', 39, 23, 'εὐώδο', 'εὐώδου', 2137, 'V-IIA-3S'], ['GEN', 41, 24, 'ἐξῆγηταῖς,', 'ἐξηγηταῖς,', '', ''], ['GEN', 43, 11, 'τερέινθον,', 'τερέβινθον,', '', ''],
  ['GEN', 46, 9, 'γἱοὶ', 'υἱοὶ', 5207, 'N-NMP'], ['GEN', 3, 11, 'ἀνήγγειλέ', 'ἀνήγγειλέ', 312, 'V-AIA-3S'], ['GEN', 3, 13, 'ἠπάτησέ', 'ἠπάτησέ', 538, 'V-AIA-3S'], ['GEN', 3, 24, 'στρεφομένην,', 'στρεφομένην,', 4762, 'V-PPM-AFS'],
  ['GEN', 4, 17, 'ἐπῳνόμασε', 'ἐπῳνόμασε', 2028, 'V-AIA-3S'], ['GEN', 6, 3, 'εἴκοσιν', 'εἴκοσιν', 1501, 'Adj-NNP'], ['GEN', 6, 7, 'ἐνεθυμήθην,', 'ἐνεθυμήθην,', 1760, 'V-AIP-1S'],
  ['GEN', 7, 17, 'ἐπῇρε', 'ἐπῇρε', 1869, 'V-AIA-3S'], ['GEN', 12, 12, 'ἴδωσί', 'ἴδωσί', 1492, 'V-ASA-3P'], ['GEN', 13, 11, 'ἀπῇρε', 'ἀπῇρε', 522, 'V-AIA-3S'], ['GEN', 14, 23, 'λήψομαι', 'λήψομαι', 2983, 'V-FIM-1S'],
  ['GEN', 14, 24, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['GEN', 16, 2, 'συνέκλεισέ', 'συνέκλεισέ', 4788, 'V-AIA-3S'], ['GEN', 18, 5, 'λήψομαι', 'λήψομαι', 2983, 'V-FIM-1S'],
  ['GEN', 20, 13, 'ἐξήγαγέ', 'ἐξήγαγέ', 1806, 'V-AIA-3S'], ['GEN', 24, 30, 'λελάληκέ', 'λελάληκέ', 2980, 'V-RIA-3S'], ['GEN', 24, 37, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S'], ['GEN', 25, 31, 'πρωτοτόκιά', 'πρωτοτόκιά', 4415, 'N-ANP'],
  ['GEN', 26, 29, 'ἐχρησάμεθά', 'ἐχρησάμεθά', 5530, 'V-AIM-1P'], ['GEN', 27, 29, 'προσκυνήσουσί', 'προσκυνήσουσί', 4352, 'V-FIA-3P'], ['GEN', 27, 36, 'πρωτοτόκιά', 'πρωτοτόκιά', 4415, 'N-ANP'], ['GEN', 30, 6, 'ἔκρινέ', 'ἔκρινέ', 2919, 'V-AIA-3S'],
  ['GEN', 30, 13, 'μακαριοῦσί', 'μακαριοῦσί', 3106, 'V-FIA-3P'], ['GEN', 30, 18, 'δέδωκέ', 'δέδωκέ', 1325, 'V-RIA-3S'], ['GEN', 31, 42, 'ἤλεγξέ', 'ἤλεγξέ', 1651, 'V-AIA-3S'], ['GEN', 32, 4, 'παρῴκησα,', 'παρῴκησα,', 3939, 'V-AIA-1S'],
  ['GEN', 34, 16, 'ληψόμεθα', 'ληψόμεθα', 2983, 'V-FIM-1P'], ['GEN', 34, 21, 'ληψόμεθα', 'ληψόμεθα', 2983, 'V-FIM-1P'], ['GEN', 35, 3, 'διέσωσέ', 'διέσωσέ', 1295, 'V-AIA-3S'], ['GEN', 41, 52, 'ηὔξησέ', 'ηὔξησέ', 837, 'V-AIA-3S'],
  ['GEN', 44, 27, 'ἔτεκέ', 'ἔτεκέ', 5088, 'V-AIA-3S'], ['GEN', 49, 8, 'προσκυνήσουσί', 'προσκυνήσουσί', 4352, 'V-FIA-3P'], ['GEN', 49, 25, 'ἐβοήθησέ', 'ἐβοήθησέ', 997, 'V-AIA-3S'], ['GEN', 50, 5, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S'],
  ['GEN', 50, 6, 'ὥρκισέ', 'ὥρκισέ', 3726, 'V-AIA-3S'],
  ['EXO', 1, 16, 'περιποιεῖσθε', 'περιποιεῖσθε', 'L212', 'V-PMM-2P'], ['EXO', 1, 20, 'σφόδπα.', 'σφόδρα.', 4970, 'Adv'], ['EXO', 2, 2, 'ἐσπέπασαν', 'ἐσκέπασαν', 'L989', 'V-AIA-3P'], ['EXO', 2, 5, 'θίβιν', 'θίβιν', 'L860', 'N-AFS'],
  ['EXO', 2, 13, 'ἀδικοῦντι,', 'ἀδικοῦντι,', 91, 'V-PPA-DMS'], ['EXO', 2, 16, 'παραγενόμεναι', 'παραγενόμεναι', 'L254', 'V-APM-NFP'], ['EXO', 2, 16, 'ἤντλουν,', 'ἤντλουν,', 501, 'V-IIA-3P'], ['EXO', 3, 13, 'ἐρωτήσουσί', 'ἐρωτήσουσί', 2065, 'V-FIA-3P'],
  ['EXO', 3, 21, 'ἀποτρέχητε,', 'ἀποτρέχητε,', 'L217', 'V-PSA-2P'], ['EXO', 4, 1, 'πιστεύσωσί', 'πιστεύσωσί', 4100, 'V-ASA-3P'], ['EXO', 4, 5, 'πιστεύσωσί', 'πιστεύσωσί', 4100, 'V-ASA-3P'], ['EXO', 4, 8, 'πιστεύσωσί', 'πιστεύσωσί', 4100, 'V-ASA-3P'],
  ['EXO', 4, 8, 'πιστεύσουσί', 'πιστεύσουσί', 4100, 'V-FIA-3P'], ['EXO', 4, 8, 'δετέρου.', 'δευτέρου.', 1208, 'Adj-GNS'], ['EXO', 4, 9, 'πιστεύσωσί', 'πιστεύσωσί', 4100, 'V-ASA-3P'], ['EXO', 5, 8, 'ἐγερθῶμεν,', 'ἐγερθῶμεν,', 1453, 'V-ASP-1P'],
  ['EXO', 6, 7, 'λὴψομαι', 'λήψομαι', 2983, 'V-FIM-1S'], ['EXO', 8, 3, 'φυράμασί', 'φυράμασί', 5445, 'N-DNP'], ['EXO', 8, 6, 'βάτραχος,', 'βάτραχος,', 944, 'N-NMS'], ['EXO', 8, 24, 'ἐξωλοθρεύθη', 'ἐξωλοθρεύθη', 'L2241', 'V-AIP-3S'],
  ['EXO', 9, 3, 'βουσὶ,', 'βουσὶ,', 1016, 'N-DMP'], ['EXO', 9, 17, 'ἐνποιῇ', 'ἐμποιῇ', 'L8685', 'V-PIM-2S'], ['EXO', 10, 2, 'ἐμπέπαιχα', 'ἐμπέπαιχα', 1702, 'V-RIA-1S'], ['EXO', 10, 13, 'ἐπῇρε', 'ἐπῇρε', 1869, 'V-AIA-3S'],
  ['EXO', 10, 15, 'πάσηῃ', 'πάσῃ', 3956, 'Adj-DFS'], ['EXO', 10, 19, 'σφοδρὸν,', 'σφοδρὸν,', 'L1025', 'Adj-AMS'], ['EXO', 10, 19, 'ὑπελείφη', 'ὑπελείφθη', 5275, 'V-AIP-3S'], ['EXO', 10, 24, 'ὑπολείπεσθε·', 'ὑπολείπεσθε·', 5275, 'V-PMM-2P'],
  ['EXO', 10, 24, 'ἀποτρεχέτω', 'ἀποτρεχέτω', 'L217', 'V-PMA-3S'], ['EXO', 10, 26, 'ληψόμεθα', 'ληψόμεθα', 2983, 'V-FIM-1P'], ['EXO', 10, 26, 'ὑπολειψόμεθα', 'ὑπολειψόμεθα', 5275, 'V-FIM-1P'], ['EXO', 11, 3, 'ἀτοῦ.', 'αὐτοῦ.', 846, 'PPro-GMS'],
  ['EXO', 11, 8, 'προσκυνήσουσί', 'προσκυνήσουσί', 4352, 'V-FIA-3P'], ['EXO', 11, 8, 'ἀφηγῇ·', 'ἀφηγῇ·', 'L2970', 'V-PIM-2S'], ['EXO', 12, 2, 'μησὶ', 'μησὶ', 3375, 'N-DMP'], ['EXO', 12, 4, 'συλλήψεται', 'συλλήψεται', 4815, 'V-FIM-3S'],
  ['EXO', 12, 7, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['EXO', 12, 7, 'φλιὰν,', 'φλιὰν,', 'L993', 'N-AFS'], ['EXO', 12, 10, 'καταλειπόμενα', 'καταλειπόμενα', 2641, 'V-PPM-ANP'], ['EXO', 12, 13, 'ἐκτριβῆναι', 'ἐκτριβῆναι', 'L318', 'V-ANP'],
  ['EXO', 12, 18, 'ἐναρχόμενοι', 'ἐναρχόμενοι', 1728, 'V-PPM-NMP'], ['EXO', 12, 23, 'ὀλοθρεύοντα', 'ὀλοθρεύοντα', 3645, 'V-PPA-AMS'], ['EXO', 12, 34, 'φυράματα', 'φυράματα', 5445, 'N-ANP'], ['EXO', 12, 34, 'ἐνδεδεμένα', 'ἐνδεδεμένα', 'L2269', 'V-RPM/P-ANP'],
  ['EXO', 12, 38, 'συνανέβη', 'συνανέβη', 4872, 'V-AIA-3S'], ['EXO', 12, 49, 'ἐγχωρίῳ,', 'ἐγχωρίῳ,', 'L529', 'N-DMS'], ['EXO', 13, 9, 'ἐξήγαγέ', 'ἐξήγαγέ', 1806, 'V-AIA-3S'], ['EXO', 13, 16, 'ἐξήγαγέ', 'ἐξήγαγέ', 1806, 'V-AIA-3S'],
  ['EXO', 13, 20, 'ἐστρατοπέδευσαν', 'ἐστρατοπέδευσαν', 'L210', 'V-AIA-3P'], ['EXO', 14, 3, 'συγκέκλεικε', 'συγκέκλεικε', 4788, 'V-RIA-3S'], ['EXO', 14, 10, 'ἐστρατοπέδευσαν', 'ἐστρατοπέδευσαν', 'L210', 'V-AIA-3P'], ['EXO', 14, 15, 'ἀναζευξάτωσαν.', 'ἀναζευξάτωσαν.', 'L1390', 'V-AMA-3P'],
  ['EXO', 14, 16, 'εἰσελθάτωσαν', 'εἰσελθάτωσαν', 1525, 'V-AMA-3P'], ['EXO', 14, 18, 'ἐνδοξαζομένου', 'ἐνδοξαζομένου', 'L1008', 'V-PPM-GMS'], ['EXO', 14, 24, 'ἐπίβλεψε', 'ἐπέβλεψε', 1914, 'V-AIA-3S'], ['EXO', 14, 27, 'θαλάσοης.', 'θαλάσσης.', 2281, 'N-GFS'],
  ['EXO', 15, 9, 'καταλήψομαι,', 'καταλήψομαι,', 2638, 'V-FIM-1S'], ['EXO', 16, 16, 'γομὸρ,', 'γομὸρ,', 'L3374', 'N-ANS'], ['EXO', 16, 16, 'συσκηνίοις', 'συσκηνίοις', 'L883', 'N-DMP'], ['EXO', 16, 18, 'γομὸρ,', 'γομὸρ,', 'L3374', 'N-DNS'],
  ['EXO', 16, 19, 'καταλειπέτω', 'καταλειπέτω', 2641, 'V-PMA-3S'], ['EXO', 16, 22, 'γομὸρ', 'γομὸρ', 'L3374', 'N-ANP'], ['EXO', 16, 23, 'καταλείπετε', 'καταλείπετε', 2641, 'V-PMA-2P'], ['EXO', 16, 25, 'αήμερον', 'σήμερον', 4594, 'Adv'],
  ['EXO', 16, 27, 'ἐξήθλοσάν', 'ἐξήλθοσάν', 1831, 'V-AIA-3P'], ['EXO', 16, 29, 'καθίσεσθε', 'καθίσεσθε', 2523, 'V-FIM-2P'], ['EXO', 16, 32, 'γομὸρ', 'γομὸρ', 'L3374', 'N-ANS'], ['EXO', 16, 33, 'γομὸρ', 'γομὸρ', 'L3374', 'N-ANS'],
  ['EXO', 16, 36, 'γομὸρ', 'γομὸρ', 'L3374', 'N-NNS'], ['EXO', 17, 1, 'ἀπῇρε', 'ἀπῇρε', 522, 'V-AIA-3S'], ['EXO', 17, 4, 'καταλιθοβολὴσουσί', 'καταλιθοβολήσουσί', 'L1821', 'V-FIA-3P'], ['EXO', 17, 5, 'προπορεύου', 'προπορεύου', 4313, 'V-PMM-2S'],
  ['EXO', 17, 11, 'ἐπῇρε', 'ἐπῇρε', 1869, 'V-AIA-3S'], ['EXO', 18, 12, 'συμφαγεῖν', 'συμφαγεῖν', 4906, 'V-ANA'], ['EXO', 18, 14, 'παρέστηκέ', 'παρέστηκέ', 3936, 'V-RIA-3S'], ['EXO', 18, 16, 'συμβιβάζω', 'συμβιβάζω', 4822, 'V-PIA-1S'],
  ['EXO', 19, 10, 'πλυνάτωσαν', 'πλυνάτωσαν', 4150, 'V-AMA-3P'], ['EXO', 21, 19, 'ἀργείας', 'ἀργείας', 'L8089', 'N-GFS'], ['EXO', 21, 29, 'διαμαρτύρωνται', 'διαμαρτύρωνται', 1263, 'V-PSM-3P'], ['EXO', 21, 33, 'λατομήσῃ', 'λατομήσῃ', 2998, 'V-ASA-3S'],
  ['EXO', 21, 33, 'καλύψῃ', 'καλύψῃ', 2572, 'V-ASA-3S'], ['EXO', 21, 36, 'διαμεμαρτυρημένοι', 'διαμεμαρτυρημένοι', 1263, 'V-RPM-NMP'], ['EXO', 22, 5, 'γέννημα', 'γέννημα', 'L2349', 'N-ANS'], ['EXO', 22, 6, 'ἐκκαύσας.', 'ἐκκαύσας.', 1572, 'V-APA-NMS'],
  ['EXO', 23, 7, 'δικαιώσεις', 'δικαιώσεις', 1344, 'V-FIA-2S'], ['EXO', 23, 12, 'ἀναψύξῃ', 'ἀναψύξῃ', 404, 'V-ASA-3S'], ['EXO', 23, 16, 'πρωτογεννημάτων', 'πρωτογεννημάτων', 'L1113', 'N-GNP'], ['EXO', 23, 19, 'γνς', 'γῆς', 1093, 'N-GFS'],
  ['EXO', 24, 12, 'πυξία', 'πυξία', 'L8122', 'N-ANP'], ['EXO', 24, 12, 'νομοθετῆσαι', 'νομοθετῆσαι', 3549, 'V-ANA'], ['EXO', 24, 14, 'ἡσυχάζετε', 'ἡσυχάζετε', 2270, 'V-PMA-2P'], ['EXO', 25, 8, 'ποιήεις', 'ποιήσεις', 4160, 'V-FIA-2S'],
  ['EXO', 25, 10, 'πήχεως', 'πήχεως', 4083, 'N-GMS'], ['EXO', 25, 17, 'πήχεως', 'πήχεως', 4083, 'N-GMS'], ['EXO', 25, 23, 'πήχεως', 'πήχεως', 4083, 'N-GMS'], ['EXO', 25, 24, 'χρωσίῳ', 'χρυσίῳ', 5553, 'N-DNS'],
  ['EXO', 26, 13, 'συγκαλύπτον', 'συγκαλύπτον', 4780, 'V-PPA-NNS'], ['EXO', 26, 16, 'πήχεως', 'πήχεως', 4083, 'N-GMS'], ['EXO', 27, 20, 'καίηται', 'καίηται', 2545, 'V-PSM-3S'], ['EXO', 28, 5, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'],
  ['EXO', 28, 11, 'διαγλύψεις', 'διαγλύψεις', 'L5339', 'V-FIA-2S'], ['EXO', 28, 11, 'τῶς', 'τῶν', 3588, 'Art-GMP'], ['EXO', 28, 12, 'τῶς', 'τῶν', 3588, 'Art-GMP'], ['EXO', 28, 12, 'ἀναλήψεται', 'ἀναλήψεται', 353, 'V-FIM-3S'],
  ['EXO', 28, 14, 'ἐμπροσθίων.', 'ἐμπροσθίων.', 'L3292', 'Adj-GMP'], ['EXO', 28, 22, 'συμπεπλεγμένους,', 'συμπεπλεγμένους,', 'L7517', 'V-RPM-AMP'], ['EXO', 28, 32, 'συνυφασμένην', 'συνυφασμένην', 'L1376', 'V-RPM-AFS'], ['EXO', 28, 34, 'δώδωνα,', 'κώδωνα,', 'L1263', 'N-AMS'],
  ['EXO', 28, 41, 'ἱερατεύωσί', 'ἱερατεύωσί', 2407, 'V-PSA-3P'], ['EXO', 29, 9, 'ἱερατῖα', 'ἱερατεία', 2405, 'N-NFS'], ['EXO', 29, 14, 'κρέατα', 'κρέατα', 2907, 'N-ANP'], ['EXO', 29, 27, 'ἀφῄρηται', 'ἀφῄρηται', 851, 'V-RIM-3S'],
  ['EXO', 30, 7, 'ἐπισκευάζῃ', 'ἐπισκευάζῃ', 'L3280', 'V-PSA-3S'], ['EXO', 30, 13, 'εἰσφορὰ', 'εἰσφορὰ', 'L1304', 'N-NFS'], ['EXO', 30, 15, 'ἡμίσεως', 'ἡμίσεως', 'L1123', 'Adj-GNS'], ['EXO', 30, 36, 'συνκόψεις', 'συγκόψεις', 'L2244', 'V-FIA-2S'],
  ['EXO', 31, 7, 'διασκευὴν', 'διασκευὴν', 'L7062', 'N-AFS'], ['EXO', 31, 13, 'ἁγιάξων', 'ἁγιάζων', 37, 'V-PPA-NMS'], ['EXO', 32, 8, 'τεθύκασιν', 'τεθύκασιν', 2380, 'V-RIA-3P'], ['EXO', 32, 15, 'ἦσανς', 'ἦσαν', 1510, 'V-IIA-3P'],
  ['EXO', 32, 16, 'πλαξί.', 'πλαξί.', 4109, 'N-DFP'], ['EXO', 32, 27, 'ῥομφαίανν', 'ῥομφαίαν', 4501, 'N-AFS'], ['EXO', 33, 1, 'προπορεύου,', 'προπορεύου,', 4313, 'V-PMM-2S'], ['EXO', 33, 3, 'σεε', 'σε', 4771, 'PPro-A2S'],
  ['EXO', 33, 6, 'περιέλαντο', 'περιείλαντο', 4014, 'V-AIM-3P'], ['EXO', 33, 7, 'ἐκλήθν', 'ἐκλήθη', 2564, 'V-AIP-3S'], ['EXO', 33, 8, 'σκοπεύοντες', 'σκοπεύοντες', 'L3285', 'V-PPA-NMP'], ['EXO', 33, 8, 'κατενοοῦσαν', 'κατενοοῦσαν', 2657, 'V-IIA-3P'],
  ['EXO', 33, 8, 'ἀπιόντος', 'ἀπιόντος', 548, 'V-PPA-GMS'], ['EXO', 33, 12, 'συναποστελεῖς', 'συναποστελεῖς', 4882, 'V-FIA-2S'], ['EXO', 33, 13, 'εὑρηκὼς', 'εὑρηκὼς', 2147, 'V-RPA-NMS'], ['EXO', 33, 15, 'σνμπορεύῃ,', 'συμπορεύῃ,', 4848, 'V-PIM-2S'],
  ['EXO', 33, 22, 'παρέλθηνᾑ', 'παρέλθῃ', 3928, 'V-ASA-3S'], ['EXO', 34, 1, 'πλαξὶ', 'πλαξὶ', 4109, 'N-DFP'], ['EXO', 34, 9, 'συμπορευθήτω', 'συμπορευθήτω', 4848, 'V-AMP-3S'], ['EXO', 34, 15, 'ἔγκαθημένοις', 'ἐγκαθημένοις', '', ''],
  ['EXO', 34, 18, 'ἑσρτὴν', 'ἑορτὴν', 1859, 'N-AFS'], ['EXO', 34, 24, 'πλατυνῶ', 'πλατυνῶ', 4115, 'V-FIA-1S'], ['EXO', 34, 26, 'πρωτογεννήματα', 'πρωτογεννήματα', 'L1113', 'N-ANP'], ['EXO', 34, 35, 'συλλαλεῖν', 'συλλαλεῖν', 4814, 'V-PNA'],
  ['EXO', 35, 11, 'κατακαλύμματα,', 'κατακαλύμματα,', 'L1171', 'N-ANP'], ['EXO', 35, 29, 'εἰσελθόντας', 'εἰσελθόντας', 1525, 'V-APA-AMP'], ['EXO', 36, 3, 'προσφερόμενα', 'προσφερόμενα', 4374, 'V-PPM-ANP'], ['EXO', 36, 3, 'φερόντων', 'φερόντων', 5342, 'V-PPA-GMP'],
  ['EXO', 36, 4, 'εἰργάζοντο', 'εἰργάζοντο', 2038, 'V-IIM-3P'], ['EXO', 37, 29, 'νηστευσασῶν,', 'νηστευσασῶν,', 3522, 'V-APA-GFP'], ['EXO', 38, 13, 'πεντεαίδεκα', 'πεντεκαίδεκα', '', ''], ['EXO', 39, 4, 'συμπεπλεγμένα', 'συμπεπλεγμένα', 'L7517', 'V-RPM/P-ANP'],
  ['EXO', 39, 6, 'γεγλυμμένους', 'γεγλυμμένους', 'L1235', 'V-RPM-AMP'], ['EXO', 39, 9, 'ἐπόησαν', 'ἐποίησαν', 4160, 'V-AIA-3P'], ['EXO', 39, 15, 'συμπεπλεγμένους,', 'συμπεπλεγμένους,', 'L7517', 'V-RPM-AMP'], ['EXO', 39, 18, 'συμβολὰς', 'συμβολὰς', 'L1195', 'N-AFP'],
  ['EXO', 39, 21, 'συμπεπλεγμένους', 'συμπεπλεγμένους', 'L7517', 'V-RPM-AMP'], ['EXO', 39, 23, 'περιστόμιονν', 'περιστόμιον', 'L1257', 'N-NNS'], ['EXO', 14, 20, 'Αἰγυπίων,', 'Αἰγυπτίων,', 124, 'N-GFP'], ['EXO', 39, 37, 'ψαλίδας', 'ψαλίδας', 'L1219', 'N-AFP'],
  ['EXO', 40, 15, 'ἱερατεύσουσί', 'ἱερατεύσουσί', 2407, 'V-FIA-3P'],
  ['LEV', 3, 9, 'Κυρίῷ·', 'Κυρίῳ·', 2962, 'N-DMS'], ['LEV', 7, 21, 'ἀκαθάρτω', 'ἀκαθάρτῳ', 169, 'N-DMS'], ['LEV', 8, 29, 'μεριδι,', 'μερίδι,', 3310, 'N-DFS'], ['LEV', 12, 6, 'θυγατρι,', 'θυγατρὶ,', 2364, 'N-DFS'],
  ['LEV', 13, 58, 'δέυτερον,', 'δεύτερον,', 1208, 'N-AMS'], ['LEV', 14, 2, 'νὁμος', 'νόμος', 3551, 'N-NMS'], ['LEV', 14, 10, 'ἑνιαυσίους,', 'ἐνιαυσίους,', 'L983', 'N-AMP'], ['LEV', 14, 10, 'ἑνιαύσιον,', 'ἐνιαύσιον,', 'L983', 'N-AMS'],
  ['LEV', 14, 13, 'ἱερει·', 'ἱερεῖ·', 2409, 'N-DMS'], ['LEV', 16, 8, 'κλῆρους·', 'κλήρους·', 2819, 'N-AMP'], ['LEV', 16, 17, 'ἄνθρώπος', 'ἄνθρωπος', 444, 'N-NMS'], ['LEV', 16, 21, 'ἑτοιμου', 'ἑτοίμου', 2092, 'N-GMS'],
  ['LEV', 16, 27, 'ταὶ', 'καὶ', 2532, 'Conj'], ['LEV', 16, 34, 'νἱῶν', 'υἱῶν', 5207, 'N-GMP'], ['LEV', 17, 4, 'αὶμα', 'αἷμα', 129, 'N-NNS'], ['LEV', 19, 30, 'μον', 'μου', 1473, 'PPro-GM1S'],
  ['LEV', 19, 36, 'ὑμιν·', 'ὑμῖν·', 4771, 'PPro-D2P'], ['LEV', 20, 15, 'θανάτούσθω,', 'θανατούσθω,', 2289, 'V-PMM-3S'], ['LEV', 21, 1, 'ἱερεύσι', 'ἱερεῦσι', 2409, 'N-DMP'], ['LEV', 21, 19, 'αὐτῳ', 'αὐτῷ', 846, 'PPro-DMS'],
  ['LEV', 23, 38, 'δώτε', 'δῶτε', 1325, 'V-AMA-2P'], ['LEV', 24, 9, 'ἁγίῳν', 'ἁγίων', 40, 'N-GFP'], ['LEV', 25, 5, 'καἰ', 'καὶ', 2532, 'Conj'], ['LEV', 26, 20, 'ἀγρου', 'ἀγροῦ', 68, 'N-GMS'],
  ['LEV', 26, 35, 'γη,', 'γῆ,', 1093, 'N-NFS'],
  ['LEV', 1, 4, 'καρπώματος', 'καρπώματος', 'L1286', 'N-GNS'], ['LEV', 2, 14, 'πρωτογεννημάτων', 'πρωτογεννημάτων', 'L1113', 'N-GNP'], ['LEV', 2, 14, 'πρωτογεννημάτων.', 'πρωτογεννημάτων.', 'L1113', 'N-GNP'], ['LEV', 4, 13, 'πλήμμελήσωσι,', 'πλημμελήσωσι,', 'L1425', 'V-ASA-3P'],
  ['LEV', 5, 7, 'ἰσχύῃ', 'ἰσχύῃ', 2480, 'V-PSA-3S'], ['LEV', 5, 18, 'πλημμέλειαν', 'πλημμέλειαν', 'L1430', 'N-AFS'], ['LEV', 6, 2, 'ἠδίκησέ', 'ἠδίκησέ', 91, 'V-AIA-3S'], ['LEV', 6, 20, 'τὸπρωῒ,', 'τοπρωῒ,', 'L1436', 'Adv'],
  ['LEV', 6, 20, 'τοδειλινόν.', 'τοδειλινόν.', 'L34', 'Adj-ANS'], ['LEV', 6, 28, 'ἑψηθῇ,', 'ἑψηθῇ,', 'L1046', 'V-ASP-3S'], ['LEV', 7, 15, 'θυαίας', 'θυσίας', 2378, 'N-GFS'], ['LEV', 7, 24, 'θηριαλώτων', 'θηριαλώτων', 'L509', 'Adj-GNP'],
  ['LEV', 7, 30, 'ἐπιτιθέναι', 'ἐπιτιθέναι', 2007, 'V-PNA'], ['LEV', 8, 11, 'ἔῤῥανεν', 'ἔῤῥανεν', 'L1281', 'V-AIA-3S'], ['LEV', 8, 30, 'προσέῤῥνεν', 'προσέῤῥανεν', 'L1413', 'V-AIA-3S'], ['LEV', 8, 32, 'κατακαύσατε.', 'κατακαύσατε.', 2618, 'V-AMA-2P'],
  ['LEV', 10, 3, 'ἐγγίζουσί', 'ἐγγίζουσί', 1448, 'V-PPA-DMP'], ['LEV', 10, 3, 'δοξασθήοσμαι·', 'δοξασθήσομαι·', 1392, 'V-FIP-1S'], ['LEV', 10, 3, 'κατενύχθη', 'κατενύχθη', 'L533', 'V-AIP-3S'], ['LEV', 10, 6, 'καταλελειμμένους,', 'καταλελειμμένους,', 2641, 'V-RPM-AMP'],
  ['LEV', 10, 6, 'διαῤῥήξετε,', 'διαῤῥήξετε,', 'L634', 'V-FIA-2P'], ['LEV', 10, 6, 'ἐνεπυρίσθησαν', 'ἐνεπυρίσθησαν', 'L8475', 'V-AIP-3P'], ['LEV', 10, 11, 'συμβιβάξειν', 'συμβιβάζειν', 4822, 'V-PNA'], ['LEV', 10, 15, 'στεάτωι·', 'στεάτων·', 'L41', 'N-GNP'],
  ['LEV', 10, 16, 'καταλελειμμένους,', 'καταλελειμμένους,', 2641, 'V-RPM-AMP'], ['LEV', 10, 19, 'συμβέβηκέ', 'συμβέβηκέ', 4819, 'V-RIA-3S'], ['LEV', 11, 13, 'ἁλιαίετον,', 'ἁλιαίετον,', 'L2265', 'N-AMS'], ['LEV', 11, 17, 'ἴβιν,', 'ἴβιν,', 'L8880', 'N-AFS'],
  ['LEV', 11, 19, 'ἐρωδιὸν,', 'ἐρωδιὸν,', 'L7777', 'N-AMS'], ['LEV', 11, 30, 'χαμαιλέων,', 'χαμαιλέων,', 'L9749', 'N-NMS'], ['LEV', 11, 34, 'ἀγγείῳ,', 'ἀγγείῳ,', 30, 'N-DNS'], ['LEV', 12, 4, 'οὐξ', 'οὐχ', 3756, 'Adv'],
  ['LEV', 13, 5, 'τοδεύτερον.', 'τοδεύτερον.', 1208, 'Adj-ANS'], ['LEV', 13, 6, 'τοδεύτερον·', 'τοδεύτερον·', 1208, 'Adj-ANS'], ['LEV', 13, 7, 'τοδεύτερον', 'τοδεύτερον', 1208, 'Adj-ANS'], ['LEV', 13, 12, 'ἀνθοῦσα', 'ἀνθοῦσα', 'L7343', 'V-PPA-NFS'],
  ['LEV', 13, 12, 'καλύψῃ', 'καλύψῃ', 2572, 'V-ASA-3S'], ['LEV', 13, 38, 'αὐγάματα', 'αὐγάσματα', 'L1524', 'N-NNP'], ['LEV', 13, 39, 'ἐξανθεῖ', 'ἐξανθεῖ', 'L1260', 'V-PIA-3S'], ['LEV', 13, 40, 'φαλακρός', 'φαλακρός', 'L4159', 'Adj-NMS'],
  ['LEV', 13, 43, 'ωἶδος', 'εἶδος', 1491, 'N-NNS'], ['LEV', 13, 54, 'τοδέυτερον.', 'τοδεύτερον.', 1208, 'Adj-ANS'], ['LEV', 14, 4, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['LEV', 14, 37, 'πυῤῥιζούσας,', 'πυῤῥιζούσας,', 'L1512', 'V-PPA-AFP'],
  ['LEV', 14, 41, 'ἀπεξυσμένον', 'ἀπεξυσμένον', 'L1547', 'V-RPM-AMS'], ['LEV', 14, 42, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['LEV', 14, 42, 'λήψονται,', 'λήψονται,', 2983, 'V-FIM-3P'], ['LEV', 14, 51, 'ἐσφαγμενου', 'ἐσφαγμένου', 4969, 'V-RPM-GNS'],
  ['LEV', 15, 20, 'κοιτάζηται', 'κοιτάζηται', 'L2227', 'V-PSM-3S'], ['LEV', 16, 16, 'ἁμαρτιῶς', 'ἁμαρτιῶν', 266, 'N-GFP'], ['LEV', 16, 32, 'τελειώσωσι', 'τελειώσωσι', 5048, 'V-ASA-3P'], ['LEV', 18, 3, 'κατῳκήσατε', 'κατῳκήσατε', 2730, 'V-AIA-2P'],
  ['LEV', 18, 26, 'ἐγχώριος,', 'ἐγχώριος,', 'L529', 'Adj-NMS'], ['LEV', 19, 31, 'ἐγγαστριμύθοις,', 'ἐγγαστριμύθοις,', 'L3471', 'N-DMP'], ['LEV', 20, 6, 'ἐγγαστριμύθοις', 'ἐγγαστριμύθοις', 'L3471', 'N-DMP'], ['LEV', 20, 8, 'ἁγιάζεν', 'ἁγιάζων', 37, 'V-PPA-NMS'],
  ['LEV', 20, 11, 'ἀπεκάλυσε·', 'ἀπεκάλυψε·', 601, 'V-AIA-3S'], ['LEV', 20, 27, 'ἐγγαστρίμυθος', 'ἐγγαστρίμυθος', 'L3471', 'N-NMS'], ['LEV', 21, 7, 'λήψονται,', 'λήψονται,', 2983, 'V-FIM-3P'], ['LEV', 21, 19, 'ὠτότμητος,', 'ὠτότμητος,', 'L1619', 'Adj-NMS'],
  ['LEV', 22, 2, 'ἁγιάζουσί', 'ἁγιάζουσί', 37, 'V-PIA-3P'], ['LEV', 23, 4, 'κληταὶ', 'κληταὶ', 2822, 'Adj-NFP'], ['LEV', 23, 17, 'πρωτογεννημάτων', 'πρωτογεννημάτων', 'L1113', 'N-GNP'], ['LEV', 23, 19, 'πρωτογεννήματος.', 'πρωτογεννήματος.', 'L1113', 'N-GNS'],
  ['LEV', 23, 20, 'πρωτογεννήματος', 'πρωτογεννήματος', 'L1113', 'N-GNS'], ['LEV', 23, 22, 'ὑπολείψεις', 'ὑπολείψεις', 5275, 'V-FIA-2S'], ['LEV', 23, 40, 'ὡραῖου,', 'ὡραίου,', 5611, 'Adj-GNS'], ['LEV', 23, 43, 'κατῴκισα', 'κατῴκισα', 'L40', 'V-AIA-1S'],
  ['LEV', 24, 6, 'θέματα,', 'θέματα,', 'L1632', 'N-ANP'], ['LEV', 24, 8, 'προσθήσεται', 'προσθήσεται', 4369, 'V-FIM-3S'], ['LEV', 24, 22, 'ἐγχωρίῳ,', 'ἐγχωρίῳ,', 'L529', 'N-DMS'], ['LEV', 25, 7, 'γέννημα', 'γέννημα', 1081, 'N-NNS'],
  ['LEV', 25, 10, 'ἁγιάσετε', 'ἁγιάσετε', 37, 'V-FIA-2P'], ['LEV', 25, 15, 'γεννημάτων', 'γεννημάτων', 1081, 'N-GNP'], ['LEV', 25, 16, 'ἐλαττονώσει', 'ἐλαττονώσει', 'L98', 'V-FIA-3S'], ['LEV', 25, 16, 'γεννημάτων', 'γεννημάτων', 1081, 'N-GNP'],
  ['LEV', 25, 22, 'γεννημάτων', 'γεννημάτων', 1081, 'N-GNP'], ['LEV', 25, 22, 'γέννημα', 'γέννημα', 1081, 'N-NNS'], ['LEV', 25, 30, 'κυρωθήσεται', 'κυρωθήσεται', 2964, 'V-FIP-3S'], ['LEV', 25, 34, 'ἐστον.', 'ἐστιν.', 1510, 'V-PIA-3S'],
  ['LEV', 25, 35, 'ἀντιλήψῃ', 'ἀντιλήψῃ', 'L810', 'V-FIM-2S'], ['LEV', 25, 37, 'πλεονασμῷ', 'πλεονασμῷ', 'L9401', 'N-DMS'], ['LEV', 26, 3, 'προστάγμασί', 'προστάγμασί', 'L438', 'N-DNP'], ['LEV', 26, 5, 'καταλήψεται', 'καταλήψεται', 2638, 'V-FIM-3S'],
  ['LEV', 26, 16, 'σφακελίζοντα', 'σφακελίζοντα', 'L2367', 'V-PPA-AMS'], ['LEV', 26, 30, 'ἐξολοθρεύσω', 'ἐξολοθρεύσω', 1842, 'V-FIA-1S'], ['LEV', 26, 43, 'προστάγμασί', 'προστάγμασί', 'L438', 'N-DNP'], ['LEV', 26, 43, 'προσώχθισαν', 'προσώχθισαν', 4360, 'V-AIA-3P'],
  ['LEV', 27, 12, 'τιμήσηται', 'τιμήσηται', 5091, 'V-ASM-3S'], ['LEV', 27, 14, 'τιμήσηται', 'τιμήσηται', 5091, 'V-ASM-3S']];
const DRY = $.NSProcessInfo.processInfo.arguments.js.map(a => a.js).includes('dry');
const rd = p => ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(p, 4, null));
const tokens = s => s.match(/[A-Za-z’']+|[^A-Za-z’']+/g);
const isWord = t => /^[A-Za-z’']+$/.test(t);
const log = [];
const byBook = {};
for (const f of FIX) (byBook[f[0]] = byBook[f[0]] || []).push(f);
const files = ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError('data', null));
for (const f of files) { const m = f.match(/^book_(\w+)\.js$/); if (m) byBook[m[1]] = byBook[m[1]] || []; }
for (const [code, fixes] of Object.entries(byBook)) {
  const path = `data/book_${code}.js`, src = rd(path);
  const m = src.match(/^([\s\S]*?addBook\()([\s\S]*)(\);?\s*)$/);
  if (!m) throw new Error('unexpected format: ' + path);
  const book = JSON.parse(m[2]);
  let changed = 0, spaces = 0;
  for (const ch of book.chapters) for (const V of ch) V.l = V.l.map(t => typeof t === 'string' && /\s+[!?]/.test(t) ? (spaces++, t.replace(/\s+(?=[!?])/g, '')) : t);
  if (spaces) { changed++; log.push(`${code}: ${spaces} space${spaces > 1 ? 's' : ''} before ! or ? in the Vulgate`); }
  for (const [, c, v, from, to] of fixes) {
    const V = book.chapters[c - 1].find(x => x.v == v);
    const words = () => V.d.map((t, i) => [t, i]).filter(([t]) => Array.isArray(t));
    const fw = tokens(from).filter(isWord), seps = tokens(from);
    const W = words(), plain = s => ` ${tokens(s).filter(isWord).join(' ')} `;
    if (plain(to).includes(plain(from)) && ` ${W.map(x => x[0][0]).join(' ')} `.includes(plain(to))) continue; // a row that only adds words is already in
    let at = -1;
    for (let k = 0; k + fw.length <= W.length && at < 0; k++) if (fw.every((w, j) => W[k + j][0][0] === w)) at = k;
    if (at < 0) { if (!words().map(x => x[0][0]).join(' ').includes(tokens(to).filter(isWord).join(' '))) log.push(`not found: ${code} ${c}:${v} “${from}”`); continue; }
    const i0 = W[at][1], i1 = W[at + fw.length - 1][1];
    const old = V.d.slice(i0, i1 + 1);
    if (old.map(t => Array.isArray(t) ? t[0] : t).join('') !== seps.join('')) { log.push(`spacing differs: ${code} ${c}:${v} “${from}”`); continue; }
    // the new words: a word kept from the source (same text, in order) keeps its Vulgate link and its place in the links
    const oldW = old.filter(Array.isArray), nt = tokens(to);
    const keep = new Map(); let p = 0;
    const neu = nt.map(t => {
      if (!isWord(t)) return t;
      let q = p; while (q < oldW.length && oldW[q][0] !== t) q++;
      if (q < oldW.length) { keep.set(oldW[q], true); p = q + 1; return oldW[q]; }
      // a corrected spelling in the same place takes over that word's link
      const same = oldW.length === nt.filter(isWord).length ? oldW[nt.filter(isWord).indexOf(t)] : null;
      if (same && !keep.has(same)) { keep.set(same, true); same[0] = t; return same; }
      return [t, -1];
    });
    // renumber the Vulgate words' links to the Douay-Rheims words
    const before = words().map(x => x[0]);
    V.d.splice(i0, i1 - i0 + 1, ...neu);
    const after = words().map(x => x[0]);
    const idx = new Map();   // the same word objects, at their new places
    before.forEach((t, i) => { const j = after.indexOf(t); if (j >= 0) idx.set(i, j); });
    for (const t of V.l) if (Array.isArray(t) && t[4]) t[4] = t[4].map(k => idx.get(k)).filter(k => k !== undefined);
    changed++;
    log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
  }
  for (const [, c, v, from, to, name] of LATIN_FIX.filter(x => x[0] === code)) {
    const t = book.chapters[c - 1].find(x => x.v == v).l.find(x => x[0] === from);
    if (!t) continue;
    if (Array.isArray(name)) { t[0] = to; t[1] = name[0]; t[3] = name[1]; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`); continue; } // [form, sense] of a word that stands in another book only
    if (name) { t[0] = to; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`); continue; }
    const same = book.chapters.flat().flatMap(x => x.l).find(x => x[0] === to);
    if (!same) { log.push(`not found: ${code} “${to}”`); continue; }
    t[0] = to; t[1] = same[1]; t[3] = same[3]; changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
  }
  for (const [, c, v, from, to, strong, form] of GREEK_FIX.filter(x => x[0] === code)) {
    for (const t of book.chapters[c - 1].find(x => x.v == v).g.filter(x => x[0] === from && (from !== to || x[1] !== strong))) {
      t.splice(0, 3, to, strong, form); changed++; log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
    }
  }
  if (changed && !DRY) {
    const s = $.NSString.alloc.initWithUTF8String(m[1] + JSON.stringify(book) + m[3]);
    s.writeToFileAtomicallyEncodingError(path, true, 4, null);
  }
}

// ---- Challoner's notes and the Catena Aurea: mistakes of the scanned sources (exact text → corrected text)
const NOTE_FIX = {
  catena_MAT: [['tberefore', 'therefore'], ['straighway', 'straightway'], ['forerunnner', 'forerunner'], ['in the deaert', 'in the desert'],
    ['aid of the counsoler', 'aid of the Consoler'], ['Josias in intepreted', 'Josias is interpreted'], ['intepretation', 'interpretation'],
    ['any futher', 'any further'], ['moveover', 'moreover'], ['afficted with any sort disease', 'afflicted with any sort of disease'],
    ['sicknessess', 'sicknesses'], ['earthlinees', 'earthliness'], ['swellinga', 'swellings'], ['The Lord herefore', 'The Lord therefore'],
    ['h aug htily', 'haughtily'], ['h aug htiness', 'haughtiness'], ['sequitur hune Graece', 'sequitur hunc Graece'], ['the boundry', 'the boundary'],
    ['He had a deamon', 'He had a demon'], ['“alabastruin”', '“alabastrum”'], ['and illuminatia', 'and illuminatio'], ['a per noctation', 'a pernoctation'],
    ['“ Greg orius', '“Gregorius'], ['C leo bius', 'Cleobius'], ['Pseudo-Athan asius', 'Pseudo-Athanasius'], ['C leo patra', 'Cleopatra'],
    ['there- fore', 'therefore'], ['thirty- fold', 'thirty-fold'], ['merchant- man', 'merchantman'], ['head- money', 'head-money'],
    ['out- skirts', 'outskirts'], ['self- satisfied', 'self-satisfied'], ['for all,as He', 'for all, as He']],
  catena_LUK: [['were siners', 'were sinners'], ['Lord as gluttonness', 'Lord as gluttonous'], ['mattershe', 'matters he'],
    ['fitted to rereceive', 'fitted to receive'], ['the probitor', 'the prohibitor'], ['not only for- him', 'not only for him'],
    ['Chief Shepherd,as', 'Chief Shepherd, as'], ['comes;it', 'comes it']],
  catena_MRK: [['righteouness', 'righteousness'], ['superflous', 'superfluous'], ['trangressing', 'transgressing'], ['neccesity', 'necessity'],
    ['de eura, past.', 'de cura past.'], ['Chrys ologum', 'Chrysologum'], ['(gererat)', '(generat)'], ['dilueulo', 'diluculo'],
    ['osculaius', 'osculatus'], ['spikenard very ;', 'spikenard very precious;'], ['of the the earth', 'of the earth']],
  catena_JHN: [['beginning of of miracles', 'beginning of miracles']],
  notes_PSA: [['auribul', 'auribus'], ['staylographia', 'stelographia']], notes_MAL: [['partiarchs', 'patriarchs']],
  notes_JDG: [['valient', 'valiant'], ['accomodated', 'accommodated']], notes_1JN: [['recomended', 'recommended']],
  notes_JHN: [['comdemnation', 'condemnation'], ['sacarament', 'sacrament'], ['profitedus', 'profited us']],
  notes_ROM: [['ressurection', 'resurrection']], notes_REV: [['be inposed on', 'be imposed on']], notes_ZEC: [['seige', 'siege']],
  notes_GEN: [['... xtremos', '... extremos']],
};
for (const [key, fixes] of Object.entries(NOTE_FIX)) {
  const path = `data/${key}.js`;
  let s = rd(path), n = 0;
  for (const [from, to] of fixes) {
    const k = s.split(from).length - 1;
    if (k) { s = s.split(from).join(to); n += k; log.push(`${key}: “${from}” → “${to}”${k > 1 ? ` (${k}×)` : ''}`); }
    else if (!s.includes(to)) log.push(`not found: ${key} “${from}”`);
  }
  // a space left before punctuation by the scan: “Pharisees !”, “expresses , in”
  s = s.replace(/(\w) ([!?,;:])(?=[\s"”])/g, (m, a, b) => (n++, a + b));
  if (n && !DRY) $.NSString.alloc.initWithUTF8String(s).writeToFileAtomicallyEncodingError(path, true, 4, null);
}
log.join('\n')
