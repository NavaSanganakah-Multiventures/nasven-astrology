# स्पष्ट civil sunrise intervals पर ग्रह-संबंध की खोज (प्रयोगात्मक)

[ग्रंथ-स्रोत इष्टकाल](khemraj-experimental-civil-ishta-day.md) (मुद्रित पृ.24, 57, 60–61), [स्वीकृत Gregorian दिन-आधार](36-date-ahargana-2000.md) और [सामान्य ग्रह-संबंध खोज](graha-relation-search.md) का यह opt-in संयोजन है। केवल clock interval को वास्तविक elapsed milliseconds से घटी-पल के रूप में उसी स्रोत chart API में भेजता है। ग्रहांश interpolation, नया फलित नियम, आधुनिक ephemeris, कोई स्वतः सूर्योदय या timezone अनुमान नहीं।

```js
// From docs/; synthetic clock/source inputs, not observed sunrises.
import {experimentalCivilGrahaRelationWindowsKhemraj} from '../src/api/experimental-civil-graha-relations-khemraj.mjs';

const source = {shaka:1948, measuredPalabha:5.75, signedYojana:-64};
const r=experimentalCivilGrahaRelationWindowsKhemraj({
  startISO:'2027-01-19T23:00:00+05:30',
  endISO:'2027-01-20T06:30:00+05:30',
  sourceDays:[
    {...source,dateISO:'2027-01-19',sunriseISO:'2027-01-19T06:00:00+05:30'},
    {...source,dateISO:'2027-01-20',sunriseISO:'2027-01-20T05:59:00+05:30'}
  ],
  nextSunriseISO:'2027-01-21T05:59:00+05:30',
  planets:['rahu','ketu'],
  angle:{targetDeg:180,toleranceDeg:0.001},rashiOffsets:[7],
  sampleStepMs:3600000,boundaryResolutionMs:24000,
  experimentalCalendar:true
});
console.log(r.windows[0].start.instantISO,r.windows[0].end.instantISO);
```

## Inputs और coverage

- startISO व endISO inclusive scan range के civil timestamps हैं (end strictly later than start)। सभी timestamps में explicit समान fixed UTC offset आवश्यक; भारत का +05:30 समर्थित है। Shared strict parser `experimentalCivilIshtaDayKhemraj` जैसा ही है: असंभव दिन, 24:00 hour, leap seconds, unknown -00:00, sub-millisecond, named timezones/offset बदलाव अस्वीकृत।
- sourceDays क्रम में **ठीक वही** 1–10000 सूर्योदय-परिभाषित source days दें जो range को intersect करते हैं। हर record में dateISO, sunriseISO, वास्तविक स्रोत शक, मापी हुई पलभा, signed योजना स्पष्ट हों; dateISO अपने sunrise का स्थानीय Gregorian label है। निश्चित natal ग्रह होने पर भी source inputs व पूरा coverage अनिवार्य हैं। अगला source day अगले स्थानीय Gregorian दिन में, अगला sunrise समय में strictly बाद होना चाहिए। अंतिम दिन का closing sunrise भी nextSunriseISO में अनिवार्य है। पहला source day startISO और अंतिम endISO को cover करे; sunrise boundary पर नया source day लागू है। सिर्फ मध्यरात्रि पार होने से source date नहीं बदलती।
- प्रत्येक सूर्य-दिवस वास्तविक elapsed <3600 पल (=24 clock hours) तक ही समर्थित है। अगला sunrise 24 घंटे से पहले हो तो उसी समय नया source day शुरू होता है। अगला sunrise 24 घंटे से देर से हो तो पिछला source day 24 घंटे बाद अभी समर्थित नहीं: यदि requested range उस tail में प्रवेश करती है, पूरा request स्पष्ट error देता है, भले sample grid उस tail को न देखे। ऐसे gaps को bridge, stretch, shift, extrapolate या silently skip नहीं करते। यदि range tail से पहले समाप्त हो जाती है तो वही मान्य भाग खोजा जा सकता है। इस सीमा के कारण इनपुट सूर्योदय की लंबी शृंखला देने मात्र से निर्बाध multi-year civil search समर्थित नहीं मानें।
- सभी supplied days की clock coverage जाँच पहले होती है, फिर प्रत्येक दिन का स्रोत chart उसी के sunrise पर preflight होता है (Shaka/chakra, source inputs सहित), उसके बाद sampled search। `preflightEvaluations` अलग गिनती है। `maxEvaluations` (2–1000000; default 200000) generic scan के sample/bracket evaluations को सीमित करता है, daily preflight को नहीं।
- planets में नौ source IDs में से दो या अधिक distinct IDs दें: surya, chandra, mangala, budha, guru, shukra, shani, rahu, ketu। fixedPositions में चयनित ID को caller-सिद्ध जन्म longitude (0 ≤ degree <360) देने पर वही fixed रहेगा। referenceId/angle/rashiOffsets/matchMode सामान्य relation API की तरह काम करते हैं; referenceId न हो तो input order में all pairs। किसी फलित नियम का inference नहीं।
- sampleStepMs पूर्णांक 1–86400000 (default 3600000 = 1h) है; boundaryResolutionMs पूर्णांक 1–sampleStepMs (default min(24000,sampleStepMs)) है। Civil timestamps real elapsed ms अक्ष पर केवल sampled predicate results हैं। Matching sample ranges के बीच छोटी छूटी हुई windows या अलग events की गारंटी नहीं; समय-अंतराल जितना चाहिए sampleStepMs घटाएँ। Source sunrise पर अलग reference-day गणना jump कर सकती है; brackets math samples हैं, smooth root/interpolation नहीं।

## परिणाम

`source:'grahalaghava-khemraj-1925'`, `provisional:true`, `grahaReferences`, `offsetMinutes`, `sourceDayCount`, `preflightEvaluations`, सामान्य search trace और हर window की start/end time label मिलती है। label में fixed-offset instantISO, sourceDateISO (sunrise का दिन), sunriseISO, ishtaGhati, ishtaPal, ishtaPala हैं। Entry/exit brackets में मूल matchingMs/nonmatchingMs तथा corresponding दोनों labelled samples होते हैं। ये earliest/latest sampled matching times हैं, independently observed या exact civil astronomical events नहीं। मूल रवि/चन्द्र/ताराग्रह संदर्भ अलग हैं; caller का source date/clock/पलभा input independently प्रमाणित नहीं। Fixed birth longitude को दूसरी बार adjust नहीं किया जाता। कोई private जन्म विवरण test में नहीं है।

`tests/khemraj-experimental-civil-graha-relations.test.mjs` all-nine source chart से दोनों endpoint relation equality, source day switching, Rahu–Ketu का strict opposition, चलायमान चन्द्र बनाम fixed काल्पनिक longitude का restrictive ±0.5° window (matching/nonmatching दोनों bracket direct source chart से जाँचे), 24h tail rejection, invalid coverage/offset/date तथा daily स्रोत preflight जाँचते हैं। यह source-composition/clock-arithmetic regression है, नए ग्रंथ astronomical fixture का दावा नहीं।
