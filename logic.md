# FileSure Spelling-Error & Fuzzy Search Logic (`logic.md`)

This document describes every search, spelling-correction, normalization, and character-based fallback rule **actually implemented** in `src/search/`. No company names are hardcoded—all rules run dynamically across all `600` records in `companies.csv` (`name`, `old_name`, and `company_number`).

---

## 1. Input Sanitization & Normalization (`src/search/normalize.ts`)

Before any matching runs, both the CSV records (once at startup in `loadCompanies.ts`) and the user's query (on each search in `analyzeQuery`) pass through the same pipeline while keeping original legal names untouched for display:

1. **Whitespace & length guard**
   - Collapse newlines, tabs, and repeated spaces into a single space; trim edges.
   - Cap scoring input at `MAX_QUERY_LENGTH = 120` characters (`isTooLong = true` triggers an inline UI notice).
2. **Case & punctuation folding (`normalizeText`)**
   - Lowercase everything and replace punctuation/symbols/emojis (`()`, `.`, `-`, `&`, `[]`, `🏢`) with spaces.
   - Symbol/emoji-only queries (`???***`, `🔍🏢`) are classified as `invalid_symbols`.
3. **Legal suffix canonicalization (`canonicalizeLegalSuffix`)**
   - `private limited` → `pvt ltd`, `private` → `pvt`, `limited` → `ltd`.
   - Lets `"Everline Foods Pvt Ltd"` match `"Everline Foods Private Limited"`.
4. **Core token extraction (`extractCoreTokens` + `isLegalStopwordToken`)**
   - Removes boilerplate suffixes (`private`, `pvt`, `limited`, `ltd`, `llp`, `india`, `ind`, `co`, `company`) from the **core** comparison string, while preserving meaningful words like `Textiles`, `Foods`, and `Chemicals`.
   - When a query has `≥ 2` tokens, secondary/trailing tokens within edit distance `1` of boilerplate words (e.g., `limted`, `ldt`, `ptv`, `inda`) are also stripped so a suffix typo never breaks a valid company query.
   - Stopword-only queries (`"Private Limited India"`) return `stopword_only`.
5. **Space-free compact keys (`toCompactKey` & `toCompactCanonical`)**
   - Strips all spaces so `"BluepeakChemicals"` matches `"Bluepeak Chemicals"` and `"BluepeakChemicalsPrivateLimited"` matches `"Bluepeak Chemicals Pvt Ltd"`.
6. **Conservative phonetic key (`toPhoneticKey`)**
   - Maps common English/Indian spelling equivalents: `ph → f`, `ck → k`, `c` before `a/o/u`/consonant → `k`, `y → i`, and collapses repeated consecutive letters (`bluepeakk → bluepeak`).
   - Solves multi-edit phonetic typos like `"Zefirus" → "Zephyrus"` and `"Falkonry" → "Falconry"`.
7. **CIN & mixed-query detection**
   - `isCinLikeQuery`: identifies full/partial alphanumeric CIN identifiers so numeric IDs are **never** fuzzily matched.
   - `cinFragments`: extracts standalone 4+-digit CIN chunks from mixed queries like `"Manthan 100685"`.
   - Bare 4-digit years (`^(19|20)\d{2}$`) match `incorporatedYear` directly rather than arbitrary serial digits inside CINs.

---

## 2. Four-Stage Matching Pipeline (`src/search/ranker.ts`)

Every company is tracked in `Map<IndexedCompany, SearchResult>` (`upsertBest`), so a company matching through multiple fields or stages appears **once**, keeping its **highest** score and match provenance.

### Stage 1 — Deterministic High-Precision Matching
Runs first across all `600` records (`< 5 ms`). Priority from highest to lowest:

