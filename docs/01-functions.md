# फंक्शन-सूची — ग्रहलाघव के क्रम में

एक पंक्ति = एक फंक्शन। `evidence` का अर्थ: **page-read** = वह नियम/विषय मैंने उस पन्ने पर पढ़ा है;
**chapter-scope** = अधिकार का नाम व सीमा पढ़ी है, पर उस फंक्शन का नियम अभी नहीं पढ़ा — वह पन्ने से
निकालते समय लिखा जाएगा। कोई भी फंक्शन IMPLEMENTED नहीं है।

## 1. मध्यमाधिकार — मुद्रित पन्ने 1–52 (PDF 88–139)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 1-01 | `kalpaDinagana` | कल्प-दिनगणना | कल्पारम्भ से कल्पान्त तक दिन-संख्या (आधार-स्थिरांक) | days=1579178280; solar revolutions=4320000000 | 16 | page-read | PLANNED |
| 1-02 | `kshepaka` | क्षेपक | कल्पारम्भ से शक 1442 कार्तिक कृष्ण अमावस्या तक का नियत दिन-संस्कार | kshepaka (days) | 16 | page-read | PLANNED |
| 1-03 | `chakraShesha` | चक्र-शेष | (इष्ट शक − 1442) ÷ 11 → चक्र और शेष | chakra, shesha | 16 | page-read | PLANNED |
| 1-04 | `dhruvaChakra` | ध्रुव-चक्र | ध्रुव-विधि: (शक − 1442) ÷ 10 → चक्र तुल्य; शेष ×12 → चैत्रादि चान्द्रमास | chakra, chandramasa | 343 | page-read | PLANNED |
| 1-05 | `ahargana` | अहर्गण | क्षेपक + चक्र×12 + अहर्गण-खण्ड → कुल अहर्गण | ahargana | 24 | page-read | PLANNED |
| 1-06 | `sauraMasa` | सौरमास | वर्षों को 12 से गुणा करके सौर मास | saura masa | 343 | page-read | PLANNED |
| 1-07 | `chaitradiGataMasa` | चैत्रादि गतमास | चैत्र शुक्लादि से इष्ट मास तक के चान्द्र मास | gata masa | 12 | page-read | PLANNED |
| 1-08 | `adhimasa` | अधिमास | गत मासों से अधिमास-संख्या | adhimasa count | 12 | page-read | PLANNED |
| 1-09 | `adhimasaException` | अधिमास-अपवाद | जहाँ नियम से अधिमास न मिले पर व्यवहार में हो (शक 1555 का उदाहरण) | adhika masa or none | 12 | page-read | PLANNED |
| 1-10 | `kshayaDina` | क्षय दिन | क्षय (अवम) दिनों की गणना — पुस्तक में ६४ से भाग देकर लब्ध | kshaya days | 343 | page-read | PLANNED |
| 1-11 | `chandraMasa` | चान्द्रमास | सौर मास + अधिमास − क्षय → चान्द्र मास | chandra masa | 343 | page-read | PLANNED |
| 1-12 | `chandraDina` | चान्द्राह | चान्द्र मास × 30 → चान्द्र दिन | chandra days | 343 | page-read | PLANNED |
| 1-13 | `gataTithi` | गत तिथि | चैत्रादि मास × 30 + गत तिथि | gata tithi | 12 | page-read | PLANNED |
| 1-14 | `varaFromAhargana` | वार-साधन | (सप्तगुणित चक्र + अहर्गण) ÷ 7 → शेष से वार | vara | 343 | page-read | PLANNED |
| 1-15 | `dhruvaka` | ध्रुवक | प्रत्येक ग्रह का ध्रुव (कल्पादि से शून्य अंश पर आधारित) | dhruva (rashi-amsha-kala) | 24 | page-read | PLANNED |
| 1-16 | `madhyamaGraha` | मध्यम ग्रह | अहर्गण × दैनिक गति + क्षेपक (ध्रुव) → मध्यम ग्रह | madhyama longitude | 24 | page-read | PLANNED |
| 1-17 | `deshantaraSamskara` | देशान्तर-संस्कार | अपने देशीय खमध्य और रेखादेशीय खमध्य के अन्तर में ६ का भाग → मध्यम चन्द्र में संस्कार | kala correction | 24 | page-read | PLANNED |
| 1-18 | `rekhaSuryodaya` | रेखा-सूर्योदय | रेखादेश (उज्जयिनी) के सूर्योदय से इष्ट स्थान के सूर्योदय का अन्तर | time difference | 24 | page-read | PLANNED |
| 1-19 | `madhyamaAtIshta` | इष्टकालिक मध्यम | सूर्योदय-आधारित मध्यम से इष्ट समय का मध्यम | madhyama at ishta kala | 24 | page-read | PLANNED |

