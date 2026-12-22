/* Prayers: common Catholic and biblical prayers, each in the languages it has been prayed in.
 * text: { en, la, grc, he } — each a list of paragraphs ("\n" breaks a line; a line starting "V. " or "R. " is a versicle or response).
 * langs: (Scripture-only prayers) the languages to list when not the usual ones.
 * passages: [code, chapter, first verse, last chapter, last verse, label] in this edition's verse numbers.
 *   With a text, they are the prayer's sources in Scripture (shown below it, in every text, with word study).
 *   Without one, the prayer is the Scripture itself, shown in whichever texts have it (Hebrew, Greek, Latin, English).
 * English is given in the traditional (public-domain) forms; Latin as in the Roman Missal and Breviary; Greek as prayed in the
 * Greek liturgy (the Nicene Creed as defined at Constantinople in 381). */
window.BibliaPrayers = [
  ['Prayers in the words of Scripture', [
    { id: 'shema', title: 'Hear, O Israel (the Shema)', alt: 'Shema Yisrael · Audi, Israel', tm: 'OT',
      passages: [['DEU', 6, 4, 6, 9], ['MRK', 12, 28, 12, 30, 'Our Lord names the Shema the first commandment']],
      note: 'Recited morning and evening by Israel since ancient times. In Jewish prayer, after the first verse the words “Blessed be the name of his glorious kingdom for ever and ever” are said quietly, and the Shema continues with Deuteronomy 11:13–21 and Numbers 15:37–41. The Septuagint opens verse 4 with a sentence of its own (“And these are the statutes and the judgments…”) before “Hear, O Israel”.' },
    { id: 'priestly-blessing', title: 'The Priestly Blessing', alt: 'Birkat Kohanim · Benedictio sacerdotalis', tm: 'OT', passages: [['NUM', 6, 22, 6, 27]],
      note: 'The blessing God gave Aaron and his sons to place his name upon the people; the Church uses it at the start of the civil year (Mass of January 1).' },
    { id: 'canticle-moses', title: 'The Canticle of Moses', alt: 'Cantemus Domino', tm: 'OT', passages: [['EXO', 15, 1, 15, 18]] },
    { id: 'canticle-hannah', title: 'The Canticle of Hannah', alt: 'Exsultavit cor meum', tm: 'OT', passages: [['1SA', 2, 1, 2, 10]] },
    { id: 'psalm-23', title: 'Psalm 23 (22): The Lord is my shepherd', alt: 'Dominus regit me', tm: 'OT', passages: [['PSA', 23, 1, 23, 6]] },
    { id: 'psalm-51', title: 'Psalm 51 (50): The Miserere', alt: 'Miserere mei, Deus', tm: 'OT', passages: [['PSA', 51, 1, 51, 19]],
      note: 'The chief of the seven penitential psalms, prayed every Friday at Lauds.' },
    { id: 'psalm-91', title: 'Psalm 91 (90): He that dwelleth in the aid of the most High', alt: 'Qui habitat', tm: 'OT', passages: [['PSA', 91, 1, 91, 16]],
      note: 'Prayed at Compline, the Church’s night prayer.' },
    { id: 'psalm-95', title: 'Psalm 95 (94): Come, let us praise the Lord', alt: 'Venite, exsultemus', tm: 'OT', passages: [['PSA', 95, 1, 95, 11]],
      note: 'The Invitatory, which opens the Divine Office each day.' },
    { id: 'psalm-117', title: 'Psalm 117 (116): O praise the Lord, all ye nations', alt: 'Laudate Dominum', tm: 'OT', passages: [['PSA', 117, 1, 117, 2]] },
    { id: 'psalm-130', title: 'Psalm 130 (129): Out of the depths', alt: 'De profundis', tm: 'OT', passages: [['PSA', 130, 1, 130, 8]],
      note: 'Traditionally prayed for the faithful departed.' },
    { id: 'benedicite', title: 'The Canticle of the Three Young Men', alt: 'Benedicite', tm: 'OT', langs: 'Greek, Latin, English', passages: [['DAN', 3, 57, 3, 88]],
      note: 'Part of the Greek Book of Daniel (not in the Hebrew), sung at Sunday Lauds.' },
    { id: 'magnificat', title: 'The Magnificat', alt: 'Canticle of Mary', passages: [['LUK', 1, 46, 1, 55]], note: 'Sung every evening at Vespers.' },
    { id: 'benedictus', title: 'The Benedictus', alt: 'Canticle of Zechariah', passages: [['LUK', 1, 68, 1, 79]], note: 'Sung every morning at Lauds.' },
    { id: 'nunc-dimittis', title: 'The Nunc Dimittis', alt: 'Canticle of Simeon', passages: [['LUK', 2, 29, 2, 32]], note: 'Sung every night at Compline.' },
    { id: 'high-priestly-prayer', title: 'The Prayer of Jesus at the Last Supper', alt: 'The High-Priestly Prayer', passages: [['JHN', 17, 1, 17, 26]] },
  ]],
  ['Essential prayers', [
    { id: 'sign-of-the-cross', title: 'The Sign of the Cross', alt: 'Signum Crucis', passages: [['MAT', 28, 19, 28, 19]], text: {
      en: ['In the name of the Father, and of the Son, and of the Holy Spirit. Amen.'],
      la: ['In nomine Patris, et Filii, et Spiritus Sancti. Amen.'],
      grc: ['Εἰς τὸ ὄνομα τοῦ Πατρὸς καὶ τοῦ Υἱοῦ καὶ τοῦ Ἁγίου Πνεύματος. Ἀμήν.'] } },
    { id: 'our-father', title: 'The Our Father', alt: 'Pater Noster · The Lord’s Prayer', passages: [['MAT', 6, 9, 6, 13], ['LUK', 11, 2, 11, 4]], text: {
      en: ['Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'],
      grc: ['Πάτερ ἡμῶν ὁ ἐν τοῖς οὐρανοῖς, ἁγιασθήτω τὸ ὄνομά σου· ἐλθέτω ἡ βασιλεία σου· γενηθήτω τὸ θέλημά σου, ὡς ἐν οὐρανῷ καὶ ἐπὶ τῆς γῆς. Τὸν ἄρτον ἡμῶν τὸν ἐπιούσιον δὸς ἡμῖν σήμερον· καὶ ἄφες ἡμῖν τὰ ὀφειλήματα ἡμῶν, ὡς καὶ ἡμεῖς ἀφίεμεν τοῖς ὀφειλέταις ἡμῶν· καὶ μὴ εἰσενέγκῃς ἡμᾶς εἰς πειρασμόν, ἀλλὰ ῥῦσαι ἡμᾶς ἀπὸ τοῦ πονηροῦ. Ἀμήν.'],
      la: ['Pater noster, qui es in caelis, sanctificetur nomen tuum. Adveniat regnum tuum. Fiat voluntas tua, sicut in caelo et in terra. Panem nostrum cotidianum da nobis hodie, et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem, sed libera nos a malo. Amen.'] },
      note: 'The prayer Our Lord taught the disciples. The Greek is St. Matthew’s text as prayed in the Greek liturgy. The Latin “cotidianum” (daily) follows the Old Latin and St. Luke; St. Jerome rendered St. Matthew’s ἐπιούσιον as “supersubstantialem”, which the Douay-Rheims follows. The doxology “For thine is the kingdom…” is said at Mass after the embolism, and in the Greek liturgy by the priest.' },
    { id: 'hail-mary', title: 'The Hail Mary', alt: 'Ave Maria', passages: [['LUK', 1, 28, 1, 28, 'The Angel’s greeting'], ['LUK', 1, 42, 1, 42, 'St. Elizabeth’s greeting']], text: {
      en: ['Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus.', 'Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.'],
      la: ['Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus.', 'Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.'],
      grc: ['Χαῖρε, Μαρία, κεχαριτωμένη, ὁ Κύριος μετὰ σοῦ. Εὐλογημένη σὺ ἐν γυναιξί, καὶ εὐλογημένος ὁ καρπὸς τῆς κοιλίας σου, Ἰησοῦς.', 'Ἁγία Μαρία, Μήτηρ τοῦ Θεοῦ, πρέσβευε ὑπὲρ ἡμῶν τῶν ἁμαρτωλῶν, νῦν καὶ ἐν τῇ ὥρᾳ τοῦ θανάτου ἡμῶν. Ἀμήν.'] },
      note: 'The first half joins the greetings of the Angel Gabriel and St. Elizabeth (St. Luke 1). The closing petition came into use later: it was first printed in 1495, appears in St. Peter Canisius’s catechism of 1555, and was fixed by St. Pius V in the Roman Breviary of 1568. For the form prayed in the Byzantine rite, see “O Theotokos and Virgin”.' },
    { id: 'glory-be', title: 'The Glory Be', alt: 'Gloria Patri · the Lesser Doxology', text: {
      en: ['Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.'],
      la: ['Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.'],
      grc: ['Δόξα Πατρὶ καὶ Υἱῷ καὶ Ἁγίῳ Πνεύματι, καὶ νῦν καὶ ἀεὶ καὶ εἰς τοὺς αἰῶνας τῶν αἰώνων. Ἀμήν.'] },
      note: 'The Greek form ends “now and ever, and unto the ages of ages”; the Latin adds “as it was in the beginning”.' },
    { id: 'jesus-prayer', title: 'The Jesus Prayer', alt: 'Prayer of the Heart', passages: [['LUK', 18, 13, 18, 13, 'The publican’s prayer'], ['LUK', 18, 38, 18, 38, 'The blind man at Jericho']], text: {
      en: ['Lord Jesus Christ, Son of God, have mercy on me, a sinner.'],
      grc: ['Κύριε Ἰησοῦ Χριστέ, Υἱὲ τοῦ Θεοῦ, ἐλέησόν με τὸν ἁμαρτωλόν.'],
      la: ['Domine Iesu Christe, Fili Dei, miserere mei peccatoris.'] },
      note: 'The prayer of the Desert Fathers and of the hesychast tradition, repeated slowly and often; it joins the cry of the blind man (“Jesus, Son of David, have mercy on me”) with the publican’s (“God, be merciful to me a sinner”).' },
    { id: 'apostles-creed', title: 'The Apostles’ Creed', alt: 'Symbolum Apostolorum', text: {
      en: ['I believe in God, the Father Almighty, Creator of heaven and earth; and in Jesus Christ, his only Son, our Lord; who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell; the third day he rose again from the dead; he ascended into heaven, and sitteth at the right hand of God, the Father Almighty; from thence he shall come to judge the living and the dead.', 'I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.'],
      la: ['Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum: qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus: descendit ad inferos; tertia die resurrexit a mortuis; ascendit ad caelos; sedet ad dexteram Dei Patris omnipotentis: inde venturus est iudicare vivos et mortuos.', 'Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.'] },
      note: 'The baptismal creed of the Church of Rome, which grew from the ancient Roman Creed; it has come down in Latin.' },
    { id: 'nicene-creed', title: 'The Nicene Creed', alt: 'Symbolum Nicaeno-Constantinopolitanum', text: {
      en: ['I believe in one God, the Father Almighty, Maker of heaven and earth, and of all things visible and invisible.', 'And in one Lord Jesus Christ, the only-begotten Son of God, and born of the Father before all ages. God of God; Light of Light; true God of true God; begotten not made; consubstantial with the Father, by whom all things were made. Who for us men, and for our salvation, came down from heaven, and was incarnate by the Holy Spirit of the Virgin Mary: and was made man. He was crucified also for us, suffered under Pontius Pilate, and was buried, and the third day he rose again according to the Scripture; and ascended into heaven and sitteth at the right hand of the Father: and he shall come again with glory to judge both the living and the dead: of whose kingdom there shall be no end.', 'And I believe in the Holy Spirit, the Lord and life-giver, who proceedeth from the Father and the Son: who together with the Father and the Son is adored and glorified: who spoke by the prophets. And one holy Catholic and Apostolic Church. I confess one baptism for the remission of sins. And I look for the resurrection of the dead, and the life of the world to come. Amen.'],
      grc: ['Πιστεύομεν εἰς ἕνα Θεόν, Πατέρα, παντοκράτορα, ποιητὴν οὐρανοῦ καὶ γῆς, ὁρατῶν τε πάντων καὶ ἀοράτων.', 'Καὶ εἰς ἕνα Κύριον Ἰησοῦν Χριστόν, τὸν Υἱὸν τοῦ Θεοῦ τὸν μονογενῆ, τὸν ἐκ τοῦ Πατρὸς γεννηθέντα πρὸ πάντων τῶν αἰώνων· φῶς ἐκ φωτός, Θεὸν ἀληθινὸν ἐκ Θεοῦ ἀληθινοῦ, γεννηθέντα, οὐ ποιηθέντα, ὁμοούσιον τῷ Πατρί· δι’ οὗ τὰ πάντα ἐγένετο. Τὸν δι’ ἡμᾶς τοὺς ἀνθρώπους καὶ διὰ τὴν ἡμετέραν σωτηρίαν κατελθόντα ἐκ τῶν οὐρανῶν καὶ σαρκωθέντα ἐκ Πνεύματος Ἁγίου καὶ Μαρίας τῆς Παρθένου καὶ ἐνανθρωπήσαντα, σταυρωθέντα τε ὑπὲρ ἡμῶν ἐπὶ Ποντίου Πιλάτου, καὶ παθόντα καὶ ταφέντα, καὶ ἀναστάντα τῇ τρίτῃ ἡμέρᾳ κατὰ τὰς Γραφάς, καὶ ἀνελθόντα εἰς τοὺς οὐρανούς, καὶ καθεζόμενον ἐκ δεξιῶν τοῦ Πατρός, καὶ πάλιν ἐρχόμενον μετὰ δόξης κρῖναι ζῶντας καὶ νεκρούς· οὗ τῆς βασιλείας οὐκ ἔσται τέλος.', 'Καὶ εἰς τὸ Πνεῦμα τὸ Ἅγιον, τὸ κύριον, τὸ ζῳοποιόν, τὸ ἐκ τοῦ Πατρὸς ἐκπορευόμενον, τὸ σὺν Πατρὶ καὶ Υἱῷ συμπροσκυνούμενον καὶ συνδοξαζόμενον, τὸ λαλῆσαν διὰ τῶν προφητῶν. Εἰς μίαν, ἁγίαν, καθολικὴν καὶ ἀποστολικὴν Ἐκκλησίαν. Ὁμολογοῦμεν ἓν βάπτισμα εἰς ἄφεσιν ἁμαρτιῶν. Προσδοκῶμεν ἀνάστασιν νεκρῶν, καὶ ζωὴν τοῦ μέλλοντος αἰῶνος. Ἀμήν.'],
      la: ['Credo in unum Deum, Patrem omnipotentem, factorem caeli et terrae, visibilium omnium et invisibilium.', 'Et in unum Dominum Iesum Christum, Filium Dei unigenitum, et ex Patre natum ante omnia saecula. Deum de Deo, lumen de lumine, Deum verum de Deo vero, genitum, non factum, consubstantialem Patri: per quem omnia facta sunt. Qui propter nos homines et propter nostram salutem descendit de caelis. Et incarnatus est de Spiritu Sancto ex Maria Virgine, et homo factus est. Crucifixus etiam pro nobis sub Pontio Pilato; passus et sepultus est, et resurrexit tertia die, secundum Scripturas, et ascendit in caelum, sedet ad dexteram Patris. Et iterum venturus est cum gloria, iudicare vivos et mortuos, cuius regni non erit finis.', 'Et in Spiritum Sanctum, Dominum et vivificantem: qui ex Patre Filioque procedit. Qui cum Patre et Filio simul adoratur et conglorificatur: qui locutus est per prophetas. Et unam, sanctam, catholicam et apostolicam Ecclesiam. Confiteor unum baptisma in remissionem peccatorum. Et exspecto resurrectionem mortuorum, et vitam venturi saeculi. Amen.'] },
      note: 'The Creed of the Council of Nicaea (325) in the form attributed to the Council of Constantinople (381), whose Greek says “We believe”. In the liturgy it is prayed in the singular (“I believe”), East and West; the Latin Church adds “and the Son” (Filioque), first at the Third Council of Toledo (589). The English is that of the Roman Missal for the laity (“The Mass Every Day of the Year”, 1916), with “Holy Spirit” for “Holy Ghost”.' },
    { id: 'act-of-contrition', title: 'An Act of Contrition', alt: 'Actus contritionis', text: {
      en: ['O my God, I am heartily sorry for having offended thee, and I detest all my sins because of thy just punishments, but most of all because they offend thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of thy grace, to sin no more and to avoid the near occasion of sin. Amen.'],
      la: ['Deus meus, ex toto corde paenitet me omnium meorum peccatorum, eaque detestor, quia peccando, non solum poenas a te iuste statutas promeritus sum, sed praesertim quia offendi te, summum bonum, ac dignum qui super omnia diligaris. Ideo firmiter propono, adiuvante gratia tua, de cetero me non peccaturum peccandique occasiones proximas fugiturum. Amen.'] } },
    { id: 'eternal-rest', title: 'Eternal Rest', alt: 'Requiem aeternam', text: {
      en: ['Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May they rest in peace. Amen.'],
      la: ['Requiem aeternam dona eis, Domine, et lux perpetua luceat eis. Requiescant in pace. Amen.'] },
      note: 'From the Introit of the Mass for the Dead, after 4 Esdras 2:34–35 (in the appendix of the Vulgate). Prayer for the dead: see 2 Maccabees 12:46.' },
    { id: 'guardian-angel', title: 'Prayer to One’s Guardian Angel', alt: 'Angele Dei', passages: [['MAT', 18, 10, 18, 10], ['PSA', 91, 11, 91, 12]], text: {
      en: ['Angel of God, my guardian dear, to whom God’s love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.'],
      la: ['Angele Dei, qui custos es mei, me, tibi commissum pietate superna, illumina, custodi, rege et guberna. Amen.'] } },
    { id: 'grace', title: 'Grace before Meals', alt: 'Benedic, Domine', text: {
      en: ['Bless us, O Lord, and these thy gifts, which we are about to receive from thy bounty, through Christ our Lord. Amen.'],
      la: ['Benedic, Domine, nos et haec tua dona, quae de tua largitate sumus sumpturi. Per Christum Dominum nostrum. Amen.'] } },
    { id: 'come-holy-spirit', title: 'Come, Holy Spirit', alt: 'Veni, Sancte Spiritus', passages: [['PSA', 104, 30, 104, 30]], text: {
      en: ['Come, Holy Spirit, fill the hearts of thy faithful, and kindle in them the fire of thy love.', 'V. Send forth thy Spirit, and they shall be created.\nR. And thou shalt renew the face of the earth.', 'Let us pray. O God, who didst instruct the hearts of the faithful by the light of the Holy Spirit, grant us in the same Spirit to be truly wise, and ever to rejoice in his consolation. Through Christ our Lord. Amen.'],
      la: ['Veni, Sancte Spiritus, reple tuorum corda fidelium, et tui amoris in eis ignem accende.', 'V. Emitte Spiritum tuum, et creabuntur.\nR. Et renovabis faciem terrae.', 'Oremus. Deus, qui corda fidelium Sancti Spiritus illustratione docuisti, da nobis in eodem Spiritu recta sapere, et de eius semper consolatione gaudere. Per Christum Dominum nostrum. Amen.'] } },
    { id: 'anima-christi', title: 'Soul of Christ', alt: 'Anima Christi', text: {
      en: ['Soul of Christ, sanctify me.\nBody of Christ, save me.\nBlood of Christ, inebriate me.\nWater from the side of Christ, wash me.\nPassion of Christ, strengthen me.\nO good Jesus, hear me.\nWithin thy wounds hide me.\nSuffer me not to be separated from thee.\nFrom the malicious enemy defend me.\nIn the hour of my death call me,\nand bid me come unto thee,\nthat with thy saints I may praise thee\nfor ever and ever. Amen.'],
      la: ['Anima Christi, sanctifica me.\nCorpus Christi, salva me.\nSanguis Christi, inebria me.\nAqua lateris Christi, lava me.\nPassio Christi, conforta me.\nO bone Iesu, exaudi me.\nIntra tua vulnera absconde me.\nNe permittas me separari a te.\nAb hoste maligno defende me.\nIn hora mortis meae voca me,\net iube me venire ad te,\nut cum Sanctis tuis laudem te\nin saecula saeculorum. Amen.'] },
      note: 'A prayer of the early fourteenth century, much loved by St. Ignatius of Loyola, who placed it at the head of the Spiritual Exercises.' },
    { id: 'st-michael', title: 'Prayer to St. Michael the Archangel', alt: 'Sancte Michael Archangele', passages: [['REV', 12, 7, 12, 9], ['JUD', 1, 9, 1, 9]], text: {
      en: ['St. Michael the Archangel, defend us in battle; be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, thrust into hell Satan and all the other evil spirits who prowl about the world seeking the ruin of souls. Amen.'],
      la: ['Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur: tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute, in infernum detrude. Amen.'] },
      note: 'Added by Pope Leo XIII in 1886 to the prayers said after Low Mass, where it was said until 1964; many still pray it after Mass.' },
  ]],
  ['Prayers to Our Lady', [
    { id: 'theotokos-virgin', title: 'O Theotokos and Virgin', alt: 'Θεοτόκε Παρθένε · the Hail Mary of the Byzantine rite', passages: [['LUK', 1, 28, 1, 28], ['LUK', 1, 42, 1, 42]], text: {
      grc: ['Θεοτόκε Παρθένε, χαῖρε, κεχαριτωμένη Μαρία, ὁ Κύριος μετὰ σοῦ. Εὐλογημένη σὺ ἐν γυναιξί, καὶ εὐλογημένος ὁ καρπὸς τῆς κοιλίας σου, ὅτι Σωτῆρα ἔτεκες τῶν ψυχῶν ἡμῶν.'],
      en: ['O Theotokos and Virgin, rejoice, Mary full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, for thou hast borne the Saviour of our souls.'] } },
    { id: 'sub-tuum', title: 'We Fly to Thy Protection', alt: 'Sub tuum praesidium', text: {
      grc: ['Ὑπὸ τὴν σὴν εὐσπλαγχνίαν καταφεύγομεν, Θεοτόκε. Τὰς ἡμῶν ἱκεσίας μὴ παρίδῃς ἐν περιστάσει, ἀλλ’ ἐκ κινδύνων λύτρωσαι ἡμᾶς, μόνη ἁγνή, μόνη εὐλογημένη.'],
      la: ['Sub tuum praesidium confugimus, Sancta Dei Genetrix. Nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta.'],
      en: ['We fly to thy protection, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin.'] },
      note: 'One of the oldest prayers to the Mother of God: its Greek text survives on a papyrus in the John Rylands Library (P. Ryl. 470), dated by scholars anywhere from the third to the seventh century.' },
    { id: 'angelus', title: 'The Angelus', alt: 'Angelus Domini', passages: [['LUK', 1, 26, 1, 38, 'The Annunciation'], ['JHN', 1, 14, 1, 14]], text: {
      en: ['V. The Angel of the Lord declared unto Mary.\nR. And she conceived of the Holy Spirit.', 'Hail Mary…', 'V. Behold the handmaid of the Lord.\nR. Be it done unto me according to thy word.', 'Hail Mary…', 'V. And the Word was made flesh.\nR. And dwelt among us.', 'Hail Mary…', 'V. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.', 'Let us pray. Pour forth, we beseech thee, O Lord, thy grace into our hearts; that we, to whom the Incarnation of Christ thy Son was made known by the message of an angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.'],
      la: ['V. Angelus Domini nuntiavit Mariae.\nR. Et concepit de Spiritu Sancto.', 'Ave Maria…', 'V. Ecce ancilla Domini.\nR. Fiat mihi secundum verbum tuum.', 'Ave Maria…', 'V. Et Verbum caro factum est.\nR. Et habitavit in nobis.', 'Ave Maria…', 'V. Ora pro nobis, sancta Dei Genetrix.\nR. Ut digni efficiamur promissionibus Christi.', 'Oremus. Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui incarnationem cognovimus, per passionem eius et crucem ad resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.'] },
      note: 'Prayed morning, noon and evening at the ringing of the bell; in Eastertide the Regina Caeli is said instead.' },
    { id: 'regina-caeli', title: 'Queen of Heaven', alt: 'Regina Caeli', text: {
      en: ['Queen of Heaven, rejoice, alleluia.\nFor he whom thou didst merit to bear, alleluia,\nhas risen, as he said, alleluia.\nPray for us to God, alleluia.', 'V. Rejoice and be glad, O Virgin Mary, alleluia.\nR. For the Lord has truly risen, alleluia.', 'Let us pray. O God, who gave joy to the world through the resurrection of thy Son, our Lord Jesus Christ, grant, we beseech thee, that through his Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through Christ our Lord. Amen.'],
      la: ['Regina caeli, laetare, alleluia.\nQuia quem meruisti portare, alleluia,\nresurrexit, sicut dixit, alleluia.\nOra pro nobis Deum, alleluia.', 'V. Gaude et laetare, Virgo Maria, alleluia.\nR. Quia surrexit Dominus vere, alleluia.', 'Oremus. Deus, qui per resurrectionem Filii tui, Domini nostri Iesu Christi, mundum laetificare dignatus es: praesta, quaesumus; ut, per eius Genetricem Virginem Mariam, perpetuae capiamus gaudia vitae. Per Christum Dominum nostrum. Amen.'] },
      note: 'Said in place of the Angelus from Easter to Pentecost.' },
    { id: 'salve-regina', title: 'Hail, Holy Queen', alt: 'Salve Regina', text: {
      en: ['Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.'],
      la: ['Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Evae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.'] },
      note: 'An antiphon traditionally ascribed to Hermann of Reichenau (eleventh century) and known in its present form from twelfth-century Cluny; sung after Compline and said at the end of the Rosary.' },
    { id: 'memorare', title: 'The Memorare', alt: 'Memorare', text: {
      en: ['Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thy intercession, was left unaided. Inspired by this confidence, I fly unto thee, O Virgin of virgins, my Mother; to thee do I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy mercy hear and answer me. Amen.'],
      la: ['Memorare, O piissima Virgo Maria, non esse auditum a saeculo, quemquam ad tua currentem praesidia, tua implorantem auxilia, tua petentem suffragia, esse derelictum. Ego tali animatus confidentia, ad te, Virgo Virginum, Mater, curro, ad te venio, coram te gemens peccator assisto. Noli, Mater Verbi, verba mea despicere; sed audi propitia et exaudi. Amen.'] } },
  ]],
  ['Prayers of the Mass and the Office', [
    { id: 'kyrie', title: 'Lord, Have Mercy', alt: 'Kyrie eleison', passages: [['MAT', 20, 30, 20, 31]], text: {
      grc: ['Κύριε, ἐλέησον.\nΧριστέ, ἐλέησον.\nΚύριε, ἐλέησον.'],
      la: ['Kyrie, eleison.\nChriste, eleison.\nKyrie, eleison.'],
      en: ['Lord, have mercy.\nChrist, have mercy.\nLord, have mercy.'] },
      note: 'The Roman Mass keeps this litany in Greek, its original language, written in Latin letters. In the older form of the Mass, and when sung, each invocation is said three times (nine in all).' },
    { id: 'gloria', title: 'Glory to God in the Highest', alt: 'Gloria in excelsis · the Greater Doxology', passages: [['LUK', 2, 14, 2, 14, 'The song of the angels at Bethlehem']], text: {
      en: ['Glory to God in the highest, and on earth peace to men of good will. We praise thee. We bless thee. We adore thee. We glorify thee. We give thee thanks for thy great glory. O Lord God, heavenly King, God the Father almighty. O Lord Jesus Christ, the only-begotten Son. O Lord God, Lamb of God, Son of the Father, who takest away the sins of the world, have mercy on us. Who takest away the sins of the world, receive our prayer. Who sittest at the right hand of the Father, have mercy on us. For thou alone art holy. Thou alone art the Lord. Thou alone, O Jesus Christ, art most high, together with the Holy Spirit, in the glory of God the Father. Amen.'],
      la: ['Gloria in excelsis Deo, et in terra pax hominibus bonae voluntatis. Laudamus te. Benedicimus te. Adoramus te. Glorificamus te. Gratias agimus tibi propter magnam gloriam tuam. Domine Deus, Rex caelestis, Deus Pater omnipotens. Domine Fili unigenite, Iesu Christe. Domine Deus, Agnus Dei, Filius Patris, qui tollis peccata mundi, miserere nobis. Qui tollis peccata mundi, suscipe deprecationem nostram. Qui sedes ad dexteram Patris, miserere nobis. Quoniam tu solus Sanctus. Tu solus Dominus. Tu solus Altissimus, Iesu Christe, cum Sancto Spiritu, in gloria Dei Patris. Amen.'] },
      note: 'An ancient hymn, sung in Greek at morning prayer by the fourth century and taken into the Latin Mass; the Byzantine rite sings a longer form of it at Matins (Orthros) on Sundays and feasts.' },
    { id: 'sanctus', title: 'Holy, Holy, Holy', alt: 'Sanctus · the Thrice-Holy Hymn of the Mass', passages: [['ISA', 6, 3, 6, 3, 'The song of the Seraphim'], ['MAT', 21, 9, 21, 9, 'The crowds on Palm Sunday']], text: {
      la: ['Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua. Hosanna in excelsis.', 'Benedictus qui venit in nomine Domini. Hosanna in excelsis.'],
      grc: ['Ἅγιος, ἅγιος, ἅγιος Κύριος Σαβαώθ· πλήρης ὁ οὐρανὸς καὶ ἡ γῆ τῆς δόξης σου. Ὡσαννὰ ἐν τοῖς ὑψίστοις.', 'Εὐλογημένος ὁ ἐρχόμενος ἐν ὀνόματι Κυρίου. Ὡσαννὰ ὁ ἐν τοῖς ὑψίστοις.'],
      en: ['Holy, holy, holy, Lord God of hosts. Heaven and earth are full of thy glory. Hosanna in the highest.', 'Blessed is he who cometh in the name of the Lord. Hosanna in the highest.'] },
      note: 'Isaiah heard the Seraphim cry “Holy, holy, holy” in Hebrew (קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ); the link to Isaiah 6 below opens the passage, where you can read it in Hebrew.' },
    { id: 'agnus-dei', title: 'Lamb of God', alt: 'Agnus Dei', passages: [['JHN', 1, 29, 1, 29]], text: {
      la: ['Agnus Dei, qui tollis peccata mundi: miserere nobis.\nAgnus Dei, qui tollis peccata mundi: miserere nobis.\nAgnus Dei, qui tollis peccata mundi: dona nobis pacem.'],
      en: ['Lamb of God, who takest away the sins of the world, have mercy on us.\nLamb of God, who takest away the sins of the world, have mercy on us.\nLamb of God, who takest away the sins of the world, grant us peace.'] } },
    { id: 'domine-non-sum-dignus', title: 'Lord, I Am Not Worthy', alt: 'Domine, non sum dignus', passages: [['MAT', 8, 8, 8, 8, 'The centurion’s words']], text: {
      la: ['Domine, non sum dignus, ut intres sub tectum meum: sed tantum dic verbo, et sanabitur anima mea.'],
      en: ['Lord, I am not worthy that thou shouldst enter under my roof; but only say the word, and my soul shall be healed.'] } },
    { id: 'trisagion', title: 'The Trisagion', alt: 'Ἅγιος ὁ Θεός · Sanctus Deus', passages: [['ISA', 6, 3, 6, 3], ['REV', 4, 8, 4, 8]], text: {
      grc: ['Ἅγιος ὁ Θεός, ἅγιος ἰσχυρός, ἅγιος ἀθάνατος, ἐλέησον ἡμᾶς.'],
      la: ['Sanctus Deus, Sanctus fortis, Sanctus immortalis, miserere nobis.'],
      en: ['Holy God, Holy Mighty One, Holy Immortal One, have mercy on us.'] },
      note: 'Sung in most Eastern liturgies, and in the Roman rite (in Greek and Latin) at the Reproaches of Good Friday.' },
    { id: 'te-deum', title: 'We Praise Thee, O God', alt: 'Te Deum', text: {
      la: ['Te Deum laudamus: te Dominum confitemur.\nTe aeternum Patrem omnis terra veneratur.\nTibi omnes Angeli; tibi caeli et universae Potestates;\ntibi Cherubim et Seraphim incessabili voce proclamant:\nSanctus, Sanctus, Sanctus, Dominus Deus Sabaoth.\nPleni sunt caeli et terra maiestatis gloriae tuae.',
        'Te gloriosus Apostolorum chorus,\nte Prophetarum laudabilis numerus,\nte Martyrum candidatus laudat exercitus.\nTe per orbem terrarum sancta confitetur Ecclesia,\nPatrem immensae maiestatis;\nvenerandum tuum verum et unicum Filium;\nSanctum quoque Paraclitum Spiritum.',
        'Tu Rex gloriae, Christe.\nTu Patris sempiternus es Filius.\nTu ad liberandum suscepturus hominem, non horruisti Virginis uterum.\nTu, devicto mortis aculeo, aperuisti credentibus regna caelorum.\nTu ad dexteram Dei sedes, in gloria Patris.\nIudex crederis esse venturus.',
        'Te ergo quaesumus, tuis famulis subveni, quos pretioso sanguine redemisti.\nAeterna fac cum sanctis tuis in gloria numerari.\nSalvum fac populum tuum, Domine, et benedic hereditati tuae.\nEt rege eos, et extolle illos usque in aeternum.\nPer singulos dies benedicimus te;\net laudamus nomen tuum in saeculum, et in saeculum saeculi.\nDignare, Domine, die isto sine peccato nos custodire.\nMiserere nostri, Domine, miserere nostri.\nFiat misericordia tua, Domine, super nos, quemadmodum speravimus in te.\nIn te, Domine, speravi: non confundar in aeternum.'],
      en: ['We praise thee, O God: we acknowledge thee to be the Lord.\nAll the earth doth worship thee, the Father everlasting.\nTo thee all Angels cry aloud, the Heavens and all the Powers therein;\nto thee Cherubim and Seraphim continually do cry:\nHoly, Holy, Holy, Lord God of Sabaoth;\nheaven and earth are full of the majesty of thy glory.',
        'The glorious company of the Apostles praise thee.\nThe goodly fellowship of the Prophets praise thee.\nThe noble army of Martyrs praise thee.\nThe holy Church throughout all the world doth acknowledge thee:\nthe Father, of an infinite majesty;\nthine honourable, true and only Son;\nalso the Holy Ghost, the Comforter.',
        'Thou art the King of Glory, O Christ.\nThou art the everlasting Son of the Father.\nWhen thou tookest upon thee to deliver man, thou didst not abhor the Virgin’s womb.\nWhen thou hadst overcome the sharpness of death, thou didst open the kingdom of heaven to all believers.\nThou sittest at the right hand of God, in the glory of the Father.\nWe believe that thou shalt come to be our Judge.',
        'We therefore pray thee, help thy servants, whom thou hast redeemed with thy precious blood.\nMake them to be numbered with thy Saints in glory everlasting.\nO Lord, save thy people, and bless thine heritage.\nGovern them, and lift them up for ever.\nDay by day we magnify thee;\nand we worship thy Name ever, world without end.\nVouchsafe, O Lord, to keep us this day without sin.\nO Lord, have mercy upon us, have mercy upon us.\nO Lord, let thy mercy lighten upon us, as our trust is in thee.\nO Lord, in thee have I trusted: let me never be confounded.'] },
      note: 'The Church’s great hymn of thanksgiving, of the fourth century, sung at the end of Matins on Sundays (outside Advent and Lent) and on feasts. The closing verses are drawn from the Psalms (28:9, 145:2, 123:3, 33:22, 31:1).' },
  ]],
];

