/* Typing mistakes in the Douay-Rheims source (eBible engDRA), put right in data/book_*.js after the books are built and linked;
 * also the space the Vulgate source leaves before some ! and ? (“Heu !”), which most of it does not; and the mistakes of the
 * scanned Challoner notes and Catena Aurea (NOTE_FIX).
 * Run from the main folder: osascript -l JavaScript build/text_fixes.js        (add "dry" to only show the changes)
 * Each fix: [book, chapter, verse, the words as the source has them, the words as the 1899 edition prints them].
 * Words kept from the source keep their links to the Vulgate; new words have none, unless the row says which Vulgate word they translate ('with=cum'). Running it again changes nothing. */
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
  ['HOS', 11, 1, 'king of Israel Israel was', 'king of Israel passed away. Because Israel was', 'Because=Quia'], ['HOS', 11, 1, 'away. Israel', 'away. Because Israel', 'Because=Quia'],
  ['JER', 7, 6, 'opress', 'oppress'], ['JER', 7, 19, 'contenance', 'countenance'], ['JER', 13, 2, 'accoding', 'according'],
  ['JER', 15, 15, 'sufferred', 'suffered'], ['JER', 19, 8, 'astonishent', 'astonishment'], ['JER', 22, 21, 'properity', 'prosperity'],
  ['TOB', 7, 4, 'captiveof', 'captivity of'], ['TOB', 7, 4, 'captive', 'captivity'], ['EZR', 8, 29, 'beep', 'keep'], ['HEB', 7, 8, 'thithes', 'tithes'], ['MRK', 2, 16, 'disiples', 'disciples'],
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
  ['NUM', 7, 14, 'ten sides', 'ten sicles'], ['NUM', 7, 20, 'ten sides', 'ten sicles'], ['NUM', 7, 26, 'ten sides', 'ten sicles'], ['NUM', 7, 32, 'ten sides', 'ten sicles'],
  ['NUM', 7, 38, 'ten sides', 'ten sicles'], ['NUM', 7, 44, 'ten sides', 'ten sicles'], ['NUM', 7, 50, 'ten sides', 'ten sicles'], ['NUM', 7, 62, 'ten sides', 'ten sicles'],
  ['NUM', 7, 68, 'ten sides', 'ten sicles'], ['NUM', 7, 74, 'ten sides', 'ten sicles'], ['NUM', 7, 80, 'ten sides', 'ten sicles'], ['NUM', 7, 19, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 19, 'seventy sides', 'seventy sicles'], ['NUM', 7, 25, 'thirty sides', 'thirty sicles'], ['NUM', 7, 25, 'seventy sides', 'seventy sicles'], ['NUM', 7, 31, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 31, 'seventy sides', 'seventy sicles'], ['NUM', 7, 37, 'thirty sides', 'thirty sicles'], ['NUM', 7, 37, 'seventy sides', 'seventy sicles'], ['NUM', 7, 43, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 43, 'seventy sides', 'seventy sicles'], ['NUM', 7, 49, 'thirty sides', 'thirty sicles'], ['NUM', 7, 49, 'seventy sides', 'seventy sicles'], ['NUM', 7, 61, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 61, 'seventy sides', 'seventy sicles'], ['NUM', 7, 67, 'thirty sides', 'thirty sicles'], ['NUM', 7, 67, 'seventy sides', 'seventy sicles'], ['NUM', 7, 73, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 73, 'seventy sides', 'seventy sicles'], ['NUM', 7, 79, 'thirty sides', 'thirty sicles'], ['NUM', 7, 79, 'seventy sides', 'seventy sicles'], ['NUM', 7, 85, 'thirty sides', 'thirty sicles'],
  ['NUM', 7, 85, 'seventy sides', 'seventy sicles'], ['NUM', 7, 85, 'hundred sides', 'hundred sicles'], ['NUM', 7, 86, 'ten sides', 'ten sicles'], ['NUM', 7, 86, 'twenty sides', 'twenty sicles'],
  ['NUM', 1, 44, 'era', 'are'], ['NUM', 3, 44, 'saving', 'saying'], ['NUM', 3, 47, 'sides', 'sicles'], ['NUM', 4, 7, 'leaves', 'loaves'],
  ['NUM', 4, 22, 'soils', 'sons'], ['NUM', 4, 23, 'Sears', 'years'], ['NUM', 6, 14, 'awe', 'ewe'], ['NUM', 7, 49, 'hour', 'flour'],
  ['NUM', 8, 2, 'leaves', 'loaves'], ['NUM', 8, 21, 'Lard', 'Lord'], ['NUM', 10, 20, 'Cad', 'Gad'], ['NUM', 10, 21, 'same', 'came'],
  ['NUM', 11, 5, 'Ash', 'fish'], ['NUM', 12, 7, 'Moses a who', 'Moses who'], ['NUM', 13, 5, 'Hurl', 'Huri'], ['NUM', 14, 17, 'their', 'then'],
  ['NUM', 14, 23, 'aware', 'swore'], ['NUM', 14, 30, 'bend', 'hand'], ['NUM', 14, 33, 'ill', 'in'], ['NUM', 15, 6, 'hour', 'flour'],
  ['NUM', 15, 38, 'them I to', 'them to'], ['NUM', 16, 9, 'spared', 'separated'], ['NUM', 16, 14, 'best', 'hast'], ['NUM', 16, 15, 'raid', 'said'],
  ['NUM', 19, 14, 'mall', 'man'], ['NUM', 20, 22, 'Her', 'Hor'], ['NUM', 21, 2, 'It thou', 'If thou'], ['NUM', 21, 8, 'Make brazen', 'Make a brazen'],
  ['NUM', 21, 14, 'Amen', 'Arnon'], ['NUM', 22, 5, 'Beer', 'Beor'], ['NUM', 22, 20, 'It these', 'If these'], ['NUM', 23, 12, 'Call I', 'Can I'],
  ['NUM', 24, 3, 'ire', 'is'], ['NUM', 24, 7, 'awry', 'away'], ['NUM', 25, 14, 'Israelite, was', 'Israelite, that was'], ['NUM', 25, 14, 'a prince the', 'a prince of the'],
  ['NUM', 26, 15, 'hin; Is', 'him is'], ['NUM', 26, 40, 'tile', 'the'], ['NUM', 26, 59, 'horn', 'born'], ['NUM', 28, 8, 'ill', 'in'],
  ['NUM', 29, 23, 'tell', 'ten'], ['NUM', 29, 35, 'moat', 'most'], ['NUM', 31, 8, 'Beer', 'Beor'], ['NUM', 31, 22, 'lend', 'lead'],
  ['NUM', 32, 33, 'Cad', 'Gad'], ['NUM', 32, 34, 'Cad', 'Gad'], ['NUM', 33, 3, 'eight', 'sight'], ['NUM', 33, 37, 'Her', 'Hor'],
  ['NUM', 33, 41, 'Her', 'Hor'], ['NUM', 33, 45, 'Dibongab', 'Dibongad'], ['NUM', 35, 34, 'he cleansed', 'be cleansed'],
  ['NUM', 11, 7, 'A Now', 'Now'], ['NUM', 36, 1, 'stock Of', 'stock of'],
  // the Old Testament books from Deuteronomy on (but Ruth), compared with the edition at drbo.org and judged by the Vulgate
  ['DEU', 2, 36, 'Amen', 'Arnon'], ['DEU', 3, 8, 'Amen', 'Arnon'], ['DEU', 3, 12, 'Amen', 'Arnon'], ['DEU', 3, 16, 'Amen', 'Arnon'], ['DEU', 4, 48, 'Amen', 'Arnon'], ['DEU', 4, 49, 'see', 'sea'],
  ['DEU', 5, 25, 'Are', 'fire'], ['DEU', 9, 7, 'then', 'thou'], ['DEU', 9, 10, 'Are', 'fire'], ['DEU', 10, 1, 'mood', 'wood'], ['DEU', 10, 17, 'terrible, a who', 'terrible, who'],
  ['DEU', 11, 7, 'greet', 'great'], ['DEU', 12, 9, 'refit', 'rest'], ['DEU', 14, 1, 'no', 'nor'], ['DEU', 15, 18, 'tree', 'free'], ['DEU', 21, 14, 'Rut', 'But'], ['DEU', 22, 19, 'sides', 'sicles'],
  ['DEU', 22, 29, 'sides', 'sicles'], ['DEU', 23, 4, 'hand', 'and'], ['DEU', 23, 16, 'ill', 'in'], ['DEU', 24, 19, 'tabs', 'take'], ['DEU', 26, 2, 'then', 'them'], ['DEU', 26, 10, 'ford', 'Lord'],
  ['DEU', 26, 14, 'is', 'in'], ['DEU', 29, 7, 'sand', 'and'], ['DEU', 31, 13, 'lire', 'live'], ['DEU', 32, 5, 'nose', 'not'], ['DEU', 32, 50, 'Her', 'Hor'], ['JOS', 4, 7, 'atones', 'stones'],
  ['JOS', 5, 6, 'Luring', 'During'], ['JOS', 5, 14, 'add', 'said'], ['JOS', 7, 21, 'sides of', 'sicles of'], ['JOS', 7, 21, 'sides: and', 'sicles: and'], ['JOS', 8, 34, 'hook', 'book'],
  ['JOS', 9, 5, 'leaves', 'loaves'], ['JOS', 9, 12, 'leaves', 'loaves'], ['JOS', 9, 20, 'mill', 'will'], ['JOS', 10, 24, 'Drought', 'brought'], ['JOS', 11, 3, 'ease', 'east'],
  ['JOS', 11, 19, 'hot', 'not'], ['JOS', 12, 21, 'Megeddo', 'Mageddo'], ['JOS', 13, 9, 'Amen', 'Arnon'], ['JOS', 14, 7, 'Bears', 'years'], ['JOS', 15, 14, 'Ehac', 'Enac'],
  ['JOS', 18, 18, 'Been', 'Boen'], ['JOS', 18, 25, 'Gabam', 'Gabaon'], ['JOS', 19, 19, 'Seen', 'Seon'], ['JOS', 20, 2, 'refuge, a of', 'refuge, of'], ['JOS', 20, 8, 'Cad', 'Gad'],
  ['JOS', 21, 7, 'or Cad', 'of Gad'], ['JOS', 21, 21, 'Cater', 'Gazer'], ['JOS', 22, 11, 'Cad', 'Gad'], ['JOS', 22, 34, 'Cad', 'Gad'], ['JOS', 24, 29, 'Null', 'Nun'], ['JDG', 3, 19, 'be', 'he'],
  ['JDG', 4, 10, 'Nepbtali', 'Nephtali'], ['JDG', 4, 21, 'striking it With', 'striking it with'], ['JDG', 4, 22, 'be', 'he'], ['JDG', 5, 21, 'Cisoii', 'Cison'], ['JDG', 6, 2, 'eaves', 'caves'],
  ['JDG', 6, 13, 'Out', 'out'], ['JDG', 6, 14, 'then', 'thou'], ['JDG', 6, 32, 'Joss', 'Joas'], ['JDG', 6, 34, 'be', 'he'], ['JDG', 7, 3, 'all, I Whosoever', 'all, Whosoever'],
  ['JDG', 8, 26, 'went', 'wont'], ['JDG', 8, 28, 'beads', 'heads'], ['JDG', 13, 8, 'mail', 'man'], ['JDG', 14, 1, 'Thamnatlia', 'Thamnatha'], ['JDG', 15, 15, 'be', 'he'],
  ['JDG', 15, 18, 'Arid', 'And'], ['JDG', 16, 2, 'beard', 'heard'], ['JDG', 16, 9, 'Jay', 'lay'], ['JDG', 16, 18, 'be', 'he'], ['1SA', 2, 28, 'sitar', 'altar'], ['1SA', 3, 14, 'Hell', 'Heli'],
  ['1SA', 3, 15, 'Hell', 'Heli'], ['1SA', 5, 9, 'band', 'hand'], ['1SA', 8, 20, 'tight', 'fight'], ['1SA', 9, 1, 'Now I there', 'Now there'], ['1SA', 9, 3, 'Sauls', 'Saul’s'],
  ['1SA', 10, 8, 'O till', 'till'], ['1SA', 10, 21, 'Upon', 'upon'], ['1SA', 15, 1, 'People', 'people'], ['1SA', 15, 2, 'I how', 'how'], ['1SA', 15, 29, 'riot', 'not'], ['1SA', 15, 29, 'mail', 'man'],
  ['1SA', 16, 1, 'How It long', 'How long'], ['1SA', 17, 28, 'earnest', 'camest'], ['1SA', 18, 3, 'be', 'he'], ['1SA', 18, 6, 'be', 'he'], ['1SA', 19, 22, 'axe', 'are'], ['1SA', 22, 8, 'soil', 'son'],
  ['1SA', 27, 1, 'gone', 'one'], ['1SA', 28, 5, 'Plilistines', 'Philistines'], ['2SA', 3, 21, 'bad', 'had'], ['2SA', 4, 4, 'bad', 'had'], ['2SA', 4, 7, 'be', 'he'], ['2SA', 5, 12, 'bad', 'had'],
  ['2SA', 7, 8, 'a I took', 'I took'], ['2SA', 10, 2, 'Daas', 'Naas'], ['2SA', 10, 2, 'Will', 'will'], ['2SA', 10, 6, 'Bent', 'sent'], ['2SA', 11, 25, 'The', 'the'],
  ['2SA', 12, 11, 'eyes I and', 'eyes and'], ['2SA', 12, 11, 'neighhour', 'neighbour'], ['2SA', 12, 24, 'I and she', 'and she'], ['2SA', 14, 10, 'be', 'he'], ['2SA', 14, 20, 'ail', 'an'],
  ['2SA', 15, 8, 'made avow', 'made a vow', 'vow=vovit'], ['2SA', 17, 24, 'be', 'he'], ['2SA', 18, 12, 'he king', 'the king'], ['2SA', 18, 16, 'he', 'the'], ['2SA', 18, 17, 'stories', 'stones'],
  ['2SA', 18, 18, 'is own', 'his own'], ['2SA', 18, 31, 'bad', 'had'], ['2SA', 23, 23, 'riot', 'not'], ['1KI', 2, 15, 'nine', 'mine'], ['1KI', 2, 27, 'Deli', 'Heli'], ['1KI', 3, 2, 'far', 'for'],
  ['1KI', 3, 6, 'at', 'as'], ['1KI', 3, 14, 'Beep', 'keep'], ['1KI', 5, 5, 'my son', 'Thy son'], ['1KI', 5, 5, 'piece', 'place'], ['1KI', 5, 13, 'cut', 'out'], ['1KI', 7, 48, 'leaves', 'loaves'],
  ['1KI', 8, 7, 'art', 'ark'], ['1KI', 8, 59, 'he nigh', 'be nigh'], ['1KI', 8, 62, 'Israel him', 'Israel with him', 'with=cum'], ['1KI', 10, 1, 'having; heard', 'having heard'],
  ['1KI', 10, 16, 'sides', 'sicles'], ['1KI', 10, 29, 'sides', 'sicles'], ['1KI', 11, 6, 'net', 'not'], ['1KI', 11, 29, 'paste', 'pass'], ['1KI', 11, 29, 'held', 'field'],
  ['1KI', 14, 3, 'leaves', 'loaves'], ['1KI', 14, 10, 'of from', 'off from'], ['1KI', 14, 21, 'wee', 'was'], ['1KI', 17, 6, 'tile', 'the'], ['1KI', 17, 20, 'so maintained', 'sort maintained'],
  ['1KI', 20, 26, 'ancient up', 'and went up', 'and=et went=ascendit'], ['1KI', 20, 27, 'hocks', 'flocks'], ['1KI', 20, 42, 'mall', 'man'], ['1KI', 21, 8, 'letter’s', 'letters'], ['1KI', 22, 13, 'month', 'mouth'],
  ['1KI', 22, 26, 'Ammon', 'Amon'], ['1KI', 22, 33, 'king of and', 'king of Israel, and', 'Israel=Israël'], ['1KI', 22, 43, 'Set', 'yet'], ['1KI', 22, 45, 'batties', 'battles'], ['1KI', 22, 49, 'ton', 'son'],
  ['1KI', 22, 51, 'gear', 'year'], ['2KI', 1, 6, 'then', 'thou'], ['2KI', 4, 25, 'mall', 'man'], ['2KI', 4, 42, 'leaves', 'loaves'], ['2KI', 5, 4, 'tile', 'the'], ['2KI', 5, 5, 'sad', 'said'],
  ['2KI', 5, 5, 'tell', 'ten'], ['2KI', 5, 9, 'Iris', 'his'], ['2KI', 5, 10, 'thee', 'thou'], ['2KI', 5, 11, 'hare come', 'have come'], ['2KI', 5, 11, 'hare invoked', 'have invoked'],
  ['2KI', 5, 13, 'he clean', 'be clean'], ['2KI', 5, 15, 'be', 'he'], ['2KI', 7, 1, 'hour', 'flour'], ['2KI', 8, 10, 'bat', 'but'], ['2KI', 8, 12, 'then', 'thou'], ['2KI', 8, 15, 'pouted', 'poured'],
  ['2KI', 8, 24, 'Iris', 'his'], ['2KI', 9, 1, 'slid', 'and'], ['2KI', 9, 4, 'awry', 'away'], ['2KI', 9, 8, 'well', 'wall'], ['2KI', 9, 15, 'mall', 'man'], ['2KI', 9, 24, 'Iris', 'his'],
  ['2KI', 10, 29, 'sills', 'sins'], ['2KI', 10, 32, 'he', 'be'], ['2KI', 10, 33, 'Amen', 'Arnon'], ['2KI', 11, 4, 'seat', 'sent'], ['2KI', 13, 8, 'Rut', 'But'], ['2KI', 15, 20, 'sides', 'sicles'],
  ['2KI', 15, 37, 'Basin', 'Rasin'], ['2KI', 16, 5, 'Basin', 'Rasin'], ['2KI', 16, 9, 'Basin', 'Rasin'], ['2KI', 19, 18, 'Rods', 'gods'], ['2KI', 23, 8, 'tile', 'the'],
  ['2KI', 23, 13, 'O which', 'which'], ['2KI', 23, 30, 'Iris', 'his'], ['1CH', 1, 19, 'In', 'in'], ['1CH', 1, 38, 'Sebeen', 'Sebeon'], ['1CH', 2, 7, 'a Charmi', 'Charmi'],
  ['1CH', 2, 11, 'Boot', 'Booz'], ['1CH', 2, 12, 'Boot', 'Booz'], ['1CH', 6, 49, 'very', 'every'], ['1CH', 6, 75, 'Rohol', 'Rohob'], ['1CH', 7, 7, 'Ozial', 'Oziel'], ['1CH', 7, 8, 'Amai', 'Amri'],
  ['1CH', 7, 28, 'Ass', 'Aza'], ['1CH', 8, 4, 'Naamar', 'Naaman'], ['1CH', 8, 12, 'One, and Led', 'Ono, and Lod'], ['1CH', 9, 16, 'Idithum', 'Idithun'], ['1CH', 9, 22, 'mere', 'were'],
  ['1CH', 9, 32, 'leaves', 'loaves'], ['1CH', 9, 44, 'heel', 'he'], ['1CH', 12, 1, 'Cia', 'Cis'], ['1CH', 12, 13, 'Jerenias', 'Jeremias'], ['1CH', 12, 40, 'leaves', 'loaves'],
  ['1CH', 15, 12, 'brine', 'bring'], ['1CH', 15, 17, 'Hemam', 'Heman'], ['1CH', 15, 28, 'comet', 'cornet'], ['1CH', 16, 10, 'heart I of', 'heart of'], ['1CH', 17, 17, 'best', 'hast'],
  ['1CH', 20, 3, 'alibis people', 'all his people', 'all=omni his=suo'], ['1CH', 21, 26, 'Are', 'fire'], ['1CH', 21, 28, 'Oman', 'Ornan'], ['1CH', 23, 29, 'leaves', 'loaves'], ['1CH', 27, 12, 'His', 'his'],
  ['2CH', 3, 17, 'Boot', 'Booz'], ['2CH', 4, 6, 'see', 'set'], ['2CH', 4, 6, 'mere', 'were'], ['2CH', 4, 19, 'leaves', 'loaves'], ['2CH', 5, 11, 'mere', 'were'],
  ['2CH', 6, 12, 'the I Lord', 'the Lord'], ['2CH', 7, 1, 'Are', 'fire'], ['2CH', 7, 1, 'tilled', 'filled'], ['2CH', 9, 29, 'boobs', 'books'], ['2CH', 10, 18, 'gee', 'get'],
  ['2CH', 13, 11, 'leaves', 'loaves'], ['2CH', 15, 7, 'he', 'be'], ['2CH', 15, 15, 'mere', 'were'], ['2CH', 19, 7, 'a nor', 'nor'], ['2CH', 19, 11, 'shell', 'shall'], ['2CH', 20, 18, 'hat', 'flat'],
  ['2CH', 23, 8, 'bad', 'had'], ['2CH', 24, 10, 'In', 'in'], ['2CH', 24, 25, 'up him', 'up against him', 'against=contra'], ['2CH', 25, 9, 'Israeli', 'Israel?'], ['2CH', 26, 11, 'Henanias', 'Hananias'],
  ['2CH', 27, 5, 'Ho', 'He'], ['2CH', 29, 7, 'tile', 'the'], ['2CH', 29, 18, 'is', 'in'], ['2CH', 30, 14, 'sway', 'away'], ['2CH', 33, 8, 'hare', 'have'], ['2CH', 35, 22, 'God, I but', 'God, but'],
  ['EZR', 2, 33, 'One', 'Ono'], ['EZR', 2, 48, 'Basin', 'Rasin'], ['EZR', 3, 2, 'mall', 'man'], ['EZR', 4, 13, 'fail', 'fall'], ['EZR', 4, 20, 'hare', 'have'], ['EZR', 10, 13, 'me', 'we'],
  ['EZR', 10, 24, 'Elisiab', 'Eliasib'], ['EZR', 10, 28, 'Babai', 'Bebai'], ['EZR', 10, 34, 'Amran', 'Amram'], ['NEH', 3, 4, 'tile', 'the'], ['NEH', 3, 4, 'sell', 'son'],
  ['NEH', 3, 15, 'bare', 'bars'], ['NEH', 3, 32, 'dock', 'flock'], ['NEH', 5, 2, 'Yet', 'let'], ['NEH', 5, 11, 'mere', 'were'], ['NEH', 5, 15, 'sides', 'sicles'], ['NEH', 6, 2, 'Rent', 'sent'],
  ['NEH', 6, 11, 'Bee', 'flee'], ['NEH', 7, 3, 'mall', 'man'], ['NEH', 7, 37, 'Led', 'Lod'], ['NEH', 7, 37, 'One', 'Ono'], ['NEH', 8, 1, 'mall', 'man'], ['NEH', 9, 4, 'seep', 'step'],
  ['NEH', 9, 12, 'Are', 'fire'], ['NEH', 9, 18, 'hail', 'had'], ['NEH', 10, 33, 'leaves', 'loaves'], ['JDT', 2, 18, 'alit', 'all'],
  ['JDT', 3, 3, 'cheep', 'sheep'], ['JDT', 3, 10, 'tumbrels', 'timbrels'], ['JDT', 6, 15, 'forsakes', 'forsakest'], ['JDT', 7, 6, 'he cut', 'be cut'], ['JDT', 7, 19, 'commited', 'committed'],
  ['JDT', 10, 4, 'lent', 'but'], ['JDT', 13, 10, 'out', 'cut'], ['JDT', 16, 18, 'rooks', 'rocks'], ['EST', 1, 13, 'Baked', 'Asked'], ['EST', 4, 13, 'king a house', 'king’s house', 'king’s=regis'],
  ['EST', 8, 6, 'call', 'can'], ['EST', 9, 16, 'Billed', 'killed'], ['EST', 11, 3, 'it', 'a'], ['JOB', 1, 19, 'fell thee', 'tell thee'], ['JOB', 2, 5, 'gee', 'see'], ['JOB', 2, 6, 'be', 'he'],
  ['JOB', 2, 7, 'Of', 'of'], ['JOB', 5, 16, 'he', 'be'], ['JOB', 5, 17, 'mall', 'man'], ['JOB', 5, 21, 'he', 'be'], ['JOB', 5, 23, 'pence', 'peace'], ['JOB', 6, 30, 'And iniquity', 'find iniquity'],
  ['JOB', 7, 4, 'When shall arise', 'When shall I arise', 'I=consurgam'], ['JOB', 7, 10, 'my', 'any'], ['JOB', 7, 11, 'month', 'mouth'], ['JOB', 9, 7, 'tile', 'the'], ['JOB', 9, 13, 'mall', 'man'],
  ['JOB', 11, 13, 'Rut', 'But'], ['JOB', 11, 14, 'lot', 'let'], ['JOB', 13, 15, 'bill', 'kill'], ['JOB', 13, 17, 'Sour', 'your'], ['JOB', 15, 30, 'month', 'mouth'],
  ['JOB', 19, 18, 'when I gone', 'when I was gone', 'was=recessissem'], ['JOB', 22, 28, 'it I shall', 'it shall'], ['JOB', 23, 13, 'is soul', 'his soul'], ['JOB', 42, 7, 'my, as', 'me, as'],
  ['JOB', 42, 11, 'fold', 'gold'], ['PSA', 3, 1, 'many', 'Many'], ['PSA', 7, 16, 'comedown', 'come down', 'come=descendet down=descendet'], ['PSA', 8, 4, 'hi', 'him'], ['PSA', 9, 12, 'the: he', 'them: he'],
  ['PSA', 12, 5, 'win', 'will'], ['PSA', 12, 8, 'best', 'hast'], ['PSA', 16, 1, 'put trust', 'put my trust'], ['PSA', 16, 10, 'then', 'thou'], ['PSA', 30, 2, 'then', 'thou'],
  ['PSA', 31, 7, 'best', 'hast'], ['PSA', 35, 17, 'thou soul', 'thou my soul', 'my=meam'], ['PSA', 35, 28, 'Any', 'And'], ['PSA', 37, 33, 'leave in', 'leave him in', 'him=eum'], ['PSA', 38, 18, 'inequity', 'iniquity'],
  ['PSA', 38, 19, 'that I: and they hate', 'than I: and they that hate', 'that=qui'], ['PSA', 41, 13, 'by', 'be'], ['PSA', 42, 3, 'any', 'my'], ['PSA', 42, 10, 'be', 'by'], ['PSA', 44, 17, 'they', 'thy'],
  ['PSA', 44, 24, 'thou face', 'thou thy face', 'thy=tuam'], ['PSA', 55, 21, 'Of', 'of'], ['PSA', 57, 7, 'Sing', 'sing'], ['PSA', 59, 1, 'of It title', 'of a title'], ['PSA', 66, 7, 'he', 'be'],
  ['PSA', 66, 12, 'tire', 'fire'], ['PSA', 71, 7, 'run', 'am'], ['PSA', 72, 7, 'sway', 'away'], ['PSA', 78, 53, 'band', 'and'], ['PSA', 78, 70, 'hocks', 'flocks'], ['PSA', 80, 1, 'he', 'be'],
  ['PSA', 80, 8, 'cut', 'out'], ['PSA', 84, 1, 'host', 'hosts'], ['PSA', 84, 6, 'be', 'he'], ['PSA', 85, 3, 'best', 'hast'], ['PSA', 98, 1, 'anew canticle', 'a new canticle', 'new=novum'],
  ['PSA', 98, 3, 'mercy his', 'mercy and his', 'and=et'], ['PSA', 98, 6, 'comet', 'cornet'], ['PSA', 103, 8, 'ford', 'Lord'], ['PSA', 107, 12, 'their was', 'there was'], ['PSA', 109, 2, 'thy', 'my'],
  ['PSA', 109, 3, 'against with', 'against me with', 'me=me'], ['PSA', 109, 11, 'userer', 'usurer'], ['PSA', 109, 15, 'lord', 'Lord'], ['PSA', 109, 21, 'do with for', 'do with me for', 'me=mecum'],
  ['PSA', 109, 21, 'names', 'name’s'], ['PSA', 109, 29, 'with the their', 'with their'], ['PSA', 112, 7, 'hear', 'fear'], ['PSA', 114, 2, 'Judea made', 'Judea was made', 'was=est'],
  ['PSA', 118, 1, 'to Lord', 'to the Lord'], ['PSA', 118, 27, 'alter', 'altar'], ['PSA', 119, 22, 'from reproach', 'from me reproach', 'me=me'], ['PSA', 119, 57, 'the', 'thy'], ['PSA', 119, 150, 'the', 'thy'],
  ['PSA', 119, 153, 'the', 'thy'], ['PSA', 120, 5, 'cedar', 'Cedar'], ['PSA', 120, 7, 'hate', 'hated'], ['PSA', 121, 8, 'going in', 'coming in'], ['PSA', 123, 2, 'the servants', 'servants'],
  ['PSA', 124, 7, 'followers', 'fowlers'], ['PSA', 126, 1, 'lord', 'Lord'], ['PSA', 128, 3, 'of thy house', 'of thy house. Thy children as olive plants, round about thy table', 'Thy=tui children=filii as=sicut olive=olivarum plants=novellæ round=circuitu about=circuitu thy=tuæ table=mensæ'],
  ['PSA', 133, 3, 'commandeth', 'commanded'], ['PSA', 136, 11, 'brought Israel', 'brought out Israel', 'out=eduxit'], ['PSA', 138, 1, 'lord', 'Lord'], ['PSA', 138, 1, 'his', 'the'], ['PSA', 139, 2, 'know', 'known'],
  ['PSA', 140, 3, 'saps', 'asps'], ['PSA', 141, 1, 'the', 'thee'], ['PSA', 142, 3, 'newest', 'knewest'],
  ['PSA', 142, 3, 'my paths', 'my paths. In this way wherein I walked, they have hidden a snare for me', 'In=In this=hac way=via wherein=qua I=ambulabam walked=ambulabam they=absconderunt have=absconderunt hidden=absconderunt snare=laqueum for=mihi me=mihi'], ['PRO', 3, 4, 'And grace', 'find grace'], ['PRO', 3, 7, 'I Be', 'Be'],
  ['PRO', 5, 19, 'he', 'be'], ['PRO', 6, 20, 'beep', 'keep'], ['PRO', 7, 20, 'mill', 'will'], ['PRO', 8, 29, 'be', 'he'], ['PRO', 9, 17, 'hid den', 'hidden', 'hidden=absconditus'], ['PRO', 12, 13, 'mall', 'man'],
  ['PRO', 13, 16, 'mall', 'man'], ['PRO', 14, 2, 'Cis', 'is'], ['PRO', 18, 4, 'men', 'man'], ['PRO', 18, 16, 'may', 'way'], ['PRO', 19, 3, 'seeps', 'steps'], ['PRO', 20, 1, 'shell', 'shall'],
  ['PRO', 21, 9, 'women', 'woman'], ['PRO', 24, 13, 'Fat', 'Eat'], ['PRO', 24, 16, 'mall', 'man'], ['PRO', 29, 3, 'bar lots', 'harlots', 'harlots=scorta'], ['PRO', 30, 33, 'papa', 'paps'], ['ECC', 1, 18, 'In', 'in'],
  ['ECC', 2, 22, 'bath', 'hath'], ['ECC', 2, 23, 'axe', 'are'], ['ECC', 4, 4, 'neighhour', 'neighbour'], ['ECC', 10, 3, 'be', 'he'], ['ECC', 10, 15, 'bow', 'how'], ['ECC', 11, 6, 'and In', 'and in'],
  ['SNG', 8, 9, 'or', 'of'], ['SIR', 1, 15, 'Ana', 'And'], ['SIR', 1, 16, 'Is', 'is'], ['SIR', 2, 21, 'Commandments', 'commandments'], ['SIR', 4, 2, 'Boor', 'poor'], ['SIR', 5, 4, 'whet', 'what'],
  ['SIR', 6, 32, 'thee shalt', 'thou shalt'], ['SIR', 6, 37, 'given thee', 'given to thee'], ['SIR', 7, 21, 'best', 'hast'], ['SIR', 7, 27, 'then', 'thou'],
  ['SIR', 9, 7, 'in the of', 'in the ways of', 'ways=vicis'], ['SIR', 9, 24, 'but word', 'but the word'], ['SIR', 10, 12, 'it', 'a'], ['SIR', 10, 15, 'be that', 'he that'], ['SIR', 13, 10, 'Into', 'into'],
  ['SIR', 16, 7, 'dame', 'flame'], ['SIR', 16, 22, 'hut', 'but'], ['SIR', 18, 11, 'bath', 'hath'], ['SIR', 18, 13, 'hock', 'flock'], ['SIR', 18, 25, 'is', 'in'], ['SIR', 23, 18, 'is', 'in'],
  ['SIR', 25, 2, 'mall', 'man'], ['SIR', 25, 19, 'ally', 'any'], ['SIR', 25, 21, 'ally', 'any'], ['SIR', 25, 26, 'shore', 'short'], ['SIR', 26, 26, 'was', 'war'], ['SIR', 27, 7, 'Be', 'As'],
  ['SIR', 27, 16, 'Is', 'In'], ['SIR', 28, 2, 'hurl', 'hurt'], ['SIR', 30, 27, 'Cheerful', 'cheerful'], ['SIR', 31, 32, 'lire', 'life'], ['SIR', 31, 41, 'hip', 'his'],
  ['SIR', 32, 6, 'hearing, pour out', 'hearing, pour not out', 'not=non'], ['SIR', 32, 6, 'out season', 'out of season'], ['SIR', 32, 7, 'banquet wine', 'banquet of wine'], ['SIR', 32, 13, 'bake', 'take'],
  ['SIR', 32, 25, 'may', 'way'], ['SIR', 34, 6, 'no', 'not'], ['SIR', 37, 18, 'piece', 'place'], ['SIR', 38, 6, 'meet', 'most'], ['SIR', 40, 8, 'mere', 'more'],
  ['SIR', 40, 13, 'sway a noise', 'away with a noise'], ['SIR', 41, 18, 'then', 'than'], ['SIR', 41, 26, 'sway', 'away'], ['SIR', 42, 8, 'I by', 'by'], ['SIR', 46, 22, 'mall', 'man'],
  ['SIR', 47, 24, 'out', 'cut'], ['SIR', 50, 9, 'Are', 'fire'], ['SIR', 50, 15, 'Ring', 'King'], ['ISA', 1, 1, 'I which', 'which'], ['ISA', 1, 22, 'dress', 'dross'],
  ['ISA', 1, 23, 'the run', 'they run'], ['ISA', 1, 23, 'widow’s cometh', 'widow’s cause cometh', 'cause=causa'], ['ISA', 1, 25, 'dress', 'dross'], ['ISA', 5, 21, 'rue', 'are'], ['ISA', 5, 24, 'dame', 'flame'],
  ['ISA', 5, 28, 'hint', 'flint'], ['ISA', 6, 2, 'hew', 'flew'], ['ISA', 7, 1, 'Basin', 'Rasin'], ['ISA', 7, 3, 'held', 'field'], ['ISA', 7, 3, 'a in the way', 'in the way'],
  ['ISA', 7, 8, 'Basin', 'Rasin'], ['ISA', 8, 1, 'sway', 'away'], ['ISA', 8, 6, 'Basin', 'Rasin'], ['ISA', 8, 14, 'or', 'of'], ['ISA', 9, 4, 'best', 'hast'], ['ISA', 9, 4, 'Median', 'Madian'],
  ['ISA', 9, 17, 'shell', 'shall'], ['ISA', 9, 17, 'bend', 'hand'], ['ISA', 9, 20, 'shell', 'shall'], ['ISA', 11, 4, 'land', 'and'], ['ISA', 13, 5, 'tile', 'the'], ['ISA', 13, 13, 'tierce', 'fierce'],
  ['ISA', 15, 2, 'ton', 'on'], ['ISA', 21, 11, 'eight', 'night'], ['ISA', 22, 19, 'From', 'from'], ['ISA', 24, 20, 'fell', 'fall'], ['ISA', 26, 14, 'best', 'hast'], ['ISA', 27, 1, 'see', 'sea'],
  ['ISA', 28, 18, 'Sour', 'your'], ['ISA', 30, 18, 'be may', 'he may'], ['ISA', 30, 19, 'shell', 'shall'], ['ISA', 30, 30, 'dame', 'flame'], ['ISA', 31, 1, 'me many', 'are many'],
  ['ISA', 31, 1, 'me very', 'are very'], ['ISA', 32, 1, 'shell', 'shall'], ['ISA', 32, 11, 'yen', 'you'], ['ISA', 33, 21, 'it place', 'a place'], ['ISA', 34, 2, 'if', 'is'],
  ['ISA', 34, 3, 'slink', 'stink'], ['ISA', 36, 2, 'held', 'field'], ['ISA', 37, 11, 'hare', 'have'], ['ISA', 37, 24, 'out', 'cut'], ['ISA', 37, 30, 'giant', 'plant'], ['ISA', 38, 12, 'out', 'cut'],
  ['ISA', 38, 17, 'best', 'hast'], ['ISA', 38, 22, 'bed', 'had'], ['ISA', 39, 5, 'Rear', 'Hear'], ['ISA', 40, 6, 'held', 'field'], ['ISA', 40, 7, 'dower', 'flower'], ['ISA', 41, 18, 'bills', 'hills'],
  ['ISA', 41, 26, 'bath', 'hath'], ['ISA', 42, 9, 'head', 'hear'], ['ISA', 42, 10, 'Lora', 'Lord'], ['ISA', 43, 27, 'brat', 'first'], ['ISA', 44, 6, 'brat', 'first'], ['ISA', 45, 14, 'thins', 'thine'],
  ['ISA', 45, 17, 'as', 'an'], ['ISA', 47, 10, 'best trusted', 'hast trusted'], ['ISA', 47, 10, 'best said', 'hast said'], ['ISA', 47, 14, 'dames', 'flames'], ['ISA', 47, 15, 'best', 'hast'],
  ['ISA', 50, 11, 'dames, walk', 'flames, walk'], ['ISA', 50, 11, 'dames which', 'flames which'], ['ISA', 51, 21, 'no', 'not'], ['ISA', 55, 2, 'breed', 'bread'], ['ISA', 55, 3, 'lire', 'live'],
  ['ISA', 55, 12, 'yen', 'you'], ['ISA', 57, 8, 'best', 'hast'], ['ISA', 58, 2, 'sad', 'and'], ['ISA', 59, 14, 'bath', 'hath'], ['ISA', 60, 13, 'Ar', 'fir'], ['ISA', 61, 3, 'hint', 'him'],
  ['ISA', 62, 6, 'wails', 'walls'], ['ISA', 65, 10, 'hocks', 'flocks'], ['ISA', 65, 17, 'shell', 'shall'], ['JER', 3, 17, 'thrown', 'throne'], ['JER', 3, 19, 'shalt cease', 'shalt not cease', 'not=non'],
  ['JER', 4, 18, 'They', 'Thy'], ['JER', 5, 1, 'fins', 'find'], ['JER', 6, 12, 'for my', 'forth my'], ['JER', 7, 33, 'non', 'none'], ['JER', 8, 12, 'know', 'known'],
  ['JER', 9, 4, 'his not', 'him not'], ['JER', 10, 8, 'all proved', 'be all proved', 'be=probabuntur'], ['JER', 10, 13, 'for the', 'forth the'], ['JER', 11, 15, 'muck', 'much'], ['JER', 12, 8, 'is hath', 'it hath'],
  ['JER', 13, 26, 'my', 'thy'], ['JER', 14, 10, 'his', 'this'], ['JER', 15, 2, 'to the sword, to the sword', 'for the sword, to the sword'], ['JER', 15, 2, 'are to captivity', 'are for captivity'],
  ['JER', 15, 7, 'form', 'from'], ['JER', 16, 6, 'the land', 'this land'], ['JER', 18, 1, 'came from', 'came to'], ['JER', 18, 1, 'to the Lord', 'from the Lord'],
  ['JER', 18, 6, 'potter, saith', 'potter, O house of Israel, saith', 'house=domus of=Israël Israel=Israël'], ['JER', 18, 20, 'so', 'to'], ['JER', 18, 20, 'and turn', 'and to turn'], ['JER', 19, 13, 'roots', 'roofs'],
  ['JER', 19, 13, 'houses of Juda', 'houses of the kings of Juda', 'of=regum kings=regum'], ['JER', 19, 14, 'prophecy', 'prophesy'], ['JER', 19, 14, 'to all people', 'to all the people'],
  ['JER', 19, 15, 'and they', 'that they'], ['JER', 21, 12, 'this', 'thus'], ['JER', 23, 14, 'that are', 'they are'], ['JER', 23, 15, 'and I will', 'and will'],
  ['JER', 24, 6, 'this land: and I will be their God: and', 'this land: and'], ['JER', 25, 3, 'Ammon', 'Amon'], ['JER', 26, 19, 'they had', 'he had'], ['JER', 27, 3, 'the of Edom', 'the king of Edom', 'king=regem'],
  ['JER', 27, 9, 'king Babylon', 'king of Babylon', 'of=Babylonis'], ['JER', 27, 10, 'east', 'cast'], ['JER', 27, 11, 'king Babylon', 'king of Babylon', 'of=Babylonis'], ['JER', 27, 11, 'him: Will', 'him: I will', 'I=dimittam will=dimittam'],
  ['JER', 29, 8, 'hoses', 'hosts'], ['JER', 29, 18, 'pith', 'with'], ['JER', 30, 7, 'Is', 'is'], ['JER', 30, 18, 'found', 'founded'], ['JER', 30, 18, 'I bring', 'I will bring', 'will=convertam'],
  ['JER', 30, 18, 'her place', 'her high place', 'high=excelso'], ['JER', 30, 20, 'assembly be', 'assembly shall be', 'shall=permanebit'], ['JER', 30, 20, 'will against', 'will visit against', 'visit=visitabo'], ['JER', 30, 24, 'o', 'of'],
  ['JER', 31, 1, 'of and', 'of Israel, and', 'Israel=Israël'], ['JER', 31, 2, 'people were', 'people that were', 'that=qui'], ['JER', 31, 2, 'shall to', 'shall go to', 'go=vadet'], ['JER', 31, 3, 'with everlasting', 'with an everlasting'],
  ['JER', 31, 40, 'and the corner', 'and to the corner'], ['JER', 32, 2, 'o', 'of'], ['JER', 32, 7, 'being akin', 'being next akin', 'next=propinquitate'], ['JER', 32, 22, 'best', 'hast'],
  ['JER', 32, 44, 'bring their', 'bring back their', 'back=convertam'], ['JER', 33, 4, 'rue', 'are'], ['JER', 36, 23, 'Are', 'fire'], ['JER', 37, 10, 'Are', 'fire'], ['JER', 37, 13, 'who I was', 'who was'],
  ['JER', 38, 2, 'shell', 'shall'], ['JER', 39, 2, 'I eleventh', 'eleventh'], ['JER', 40, 9, 'Chaldeass', 'Chaldeans'], ['JER', 40, 15, 'Oodolias', 'Godolias'], ['JER', 40, 16, 'Codolias', 'Godolias'],
  ['JER', 40, 16, 'Cares', 'Caree'], ['JER', 42, 6, 'me', 'we'], ['JER', 42, 10, 'plane', 'plant'], ['JER', 43, 7, 'Into', 'into'], ['JER', 44, 21, 'Sour', 'your'], ['JER', 45, 1, 'there', 'these'],
  ['JER', 46, 16, 'land our', 'land of our', 'of=nativitatis'], ['JER', 46, 25, 'Pharao, upon', 'Pharao, and upon', 'and=et'], ['JER', 46, 26, 'lives, into', 'lives, and into', 'and=et'], ['JER', 48, 20, 'Amen', 'Arnon'],
  ['JER', 48, 45, 'Kesebon', 'Hesebon'], ['JER', 48, 45, 'Seen', 'Seon'], ['JER', 49, 27, 'rind', 'and'], ['JER', 49, 30, 'Asur', 'Asor'], ['JER', 49, 31, 'so', 'go'], ['JER', 49, 32, 'I all', 'all'],
  ['JER', 49, 36, 'fear', 'four'], ['JER', 50, 13, 'and hiss', 'and shall hiss', 'shall=sibilabit'], ['JER', 50, 19, 'Bason', 'Basan'], ['JER', 50, 29, 'nose', 'none'], ['JER', 51, 23, 'dock', 'flock'],
  ['JER', 51, 44, 'rations', 'nations'], ['JER', 51, 57, 'saith the whose', 'saith the king, whose', 'king=Rex'], ['JER', 52, 7, 'sad', 'and'], ['BAR', 1, 7, 'Jerusulem', 'Jerusalem'],
  ['BAR', 3, 35, 'cheerful Iness', 'cheerfulness', 'cheerfulness=jucunditate'], ['EZK', 1, 3, 'Bud', 'Buzi'], ['EZK', 1, 8, 'bad', 'had'], ['EZK', 4, 6, 'it', 'a'], ['EZK', 4, 13, 'Beat', 'eat'], ['EZK', 5, 11, 'ail', 'all'],
  ['EZK', 6, 3, 'Faith', 'saith'], ['EZK', 6, 5, 'Sour', 'your'], ['EZK', 7, 24, 'worse', 'worst'], ['EZK', 8, 11, 'Saaphan', 'Saphan'], ['EZK', 9, 6, 'mere', 'were'],
  ['EZK', 10, 1, 'And saw', 'And I saw', 'I=vidi'], ['EZK', 12, 27, 'men', 'man'], ['EZK', 15, 3, 'if', 'it'], ['EZK', 16, 4, 'wits', 'was'], ['EZK', 16, 10, 'shed', 'shod'], ['EZK', 16, 13, 'hour', 'flour'],
  ['EZK', 16, 20, 'best', 'hast'], ['EZK', 16, 29, 'then', 'thou'], ['EZK', 19, 8, 'Game', 'came'], ['EZK', 20, 21, 'shell', 'shall'], ['EZK', 20, 47, 'any', 'say'], ['EZK', 20, 47, 'dame', 'flame'],
  ['EZK', 21, 28, 'say: sword', 'say: O sword'], ['EZK', 22, 12, 'then', 'thou'], ['EZK', 22, 18, 'dress to', 'dross to'], ['EZK', 22, 18, 'dress of', 'dross of'], ['EZK', 22, 19, 'dress', 'dross'],
  ['EZK', 23, 21, 'papa', 'paps'], ['EZK', 23, 47, 'lee', 'let'], ['EZK', 24, 4, 'if', 'it'], ['EZK', 24, 10, 'Are', 'fire'], ['EZK', 26, 9, 'mar', 'war'], ['EZK', 26, 14, 'then', 'thou'],
  ['EZK', 26, 17, 'sag', 'say'], ['EZK', 27, 21, 'rants', 'rams'], ['EZK', 27, 32, 'snail', 'shall'], ['EZK', 28, 13, 'teas', 'was'], ['EZK', 28, 17, 'best', 'hast'], ['EZK', 31, 8, 'wars', 'were'],
  ['EZK', 32, 10, 'shell', 'shall'], ['EZK', 33, 19, 'be', 'he'], ['EZK', 33, 30, 'men', 'man'], ['EZK', 33, 33, 'bath', 'hath'], ['EZK', 34, 2, 'hocks', 'flocks'], ['EZK', 34, 6, 'mere', 'were'],
  ['EZK', 34, 10, 'hock', 'flock'], ['EZK', 34, 12, 'hock', 'flock'], ['EZK', 34, 18, 'dearest', 'clearest'], ['EZK', 34, 22, 'dock', 'flock'], ['EZK', 35, 15, 'best', 'hast'],
  ['EZK', 36, 30, 'held', 'field'], ['EZK', 36, 38, 'dock', 'flock'], ['EZK', 38, 4, 'ail', 'all'], ['EZK', 38, 14, 'Cog', 'Gog'], ['EZK', 38, 15, 'then', 'thou'],
  ['EZK', 39, 1, 'Cog, and', 'Gog, and'], ['EZK', 39, 1, 'Cog, the', 'Gog, the'], ['EZK', 39, 11, 'Cog, and', 'Gog, and'], ['EZK', 39, 11, 'of Cog', 'of Gog'], ['EZK', 39, 15, 'Cog', 'Gog'],
  ['EZK', 40, 16, 'wore', 'were'], ['EZK', 40, 23, 'ease', 'east'], ['EZK', 40, 31, 'It', 'it'], ['EZK', 42, 11, 'wore', 'were'], ['EZK', 42, 11, 'is', 'in'], ['EZK', 43, 25, 'sill', 'sin'],
  ['EZK', 44, 15, 'or', 'of'], ['EZK', 44, 20, 'heir', 'hair'], ['EZK', 45, 8, 'lead', 'land'], ['EZK', 45, 12, 'twenty sides, and five', 'twenty sicles, and five'],
  ['EZK', 45, 12, 'twenty sides, and fifteen', 'twenty sicles, and fifteen'], ['EZK', 45, 12, 'sides make', 'sicles make'], ['EZK', 46, 14, 'bin', 'hin'], ['EZK', 46, 14, 'of ephi', 'of an ephi'],
  ['EZK', 46, 14, 'hour: a to', 'flour: a sacrifice to', 'flour=similæ sacrifice=sacrificium'], ['EZK', 48, 22, 'ale', 'are'], ['DAN', 2, 10, 'Chaldeains', 'Chaldeans'], ['DAN', 2, 41, 'Arid', 'And'], ['DAN', 3, 10, 'bear', 'hear'],
  ['DAN', 3, 32, 'axe', 'are'], ['DAN', 3, 100, 'I and', 'and'], ['DAN', 4, 14, 'And', 'and'], ['DAN', 4, 15, 'axe', 'are'], ['DAN', 4, 17, 'tire', 'the'], ['DAN', 4, 32, 'I as', 'as'],
  ['DAN', 6, 24, 'bad', 'had'], ['DAN', 7, 12, 'and time', 'and a time'], ['DAN', 9, 27, 'fall', 'fail'], ['DAN', 11, 13, 'be', 'he'], ['DAN', 12, 6, 'In', 'in'], ['DAN', 13, 39, 'be', 'he'],
  ['DAN', 13, 50, 'as', 'us'], ['DAN', 13, 53, 'I The', 'The'], ['DAN', 14, 41, 'bad', 'had'], ['HOS', 1, 2, 'Osse', 'Osee'], ['HOS', 2, 22, 'core', 'corn'], ['HOS', 4, 14, 'shell', 'shall'],
  ['HOS', 6, 9, 'out Sichem', 'out of Sichem'], ['HOS', 6, 11, 'back captivity', 'back the captivity'], ['HOS', 10, 5, 'king', 'kine'], 
  ['HOS', 13, 3, 'aloud', 'cloud'], ['HOS', 13, 13, 'snail', 'shall'], ['AMO', 2, 2, 'seed', 'send'], ['AMO', 6, 10, 'any to', 'say to'], ['NAM', 1, 4, 'dower', 'flower'],
  ['HAG', 1, 7, 'Your', 'your'], ['ZEC', 3, 7, 'Beep', 'keep'], ['ZEC', 3, 8, 'then', 'thou'], ['ZEC', 3, 10, 'shell', 'shall'], ['ZEC', 9, 12, 'at', 'as'], ['ZEC', 9, 16, 'dock', 'flock'],
  ['ZEC', 10, 2, 'dock', 'flock'], ['ZEC', 11, 7, 'hock', 'flock'], ['ZEC', 11, 7, 'dock', 'flock'], ['ZEC', 13, 3, 'best', 'hast'], ['ZEC', 14, 12, 'where with', 'wherewith', 'wherewith=qua'],
  ['MAL', 2, 11, 'God', 'god'], ['1MA', 1, 28, 'set', 'sat'], ['1MA', 5, 14, 'out Galilee', 'out of Galilee'], ['1MA', 5, 17, 'they', 'thy'], ['1MA', 5, 20, 'alloted', 'allotted'],
  ['1MA', 6, 6, 'thy', 'they'], ['1MA', 6, 36, 'the were', 'they were'], ['1MA', 6, 36, 'withersoever', 'whithersoever'], ['1MA', 9, 49, 'man', 'men'], ['1MA', 9, 71, 'the would', 'he would'],
  ['1MA', 13, 21, 'sent them', 'send them'], ['1MA', 13, 50, 'form', 'for'], ['1MA', 14, 1, 'has', 'his'], ['1MA', 15, 10, 'this', 'his'], ['1MA', 15, 20, 'received', 'receive'],
  ['1MA', 16, 22, 'make', 'take'], ['2MA', 1, 8, 'leaves', 'loaves'], ['2MA', 1, 10, 'Bone', 'one'], ['2MA', 1, 16, 'came', 'come'], ['2MA', 1, 19, 'in Persia', 'into Persia'],
  ['2MA', 1, 24, 'goad', 'good'], ['2MA', 1, 32, 'dame', 'flame'], ['2MA', 2, 6, 'And', 'find'], ['2MA', 2, 20, 'o', 'of'], ['2MA', 2, 21, 'Antioch', 'Antiochus'],
  ['2MA', 2, 22, 'that from', 'that came from', 'came=factæ'], ['2MA', 3, 18, 'hocking', 'flocking'], ['2MA', 3, 27, 'Arid', 'And'], ['2MA', 4, 2, 'wed', 'was'], ['2MA', 4, 36, 'Creaks', 'Greeks'],
  ['2MA', 5, 7, 'gee', 'get'], ['2MA', 5, 7, 'tile', 'the'], ['2MA', 5, 12, 'houses slay', 'houses to slay', 'to=trucidare'], ['2MA', 5, 13, 'women children', 'women and children', 'and=et'], ['2MA', 5, 14, 'o', 'of'],
  ['2MA', 5, 17, 'habitants', 'inhabitants'], ['2MA', 5, 17, 'therefore contempt', 'therefore this contempt'], ['2MA', 5, 18, 'rob treasury', 'rob the treasury'], ['2MA', 5, 18, 'as had', 'as he had', 'he=adveniens'],
  ['2MA', 6, 7, 'wore', 'were'], ['2MA', 7, 5, 'Are', 'fire'], ['2MA', 7, 6, 'In', 'in'], ['2MA', 7, 8, 'Ire', 'he'], ['2MA', 7, 11, 'These have', 'These I have', 'I=possideo have=possideo'],
  ['2MA', 7, 27, 'months my', 'months in my', 'in=utero'], ['2MA', 7, 27, 'save thee suck years', 'gave thee suck three years', 'gave=dedi three=triennio suck=lac'], ['2MA', 8, 20, 'and Macedonians', 'and the Macedonians'],
  ['2MA', 8, 20, 'were a stand', 'were at a stand', 'stand=hæsitantibus'], ['2MA', 8, 22, 'cap over', 'captains over'], ['2MA', 8, 22, 'to one', 'to each one', 'each=unicuique'],
  ['2MA', 9, 10, 'little to before he could reach the', 'little before he could reach to the'], ['2MA', 9, 23, 'she', 'he'], ['2MA', 9, 24, 'ally', 'any'], ['2MA', 9, 27, 'I moderation', 'moderation'],
  ['2MA', 10, 3, 'leaves', 'loaves'], ['2MA', 10, 20, 'For', 'for'], ['2MA', 10, 28, 'o', 'of'], ['2MA', 10, 36, 'Are', 'fire'], ['2MA', 11, 8, 'Jerusatem', 'Jerusalem'],
  ['2MA', 11, 9, 'blessed merciful', 'blessed the merciful'], ['2MA', 11, 9, 'beasts, walls', 'beasts, and walls', 'and=et'], ['2MA', 11, 10, 'Peaven, and the who', 'heaven, and the Lord who', 'heaven=cælo Lord=Dominum'],
  ['2MA', 11, 11, 'the my, like', 'the enemy, like', 'enemy=hostes'], ['2MA', 11, 11, 'thousand hundred', 'thousand six hundred', 'six=sexcentos'], ['2MA', 11, 15, 'Food', 'good'], ['2MA', 11, 31, 'Bind', 'kind'],
  ['2MA', 12, 1, 'Lyslas', 'Lysias'], ['2MA', 12, 10, 'Ave', 'five'], ['2MA', 12, 20, 'Timetheus', 'Timotheus'], ['2MA', 12, 39, 'cam', 'came'], ['2MA', 13, 16, 'greet', 'great'],
  ['2MA', 13, 19, 'rest', 'lost'], ['2MA', 13, 23, 'Jucias', 'Judas'], ['2MA', 13, 24, 'Cerrenians', 'Gerrenians'], ['2MA', 14, 14, 'docks', 'flocks'], ['2MA', 14, 20, 'the) were', 'they) were'],
  ['2MA', 14, 22, 'he', 'be'], ['2MA', 15, 14, 'Raid', 'said'], ['2MA', 15, 32, 'Nicenor', 'Nicanor']];