## 2. रविचन्द्रस्पष्टाधिकार — मुद्रित पन्ने 53–82 (PDF 140–169)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 2-01 | `mandoccaRavi` | रवि मन्दोच्च | सूर्य का मन्दोच्च (पुस्तक में २१८° दिया है) | mandocca longitude | 53 | page-read | PLANNED |
| 2-02 | `mandaKendra` | मन्दकेन्द्र | मध्यम − मन्दोच्च → मन्दकेन्द्र (0–360°) | manda kendra | 53 | page-read | PLANNED |
| 2-03 | `bhujamsha` | भुजांश | मन्दकेन्द्र से भुजांश व कोट्यंश (राशि-द्वय के अनुसार) | bhuja, kotya | 53 | page-read | PLANNED |
| 2-04 | `mandaPhala` | मन्दफल | भुजांश से मन्दफल (स्वर्ण-सारणी/नियम पुस्तक से) | phala (deg-min) | 53 | page-read | PLANNED |
| 2-05 | `sphutaRavi` | स्पष्ट रवि | मध्यम रवि + मन्दफल (मेषादि ऋण, तुलादि धन) → स्पष्ट रवि | sphuta ravi | 53 | page-read | PLANNED |
| 2-06 | `mandoccaChandra` | चन्द्र मन्दोच्च | चन्द्रमा का मन्दोच्च | mandocca chandra | 53 | chapter-scope | PLANNED |
| 2-07 | `sphutaChandra` | स्पष्ट चन्द्र | मध्यम चन्द्र में मन्दफल का संस्कार → स्पष्ट चन्द्र | sphuta chandra | 53 | chapter-scope | PLANNED |

## 3. पञ्चतारास्पष्टाधिकार — मुद्रित पन्ने 83–112 (PDF 170–199)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 3-01 | `shighrochcha` | शीघ्रोच्च | पञ्चतारा (बुध, शुक्र, मंगल, गुरु, शनि) के शीघ्रोच्च | shighrochcha | 83 | page-read | PLANNED |
| 3-02 | `shighraPhala` | शीघ्रफल | शीघ्रकेन्द्र से शीघ्रफल (पुस्तक की सारणी-विधि) | phala | 83 | page-read | PLANNED |
| 3-03 | `mandaPhalaTara` | मन्दफल (तारा) | पञ्चतारा का मन्दफल | phala | 83 | page-read | PLANNED |
| 3-04 | `dwitiyaShighraPhala` | द्वितीय शीघ्रफल | मन्दफल-संस्कृत ग्रह पर पुनः शीघ्रफल (द्वितीय संस्कार) | second phala | 83 | page-read | PLANNED |
| 3-05 | `sphutaBudha` | स्पष्ट बुध | बुध का मन्दस्पष्ट → शीघ्रस्पष्ट | sphuta budha | 83 | page-read | PLANNED |
| 3-06 | `sphutaShukra` | स्पष्ट शुक्र | शुक्र का स्पष्ट मान | sphuta shukra | 83 | page-read | PLANNED |
| 3-07 | `sphutaMangalaGuruShani` | स्पष्ट मंगल/गुरु/शनि | तीनों ताराओं का मन्द+शीघ्र संस्कार | sphuta | 83 | chapter-scope | PLANNED |
| 3-08 | `sphutaRahuKetu` | स्पष्ट राहु/केतु | पात-आधारित राहु-केतु स्पष्ट | sphuta rahu/ketu | 83 | chapter-scope | PLANNED |

