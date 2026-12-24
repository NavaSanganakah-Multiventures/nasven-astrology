# ग्रह-संबंध के अंश, राशि और समय-अंतराल की खोज

Director द्वारा निर्दिष्ट सामान्य गणितीय utility है, कोई फलादेश या नया ग्रहलाघव ग्रह-सूत्र नहीं। यह मौजूदा ग्रहांशों की तुलना करता है; मूल ग्रह-गणना, स्थिरांक तथा स्रोत-मात्र facade अपरिवर्तित रहते हैं।

## एक समय का संबंध

`grahaRelations({positions,referenceId,angle,rashiOffsets,matchMode})` को 2 या अधिक अद्वितीय IDs और पूर्ण राशि-चक्र में 0 से कम नहीं तथा 360° से कम longitudeDegrees दें। किसी एक referenceId से शेष सभी ग्रहों को देखें, या referenceId न देने पर हर जोड़ी को input क्रम में एक बार देखें। उदाहरण में दिए ग्रहांश काल्पनिक हैं।

```js
import { grahaRelations } from '../src/api/graha-relations.mjs';
const result = grahaRelations({
  positions: [
    {id:'guru', longitudeDegrees:202},
    {id:'mangala', longitudeDegrees:20},
    {id:'shani', longitudeDegrees:100}
  ],
  referenceId:'guru',
  rashiOffsets:[7],
  angle:{mode:'shortest',targetDeg:180,toleranceDeg:5},
  matchMode:'all'
});
```

- `directedDeg`: संदर्भ से लक्ष्य की आगे बढ़ती कोण-दूरी, [0,360); `shortestDeg`: छोटी दूरी, [0,180]। `fromRashi/toRashi` 1=मेष से 12=मीन, `rashiOffset` में स्वयं की राशि 1 और सामने की 7।
- angle में targetDeg + toleranceDeg अथवा minDeg + maxDeg दें; दोनों नहीं। shortest mode की सीमा 0–180, directed mode की 0–360 (target<360)। Directed range में min > max होने पर शून्य पार करने वाली सीमा है। Numerically inclusive endpoints; tiny 1e-9 degree comparison epsilon only.
- rashiOffsets व angle स्वतंत्र हैं; matchMode 'all' सभी दी हुई कसौटियाँ, 'any' कोई एक। कसौटी न दें तो metrics मिलते हैं, matched=null। matches केवल matched=true जोड़ियाँ हैं।
- जन्मकुंडली JSON की planets सूची से {id,longitudeDegrees} सीधे लें; source day API के grahas object से ID और deg को map करें।
- कोई शास्त्रीय दृष्टि, स्वतः शुभ/अशुभ, विवाह या घटित घटना की भविष्यवाणी नहीं। यहाँ 5° केवल caller की अनुमति वाली उदाहरण सीमा है।

## समय-अंतराल की खोज

`findGrahaRelationWindows` में startMs/endMs (inclusive scan axis), sampleStepMs और positionsAt(ms) synchronous provider दें। IDs और क्रम हर sample पर समान रहें। कम से कम एक criterion आवश्यक है। Provider से दिए हुए ग्रहांशों को function ज्यों का त्यों लेता है। हर जोड़ी की repeated matching windows, start/end observations, entry/exit matching/nonmatching brackets (boundaryResolutionMs तक), clipping flags और boundary relations लौटते हैं। Exact roots की गारंटी नहीं: दो samples के बीच आया और गया match छूट सकता है; छोटी sampling आवश्यक है। Zero-tolerance exact equality विशेषतः छूट सकती है; कोणीय सीमा देकर खोजें। maxEvaluations से bounded search।

## स्वीकृत तारीख आधार पर मूल स्रोत के पाँच ताराग्रह

```js
import { experimentalDateTaraRelationWindowsKhemraj } from '../src/api/experimental-date-tara-relations-khemraj.mjs';
const r = experimentalDateTaraRelationWindowsKhemraj({
  startDate:'2000-01-01', endDate:'2011-12-31',
  planets:['guru','mangala'],
  referenceId:'guru', rashiOffsets:[7],
  sampleStepPala:150, boundaryResolutionPala:1,
  experimentalCalendar:true
});
```

यह wrapper [स्वीकृत 4016 दिन आधार](36-date-ahargana-2000.md) और [मूल स्रोत तारा API](khemraj-experimental-date-panchatara.md) का उपयोग करता है। planets में पाँच ताराग्रहों के IDs mangala, budha, guru, shukra, shani में से चुनें। fixedPositions:{guru:210} जैसा option किसी चुने हुए ग्रह के अंश स्थिर रखता है। ऐसा न करने पर दोनों गोचर ग्रह हर sample पर नये सिरे से गणित किए जाते हैं। सभी नौ ग्रहों के लिए नीचे अलग wrapper दिया गया है; दूसरे स्रोत संदर्भ के लिए generic positionsAt provider का उपयोग करें।