| Match Rule | Current Name Score | Previous Name Score (`-60`) | Match Kind / Label |
| :--- | :---: | :---: | :--- |
| Exact CIN (`company_number`) | `1000` | — | `Exact company number match` |
| Prefix CIN (`U16488TG...`) | `900–960` | — | `Partial company number match` |
| Substring CIN (`100685`, `MH2014`) | `820–890` | — | `Partial company number match` |
| Exact raw lowercase name | `820 + bonus` | `760 + bonus` | `Exact company name match` / `Previous name match` |
| Exact canonical or compact canonical | `790 + bonus` | `730 + bonus` | `Exact company name match` / `Previous name match` |
| Exact core name (no conflict) | `690 + bonus` | `630 + bonus` | `Exact company name match` / `Previous name match` |
| Exact core name (conflicting `Private`/`Limited`/`India`) | `655 + bonus` | `595 + bonus` | `Partial company name match · different suffix` |
| Missing-space compact exact / prefix | `600–680` | `540–620` | `Exact` / `Partial company name match` |
| All tokens exact, starts with query | `610 + bonus` | `550 + bonus` | `Partial` / `Prefix` |
| All tokens exact (any order) | `580 + bonus` | `520 + bonus` | `Partial company name match` |
| Word-1 starts with query (2+ chars) | `575 + bonus` | `515 + bonus` | `Partial` / `Prefix` |
| Single-char query: word-1 starts with / later word starts with | `545` / `515` | `485` / `455` | `Partial` / `Prefix` |
| Secondary word starts with query | `540 + bonus` | `480 + bonus` | `Partial company name match` |
| Bare 4-digit year (`1997`) | `500` | — | `+Year` |
| **Substring anywhere inside a token (`≥ 2` chars)** | **`475–487` + pos bonus** | **`415–427`** | **`Partial company name match`** |

**Bonuses:**
- `suffixBonus`: `+18` if user typed `India` and record contains it; `+10` if `Private`/`Limited` aligns.
- `stateBonus`: `+35` if a query token matches the company's registered state (e.g., `"Manthan Logistics Telangana"`).
- `yearBonus`: `+28` if a query token matches `incorporatedYear`.
- `phraseBoost`: `+25` if normalized query appears as a continuous phrase inside `coreName`.
- `cinFragBoost`: `+120` when a mixed query matches both name and CIN fragment (`"Manthan 100685"`).
- `positionBonus`: `0–12` for substrings so earlier matches rank higher (e.g., for `"ep"`, `Zephyrus` beats `Bluepeak` beats `Yashodeep`).

### Stage 2 — Dual Fuse.js Edit-Distance Fuzzy Matching
- **Short-circuit:** Skipped when Stage 1 already resolved the query (keeps exact/prefix/substring lookups at `1–4 ms`). Also skipped for CIN-like, bare-year, and 1-char queries.
- **Two separate indices** cached in a `WeakMap`:
  - `current`: all `600` records (`keys: coreName weight 1.0, coreTokens weight 0.9`).
  - `previous`: only the `90` records with non-empty `old_name` (`keys: coreOldName weight 1.0, oldCoreTokens weight 0.9`).
  - Separating them prevents unmatched keys from diluting Fuse.js scores.
- **Tuned parameters (not defaults):**
  - `threshold: 0.30` (default `0.6` is too noisy)
  - `distance: 60` (covers longest real name: `45` chars)
  - `ignoreLocation: true` (later words like `Chemicals`/`Logistics` score equally well)
  - `minMatchCharLength: 2`
  - `MAX_FUZZY_SCORE: 0.55` (measured empirically on `companies.csv`: valid typos `0.156–0.536`; unrelated partial mismatches `0.579–0.621`)
- **Score band:** `365–455` (current name), `305–395` (previous name).
- **Correction extraction (`extractFuzzyMeta`):** Computes `from → to` spelling hints via restricted Damerau-Levenshtein distance (`similarity.ts`) and also preserves `t.includes(qTok)` substrings (`≥ 2` chars).

### Stage 3 — Compact Fuzzy & Phonetic Fallback
Runs **only** when Stages 1 and 2 return `0` results (non-CIN, non-year queries):
1. **Concatenated typo (`BluepeakkChemcls` → `Bluepeak Chemicals`):**
   - For single-token queries `≥ 8` chars, computes Damerau-Levenshtein similarity against `compactCoreName` / `compactCoreOldName`. Accepts similarity `≥ 0.72` (score `370–430` current, `-60` old).
2. **Phonetic match (`Zefirus` → `Zephyrus`, `Falkonry` → `Falconry`):**
   - Compares `toPhoneticKey` tokens (`≥ 4` chars). Requires every phonetic query token to match (score `360` current, `300` old).

### Stage 4 — Character-Based Fuzzy Matching (`src/search/characterMatch.ts`)
Runs when **no exact name or CIN match** (`score < 650`) exists, and either Stages 1–3 returned `0` hits (e.g., `rh`, `arn`, `rao`, `nlf`, `rr`) **or** the query is short (`2–4` chars, e.g., `ran`, `pe`) so strong character matches still appear strictly **below** prefix and substring matches.

#### Scoring Formula (`scoreCharacterMatch`)
Given `queryCompact` (`2 ≤ len ≤ 12`) and `targetCompact` (`compactCoreName` or `compactCoreOldName`):