## 4. त्रिप्रश्नाधिकार — मुद्रित पन्ने 113–172 (PDF 200–259)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 4-01 | `ayanamsha` | अयनांश | अयनांश का मान (पुस्तक के उदाहरण में २३°२४′ प्रयुक्त) | ayanamsha | 113 | page-read | PLANNED |
| 4-02 | `sayanaNirayana` | सायन↔निरयण | सायन स्पष्ट में से अयनांश घटाकर निरयण | nirayana | 113 | page-read | PLANNED |
| 4-03 | `ishtaKala` | इष्टकाल | सूर्योदय से इष्ट समय तक का घटी-पल | ishta kala | 113 | page-read | PLANNED |
| 4-04 | `dinamana` | दिनमान | दिन का मान (घटी) | dinamana | 113 | page-read | PLANNED |
| 4-05 | `udayaManam` | उदयमान | राशियों के उदयमान (मेषादि के घटे) | rashi udayaman | 113 | page-read | PLANNED |
| 4-06 | `lagnaSadhana` | लग्न-साधन | इष्टकाल + उदयमान से सायन लग्न, फिर निरयण लग्न | lagna | 113 | page-read | PLANNED |
| 4-07 | `chhayaSadhana` | छाया-साधन | शङ्कु/छाया से समय व दिशा (त्रिप्रश्न का शेष भाग) | time, direction | 113 | chapter-scope | PLANNED |

## 5. चन्द्रग्रहणाधिकार — मुद्रित पन्ने 173–192 (PDF 260–279)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 5-01 | `manendra` | मानकेन्द्र | ग्रहण के लिए मानकेन्द्र (पुस्तक: १९३६ + …) | manendra | 173 | page-read | PLANNED |
| 5-02 | `chandraBimba` | चन्द्र-बिम्ब | चन्द्रबिम्ब व भूबिम्ब के मान | bimba measures | 173 | page-read | PLANNED |
| 5-03 | `sthitiGhatika` | स्थिति-घटिका | ग्रहण की स्थिति (घटी-पल) | sthiti | 173 | page-read | PLANNED |
| 5-04 | `mardha` | मर्द | ग्रहण का मर्द (अन्तर) | mardha | 173 | page-read | PLANNED |
| 5-05 | `sparshaMadhyaMoksha` | स्पर्श-मध्य-मोक्ष | ग्रहण के स्पर्श, मध्य और मोक्ष काल | three times | 173 | page-read | PLANNED |
| 5-06 | `khagrasa` | खग्रास | खग्रास/ग्रास-परिमाण | grasa | 173 | page-read | PLANNED |

## 6. सूर्यग्रहणाधिकार — मुद्रित पन्ने 193–212 (PDF 280–299)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 6-01 | `amantaKala` | अमान्त काल | सूर्यग्रहण के लिए अमावस्या का अमान्त काल | amanta kala | 193 | page-read | PLANNED |
| 6-02 | `dhvantakala` | ध्वान्त काल | ध्वान्त (अन्धकार) काल का मान | dhvanta | 193 | page-read | PLANNED |
| 6-03 | `nimitta` | निमित्त | ग्रहण के निमित्त/विवेध-शर आदि | nimitta | 193 | page-read | PLANNED |
| 6-04 | `suryaGrahanaSthiti` | सूर्यग्रहण-स्थिति | सूर्यग्रहण की स्थिति व ग्रास | sthiti/grasa | 193 | chapter-scope | PLANNED |

## 7. मासगणाधिकार — मुद्रित पन्ने 213–242 (PDF 300–329)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 7-01 | `masaGana` | मासगण | मासगण से तिथि-वारादि | tithi/vara | 213 | chapter-scope | PLANNED |
| 7-02 | `tithiSadhana` | तिथि-साधन | मासगण से तिथि-साधन | tithi | 213 | chapter-scope | PLANNED |
| 7-03 | `adhikaMasaNirnaya` | अधिकमास-निर्णय | अधिक मास का निर्णय | adhika masa | 213 | chapter-scope | PLANNED |
| 7-04 | `nakshatraSadhana` | नक्षत्र-साधन | नक्षत्र-साधन | nakshatra | 213 | chapter-scope | PLANNED |
| 7-05 | `yogaKaranaSadhana` | योग-करण | योग व करण का साधन | yoga, karana | 213 | chapter-scope | PLANNED |