/* Words of the prayers that occur nowhere in the Scriptures of this edition (or that Whitaker's endings would parse misleadingly): "language:form" => [dictionary form, parsing, meaning]. A Greek dictionary form that Scripture does use is linked to it. */
window.BibliaPrayerWords = {
  // Greek: the Nicene Creed, the Hail Mary, O Theotokos and Virgin, Sub tuum praesidium
  'grc:πρέσβευε': ['πρεσβεύω', 'present active imperative, 2nd person singular', 'to be an envoy; to intercede, plead for'],
  'grc:ποιητὴν': ['ποιητής', 'accusative singular masculine — noun', 'maker, creator; doer'],
  'grc:ὁρατῶν': ['ὁρατός', 'genitive plural — adjective', 'visible'],
  'grc:ἀοράτων': ['ἀόρατος', 'genitive plural — adjective', 'invisible, unseen'],
  'grc:γεννηθέντα': ['γεννάω', 'aorist passive participle, accusative singular masculine', 'to beget; (passive) to be begotten, born'],
  'grc:ποιηθέντα': ['ποιέω', 'aorist passive participle, accusative singular masculine', 'to make, do; (passive) to be made'],
  'grc:ὁμοούσιον': ['ὁμοούσιος', 'accusative singular masculine — adjective', 'of one substance (essence) with, consubstantial'],
  'grc:δι': ['διά', 'preposition (elided before a vowel: δι’)', 'through, by means of (+ genitive); because of, for the sake of (+ accusative)'],
  'grc:κατελθόντα': ['κατέρχομαι', 'aorist active participle, accusative singular masculine', 'to come down, descend'],
  'grc:σαρκωθέντα': ['σαρκόω', 'aorist passive participle, accusative singular masculine', 'to make flesh; (passive) to be made flesh, become incarnate'],
  'grc:ἐνανθρωπήσαντα': ['ἐνανθρωπέω', 'aorist active participle, accusative singular masculine', 'to become man'],
  'grc:σταυρωθέντα': ['σταυρόω', 'aorist passive participle, accusative singular masculine', 'to crucify'],
  'grc:παθόντα': ['πάσχω', 'aorist active participle, accusative singular masculine', 'to suffer'],
  'grc:ταφέντα': ['θάπτω', 'aorist passive participle, accusative singular masculine', 'to bury'],
  'grc:ἀναστάντα': ['ἀνίστημι', 'aorist active participle, accusative singular masculine', 'to raise up; (intransitive) to rise, rise again'],
  'grc:ἀνελθόντα': ['ἀνέρχομαι', 'aorist active participle, accusative singular masculine', 'to go up, ascend'],
  'grc:ζῳοποιόν': ['ζῳοποιός', 'accusative singular neuter — adjective', 'life-giving'],
  'grc:συμπροσκυνούμενον': ['συμπροσκυνέω', 'present passive participle, accusative singular neuter', 'to worship together with; (passive) to be worshipped together'],
  'grc:συνδοξαζόμενον': ['συνδοξάζω', 'present passive participle, accusative singular neuter', 'to glorify together with; (passive) to be glorified together'],
  'grc:καθολικὴν': ['καθολικός', 'accusative singular feminine — adjective', 'universal, catholic'],
  'grc:ἀποστολικὴν': ['ἀποστολικός', 'accusative singular feminine — adjective', 'apostolic'],
  'grc:Ὁμολογοῦμεν': ['ὁμολογέω', 'present active indicative, 1st person plural', 'to confess, acknowledge'],
  'grc:Θεοτόκε': ['Θεοτόκος', 'vocative singular feminine — noun', 'God-bearer, Mother of God'],
  'grc:Παρθένε': ['παρθένος', 'vocative singular feminine — noun', 'virgin'],
  'grc:εὐσπλαγχνίαν': ['εὐσπλαγχνία', 'accusative singular feminine — noun', 'tender compassion, mercy'],
  'grc:καταφεύγομεν': ['καταφεύγω', 'present active indicative, 1st person plural', 'to flee for refuge'],
  'grc:ἱκεσίας': ['ἱκεσία', 'accusative plural feminine — noun', 'supplication, petition'],
  'grc:περιστάσει': ['περίστασις', 'dative singular feminine — noun', 'circumstance; distress, time of need'],
  // Latin
  'la:catholicam': ['catholicus, catholica, catholicum', 'accusative singular feminine — adjective', 'universal, catholic'],
  'la:apostolicam': ['apostolicus, apostolica, apostolicum', 'accusative singular feminine — adjective', 'apostolic'],
  'la:consubstantialem': ['consubstantialis, consubstantiale', 'accusative singular masculine — adjective', 'of one substance, consubstantial'],
  'la:incarnatus': ['incarno, incarnare, incarnavi, incarnatus', 'perfect passive participle, nominative singular masculine (incarnatus est: was made flesh)', 'to make flesh; (passive) to become incarnate'],
  'la:incarnationem': ['incarnatio, incarnationis (F)', 'accusative singular — noun', 'the Incarnation, taking flesh'],
  'la:tuque': ['tu, tui + -que', 'nominative singular — pronoun, with enclitic -que (and)', 'you (thou), and'],
  'la:detrude': ['detrudo, detrudere, detrusi, detrusus', 'present active imperative, 2nd person singular', 'to thrust down, drive away'],
  'la:eundem': ['idem, eadem, idem', 'accusative singular masculine — pronoun', 'the same'],
  'la:exsules': ['exsul (exul), exsulis (M/F)', 'nominative plural — noun', 'exile, banished person'],
  'la:Evae': ['Eva (Heva), Evae (F)', 'genitive singular — noun', 'Eve'],
  'la:Eia': ['eia', 'interjection', 'come now! well then! (urging)'],
  'la:exsilium': ['exsilium (exilium), exsilii (N)', 'accusative singular — noun', 'exile, banishment'],
  'la:suffragia': ['suffragium, suffragii (N)', 'accusative plural — noun', 'vote; support; (in prayer) intercession'],
  'la:Kyrie': ['κύριος (Greek, in Latin letters: Kyrie = κύριε)', 'vocative singular masculine — noun', 'Lord'],
  'la:Christe': ['Χριστός (Greek, in Latin letters: Christe = Χριστέ)', 'vocative singular masculine — noun', 'Christ, the Anointed One'],
  'la:eleison': ['ἐλεέω (Greek, in Latin letters: eleison = ἐλέησον)', 'aorist active imperative, 2nd person singular', 'have mercy'],
  'la:devicto': ['devinco, devincere, devici, devictus', 'perfect passive participle, ablative singular masculine (ablative absolute: devicto mortis aculeo, the sting of death being overcome)', 'to conquer completely, overcome'],
  'la:advocata': ['advocata, advocatae (F)', 'vocative singular — noun (Eia ergo, advocata nostra)', 'advocate, intercessor (a woman who pleads for another)'],
  'la:peccando': ['pecco, peccare, peccavi, peccatus', 'gerund, ablative', 'to sin; peccando: by sinning'],
  'la:hereditati': ['hereditas (haereditas), hereditatis (F)', 'dative singular — noun', 'inheritance, heritage'],
  // forms found only in the Old Testament books, or used otherwise there: answered at once, without loading those books
  'grc:ἀφίεμεν': ['ἀφίημι', 'present active indicative, 1st person plural', 'to let go; to forgive, remit'],
  'grc:παντοκράτορα': ['παντοκράτωρ', 'accusative singular masculine — noun', 'almighty, ruler of all'],
  'grc:ἀληθινοῦ': ['ἀληθινός', 'genitive singular masculine — adjective', 'true, genuine'],
  'grc:λαλῆσαν': ['λαλέω', 'aorist active participle, accusative singular neuter', 'to speak'],
  'grc:ἔτεκες': ['τίκτω', 'aorist active indicative, 2nd person singular', 'to give birth to, bear'],
  'grc:ἀθάνατος': ['ἀθάνατος', 'nominative singular masculine — adjective', 'immortal, undying'],
  'grc:παρίδῃς': ['παροράω', 'aorist active subjunctive, 2nd person singular', 'to overlook, disregard'],
  'grc:ἀλλ': ['ἀλλά', 'conjunction (elided before a vowel: ἀλλ’)', 'but, rather'],
  'grc:κινδύνων': ['κίνδυνος', 'genitive plural masculine — noun', 'danger, peril'],
  'grc:λύτρωσαι': ['λυτρόω', 'aorist middle imperative, 2nd person singular', 'to ransom; (middle) to redeem, deliver'],
  'la:largitate': ['largitas, largitatis (F)', 'ablative singular — noun', 'generosity, bounty'],
  'la:hoste': ['hostis, hostis (M/F)', 'ablative singular — noun', 'enemy'],
  'la:quaesumus': ['quaeso', 'present active indicative, 1st person plural', 'to beg, beseech (we beseech you)'],
  'la:Seraphim': ['Seraphim', 'indeclinable plural — noun', 'the Seraphim, an order of angels'],
  'la:laudabilis': ['laudabilis, laudabile', 'nominative singular masculine — adjective', 'praiseworthy'],
  'la:subveni': ['subvenio, subvenire, subveni, subventus', 'present active imperative, 2nd person singular', 'to come to the help of (+ dative)'],
  'la:eaque': ['is, ea, id', 'accusative plural neuter — pronoun, with -que “and”', 'he, she, it, that (and them)'],
  'la:praesertim': ['praesertim', 'adverb', 'especially, chiefly'],
  'la:firmiter': ['firmiter', 'adverb', 'firmly, steadfastly'],
  'la:proelio': ['proelium, proelii (N)', 'ablative singular — noun', 'battle, combat'],
  'la:dulcedo': ['dulcedo, dulcedinis (F)', 'nominative singular — noun', 'sweetness'],
};
