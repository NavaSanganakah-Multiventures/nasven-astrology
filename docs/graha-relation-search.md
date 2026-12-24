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

यह wrapper [स्वीकृत 4016 दिन आधार](36-date-ahargana-2000.md) और [मूल स्रोत तारा API](khemraj-experimental-date-panchatara.md) का उपयोग करता है। planets में पाँच ताराग्रहों के IDs mangala, budha, guru, shukra, shani में से चुनें। fixedPositions:{guru:210} जैसा option किसी चुने हुए ग्रह के अंश स्थिर रखता है। ऐसा न करने पर दोनों गोचर ग्रह हर sample पर नये सिरे से गणित किए जाते हैं। सभी नौ ग्रह अथवा दूसरे स्रोत संदर्भ के लिए generic positionsAt provider का उपयोग करें।

दिन की YYYY-MM-DD labels inclusive हैं। प्रत्येक दिन के 3600 source pala में चलते हैं; 1 pala = 24 seconds on this labelled axis. Date/elapsed pala को वास्तविक स्थानीय सूर्योदय, UTC/IST civil timestamp या स्वतंत्र स्थानीय गोचर का सत्यापन नहीं मानना। Output में start/end source date और ghati/pala, तथा boundary brackets रहते हैं। provisional:true। किसी स्थान के लिए घड़ी का अनुमान नहीं लगाया, न अतिरिक्त चर/देशान्तर।

2000–2011 उदाहरण में 300-pal (2h) और 150-pal (1h) scans दोनों में 12 सातवीं-राशि windows मिलीं; पहला और अंतिम दिन आंशिक match हो सकते हैं। Independent 180°±5° scan भी 12 अलग windows देता है; राशि और अंश एक नहीं हैं। ये regression के लिए engine से व्युत्पन्न परिणाम हैं, अलग ग्रंथ में मुद्रित गोचर-तालिका नहीं।

चाहे तिथि खोज हो या दोनों कोण और राशि शर्तें साथ हों, criteria उसी तरह दिए जा सकते हैं जैसे single-time API में। कोई आधुनिक ephemeris नहीं।
