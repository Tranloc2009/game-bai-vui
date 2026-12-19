# V5 — Truth or Dare only

V5 replaces all 1,387 non-Truth/Dare cards with newly authored prompts. It retains the 3,613 existing Truth/Dare cards and reclassifies them into topic pools based on source/theme and keyword relevance. Theme boundaries are approximate, and legacy prompts are not all newly rewritten. Six separate editorial passes were used for the additions; an interrupted pass was completed by the coordinating editor. All are original AI-assisted text, not verified human-authored content.

| Theme | Truth | Dare | Total |
|---|---:|---:|---:|
| Người yêu cũ | 500 | 400 | 900 |
| Crush & mập mờ | 650 | 550 | 1,200 |
| Ghép đôi | 400 | 650 | 1,050 |
| Hội bạn | 600 | 550 | 1,150 |
| Lầy hết nấc | 350 | 350 | 700 |
| **Total** | **2,500** | **2,500** | **5,000** |

Run `npm run generate:v5` to regenerate the checked-in catalog, then `npm run validate:decks -- --strict-near-dup`. The legacy sources are retained only for the generator and historical checks; new V5 rounds use only Truth and Dare. A saved V4 or earlier round cannot be resumed in V5 because it may contain event cards. It stays saved until the player confirms starting a replacement round. Pair prompts are limited to consenting compatible players when romantic pairing is enabled.

The content was checked by the schema, exact/heuristic lexical duplicate scanner and hard-gate filter. Automated checks cannot guarantee semantic uniqueness or player enjoyment. A real group playtest remains recommended.
