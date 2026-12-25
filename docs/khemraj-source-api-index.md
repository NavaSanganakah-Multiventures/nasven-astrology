# ग्रहलाघव 1925 — एकीकृत source-only JavaScript API

src/api/khemraj.mjs is an explicit import surface, not a new astronomical model or HTTP endpoint. The 67 named functions compose the chapter-specific modules using the same [source rules](../rules/GRHALAGHAVA-ONLY.md). Existing direct imports remain available. Valid legacy diagram inputs remain compatible; the lunar diagram wrapper now rejects unknown top-level keys explicitly (see its linked contract). Each function retains its own input/output, reference conventions and validation. It does **not** convert a Gregorian birth date silently or call a modern ephemeris.

## Private package integration

The Node package is named `nasven-ganita` and is private. Its default entry resolves to this same source-only facade. A consumer may install a local, tested checkout (for example a pinned Git submodule with a `file:./lib/astrology` dependency), then import via `import { sourceDayKhemraj } from 'nasven-ganita'`. Pin and record the Git commit in the consuming project; the package version alone is not proof of source revision. No package publication, HTTP endpoints or automatic calendar mapping are added. The existing direct file imports remain supported; experimental civil-date adapters must be selected explicitly and are not exported by the default package entry. Core CI runs a separate external-consumer bare-import test against the same previously verified Kashi source example.

## Examples
Save this example as an ES module in the `docs/` directory and run it with Node.js.

    import { sourceDayKhemraj, ishtaDayKhemraj, calculateAyanamshaKhemraj } from '../src/api/khemraj.mjs';
    const kashi = {
      shaka: 1534, gataMasa: 1, gataTithi: 14,
      adhikaAdjustment: 0, expectedVaraIndex: 0,
      measuredPalabha: 5.75, signedYojana: -64
    };
    const day = sourceDayKhemraj(kashi);
    const instant = ishtaDayKhemraj({ ...kashi, ishtaPala: 630 });
    const ayan = calculateAyanamshaKhemraj({ shaka: 1948 }); // 25°04′ per p.22–23

If the source already gives Shaka, ahargana and chakra, `sourceCountDayKhemraj`, `ishtaCountLuminariesKhemraj` and `ishtaCountDayKhemraj` accept those directly; a supplied conflicting weekday or cycle is rejected, not corrected. See [printed count examples](khemraj-source-count-day-api.md).

The independent printed Kashi day yields ahargana1521/chakra8, Sun1|5|42|37, Moon6|24|14|54, Purnima. Ishta convention uses elapsed source pala (not a civil clock); the separate lunar rounding conventions remain explicit. Ayanamsha is the book formula, not modern apparent precession.

## Scope by domain
- Source day, Panchanga, grahas, Rahu, pre-Shaka **means**: [source day](khemraj-source-day-api.md), [explicit printed count](khemraj-source-count-day-api.md), [pre-Shaka](khemraj-purva-shaka-means-api.md).
- Ayanamsha, location/time, lagna/ishta and rise/set: [ishta day](khemraj-ishta-day-api.md), [rise/set](khemraj-rise-set-api.md), [ayanamsha](khemraj-ayanamsha-api.md). Measured source palabha and longitude correction are not automatically inferred from a modern civil location. [Source nightly outer tara](khemraj-source-nightly-tara-api.md) composes source day, sunset classification, shara/drikkarma and two-pass interval; [Source inner tara](khemraj-source-nightly-inner-tara-api.md) renews both centres and shara by the source ishta rule, and [source nightly Moon](khemraj-source-nightly-moon-api.md) applies p158–159 correction. The count-based lunar nighttime, Moon-observation, inner/outer Tara and star-night APIs also accept independent source ahargana/chakra directly; no lunar-date or civil-date inference. Rule-derived events, not independent printed civil-time events. The [composed source rise/set and Agastya thresholds](khemraj-source-rise-set-api.md) accept explicit local noon or measured palabha respectively, not Gregorian event inputs. The explicit-count `sourceCountTaraEventKhemraj` composes pp40–46 second shighra centre with p50–52 same-cycle estimated event day offset ([method and limits](42-khemraj-tara-gati-events.md)); it is not a nearest-event search.
- Lunar/solar parva, diagrams, masagana and Panchanga eclipse: [chapter evidence](khemraj-source-coverage.md), [late Panchanga lunar eclipse](khemraj-source-panchanga-lunar-eclipse-api.md). Historical source conditions, not actual observed eclipses. Explicit-count lunar/solar eclipse and diagram entries accept known source ahargana/chakra, rather than infer a civil date.
- Tara declination, astodaya, shadow, star, crescent, yuti, pata: [chapter evidence](khemraj-source-coverage.md), [shadow](khemraj-graha-shadow-api.md), [source Moon observation](khemraj-source-moon-shadow-api.md), [star](khemraj-star-meridian-api.md), [source star night](khemraj-source-nightly-star-api.md), [event-day kranti](khemraj-astodaya-event-kranti-api.md), [crescent](khemraj-source-crescent-api.md), [yuti](khemraj-source-grahayuti-api.md), [pata](khemraj-source-pata-api.md). Explicit computed/printed comparisons, independent source geometry/kranti, and unsupported cases remain distinct. New explicit pataMiddleGeometryKhemraj reproduces p196 middle geometry; lunarTrueKrantiKhemraj is a derived p143/147–149 application, not exact printed lunar kranti. The p163 observation-time lunar rise estimate is not a date-only daytime event; p173 star table has 22 complete matches across 34 rows with remaining discrepancies. The crescent explicit-count entry accepts source ahargana/chakra; all computed and printed-comparison quantities remain separate. The pre-Shaka true-day discrepancy and p183 renewed yuti shara experiment are not exposed.

The separate [Director graha-relation utility](graha-relation-search.md) compares explicit-count ishta positions at one instant or over caller-supplied contiguous source days. It is not counted among the 67 source APIs and makes no civil-time or predictive claim.

See [source coverage](khemraj-source-coverage.md) for printed pages, known numerical differences, and remaining work. Not a complete validated civil-date horoscope, not a predictive फलित system, and no claim of fully implementing all 16 chapters from export count alone.
