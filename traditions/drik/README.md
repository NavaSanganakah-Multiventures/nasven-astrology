# Drik (Modern Sidereal / Lahiri) Tradition Data

Isolated data pack for modern Drik/Lahiri calculations consumed by:
- `nasven-system` backend (`core-api` → `astrology.nasven.com` and `flutter/astrology-app`)
- `nasven-system` offline app (`flutter/astrology-offline`, synced at build time)

## Strict Isolation Guarantee
- Constants in `data/core_drik.json` are extracted verbatim from `nasven-system` (`backend/services/core-api/src/modules/astrology/engine/constants.ts` and `flutter/astrology-offline/lib/engine/constants.dart`).
- `data/cities.tsv` is the canonical city coordinate dataset (previously duplicated in `flutter/astrology-offline/assets/data/cities.tsv`).
- **This folder must NEVER be imported by or mixed into the Graha Laghava engine (`src/` / `tests/`).** Enforced by `tests/tradition-isolation.test.mjs`.
