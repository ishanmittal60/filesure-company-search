# FileSure — Company Search & Entity Discovery

A fast, client-side Indian company search and disambiguation application built for Chartered Accountants, lawyers, business owners, and financial researchers. It searches a fictional `600`-company CSV registry by **current registered name**, **previous name (`old_name`)**, and **CIN (`company_number`)**—with typo tolerance, missing-space handling, live faceted filtering, and transparent match provenance.

> **Dataset Disclosure:** This repository uses a fictional sample CSV ([companies.csv](./companies.csv)) of 600 Indian companies across 10 states and 4 statuses. It is **not** connected to live MCA21 filings. Only distribute `companies.csv` publicly if permitted by your assignment requirements.

---

## Features

- **Multi-field search:** Current registered name, previous/former registered name (`old_name`), and exact or partial 21-character CIN.
- **Fault-tolerant matching:** Handles spelling mistakes (`Bluepeakk`, `Kaverya Tradng`), character swaps (`Manhtan Logstics`), missing spaces (`BluepeakChemicals`, `BluepeakChemicalsPrivateLimited`), suffix typos (`Limted`, `Ldt`, `Inda`), phonetic variations (`Zefirus` → `Zephyrus`), and mixed name + CIN queries (`Manthan 100685`).
- **Explicit match provenance:** Clearly labels every match (`Exact company name match`, `Partial company name match`, `Fuzzy company name match`, `Previous name match`, `Exact company number match`, `Partial company number match`), downgrades conflicting entity-class (`Private` vs `Limited`) or `(India)` matches with `different suffix`, and distinguishes bare 4-digit years (`1997`) from CIN substrings.
- **Entity disambiguation:** Surfaces `CIN`, status, state, incorporation date, and Indian-formatted paid-up capital (`₹4.29 Cr` / `₹4,29,00,000`) side by side, flags identical/similar core names (`308` exact-duplicate rows, `77` normalized `old_name` collisions), and cross-links colliding entities inside a slide-over detail drawer with decoded CIN breakdown.
- **Combined filtering & sorting:** Cross-faceted State (10) and Status (4) dropdowns with live counts, sorting by relevance/name/incorporation date/capital, active filter chips, one-click filter relaxation, and URL query-param sync.
- **Defensive empty states:** Dedicated states for filter-blocked results, symbol/emoji-only input, stopword-only input, very long pasted inputs (truncated at `120` chars with inline notice), and zero-result suggestions verified against actual dataset records.
- **No login required:** Opens directly into the searchable registry.

---

## Technology Stack

- **UI:** React 19, TypeScript, Tailwind CSS v4, `lucide-react`
- **Build tool:** Vite 8
- **CSV parsing:** `papaparse`
- **Fuzzy search:** `fuse.js` (dual weighted indices) + deterministic ranking & restricted Damerau-Levenshtein fallback
- **Testing:** Vitest (`jsdom`)
- **Hosting target:** Vercel (static SPA)

---

## Architecture

```text
filesure/
├── companies.csv                  # Single source of truth (600 fictional records)
├── index.html                     # Entry HTML
├── vercel.json                    # Vercel build config, SPA rewrites & headers
├── package.json
├── vite.config.ts
├── tsconfig.json
├── INTERVIEW_GUIDE.md             # Detailed architecture & SDE interview Q&A
└── src/
    ├── data/
    │   ├── loadCompanies.ts       # Parses CSV, validates dates/capital, builds indexes & collision maps
    │   └── types.ts
    ├── search/
    │   ├── companySearch.ts       # Public barrel export for the search engine
    │   ├── normalize.ts           # Case/whitespace/punctuation/suffix/compact/phonetic normalization
    │   ├── cin.ts                 # Deterministic CIN matching & closest-CIN suggestions
    │   ├── similarity.ts          # Damerau-Levenshtein distance
    │   ├── ranker.ts              # 3-stage pipeline, dual Fuse.js, facet counts & relaxation
    │   ├── suggestions.ts         # Verified zero-result recovery suggestions
    │   └── __tests__/             # Unit & SSR smoke test suites
    ├── utils/
    │   ├── format.ts              # en-IN currency, rollover-safe dates, CIN decoder
    │   └── highlight.ts           # Pure string-index highlighter (no dynamic RegExp)
    ├── hooks/
    │   └── useSearchParamsSync.ts # URL query parameter sync
    └── components/                # Header, HeroSearch, FilterBar, ResultsList, EmptyState,
                                   # CompanyDetailPanel, MatchBadge, StatusBadge, CopyCinButton,
                                   # HighlightText, AboutSection, ErrorBoundary
```

