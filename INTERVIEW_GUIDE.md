# FileSure Company Search — SDE Interview Guide

This guide documents the **actual implemented code** in this repository so you can walk through every architectural, algorithmic, and frontend decision confidently in a technical interview.

---

## 1. Overall Implementation Flow

```text
companies.csv (600 fictional Indian company records)
   │
   ▼ (loaded once, memoized)
src/data/loadCompanies.ts :: getCompanyDataset() / parseCompaniesCsv()
   ├── Validates dates (isValidCalendarDate), capital (number | null), quotes/field errors
   ├── Assigns unique rowId (`${cinUpper}#${rowIdx}`)
   ├── Precomputes normalized, canonical, core, compact, and phonetic keys
   ├── Precomputes cross-company maps: exactNameGroupSize, coreNameGroupSize,
   │   exactOldNameMatchesCurrentCins, normOldNameMatchesCurrentCins, currentNameUsedAsOldByCins
   └── Returns CompanyDataset (companies, byCin, byRowId, states, statuses, vocabs, parseWarnings)
   │
   ▼ (on query / filter / sort change)
src/App.tsx  ── useDeferredValue(query) ──►  src/search/companySearch.ts :: searchCompanies()
   ├── analyzeQuery(rawQuery)        [src/search/normalize.ts]
   ├── Stage 1: Deterministic        [CIN, year, exact/canonical/compact, prefix, mixed name+CIN]
   ├── Stage 2: Dual Fuse.js fuzzy   [ONLY if Stage 1 found 0 hits, skipped for CIN/year/1-char]
   ├── Stage 3: Fallback recovery    [ONLY if Stages 1 & 2 found 0 hits: compact fuzzy & phonetic]
   ├── Cross-facet counts            [stateCounts, statusCounts]
   ├── Filter intersection & sort    [Relevance | Name | Incorporated | Capital]
   ├── Zero-result relaxation counts [clearStateCount, clearStatusCount, clearAllCount]
   └── Suggestions                   [buildSuggestions: closest CIN, verified core names, fallbacks]
   │
   ▼
Unified Ledger UI
   ├── HeroSearch.tsx       (command search bar, `/` shortcut, long-input notice, sample queries)
   ├── FilterBar.tsx        (State/Status dropdowns with live counts, Sort, chips, mobile sheet)
   ├── ResultsList.tsx      (prepareRowDisplay(), desktop table, mobile flush ledger, pagination)
   ├── EmptyState.tsx       (relaxation, invalid/stopword, long input, no-match suggestions)
   └── CompanyDetailPanel.tsx (CIN breakdown, rename history, collision links, focus restoration)
