# पञ्चाङ्ग से ग्रहण के दो अनुमानित मार्ग

[1925 खेमराज मूल](https://archive.org/details/grah-laghav-1925-khemraj-publications/page/n142/mode/1up), मुद्रित पृ.127–133, PDF143–149। पहले से प्रमाणित [तिथि/नक्षत्र विधियों](khemraj-panchanga-eclipse.md) को एक API में समानांतर तुलना। `tithi` और `nakshatra` में पूर्णपल अवधि या `{elapsedPala,remainingPala}` दोनों में से एक रूप दें। कोई छपी अवधि चुपचाप नहीं बदलती।

```js
import {panchangaEclipseKhemraj} from '../src/api/panchanga-eclipse-khemraj.mjs';
const lunar=panchangaEclipseKhemraj({phase:'purnima',sunVikala:1*108000+6*3600+34*60+37,
  nodeVikala:1*108000+14*3600+18*60+11,
  tithi:{elapsedPala:2*60+33,remainingPala:54*60+10},
  nakshatra:{elapsedPala:20*60+4,remainingPala:38*60+33}});
```

पृ.127 का योग 56;43 तथा58;37 पलादि, व्यंग्य11।22।16।26। तिथि से चन्द्रग्रास7;38, चन्द्रबिम्ब11;04, भूभा28;33। नक्षत्र से ग्रास7;34, भूभा28;23; पृ.130 का अलग छपा 58;36 कुलपल स्पष्ट input `nakshatra:58*60+36` देने पर भूभा28;24 और ग्रास7;34; सीमा मूल 12;33;05। मुद्रित एक पल का अंतर छिपाया नहीं।

पृ.132 सूर्य: `phase:'amavasya'`, स्पष्ट रवि8।5।26।20, `correctedNataVikala:1*3600+56*60+45`, `tithi:64*60+49`, `nakshatra:65*60+56`। तिथि ग्रास7;20, नक्षत्र ग्रास7;12 (मुद्रित7;14, पर operands 7;12); सूर्यबिम्ब11;15। सूर्य के लिए स्पष्ट नतांश स्वतंत्र source input है (राहु अलग से नहीं)। दोनों विधि अलग हैं, उनका औसत आधुनिक correction नहीं।

यह ज्ञात पर्वान्त और पहले से निकले पञ्चाङ्ग के आधार पर पुस्तक का अनुमानित ग्रास/बिम्ब है। स्वतः Gregorian तारीख, संपर्क समय, वास्तविक दृश्यता या ग्रहण खोज नहीं।

साझा अनिवार्य fields: phase, sunVikala, tithi, nakshatra; पूर्णिमा में nodeVikala, अमावस्या में correctedNataVikala भी अनिवार्य। अवधि के object में दोनों parts अनिवार्य हैं। अनुपस्थित field का नाम error में आता है।
