# मासगण से चन्द्रग्रहण और सूर्यग्रहण का संयुक्त गणित

[1925 खेमराज मूल](https://archive.org/details/grah-laghav-1925-khemraj-publications/page/n122/mode/1up), मुद्रित पृ.107–126 (PDF123–142)। यह [मासगण, मध्यम, फल एवं समय](khemraj-masagana-eclipse.md) और [स्पष्ट एवं ग्रास](khemraj-masagana-eclipse-finish.md) की पूर्व सत्यापित विधियों को जोड़ता है। गणित की दूसरी स्वतंत्र विधि नहीं: मूल helpers के परिणामों का एक API है।

```js
import {masaganaEclipseKhemraj} from '../src/api/masagana-eclipse-khemraj.mjs';
const lunar = masaganaEclipseKhemraj({shaka:1534,elapsedMonths:7,phase:'purnima',
  sunKshepakaExample:true,signedCharaVikala:84,signedYojana:64});
const solar = masaganaEclipseKhemraj({shaka:1534,elapsedMonths:1,phase:'amavasya',
  sunKshepakaExample:true,signedCharaVikala:-108,signedYojana:64,
  solarNataVikala:-(11*3600+34*60+21)});
```

- कार्तिक पूर्णिमा: स्पष्ट वारादि 5 वार 32 घटी 44 पल, रवि 6।28।34।52, व्यंग्य 5।23।44।48, चन्द्रगति 754 कला, ग्रास 7।58 अंगुल, बिम्ब 11।08/10।10 और भूभा25।11; प्रमाणित पुस्तक उदाहरण। पृ.123 का पारंपरिक ग्रहण स्वामी ब्रह्मा।
- वैशाख अमावस्या: मासगण51, पाक्षिक चाल अपने-आप लगती है; वारादि 4 वार 26 घटी 40 पल, स्पष्ट रवि/व्यंग्य मुद्रित मानों से अधिकतम एक विकला, चन्द्रगति798 कला, बिम्ब10।29/10।46, ग्रास1।24। पृ.126 नतांश दक्षिण11।34।21 स्पष्ट input है, अभी अपने-आप नहीं निकाला जाता। अमावस्या में ग्रहण स्वामी null रखा है; पूर्णिमा का अशोधित मासगण सीधे नहीं लगाया जाता।
- `sunKshepakaExample` अनिवार्य है: `true` केवल छपे उदाहरण का शून्य-विकला क्षेपक, `false` मूल सारणी का सात-विकला मान। चरा और देशान्तर माप अनिवार्य हैं। सभी angles whole vikala, time whole pala, bimba/grasa whole pratiangula हैं। Screening और magnitude अलग ग्रंथ संकेत हैं; उन्हें वास्तविक ग्रहण-दृश्यता नहीं माना जाता।

Gregorian तारीख, स्वचालित चरा/नतांश, नक्षत्र-योग की गत/गम्य घटी, अन्य तिथि एवं वास्तविक दृश्यता इस API में अभी नहीं हैं।