// The same for the Vulgate: [book, chapter, verse, the source’s word, the right word]; the right word must stand elsewhere in the book, whose dictionary form it takes.
// (A rebuilt lexicon.js must be made after this: its Latin concordance counts these words.) 'name': a proper name with no dictionary entry, only its spelling is put right.
const LATIN_FIX = [['MAT', 25, 42, 'desistis', 'dedistis'], ['LUK', 3, 1, 'Galiææ', 'Galilææ'], ['LUK', 3, 27, 'Salatheil', 'Salathiel', 'name'], ['LUK', 8, 2, 'infirmatibus', 'infirmitatibus'],
  ['LUK', 8, 40, 'erunt', 'erant'], ['JHN', 10, 3, 'ovas', 'oves'],
  ['JHN', 6, 10, 'Discumberunt', 'Discubuerunt', [4377, 0]], ['JHN', 15, 4, 'fere', 'ferre', [11333, 0]], ['ACT', 2, 9, 'Mespotamiam', 'Mesopotamiam', 'name'],
  ['ROM', 13, 9, 'adultabis', 'adulterabis', [2778, 0]], ['ROM', 13, 7, 'tribulatum', 'tributum', [2618, 1]], ['2CO', 1, 24, 'vestæ', 'vestræ'],
  ['COL', 1, 24, 'passionem', 'passionum', [11836, 0]], ['1TH', 4, 11, 'opera', 'operam', [6160, 0]], ['1TI', 2, 9, 'margaritas', 'margaritis', [15504, 0]], ['2TI', 2, 2, 'erant', 'erunt', [1029, 0]],
  ['GEN', 33, 15, 'socri', 'socii', [17524, 0]], ['EXO', 29, 17, 'frustra', 'frusta', [8596, 0]], ['EXO', 30, 6, 'arcum', 'arcam'],
  ['NUM', 7, 25, 'similia', 'simila'], ['NUM', 7, 31, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 37, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 43, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 49, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 55, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 61, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 67, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 73, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 7, 79, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 15, 24, 'sacrificum', 'sacrificium', [7955, 0]], ['NUM', 15, 12, 'arietis', 'arietes'], ['NUM', 16, 18, 'Moyses', 'Moyse', [6239, 0]], ['NUM', 32, 2, 'Elezarum', 'Eleazarum', [11229, 0]], ['NUM', 35, 1, 'campes tribus', 'campestribus']];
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
  ['LEV', 27, 12, 'τιμήσηται', 'τιμήσηται', 5091, 'V-ASM-3S'], ['LEV', 27, 14, 'τιμήσηται', 'τιμήσηται', 5091, 'V-ASM-3S'],
  ['NUM', 1, 31, 'ἐπίσκέψις', 'ἐπίσκεψις', 'L1301', 'N-NFS'], ['NUM', 1, 51, 'ἀλλογενῆς', 'ἀλλογενὴς', 241, 'N-NMS'], ['NUM', 3, 27, 'Χεβρων', 'Χεβρὼν', 'L364', 'N-NMS'], ['NUM', 3, 30, 'Ἑλισαφὰν', 'Ἐλισαφὰν', 'L925', 'N-PRI'],
  ['NUM', 7, 30, 'Ἑλισοῦρ', 'Ἐλισοὺρ', 'L1674', 'N-PRI'], ['NUM', 7, 35, 'Ἑλισοὺρ', 'Ἐλισοὺρ', 'L1674', 'N-PRI'], ['NUM', 6, 5, 'ηὐξατο', 'ηὔξατο', 2172, 'V-AIM-3S'], ['NUM', 6, 5, 'ἓως', 'ἕως', 2193, 'Conj'],
  ['NUM', 7, 21, 'ἔνα', 'ἕνα', 1519, 'N-AMS'], ['NUM', 7, 38, 'Θυϊσκην', 'Θυΐσκην', 'L1154', 'N-AFS'], ['NUM', 7, 59, 'υἱοὺ', 'υἱοῦ', 5207, 'N-GMS'], ['NUM', 7, 13, 'ἀμφοτέρα', 'ἀμφότερα', 297, 'N-NNP'],
  ['NUM', 7, 81, 'ὁλόκαύτωμα,', 'ὁλοκαύτωμα,', 3646, 'N-NNS'], ['NUM', 8, 15, 'μαρτυρίον·', 'μαρτυρίου·', 3142, 'N-GNS'], ['NUM', 9, 15, 'νεφελη', 'νεφέλη', 3507, 'N-NFS'], ['NUM', 10, 13, 'ἐξῆραν', 'ἐξῇραν', 1808, 'V-AIA-3P'],
  ['NUM', 14, 9, 'φοβηθήτε', 'φοβηθῆτε', 5399, 'V-ASP-2P'], ['NUM', 14, 14, 'τούτῷ,', 'τούτῳ,', 3778, 'PPro-DMS'], ['NUM', 14, 22, 'ὁρώντες', 'ὁρῶντες', 3708, 'V-PPA-NMP'], ['NUM', 14, 35, 'ταύτη', 'ταύτῃ', 3778, 'PPro-DFS'],
  ['NUM', 14, 39, 'ἐπενθησεν', 'ἐπένθησεν', 3996, 'V-AIA-3S'], ['NUM', 15, 14, 'ὂς', 'ὃς', 3739, 'RelPro-NMS'], ['NUM', 15, 15, 'νὀμος', 'νόμος', 3551, 'N-NMS'], ['NUM', 15, 26, 'συναγωγην', 'συναγωγὴν', 4864, 'N-AFS'],
  ['NUM', 15, 30, 'ἐξόλοθρευθήσεται', 'ἐξολοθρευθήσεται', 1842, 'V-FIP-3S'], ['NUM', 15, 33, 'εὐρόντες', 'εὑρόντες', 2147, 'V-APA-NMP'], ['NUM', 16, 14, 'Ἀρχων', 'Ἄρχων', 758, 'N-NMS'], ['NUM', 16, 39, 'υἱοὶς', 'υἱὸς', 5207, 'N-NMS'],
  ['NUM', 18, 1, 'ἀμαρτίας', 'ἁμαρτίας', 266, 'N-AFP'], ['NUM', 18, 29, 'ἀφαιρεμα', 'ἀφαίρεμα', 'L1288', 'N-NNS'], ['NUM', 20, 22, 'Καδης·', 'Κάδης·', 'L246', 'N-PRI'], ['NUM', 21, 25, 'κατῷκησεν', 'κατῴκησεν', 2730, 'V-AIA-3S'],
  ['NUM', 23, 1, 'ἐτοίμασόν', 'ἑτοίμασόν', 2090, 'V-AMA-2S'], ['NUM', 24, 17, 'καῒ', 'καὶ', 2532, 'Conj'], ['NUM', 26, 3, 'Μωἀβ', 'Μωὰβ', 'L322', 'N-PRI'], ['NUM', 26, 27, 'ἑπισκέψεως', 'ἐπισκέψεως', 'L1301', 'N-GFS'],
  ['NUM', 26, 38, 'χιλιαδες', 'χιλιάδες', 5505, 'N-NFP'], ['NUM', 27, 1, 'Μαχιρ,', 'Μαχὶρ,', 'L774', 'N-PRI'], ['NUM', 29, 8, 'ἀμνους', 'ἀμνοὺς', 286, 'N-AMP'], ['NUM', 29, 13, 'δυο,', 'δύο,', 1417, 'N'],
  ['NUM', 29, 32, 'ἑβδομῃ', 'ἑβδόμῃ', 1442, 'N-DFS'], ['NUM', 29, 35, 'ποιησετε', 'ποιήσετε', 4160, 'V-ASA-2P'], ['NUM', 33, 24, 'ἑκ', 'ἐκ', 1537, 'Prep'], ['NUM', 36, 2, 'κυρῖῳ', 'κυρίῳ', 2962, 'N-DMS'],
  ['NUM', 36, 7, 'φύλην,', 'φυλὴν,', 5443, 'N-AFS'], ['NUM', 15, 25, 'ἔνατι', 'ἔναντι', 1725, 'Adv'], ['NUM', 15, 32, 'ἑν', 'ἐν', 1722, 'Prep'], ['NUM', 15, 38, 'ἐαυτοῖς', 'ἑαυτοῖς', 1438, 'Adj-DNP'],
  ['NUM', 17, 2, 'ἐπὶγραψον', 'ἐπίγραψον', 1924, 'V-AMA-2S'], ['NUM', 17, 8, 'ἐγενετο', 'ἐγένετο', 'L1', 'V-AIM-3S'], ['NUM', 17, 11, 'κύριος', 'Κύριος', 2962, 'N-NMS'], ['NUM', 18, 23, 'Λενίτης', 'Λευίτης', 3019, 'N-NMS'],
  ['NUM', 18, 26, 'Λενίταις', 'Λευίταις', 'L1645', 'N-PRI'], ['NUM', 19, 2, 'ἄμωμου,', 'ἄμωμον,', 299, 'N-AMS'], ['NUM', 19, 10, 'αὐτου,', 'αὐτοῦ,', 846, 'Adj-GNS'], ['NUM', 20, 4, 'τα', 'τὰ', 3588, 'Art-ANP'],
  ['NUM', 21, 35, 'αὐτον.', 'αὐτοῦ.', 846, 'Adj-GNS'], ['NUM', 24, 2, 'Θεου.', 'Θεοῦ.', 2316, 'N-GMS'], ['NUM', 24, 3, 'υἱοῖς', 'υἱὸς', 5207, 'N-NMS'], ['NUM', 26, 8, 'υἱοῖ', 'υἱοὶ', 5207, 'N-NMP'],
  ['NUM', 26, 44, 'Αδαρί·', 'Ἀδαρί·', 'L2020', 'N-PRI'], ['NUM', 29, 3, 'κρίῳ', 'κριῷ', 'L272', 'N-DMS'], ['NUM', 29, 37, 'σύνκρισιν', 'σύγκρισιν', 'L668', 'N-AFS'], ['NUM', 30, 16, 'ἐ', 'ἐν', 1722, 'Prep'],
  ['NUM', 31, 32, 'ὁ', 'ὃ', 3739, 'RelPro-NNS'], ['NUM', 31, 50, 'ἐμπλοκιον,', 'ἐμπλόκιον,', 'L1380', 'N-NNS'], ['NUM', 3, 38, 'Ἰηραήλ·', 'Ἰσραήλ·', 2474, 'N-NS'], ['NUM', 6, 7, 'αὐτοὶς', 'αὐτοῖς', 846, 'Adj-DNP'],
  ['NUM', 10, 9, 'ὑμῖ,', 'ὑμῖν,', 4771, 'PPro-D2P'], ['NUM', 11, 16, 'Μωυσῆς,', 'Μωυσῆν,', 'L865', 'N-MS'], ['NUM', 12, 5, 'εἰν', 'εἰς', 1519, 'Prep'], ['NUM', 11, 8, 'ἐνκρυφίας·', 'ἐγκρυφίας·', 'L297', 'N-AMP'],
  ['NUM', 11, 10, 'κλαίοντων', 'κλαιόντων', 2799, 'V-PPA-GMP'], ['NUM', 21, 8, 'εἰπε', 'εἶπε', 'L25', 'V-AIA-3S'], ['NUM', 23, 6, 'ἐφιστήκει', 'ἐφειστήκει', 2186, 'V-LIA-3S'], ['NUM', 25, 12, 'εἰπον,', 'εἶπον,', 'L25', 'V-AMA-2S'],
  ['NUM', 28, 10, 'τὴς', 'τῆς', 3588, 'Art-GFS'], ['NUM', 26, 43, 'Σωφανι.', 'Σωφανί.', 'L2018', 'N-PRI'], ['NUM', 26, 58, 'Ἁμράμ.', 'Ἀμράμ.', 'L2034', 'N-PRI'], ['NUM', 13, 22, 'ἐπτὰ', 'ἑπτὰ', 2033, 'N'],
  ['NUM', 31, 19, 'ἐπτὰ', 'ἑπτὰ', 2033, 'N'],
  ['NUM', 1, 17, 'ἀνακληθέντας', 'ἀνακληθέντας', 'L1320', 'V-APP-AMP'], ['NUM', 1, 49, 'λήμῃ,', 'λήψῃ,', 2983, 'V-FIM-2S'], ['NUM', 1, 53, 'παρεμβαλλέτωσαν', 'παρεμβαλλέτωσαν', 'L515', 'V-PMA-3P'], ['NUM', 2, 2, 'σημαίας,', 'σημαίας,', 'L8871', 'N-AFP'],
  ['NUM', 2, 2, 'παρεμβαλλέτωσαν', 'παρεμβαλλέτωσαν', 'L515', 'V-PMA-3P'], ['NUM', 2, 10, 'ʼΡουβὴν,', 'Ῥουβὴν,', 4502, 'N-PRI'], ['NUM', 3, 3, 'ἠλειμμένοι,', 'ἠλειμμένοι,', 218, 'V-RPM-NMP'], ['NUM', 3, 13, 'προτότοκον·', 'πρωτότοκον·', 4416, 'Adj-NNS'],
  ['NUM', 3, 15, 'αὐοτύς.', 'αὐτούς.', 846, 'Adj-AMP'], ['NUM', 4, 1, 'λέγεν,', 'λέγων,', 3004, 'V-PPA-NMS'], ['NUM', 4, 9, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['NUM', 4, 12, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'],
  ['NUM', 4, 14, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['NUM', 4, 14, 'συγκαλύψουσι', 'συγκαλύψουσι', 4780, 'V-FIA-3P'], ['NUM', 4, 18, 'ὀλοθρεύσητε', 'ὀλοθρεύσητε', 3645, 'V-ASA-2P'], ['NUM', 5, 2, 'πρόσταξον', 'πρόσταξον', 4367, 'V-AMA-2S'],
  ['NUM', 5, 7, 'πλημμέλειαν·', 'πλημμέλειαν·', 'L1430', 'N-AFS'], ['NUM', 5, 13, 'μεμιασμένη,', 'μεμιασμένη,', 3392, 'V-RPM-NFS'], ['NUM', 5, 14, 'μεμιασμένη,', 'μεμιασμένη,', 3392, 'V-RPM-NFS'], ['NUM', 5, 17, 'ἀγγείῳ', 'ἀγγείῳ', 30, 'N-DNS'],
  ['NUM', 5, 19, 'ἀθῶα', 'ἀθῶα', 121, 'Adj-NFS'], ['NUM', 5, 26, 'ἀνοίσεται', 'ἀνοίσεται', 399, 'V-FIM-3S'], ['NUM', 5, 27, 'μεμιασμένη', 'μεμιασμένη', 3392, 'V-RPM-NFS'], ['NUM', 5, 28, 'ἀθῶα', 'ἀθῶα', 121, 'Adj-NFS'],
  ['NUM', 6, 7, 'μιανφήσεται', 'μιανθήσεται', 3392, 'V-FIP-3S'], ['NUM', 6, 7, 'ἀποφανόντων', 'ἀποθανόντων', 599, 'V-APA-GMP'], ['NUM', 6, 12, 'πλημμέλειαν·', 'πλημμέλειαν·', 'L1430', 'N-AFS'], ['NUM', 6, 12, 'πρότεραι', 'πρότεραι', 4387, 'Adj-NFP'],
  ['NUM', 6, 19, 'ηὐγμένου', 'ηὐγμένου', 2172, 'V-RPM-GMS'], ['NUM', 6, 19, 'ξυρήσασθαι', 'ξυρήσασθαι', 3587, 'V-ANM'], ['NUM', 6, 20, 'στηθηνίου', 'στηθηνίου', 'L1287', 'N-GNS'], ['NUM', 7, 88, 'ἐνιαύσιαι,', 'ἐνιαύσιαι,', 'L983', 'Adj-NFP'],
  ['NUM', 8, 12, 'ἐπιθήσονσι', 'ἐπιθήσουσι', 2007, 'V-FIA-3P'], ['NUM', 9, 14, 'αὐτόχθονι', 'αὐτόχθονι', 'L992', 'Adj-DMS'], ['NUM', 9, 20, 'σκεπάζῃ', 'σκεπάζῃ', 'L989', 'V-PSA-3S'], ['NUM', 9, 22, 'πλεοναζούσης', 'πλεοναζούσης', 4121, 'V-PPA-GFS'],
  ['NUM', 9, 22, 'σκιαζούσης', 'σκιαζούσης', 'L1149', 'V-PPA-GFS'], ['NUM', 10, 1, 'ἀγυρᾶς·', 'ἀργυρᾶς·', 693, 'Adj-AFP'], ['NUM', 10, 2, 'ἀνακαλεῖν', 'ἀνακαλεῖν', 'L1320', 'V-PNA'], ['NUM', 10, 3, 'σαλπιεῖς', 'σαλπιεῖς', 4537, 'V-FIA-2S'],
  ['NUM', 11, 16, 'αὐτῶς·', 'αὐτῶν·', 846, 'Adj-GMP'], ['NUM', 11, 22, 'σφαγήσονται', 'σφαγήσονται', 4969, 'V-FIP-3P'], ['NUM', 11, 32, 'ἔψυξαν', 'ἔψυξαν', 5594, 'V-AIA-3P'], ['NUM', 11, 32, 'ψυγμοὺς', 'ψυγμοὺς', 'L9445', 'N-AMP'],
  ['NUM', 11, 33, 'πρινὴ', 'πρὶν ἢ', 4250, 'Prep'], ['NUM', 12, 5, 'τρεῖν', 'τρεῖς', 5140, 'Adj-NMP'], ['NUM', 12, 6, 'γυωσθήσομαι,', 'γνωσθήσομαι,', 1097, 'V-FIP-1S'], ['NUM', 12, 11, 'ἠγνοήσαμεν', 'ἠγνοήσαμεν', 50, 'V-AIA-1P'],
  ['NUM', 13, 19, 'ἀτειχίστοις.', 'ἀτειχίστοις.', 'L8030', 'Adj-DFP'], ['NUM', 14, 11, 'πιστεύουσί', 'πιστεύουσί', 4100, 'V-PIA-3P'], ['NUM', 14, 24, 'ἐπηκολούθησέ', 'ἐπηκολούθησέ', 1872, 'V-AIA-3S'], ['NUM', 15, 1, 'ὑοῖς', 'υἱοῖς', 5207, 'N-DMP'],
  ['NUM', 15, 7, 'εὐωδίς', 'εὐωδίας', 2175, 'N-GFS'], ['NUM', 15, 10, 'ἥμιου', 'ἥμισυ', 'L1123', 'Adj-ANS'], ['NUM', 15, 12, 'ποιήσντε,', 'ποιήσητε,', 4160, 'V-ASA-2P'], ['NUM', 15, 19, 'φυράματον', 'φυράματος', 5445, 'N-GNS'],
  ['NUM', 15, 29, 'ἐγχωρίῳ', 'ἐγχωρίῳ', 'L529', 'Adj-DMS'], ['NUM', 15, 39, 'διαστραφήσεσθε', 'διαστραφήσεσθε', 1294, 'V-FIP-2P'], ['NUM', 16, 24, 'κύκγῳ', 'κύκλῳ', 'L371', 'N-DMS'], ['NUM', 16, 40, 'μηδὶς', 'μηδεὶς', 3367, 'Adj-NMS'],
  ['NUM', 16, 41, 'ἀπεκτάγκατε', 'ἀπεκτάγκατε', 615, 'V-RIA-2P'], ['NUM', 16, 46, 'τοτάχος', 'τὸ τάχος', 5034, 'N-ANS'], ['NUM', 16, 47, 'ἐνῆρκτο', 'ἐνῆρκτο', 1728, 'V-LIM-3S'], ['NUM', 17, 13, 'σκηυῆς', 'σκηνῆς', 4633, 'N-GFS'],
  ['NUM', 18, 9, 'ἀποδιδόασί', 'ἀποδιδόασί', 591, 'V-PIA-3P'], ['NUM', 18, 13, 'πρωτογεννήματα', 'πρωτογεννήματα', 'L1113', 'N-NNP'], ['NUM', 18, 23, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['NUM', 18, 26, 'ἐπιδεκάτου.', 'ἐπιδεκάτου.', 'L1855', 'Adj-GNS'],
  ['NUM', 18, 30, 'γέννημα', 'γέννημα', 1081, 'N-NNS'], ['NUM', 19, 17, 'λήψονται', 'λήψονται', 2983, 'V-FIM-3P'], ['NUM', 19, 17, 'κέχεοῦσιν', 'ἐκχεοῦσιν', 1632, 'V-FIA-3P'], ['NUM', 20, 4, 'ἀνηγάγετε', 'ἀνηγάγετε', 321, 'V-AIA-2P'],
  ['NUM', 20, 5, 'ἀνηγάγετε', 'ἀνηγάγετε', 321, 'V-AIA-2P'], ['NUM', 20, 14, 'εὑρόντα', 'εὑρόντα', 2147, 'V-APA-AMS'], ['NUM', 21, 13, 'ἐξέχον', 'ἐξέχον', 'L1160', 'V-PPA-ANS'], ['NUM', 21, 14, 'χιμάῤῥους', 'χιμάῤῥους', 5493, 'N-AMP'],
  ['NUM', 21, 15, 'χιμάῤῥους', 'χιμάῤῥους', 5493, 'N-AMP'], ['NUM', 21, 21, 'πρέαβεις', 'πρέσβεις', 'L303', 'N-AMP'], ['NUM', 21, 22, 'παρευσόμεθα,', 'πορευσόμεθα,', 'L97', 'V-FIM-1P'], ['NUM', 21, 25, 'συγκυρούσαις', 'συγκυρούσαις', 'L2153', 'V-PPA-DFP'],
  ['NUM', 22, 22, 'διαβαλεῖν', 'διαβαλεῖν', 1225, 'V-ANA'], ['NUM', 22, 35, 'συμπορεύθητι', 'συμπορεύθητι', 4848, 'V-AMP-2S'], ['NUM', 23, 17, 'ἐφειστήκει', 'ἐφειστήκει', 2186, 'V-LIA-3S'], ['NUM', 24, 3, 'φησὶ', 'φησὶ', 5346, 'V-PIA-3S'],
  ['NUM', 24, 6, 'παράδεισοι', 'παράδεισοι', 3857, 'N-NMP'], ['NUM', 24, 11, 'ἐστέρησέ', 'ἐστέρησέ', 'L806', 'V-AIA-3S'], ['NUM', 24, 16, 'Φησὶ', 'Φησὶ', 5346, 'V-PIA-3S'], ['NUM', 24, 17, 'μακαρίζω,', 'μακαρίζω,', 3106, 'V-PIA-1S'],
  ['NUM', 24, 21, 'νοσσίαν', 'νοσσίαν', 3555, 'N-AFS'], ['NUM', 24, 22, 'νοσσιὰ', 'νοσσιὰ', 3555, 'N-NFS'], ['NUM', 24, 22, 'αἰχμαλωτεύσουσί', 'αἰχμαλωτεύσουσί', 162, 'V-FIA-3P'], ['NUM', 24, 24, 'χειρῶς', 'χειρὸς', 5495, 'N-GFS'],
  ['NUM', 25, 4, 'παραδειγμάτισον', 'παραδειγμάτισον', 3856, 'V-AMA-2S'], ['NUM', 25, 14, 'πεπληγότος,', 'πεπληγότος,', 4141, 'V-RPA-GMS'], ['NUM', 27, 7, 'λέγεν,', 'λέγων,', 3004, 'V-PPA-NMS'], ['NUM', 27, 8, 'περιθήσετε', 'περιθήσετε', 4060, 'V-FIA-2P'],
  ['NUM', 27, 16, 'ἐπισκεψάσθω', 'ἐπισκεψάσθω', 1980, 'V-AMM-3S'], ['NUM', 29, 13, 'δεκατέσσαρας·', 'δεκατέσσαρας·', 1180, 'Adj-AMP'], ['NUM', 29, 29, 'δεκατέσσαρας', 'δεκατέσσαρας', 1180, 'Adj-AMP'], ['NUM', 29, 32, 'δεκατέσσαρας', 'δεκατέσσαρας', 1180, 'Adj-AMP'],
  ['NUM', 31, 3, 'ἐξοπλίσατε', 'ἐξοπλίσατε', 'L2072', 'V-AMA-2P'], ['NUM', 31, 17, 'ἔγυω', 'ἔγνω', 1097, 'V-AIA-3S'], ['NUM', 31, 32, 'προενόμευσαν', 'προενόμευσαν', 'L1927', 'V-AIA-3P'], ['NUM', 31, 43, 'προβάων,', 'προβάτων,', 4263, 'N-GNP'],
  ['NUM', 31, 52, 'ἑκκίδεκα', 'ἑκκαίδεκα', 'L2060', 'Adj-NFP'], ['NUM', 32, 13, 'ἐξανηλώθη', 'ἐξανηλώθη', 'L1334', 'V-AIP-3S'], ['NUM', 32, 30, 'διαβιβάσετε', 'διαβιβάσετε', 'L517', 'V-FIA-2P'], ['NUM', 33, 55, 'ἐχθρεύσουσιν', 'ἐχθρεύσουσιν', 'L1115', 'V-FIA-3P'],
  ['NUM', 35, 5, 'διαχιλίους', 'δισχιλίους', 1367, 'Adj-AMP'], ['NUM', 35, 5, 'ὅμορα', 'ὅμορα', 'L5416', 'Adj-NNP'], ['NUM', 35, 26, 'φονεύασς', 'φονεύσας', 5407, 'V-APA-NMS'], ['NUM', 35, 34, 'κατασκηνώ', 'κατασκηνῶ', 2681, 'V-PIA-1S'],
  ['NUM', 36, 3, 'πατέρεν', 'πατέρων', 3962, 'N-GMP'], ['NUM', 36, 8, 'ἀγχιατεύουσα', 'ἀγχιστεύουσα', 'L1641', 'V-PPA-NFS']];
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
  for (const [, c, v, from, to, links] of fixes) {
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
    if (V.uq && V.uq.d) { V.uq.d = V.uq.d.map(k => idx.get(k)).filter(k => k !== undefined); if (!V.uq.d.length) delete V.uq.d; if (!Object.keys(V.uq).length) delete V.uq; }
    if (links) for (const [en, la] of links.split(' ').map(x => x.split('='))) {
      const L = V.l.filter(Array.isArray), t = neu.find(x => Array.isArray(x) && x[0] === en && x[1] < 0);
      let n = L.findIndex(x => x[0] === la && !x[4].length); if (n < 0) n = L.findIndex(x => x[0] === la);
      if (!t || n < 0) { log.push(`no link: ${code} ${c}:${v} ${en}=${la}`); continue; }
      t[1] = n; L[n][4] = [...L[n][4], after.indexOf(t)].sort((p, q) => p - q);
    }
    changed++;
    log.push(`${code} ${c}:${v}: “${from}” → “${to}”`);
  }
  for (const [, c, v, from, to, name] of LATIN_FIX.filter(x => x[0] === code)) {
    const V = book.chapters[c - 1].find(x => x.v == v);
    if (from.includes(' ')) { // one word printed as two: join them, and renumber the Douay-Rheims words' links
      const [x, y] = from.split(' '), i = V.l.findIndex((w, k) => Array.isArray(w) && w[0] === x && V.l[k + 1] === ' ' && Array.isArray(V.l[k + 2]) && V.l[k + 2][0] === y);
      if (i < 0) continue;
      const n = V.l.slice(0, i).filter(Array.isArray).length, cut = V.l.splice(i + 1, 2)[1];
      V.l[i][0] = to; if (V.l[i][2] < 0) V.l[i][2] = cut[2];
      V.l[i][4] = [...new Set([...V.l[i][4], ...cut[4]])].sort((p, q) => p - q);
      for (const w of V.d) if (Array.isArray(w) && w[1] > n) w[1]--;
    }
    const t = V.l.find(x => x[0] === (from.includes(' ') ? to : from));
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