For a deeper walkthrough, complexity analysis, and interview Q&A, see [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md).

---

## Search Algorithm

The engine runs a **3-stage hybrid pipeline** inside [src/search/ranker.ts](./src/search/ranker.ts) (index cached once in a `WeakMap`):

1. **Stage 1 — Deterministic high precision:**
   - Exact CIN (`1000`) → prefix/partial CIN (`820–960`)
   - Exact raw / canonical / compact name (`790–838`) → exact previous name (`730–778`)
   - Core name match (`690`, downgraded to `655` `partial` with `suffixMismatch` on conflicting `Private`/`Limited`/`India`)
   - Missing-space compact prefix (`600–680`), all-token exact/prefix + mixed `name + CIN` (`540–735`), bare incorporation year (`500`)
2. **Stage 2 — Dual Fuse.js fuzzy matching:**
   - Separate `current` (`600` records) and `previous` (`90` renamed records) indices to prevent cross-key score dilution.
   - Tuned settings: `threshold: 0.30`, `distance: 60`, `ignoreLocation: true`, `minMatchCharLength: 2`, `MAX_FUZZY_SCORE: 0.55`.
   - **Short-circuited** when Stage 1 already resolves the query; skipped for CIN-like, bare-year, and 1-char queries.
3. **Stage 3 — Fallback recovery (only when Stages 1 & 2 return 0 hits):**
   - Space-collapsed fuzzy matching (`BluepeakkChemcls` → `Bluepeak Chemicals`, similarity ≥ `0.72`).
   - Conservative phonetic matching (`Zefirus` → `Zephyrus`, `Falkonry` → `Falconry`).

---

## Local Installation & Usage

**Prerequisites:** Node.js `>= 20` (tested on `v22.19.0`) and npm.

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Run TypeScript typecheck
npm run typecheck

# Run automated unit & SSR smoke tests (17 tests)
npm test

# Build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

---

## Deploying to Vercel

This project includes a ready-to-use [vercel.json](./vercel.json) with SPA rewrites, immutable asset caching, and security headers. No environment variables or API keys are required.

### Option A — GitHub Import (Recommended)
1. Push this repository to GitHub (confirm `node_modules/`, `dist/`, and `.env*` are ignored via `.gitignore`).
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New → Project** and import your repository.
3. Vercel automatically detects **Vite** (`npm ci`, build `npm run build`, output `dist`). Click **Deploy**.
4. After deployment, open the live URL and verify search, filters, detail drawer, and mobile layout.

### Option B — Vercel CLI
```bash
npm install -g vercel
vercel --prod
```

---

## Known Limitations

- **Client-side dataset bundling:** `companies.csv` (`61 KB`, `600` records) is bundled directly into the production JS build via Vite `?raw` import so it works reliably with zero backend or network fetch failures. Scaling to `50,000+` real MCA records would require a backend search API (e.g., PostgreSQL `pg_trgm` or OpenSearch) behind the existing `searchCompanies` contract.
- **Fictional sample data:** Not live MCA21 corporate data.
- **Single-select filters & URL history:** State and Status filters are single-select dropdowns, and URL sync uses `history.replaceState` (no `popstate` history stack for drawer/filter undo).
- **External font stylesheet:** `index.html` loads `Inter` and `JetBrains Mono` from Google Fonts with graceful system-font fallbacks when offline.
- **Visual browser check:** Automated headless browser QA (`chrome_devtools` MCP) was unavailable in the build environment; visually smoke-test desktop and mobile viewports after deploying to your live Vercel URL.