```

---

## 2. Important Files & Functions

| File | Key Symbols | Responsibility |
| :--- | :--- | :--- |
| `src/data/types.ts` | `IndexedCompany`, `CompanyDataset`, `SearchResponse`, `MatchMeta` | Shared TypeScript contracts across data, search, and UI layers. |
| `src/data/loadCompanies.ts` | `parseCompaniesCsv`, `getCompanyDataset` | Parses `companies.csv` via `papaparse`, validates rows, tracks `parseWarnings`, and precomputes all search/disambiguation fields once. |
| `src/search/normalize.ts` | `normalizeText`, `canonicalizeLegalSuffix`, `isLegalStopwordToken`, `extractCoreTokens`, `toCompactKey`, `toCompactCanonical`, `toPhoneticKey`, `analyzeQuery` | Reusable query & record normalization preserving raw display names intact. |
| `src/search/similarity.ts` | `damerauLevenshtein`, `matchSingleToken` | Restricted Damerau-Levenshtein (optimal string alignment) distance treating adjacent swaps as edit distance `1`. |
| `src/search/cin.ts` | `matchCin`, `findClosestCins` | Exact/prefix/substring CIN matching + zero-result closest-CIN lookup (never fuzzy-matches CINs inside main results). |
| `src/search/ranker.ts` | `FUSE_OPTIONS`, `MAX_FUZZY_SCORE`, `getFuseIndices`, `evaluateExactOrPrefix`, `evaluateCompactFuzzyOrPhonetic`, `evaluateFuseHits`, `searchCompanies` | Multi-stage hybrid search, weighted ranking, cross-facet counts, sorting, and relaxation. |
| `src/search/suggestions.ts` | `buildSuggestions` | Closest CINs, dataset-verified `"Did you mean?"` candidates, similar core names, and real fallback chips. |
| `src/search/companySearch.ts` | barrel exports | Single public API imported by `App.tsx` and tests. |
| `src/utils/format.ts` | `safeText`, `isValidCalendarDate`, `formatInrCompact`, `formatInrExact`, `formatDateDisplay`, `decodeCin` | Indian numbering (`en-IN`), UTC rollover-safe date checks, and CIN structural decoding. |
| `src/utils/highlight.ts` | `highlightRanges`, `highlightTerms`, `highlightCin` | Pure string-index highlighter (zero dynamic `RegExp`, immune to ReDoS / special characters). |
| `src/hooks/useSearchParamsSync.ts` | `readInitialUrlState`, `useSearchParamsSync` | Syncs `q`, `state`, `status`, `sort`, and `company` with URL query params. |
| `src/components/ResultsList.tsx` | `prepareRowDisplay`, `buildPageNumbers`, `ResultsList` | Renders desktop table + mobile flush ledger + numbered pagination (`10`/`25`/`50`). |
| `src/components/MatchBadge.tsx` | `MatchBadge` | Displays the 6 exact match-explanation labels (`Exact company name match`, `Partial company name match`, `Fuzzy company name match`, `Previous name match`, `Exact company number match`, `Partial company number match`). |
| `src/components/CompanyDetailPanel.tsx` | `CompanyDetailPanel` | Slide-over drawer with focus-on-open, scroll lock, `Esc` close, focus restoration, CIN breakdown, rename history, and collision links. |
| `src/components/ErrorBoundary.tsx` | `ErrorBoundary` | Catches unexpected React render errors gracefully. |

---

## 3. Step-by-Step Execution Flow (Example: Searching `"Everlin Foods Pvt Ldt"`)

1. User types `"Everlin Foods Pvt Ldt"` in `HeroSearch.tsx`.
2. `App.tsx` updates `query`, resets `page` to `1`, and passes `useDeferredValue(query)` to `searchCompanies(dataset, deferredQuery, filters)`.
3. `analyzeQuery("Everlin Foods Pvt Ldt")`:
   - `normalized`: `"everlin foods pvt ldt"`
   - `canonical`: `"everlin foods pvt ltd"`
   - `coreTokens`: `extractCoreTokens(normalized, true)` strips `"pvt"` and typo `"ldt"` via `isLegalStopwordToken` → `["everlin", "foods"]`
   - `core`: `"everlin foods"`
4. **Stage 1 (`evaluateExactOrPrefix`)**: Exact/prefix checks return `0` hits because `"everlin"` is missing the trailing `'e'`.
5. **Stage 2 (Dual Fuse.js)**: Because `resultMap.size === 0`, `getFuseIndices(dataset)` returns cached Fuse instances (`current`: 600 rows, `previous`: only the 90 rows with `old_name`). `previous.search("everlin foods")` finds `Quillon Agro India Private Limited` (`old_name: "Everline Foods Pvt Ltd"`).
6. `extractFuzzyMeta` aligns `"everlin"` → `"everline"` (distance `1`) and `"foods"` → `"foods"` (exact), tagging `primaryField: 'old_name'`, `matchKind: 'fuzzy'`, `corrections: [{ from: 'everlin', to: 'everline' }]`.
7. Cross-facet counts (`stateCounts`, `statusCounts`) are computed from the candidate pool, active `state`/`status` filters are applied, and results are sorted.
8. `ResultsList.tsx` calls `prepareRowDisplay()`, renders **`Quillon Agro India Private Limited`** prominently, shows **`fka Everline Foods Pvt Ltd`** with highlighted substrings, and `MatchBadge` renders **`Previous name match (everlin → everline)`**.

---

## 4. Key Technical Decisions & Why They Were Made

1. **Dual Fuse.js indices instead of one combined index:**
   Combining duplicate/correlated keys (`coreName` + `canonicalName` + `coreTokens` + `old_name` equivalents) caused Fuse.js to dilute combined scores across unmatched keys (pushing `"Kaverya Tradng"` from `0.485` to `0.653`). Separating `current` (600 rows) and `previous` (90 rows) eliminated cross-field dilution and avoided indexing 510 empty `old_name` strings.
2. **Tuned Fuse.js options (`threshold: 0.30`, `distance: 60`, `ignoreLocation: true`, `minMatchCharLength: 2`, `MAX_FUZZY_SCORE: 0.55`):**
   Measured empirically on `companies.csv`: valid typos scored `0.156` (`Bluepeakk`), `0.385` (`Everline Fods`), `0.472–0.536` (`Chndika Textils` / `Kaverya Tradng` / `Manhtan Logstics`), while single-word partial noise scored `0.579–0.621` and gibberish returned `NONE`.
3. **Short-circuiting Fuse.js when Stage 1 resolves the query:**
   Real warm timings dropped from `116.3 ms` → **`4.14 ms`** (`Bluepeak Chemicals Private Limited`) and `34.1 ms` → **`2.84 ms`** (`Chandika Textiles`).
4. **Separate `exact` vs `suffixMismatch` (`partial`) labels:**
   If a user searches `"Bluepeak Chemicals Limited"` (Public) and only `Bluepeak Chemicals Private Limited` (Private) exists, labeling it `Exact company name match` would mislead CAs/lawyers. `detectSuffixMismatch` downgrades it to `Partial company name match · different suffix` (score `655` vs `690`).
5. **No fuzzy CIN matching in main results:**
   An extra-digit typo (`U16488TG1997PTC1006855`) returns `0` main results and surfaces the closest CIN in suggestions (`findClosestCins`) so an invalid identifier can never masquerade as a verified company identity.
6. **Zero dynamic `RegExp` in highlighting:**
   `highlightTerms` uses `String.prototype.indexOf` + range merging (`highlightRanges`), making it immune to regex syntax errors (`Bluepeak [Chemicals] (India)+?`) and ReDoS attacks.
7. **Object-reference `Map<IndexedCompany, SearchResult>` & unique `rowId`:**
   Prevents silent record drops and drawer-lookup collisions if a future CSV contains duplicate CINs.
8. **`useDeferredValue(query)` in `App.tsx`:**
   Built-in React 19 concurrency keeps typing responsive without hiding updates behind an artificial debounce timer.

---

## 5. Time & Space Complexity

Let `N` = number of companies (`600`), `M` = companies with `old_name` (`90`), `L` = max name/query length (capped at `120` chars, `60` for Fuse.js):

- **CSV Indexing (`parseCompaniesCsv` — runs once):**
  - Time: `O(N · L)`
  - Space: `O(N · L)` for precomputed keys + `Map` structures (`byCin`, `byRowId`, `exactNameMap`, `coreNameMap`).
- **Stage 1 Deterministic Search:**
  - Time: `O(N · L)` in the worst case (simple string/token scans; `~1–4 ms` on `N = 600`).
- **Stage 2 Fuse.js Search (skipped when Stage 1 hits):**
  - Bitap fuzzy search runs in roughly `O((N + M) · L · W)` per query (`W` = pattern words). Cached index build is `O((N + M) · L)` once inside `WeakMap`.
- **Stage 3 Fallback (`damerauLevenshtein`):**
  - Only runs when Stages 1 & 2 return `0` results. `damerauLevenshtein(a, b)` is `O(|a| · |b|)` time and space, guarded by a length-difference filter.
- **Sorting:** `O(K log K)` where `K ≤ N` is the filtered result count.
- **Overall memory:** Negligible (`61 KB` CSV → a few hundred KB of indexed JS objects).

---

## 6. Likely SDE Interview Questions & Answers

**Q1. Why didn't you just call `fuse.search(query)` with default settings?**
Default Fuse.js uses `threshold: 0.6`, `distance: 100`, `ignoreLocation: false`, and `minMatchCharLength: 1`. That returns noisy unrelated companies and penalizes words near the end of company names (like `"Chemicals"`). It also fails on exact CIN ordering, missing spaces (`BluepeakChemicals`), and legal suffix equivalence (`Pvt Ltd` vs `Private Limited`). Wrapping tuned dual Fuse.js indices inside a deterministic tiered pipeline fixes all of those issues.

**Q2. Why did you split Fuse.js into two indices (`current` and `previous`)?**
In Fuse.js, adding redundant/correlated keys dilutes the combined score when only one field matches. Benchmarking on `companies.csv` showed `"Kaverya Tradng"` jumped from `0.485` to `0.653` in a single 6-key index. Two separate indices (`600` current, `90` with `old_name`) kept scores directly comparable and avoided indexing `510` empty strings.

**Q3. How do you handle `old_name` collisions where one company's former name is another company's current name?**
Our CSV has `30` exact (`77` normalized) collisions (e.g., `U86586MH2014PLC102740` was formerly `Udayan Healthcare Limited`, while `U42279DL2015PLC104384` is currently named that). Exact current-name matches score `60` points above identical `old_name` matches, the match provenance badge explicitly reads **`Previous name match`**, and the detail drawer cross-links both entities bidirectionally.

**Q4. How did you solve concatenated queries like `"BluepeakChemicals"` (missing spaces)?**
We precompute `compactCoreName` and `compactCanonicalName` in `loadCompanies.ts` using `toCompactKey` and `toCompactCanonical` (stripping spaces and folding trailing legal suffixes without word boundaries). For single-token queries of length ≥ `6`, Stage 1 checks exact/prefix compact matches; for concatenated typos (`"BluepeakkChemcls"`), Stage 3 checks Damerau-Levenshtein similarity ≥ `0.72`.

**Q5. Why does `"Bluepeak Chemicals Limted"` work even though `"Limted"` isn't a real brand or sector?**
In `extractCoreTokens(normalized, true)`, `isLegalStopwordToken` strips trailing tokens within edit distance `1` of boilerplate legal words (`limited`, `private`, `india`, `company`, plus common transpositions like `ldt`, `ptv`). This only runs for queries with ≥ `2` tokens on secondary indices so a real brand name is never stripped.

**Q6. What is the difference between Levenshtein and Damerau-Levenshtein distance?**
Standard Levenshtein treats swapping two adjacent characters (`"manhtan"` → `"manthan"`) as edit distance `2` (delete + insert, or two substitutions). Damerau-Levenshtein (optimal string alignment) adds an adjacent transposition rule so it counts as distance `1` — matching how humans actually mistype on keyboards.

**Q7. How do you prevent a typo in a CIN from returning the wrong company?**
CIN-like queries bypass Fuse.js completely (`!query.isCinLike`). Exact (`1000`) and substring/prefix (`820–960`) matches are strictly deterministic. An extra-digit or mistyped CIN like `U16488TG1997PTC1006855` returns `0` main results and only suggests the closest CIN via `findClosestCins`.

**Q8. How did you avoid falsely marking `"Bluepeak Chemicals Limited"` as an exact match for a `Private Limited` company?**
`detectSuffixMismatch` checks if the query explicitly asked for `Private` vs `Limited` (or `India` when absent). If it conflicts, `evaluateExactOrPrefix` downgrades `kind` from `'exact'` to `'partial'`, lowers the score (`655` vs `690`), and sets `suffixMismatch: true`, rendered as `Partial company name match · different suffix`.

**Q9. How do you protect against regex injection or ReDoS in search highlighting?**
We build zero dynamic `RegExp` objects anywhere in the search or highlight path. `highlightTerms` uses plain `toLowerCase().indexOf()` in a loop, collects `[start, end]` character spans, merges overlapping spans in `highlightRanges`, and slices the original text.

**Q10. How do State and Status filters show live counts without hiding the other options?**
`computeCounts` calculates `stateCounts` using items that match the **search query + active status filter** (ignoring the active state filter), and `statusCounts` using the **search query + active state filter** (ignoring the active status filter). That way each dropdown always reflects what you *would* get if you switched to that option.

**Q11. How do you avoid empty filter dead-ends when a user types a valid CIN with the wrong State filter?**
When `filtered.length === 0` while `totalBeforeFilters > 0`, `searchCompanies` returns a `relaxation` object (`clearStateCount`, `clearStatusCount`, `clearAllCount`). `EmptyState.tsx` renders one-click buttons like `"Remove state filter (1)"`.

**Q12. What happens when someone pastes a 5,000-character document into the search box?**
`analyzeQuery` collapses newlines/whitespace and truncates to `MAX_QUERY_LENGTH = 120` chars (`isTooLong = true`, showing a non-blocking banner). Fuse.js further caps `fuseQuery` at `60` chars (longest real company name is `45` chars), keeping Bitap execution bounded.

**Q13. Why use `useDeferredValue` instead of `setTimeout` debouncing?**
`setTimeout` delays every query even when search takes `2 ms`. React 19's `useDeferredValue` updates the input immediately while allowing React to prioritize typing over re-rendering the ledger if the device is busy, with zero manual timer cleanup bugs.

**Q14. How do you prevent duplicate CINs in a future CSV from breaking search or the detail drawer?**
`parseCompaniesCsv` assigns a unique `rowId` (`${cinUpper}#${rowIdx}`) and stores `byRowId`. `ranker.ts` keys `resultMap` by `IndexedCompany` object reference instead of `cinUpper`, `ResultsList.tsx` uses `company.rowId` as React key and click target, and `App.tsx` looks up `byRowId` first before falling back to `byCin` for external URL links.