दिन की YYYY-MM-DD labels inclusive हैं। प्रत्येक दिन के 3600 source pala में चलते हैं; 1 pala = 24 seconds on this labelled axis. Date/elapsed pala को वास्तविक स्थानीय सूर्योदय, UTC/IST civil timestamp या स्वतंत्र स्थानीय गोचर का सत्यापन नहीं मानना। Output में start/end source date और ghati/pala, तथा boundary brackets रहते हैं। provisional:true। किसी स्थान के लिए घड़ी का अनुमान नहीं लगाया, न अतिरिक्त चर/देशान्तर।

2000–2011 उदाहरण में 300-pal (2h) और 150-pal (1h) scans दोनों में 12 सातवीं-राशि windows मिलीं; पहला और अंतिम दिन आंशिक match हो सकते हैं। Independent 180°±5° scan भी 12 अलग windows देता है; राशि और अंश एक नहीं हैं। ये regression के लिए engine से व्युत्पन्न परिणाम हैं, अलग ग्रंथ में मुद्रित गोचर-तालिका नहीं।

चाहे तिथि खोज हो या दोनों कोण और राशि शर्तें साथ हों, criteria उसी तरह दिए जा सकते हैं जैसे single-time API में। कोई आधुनिक ephemeris नहीं।

## नौ ग्रहों के लिए स्पष्ट प्रति-दिन स्रोत inputs

`experimentalDateGrahaRelationWindowsKhemraj` एक अलग wrapper है। यह [पूर्ण स्रोत date-ishta adapter](khemraj-experimental-date-ishta-day.md) से बिना बदलावट नौ ग्रहों की निरयण `deg` values लेता है और उसी `findGrahaRelationWindows` का उपयोग करता है। ग्रहलाघव खेमराज 1925 पृ. 80–84 में mean movement और स्थानीय सूर्य/चन्द्र की source correction तथा पृ. 57–61 की source-day composition यथावत रहती है। कोई नया ग्रह-गणित या फलित नियम नहीं जोड़ा गया है।

```js
import { experimentalDateGrahaRelationWindowsKhemraj } from '../src/api/experimental-date-graha-relations-khemraj.mjs';

const sourceDays = {
  '2027-01-19': {shaka:1948, measuredPalabha:5.75, signedYojana:-64},
  '2027-01-20': {shaka:1948, measuredPalabha:5.75, signedYojana:-64}
};
const r = experimentalDateGrahaRelationWindowsKhemraj({
  startDate:'2027-01-19', endDate:'2027-01-20',
  planets:['surya','chandra','mangala','budha','guru','shukra','shani','rahu','ketu'],
  sourceInputsAt:dateISO=>sourceDays[dateISO],
  referenceId:'surya',
  angle:{mode:'shortest',targetDeg:180,toleranceDeg:5},
  rashiOffsets:[7], matchMode:'all',
  sampleStepPala:150, boundaryResolutionPala:1,
  experimentalCalendar:true
});
```

- उदाहरण में inputs केवल engine demonstration के लिए हैं; ये किसी वास्तविक civil location/time का सत्यापन नहीं हैं। `sourceInputsAt(dateISO)` caller का synchronous function है। हर sampled source date के लिए ठीक तीन fields (`shaka`, `measuredPalabha`, `signedYojana`) दीजिए। हर date का input एक बार लिया और copy करके cache किया जाता है; उसी दिन refinement की पुनर्गणना में वही मान रहता है। गलत/अनुपलब्ध source inputs और असंगत source Shaka/chakra पर पूरी search त्रुटि देती है। Shaka, पलभा, देशान्तर या सूर्योदय का अनुमान नहीं लगाया जाता।
- कम से कम दो अद्वितीय IDs चुनें। सभी नौ IDs देने से बिना `referenceId` 36 जोड़ियाँ मिलती हैं; reference चुनने पर बाकी आठ से तुलना। `fixedPositions:{guru:210}` चुने हुए गुरु की स्थिति स्थिर रखता है, बाकी selected ग्रह गोचर हैं। Angle / rashi और matchMode पुराने wrapper के समान हैं।
- `grahaReferences` हर selected ID का वास्तविक source अथवा fixed reference बताता है; पाँच ताराग्रहों का book-reference, सूर्य-चन्द्र के स्थानीय संस्कार और नोड के source references अलग हैं। कोई दोबारा अयनांश या चर/देशान्तर नहीं लगाया जाता। `sourceInputDateCount` distinct sampled source days की संख्या बताता है।
- Output में `start`/`end` source date और ghati/pala, generic observed entry/exit brackets, clipping flags तथा दोनों ओर matching relations आते हैं। `startMs`/`endMs`/bracket ms केवल Gregorian label + source elapsed pala के labels हैं, वास्तविक UTC/IST clock timestamps नहीं। पहले/अंतिम दिन का match आंशिक हो सकता है; scan द्वारा छूटने योग्य छोटी windows और source-day boundaries की सीमाएँ पुराने wrapper जैसी हैं।
- Regression में सभी 36 जोड़ियों के आरम्भ/अन्त ग्रहांश और reference सीधे source adapter से मिलते हैं, अलग-अलग तारीख के explicit inputs और matching/nonmatching brackets सत्यापित हैं, तथा पाँच Tara के लिए पुराने wrapper के windows अपरिवर्तित हैं। यह composition की जाँच है; स्वतंत्र मुद्रित Gregorian गोचर या civil-time पुष्टि नहीं। Source-only facade में experimental wrapper शामिल नहीं है।

