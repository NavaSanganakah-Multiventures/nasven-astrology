# Source sunrise/sunset, classified Moon night event, and Agastya thresholds

Original 1925 Khemraj/Ram Swaroop Bhardwaj, printed pp23–24,156–159 (PDF one-based39–40,172–175), and pp155–156 shloka21 (PDF171–172). No new astronomical constants or event formula.

- `sourceRiseSetKhemraj({sourceInput,localNoonPala})` and `sourceCountRiseSetKhemraj` use source day/night and the existing source-night Moon chain. Noon is a caller-known number of pala from midnight; no default 12:00, location or civil date conversion.
- Solar endpoints use symmetric half-day derived from source day length. Moon has only the source-classified night event; an outside-night, unclassified, or unsupported candidate returns null clock. The other slot is not a daytime event.
- One pala is 24 seconds. Midnight rollover is reported by dayOffset, not an invented calendar timestamp. Shifting noon shifts the label, not the astronomical elapsed interval.
- p24 Kashi day 33;06 = 1986 pala, supplied noon 1800 → sunrise807, sunset2793. The derived source set candidate 1624 exceeds the 1614-pala night. Source count1522 next rise104 after sunset2795 → 69576 seconds; p175 source count803 derived set672 after sunset2806 → 83472 seconds. Synthetic count1529 illustrates rollover. These Moon examples are rule-derived, not independent printed full Moon event timings.
- `sourceAgastyaAstodayaKhemraj({measuredPalabha})` uses shloka21: eight times measured palabha subtracted from 78°, added to 98°. Kashi 5;45 = 345 pratiangula → correction46°, set Sun32° (1|2|0|0), rise Sun144° (4|24|0|0), exactly the printed example. Whole pratiangula required; the nonnegative subtraction branch ends at 9.75 angula. Greater values are rejected, not wrapped without source proof.
- Agastya results are traditional solar-longitude thresholds; the source's historical Kashi date illustration is not a Gregorian calendar/visibility algorithm. No modern observational claim.