**Q15. How did you handle missing/corrupted CSV data safely?**
`parseCompaniesCsv` throws an explicit error on empty CSVs, records PapaParse `Quotes`/`FieldMismatch` errors in `parseWarnings` while skipping corrupted rows, validates calendar dates via `isValidCalendarDate` (catching impossible dates like `2024-02-30` that `Date.parse` silently rolls over to March 1), and stores missing/negative/non-numeric capital as `null` (displayed as `Not available`, never `₹0` or `NaN`).

**Q16. How would you scale this architecture from 600 companies to 2 million MCA21 records?**
Keep the same `searchCompanies` / `SearchResponse` contract and replace the client-side CSV + Fuse.js engine with a backend search service (PostgreSQL `pg_trgm` + GIN / OpenSearch / Elasticsearch) with server-side pagination, `old_name` nested documents, CIN keyword indexing, Redis caching for hot queries, and proper abortable `fetch` requests (`AbortController`) to prevent stale responses.

---

## 7. Quick Checklist for Explaining the Code Live
- **Dataset facts:** 600 rows, 600 unique CINs, 10 states, 4 statuses, 90 with `old_name`, 308 rows in exact-duplicate name groups, 77 normalized `old_name` collisions, longest name 45 chars.
- **Verified checks:** `npm run typecheck` (0 errors), `npm test` (17/17 passing), `npm run build` (clean production build in `dist/`).
- **Real commands:**
  - `npm run dev` — local dev server
  - `npm test` — Vitest unit & smoke suite
  - `npm run typecheck` — TypeScript check
  - `npm run build` — production bundle
