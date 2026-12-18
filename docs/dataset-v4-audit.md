# Gen Z Party V4 — verified corpus refresh

The catalog remains 5,000 cards across 10 decks. Compared with V3, 3,906 primary texts were revised or replaced; 1,094 remain unchanged. Five independent editorial agent passes used the same underlying model. The content is original AI-assisted writing, not human-authored commercial material.

| Deck | Total | Primary text changed |
|---|---:|---:|
| Tới Bến | 500 | 265 |
| Đứa Nào? | 500 | 500 |
| 5 Giây | 500 | 500 |
| Deep Talk | 500 | 282 |
| Đêm Nay | 500 | 204 |
| Truth Party | 575 | 406 |
| Dare Party | 575 | 486 |
| Ghép Đôi | 575 | 488 |
| Chaos Party | 575 | 575 |
| Luật Ngầm | 200 | 200 |
| **Total** | **5,000** | **3,906** |

Verified with `npm run audit:v4`: zero changed card IDs/metadata, zero exact duplicates, zero lexical near-duplicate candidates (0.70 threshold), zero hard-gate matches. Lint, 38 unit/integration tests, production PWA build and real Chrome mobile/desktop offline E2E passed. Vite reports a large deck chunk (about 860 KB minified / 207 KB gzip); it remains precached for offline use.

An automated lexical validator cannot guarantee semantic uniqueness or humor quality. Real group playtesting is still recommended. Existing V3 saved rounds retain their previously drawn text; start a new round to use V4.