1. **Character-frequency overlap (order-independent, respects repeated letters):**
   $$\text{matchedCount} = \sum_{c} \min(\text{qFreq}[c], \text{tFreq}[c]), \quad \text{coverage} = \frac{\text{matchedCount}}{\text{len}(\text{queryCompact})}$$
2. **Length-adaptive minimum coverage:**
   - `2–4` chars: `coverage === 1.0` (`100%` of characters must exist with matching multiplicity)
   - `5–6` chars: `coverage ≥ 0.85`
   - `7+` chars: `coverage ≥ 0.90`
3. **Anchor / false-positive guard:**
   - `2–4` chars: must satisfy **at least one** of:
     - `allInFirstWord`: every query character exists in the brand word (e.g., `rh` → `Aarohan`, `Orchidale`, `Harbourly`, `Sahyadriya`)
     - `orderedInFull`: query characters appear in order inside the full core name (e.g., `r..h` → `Rangoliya Healthcare`, `n..l..f` → `Nilgirica Foods`)
     - `initialsOverlap ≥ 2`: query matches at least `2` word-initial letters
   - `5+` chars: must satisfy `orderedInFull` OR `allInFirstWord` (prevents multi-word unrelated queries like `"HDFC Bank"` from matching scattered letters).
4. **Weighted score (clamped to `240–355` current, `180–295` previous):**
   - `coverageScore = coverage * 48`
   - `brandBonus = allInFirstWord ? 34 : (firstWordMatched / qLen) * 12`
   - `orderBonus = orderedInFirst ? 20 : orderedInFull ? 14 : 0`
   - `anchorBonus = (startsWithFirstChar ? 6 : 0) + min(8, initialsOverlap * 4)`
   - `tightnessBonus = min(1, qLen / max(qLen, effectiveLen)) * 10`
   - `score = clamp(round(235 + sum), 240, 355) + (isCurrentName ? 0 : -60)`

---

## 3. Concrete Examples (Real Records from `companies.csv`)

| Query | Stage Triggered | What Happens |
| :--- | :--- | :--- |
| `U16488TG1997PTC100685` | Stage 1 | Exact CIN match (`1000`), always #1 |
| `U16488TG1997PTC1006855` | None | `0` main results (prevents false CIN identity); suggests closest valid CIN |
| `Bluepeak Chemicals Limited` | Stage 1 | Returns `Bluepeak Chemicals Private Limited` (`655`), honestly marked `different suffix` |
| `Everlin Foods Pvt Ldt` | Stage 2 (`previous`) | Typo suffix `ldt` stripped; Fuse finds `Quillon Agro India Private Limited` (`old_name: Everline Foods Pvt Ltd`) |
| `BluepeakChemicals` | Stage 1 (`compact`) | Space-free match finds `Bluepeak Chemicals` |
| `BluepeakkChemcls` | Stage 3 (`compact fuzzy`) | Damerau-Levenshtein similarity `≥ 0.72` finds `Bluepeak Chemicals` |
| `Zefirus` | Stage 3 (`phonetic`) | `zefirus === zefirus` finds `Zephyrus` |
| `pe` | Stage 1 + Stage 4 | `Bluepeak` (substring `pe`, `s=483`) strictly above `p,e` character matches (`s ≤ 355`) |
| `rohan` | Stage 1 (`substring`) | `Aarohan` (`s=510`) with `rohan` highlighted |
| `ran` | Stage 1 + Stage 4 | `Rangoliya` (prefix `600`) → `Tarangini`/`Indrayani` (substring `485`) → `Aarohan` (char match `r,a,n`, `345`) |
| `rh` | Stage 4 (`char match`) | `0` substring/Fuse hits → finds `Aarohan` (`aa r o h an`), `Orchidale` (`o r c h idale`), `Harbourly`, `Sahyadriya`, `Rangoliya Healthcare` |
| `nlf` | Stage 4 (`char match`) | Ordered subsequence + initials match finds `Nilgirica Foods Limited` (`chars: n, l, f`) |
| `HDFC Bank`, `xyzqwertyabc` | Blocked | `0` results (anchor + coverage guards reject noise) |

---

## 4. Pruning & Duplicate Prevention

- **`maxScore ≥ 650`** (exact name or CIN matched): prune fuzzy noise below `460` (keep colliding `old_name` hits `≥ 380`).
- **`400 ≤ maxScore < 650`** (prefix / substring / Fuse): preserve strong character-based fallback matches (`matchedChars && score >= 285`) strictly below higher tiers.
- **No duplicates:** `resultMap` is keyed by `IndexedCompany` object reference (never `cinUpper`), so a record matching multiple rules keeps only its best score and even duplicate CINs in future CSVs remain distinct.