## 8. ग्रहदृक्साधनाधिकार — मुद्रित पन्ने 243–254 (PDF 330–341)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 8-01 | `drikSadhana` | दृक्-साधन | दृग्गणित (drik) साधन | drik sphuta | 243 | chapter-scope | PLANNED |
| 8-02 | `drikkarma` | दृक्कर्म | दृक्कर्म (drikkarma) संस्कार | drikkarma | 243 | chapter-scope | PLANNED |
| 8-03 | `shara` | शर | शर (celestial latitude) का साधन | shara | 243 | chapter-scope | PLANNED |

## 9. उदयास्ताधिकार — मुद्रित पन्ने 255–282 (PDF 342–369)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 9-01 | `udayaAsta` | उदयास्त | ग्रहों का उदय व अस्त (स्तम्भ, अस्तमय) | udaya/asta | 255 | chapter-scope | PLANNED |

## 10. ग्रहच्छायाधिकार — मुद्रित पन्ने 283–292 (PDF 370–379)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 10-01 | `grahaChhaya` | ग्रहच्छाया | ग्रहों की छाया | chhaya | 283 | chapter-scope | PLANNED |

## 11. नक्षत्रच्छायाधिकार — मुद्रित पन्ने 293–302 (PDF 380–389)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 11-01 | `nakshatraChhaya` | नक्षत्रच्छाया | नक्षत्र-छाया (शङ्कु-विधि) | chhaya | 293 | chapter-scope | PLANNED |

## 12. ग्रहयुद्धाधिकार — मुद्रित पन्ने 303–312 (PDF 390–399)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 12-01 | `grahaYuddha` | ग्रहयुद्ध | ग्रहयुद्ध (दो ग्रहों का युद्ध) का निर्णय | yuddha result | 303 | chapter-scope | PLANNED |

## 13. पाताधिकार — मुद्रित पन्ने 313–332 (PDF 400–419)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 13-01 | `pataSadhana` | पात-साधन | पात (राहु) का साधन; सन्धि-लक्षण | pata | 313 | page-read | PLANNED |
| 13-02 | `pataGati` | पात-गति | पात की गति (विपरीत गति से संस्कार) | pata gati | 313 | page-read | PLANNED |
| 13-03 | `samdhya` | सन्ध्या | सन्ध्या-लक्षण (रवि+राहु भुजांश का संस्कार) | samdhya | 313 | page-read | PLANNED |

## 14. पञ्चाङ्गचन्द्रग्रहणानयनाधिकार — मुद्रित पन्ने 333–341 (PDF 420–428)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 14-01 | `pinda` | पिण्ड | चन्द्र-मन्द-केन्द्र का पिण्ड (१२ राशि = २८ पिण्ड) | pinda | 333 | page-read | PLANNED |
| 14-02 | `tithiVaraNadi` | तिथि-वार-नाड़ी | वार, तिथि और नाड़ी का स्पष्टीकरण | tithi/vara/nadi | 333 | page-read | PLANNED |
| 14-03 | `panchanga` | पञ्चाङ्ग | पञ्चाङ्ग के पाँच अङ्गों का संयोजन | panchanga | 333 | page-read | PLANNED |
| 14-04 | `chandraGrahanaAnayana` | चन्द्रग्रहण-अनयन | पञ्चाङ्ग से चन्द्रग्रहण का अनयन | grahana | 333 | chapter-scope | PLANNED |

## 15. उपसंहाराधिकार — मुद्रित पन्ने 342–345 (PDF 429–432)

| id | फंक्शन | पुस्तक का नाम | काम | आउटपुट | पन्ना | evidence | स्थिति |
|---|---|---|---|---|---|---|---|
| 15-01 | `vilomaAhargana` | विलोम अहर्गण | अहर्गण से शक वर्ष/तिथि (विलोम विधि) | shaka, masa, tithi | 343 | page-read | PLANNED |
| 15-02 | `shakaToAhargana` | अनुलोम अहर्गण | शक वर्ष से अहर्गण (अनुलोम विधि) | ahargana | 343 | page-read | PLANNED |
| 15-03 | `kshepakaMethod` | क्षेपक-विधि | अहर्गण से उत्पन्न ग्रह को क्षेपक में जोड़/घटाकर मध्यम ग्रह | madhyama | 343 | page-read | PLANNED |

कुल फंक्शन: **73**