## Explicit स्रोत अहर्गण से संबंध का कालांतर (बिना Gregorian calendar)

Director की सामान्य संबंध utility को मूल [source count/ishta API](khemraj-source-count-day-api.md) से भी सीधे जोड़ सकते हैं। यह अलग import है, ग्रहलाघव के नए सूत्र या source-only facade में नए खगोलीय function की गणना नहीं।

```js
import {sourceCountGrahaRelationsKhemraj,sourceCountGrahaRelationWindowsKhemraj} from '../src/api/source-count-graha-relations-khemraj.mjs';
const sourceDay = {shaka:1542, ahargana:636, chakra:9, expectedVaraIndex:2,
  measuredPalabha:5.75, signedYojana:-64};
const instant = sourceCountGrahaRelationsKhemraj({
  sourceInput:{...sourceDay,ishtaPala:2291},
  planets:['guru','mangala'],referenceId:'guru',
  angle:{targetDeg:180,toleranceDeg:5},rashiOffsets:[7],matchMode:'all'
});
const result = sourceCountGrahaRelationWindowsKhemraj({
  sourceDays:[sourceDay],
  startOffsetPala:2291, endOffsetPala:3599,
  planets:['guru','mangala'], referenceId:'guru',
  angle:{targetDeg:180,toleranceDeg:5},rashiOffsets:[7],matchMode:'all',
  sampleStepPala:30,boundaryResolutionPala:1
});
```

- मूल पृ.84 के स्रोत अहर्गण636/चक्र9 एवं इष्ट2291 के सूर्य8।0।9।26 और चन्द्र1।29।36।6 स्वतंत्र मुद्रित उदाहरण में समान हैं। पृ.80–81 तथा पृ.57–61 से चलित ताराग्रह/लग्न की प्रमाणित composition ही इस्तेमाल होती है। संबंध गणित तथा कालांतर परीक्षण Director की utility हैं, कोई स्वतंत्र मुद्रित संबंध-घटना नहीं।
- एक इष्ट पर `sourceCountGrahaRelationsKhemraj` उसी source count/ishta गणित से हर जोड़ी के अंश, राशि और कसौटी की स्थिति लौटाता है; कसौटी छोड़ने पर केवल metrics। कालांतर path में कम से कम एक कसौटी अनिवार्य। सभी नौ graha IDs या कम से कम दो चुनें; एक reference या input क्रम की सभी जोड़ियाँ। जरूरत पर selected ID के लिए caller-supplied `fixedPositions`। परिणाम में source references स्पष्ट हैं।
- हर `sourceDays` record में स्वतन्त्र ज्ञात शक, अहर्गण, चक्र, पलभा, signed योजन और वैकल्पिक वार दें। बिना अनुमान के लगातार अहर्गण **एक ही शक/चक्र** में स्वीकार; rollover, गायब count, conflicting weekday या Gregorian field अस्वीकृत। हर दिन की source API validation sampling से पहले होती है। केवल खोजने वाले लगातार records दें; अतिरिक्त दिनों को बिना खोजे preflight के लिए न जोड़ें।
- Scan axis प्रथम दिन से पूर्ण source pala है: 0–3599 पहला दिन, 3600–7199 अगला। start प्रथम record में और end अंतिम record में रहना चाहिए। `start`, `end` तथा matching/nonmatching bracket में offsetPala, dayIndex, shaka, chakra, ahargana, ishtaPala आते हैं; कोई Unix/civil timestamp नहीं।
- मूल p84 में चालित means तथा संस्कार यथावत्; ग्रह references अलग हो सकते हैं। छोटे windows sampling में छूट सकते हैं, day boundary के दोनों ओर caller supplied records हैं, कोई interpolation/actual clock/फलादेश नहीं। `preflightEvaluations` और scan `evaluations` अलग गिने जाते हैं।

- 1–10000 sourceDays सीमा है, scan budget अलग है। `maxEvaluations` 2–1000000 (default 200000) sampling और refinement points के लिये है। न्यूनतम `ceil((endOffsetPala-startOffsetPala)/sampleStepPala)+1` points इससे अधिक हों तो source preflight से पहले त्रुटि; refinement के लिए अतिरिक्त budget लग सकता है। Budget पूरा न हो तो आंशिक window नहीं लौटती। छोटे interval के records दें या sampleStepPala बढ़ाएँ (छोटी windows छूट सकती हैं)। Preflight की प्रति-day गणना अलग गिनी जाती है।
