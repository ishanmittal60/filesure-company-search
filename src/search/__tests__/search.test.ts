import { describe, expect, it } from 'vitest';
import { getCompanyDataset, parseCompaniesCsv } from '../../data/loadCompanies';
import { formatDateDisplay, formatInrCompact, formatInrExact, decodeCin } from '../../utils/format';
import { FUSE_OPTIONS, normalizeText, searchCompanies } from '../companySearch';

const dataset = getCompanyDataset();

const DEFAULT_FILTERS = { state: '', status: '', sort: 'relevance' as const };

describe('FileSure CSV Dataset & Normalization', () => {
  it('loads 600 unique Indian company records accurately', () => {
    expect(dataset.totalCount).toBe(600);
    expect(dataset.byCin.size).toBe(600);
    expect(dataset.states).toHaveLength(10);
    expect(dataset.statuses).toEqual(['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation']);
    expect(dataset.withOldNameCount).toBe(90);
    expect(dataset.duplicateNameRowCount).toBe(308);
    expect(dataset.oldNameCollisionCount).toBe(77);
  });

  it('uses deliberately tuned Fuse.js configuration (not defaults)', () => {
    expect(FUSE_OPTIONS.threshold).toBeLessThan(0.6);
    expect(FUSE_OPTIONS.ignoreLocation).toBe(true);
    expect(FUSE_OPTIONS.minMatchCharLength).toBeGreaterThanOrEqual(2);
    expect(FUSE_OPTIONS.includeScore).toBe(true);
    expect(FUSE_OPTIONS.includeMatches).toBe(true);
  });

  it('normalizes case, repeated whitespace, and punctuation while preserving display names', () => {
    expect(normalizeText('  Bluepeak   (India)  Pvt.  Ltd.!!  ')).toBe('bluepeak india pvt ltd');
    const bluepeak = dataset.companies.find((c) => c.name.includes('(India)'));
    expect(bluepeak?.name).toContain('(India)');
  });

  it('handles missing optional fields gracefully during CSV parsing', () => {
    const partialCsv = [
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
      'U12345MH2020PTC999999,Test Venture Private Limited,,,,,',
      'U12345MH2021PTC999998,,Old Name Only,Maharashtra,2021-01-01,Active,100000',
    ].join('\n');

    const parsed = parseCompaniesCsv(partialCsv);
    expect(parsed.totalCount).toBe(1);
    const row = parsed.companies[0];
    expect(row.old_name).toBe('');
    expect(row.state).toBe('Unknown');
    expect(row.status).toBe('Unknown');
    expect(row.paid_up_capital_inr).toBeNull();
    expect(row.incorporatedYear).toBe('');
  });

  it('rejects impossible calendar dates, non-numeric/negative capital, empty CSV, and duplicate CIN loss', () => {
    expect(() => parseCompaniesCsv('   ')).toThrow('CSV file is empty.');

    const qaCsv = [
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
      'U11111MH2020PTC000001,Alpha Corp Private Limited,,,2024-02-30,Active,abc',
      'U11111MH2020PTC000002,Beta Corp Private Limited,,Gujarat,not-a-date,Active,-500000',
      'U11111MH2020PTC000003,Gamma One Private Limited,,Delhi,2020-01-10,Active,',
      'U11111MH2020PTC000003,Gamma Two Private Limited,,Delhi,2021-02-11,Active,100000',
    ].join('\n');

    const qaDs = parseCompaniesCsv(qaCsv);
    const alpha = qaDs.companies.find((c) => c.name === 'Alpha Corp Private Limited')!;
    const beta = qaDs.companies.find((c) => c.name === 'Beta Corp Private Limited')!;
    expect(alpha.incorporatedTs).toBe(0);
    expect(alpha.paid_up_capital_inr).toBeNull();
    expect(formatDateDisplay(alpha.incorporated)).toBe('Not available');
    expect(formatInrCompact(alpha.paid_up_capital_inr)).toBe('Not available');
    expect(beta.paid_up_capital_inr).toBeNull();
    expect(formatDateDisplay(beta.incorporated)).toBe('Not available');

    const dupSearch = searchCompanies(qaDs, 'U11111MH2020PTC000003', DEFAULT_FILTERS);
    expect(dupSearch.results).toHaveLength(2);
  });

  it('never suggests fabricated non-existent company names on zero-result queries', () => {
    const tata = searchCompanies(dataset, 'Tata Motors', DEFAULT_FILTERS);
    expect(tata.results).toHaveLength(0);
    expect(tata.suggestions.some((s) => s.label === 'Tata Foods')).toBe(false);
    // Every "Did you mean?" suggestion must correspond to real dataset records
    for (const s of tata.suggestions) {
      if (s.reason === 'Did you mean?') {
        expect(searchCompanies(dataset, s.query, DEFAULT_FILTERS).results.length).toBeGreaterThan(0);
      }
    }
  });

  it('decodes CIN structure and formats Indian currency/dates properly', () => {
    const cin = decodeCin('U16488TG1997PTC100685');
    expect(cin.isValidFormat).toBe(true);
    expect(cin.stateCode).toBe('TG');
    expect(cin.incorporationYear).toBe('1997');
    expect(cin.companyTypeCode).toBe('PTC');

    expect(formatInrCompact(42_900_000)).toBe('₹4.29 Cr');
    expect(formatInrCompact(8_500_000)).toBe('₹85 L');
    expect(formatInrCompact(200_000)).toBe('₹2 L');
    expect(formatInrExact(42_900_000)).toBe('₹4,29,00,000');
    expect(formatDateDisplay('1997-10-23')).toBe('23 Oct 1997');
  });
});

describe('Company Search Engine (Deterministic + Fuse.js)', () => {
  it('A. searches current company names accurately (Bluepeak, Bluepeak Chemicals, Chandika Textiles)', () => {
    const bp = searchCompanies(dataset, 'Bluepeak', DEFAULT_FILTERS);
    expect(bp.results.length).toBeGreaterThan(0);
    expect(bp.results.every((r) => r.company.name.toLowerCase().includes('bluepeak') || r.company.old_name.toLowerCase().includes('bluepeak'))).toBe(true);

    const bpChem = searchCompanies(dataset, 'Bluepeak Chemicals', DEFAULT_FILTERS);
    expect(bpChem.results.length).toBeGreaterThan(0);
    expect(bpChem.results[0].company.name).toContain('Bluepeak Chemicals');
    // Ensure unrelated companies are not returned when exact match exists
    expect(bpChem.results.every((r) => r.company.name.includes('Bluepeak Chemicals') || r.company.old_name.includes('Bluepeak Chemicals'))).toBe(true);

    const chandika = searchCompanies(dataset, '  cHaNdIkA   textiles! ', DEFAULT_FILTERS);
    expect(chandika.results.length).toBeGreaterThan(0);
    expect(chandika.results[0].company.name).toContain('Chandika Textiles');
  });

  it('B. searches previous names (old_name) and tags match provenance', () => {
    const resPvt = searchCompanies(dataset, 'Everline Foods Pvt Ltd', DEFAULT_FILTERS);
    const oldMatchPvt = resPvt.results.find(
      (r) => r.company.company_number === 'U91543WB1991PTC100411'
    );
    expect(oldMatchPvt).toBeDefined();
    expect(oldMatchPvt?.company.name).toBe('Quillon Agro India Private Limited');
    expect(oldMatchPvt?.matchMeta.primaryField).toBe('old_name');

    const resFull = searchCompanies(dataset, 'Everline Foods Private Limited', DEFAULT_FILTERS);
    const oldMatchFull = resFull.results.find(
      (r) => r.company.company_number === 'U91543WB1991PTC100411'
    );
    expect(oldMatchFull).toBeDefined();
    expect(oldMatchFull?.matchMeta.primaryField).toBe('old_name');
  });

  it('ranks exact current name above colliding old_name', () => {
    const res = searchCompanies(dataset, 'Udayan Healthcare Limited', DEFAULT_FILTERS);
    expect(res.results.length).toBeGreaterThanOrEqual(2);
    expect(res.results[0].company.company_number).toBe('U42279DL2015PLC104384');
    expect(res.results[0].matchMeta.primaryField).toBe('name');

    const former = res.results.find((r) => r.company.company_number === 'U86586MH2014PLC102740');
    expect(former).toBeDefined();
    expect(former?.matchMeta.primaryField).toBe('old_name');
  });

  it('C. supports exact and partial CIN searches, ranking exact above partial', () => {
    const exact = searchCompanies(dataset, 'U16488TG1997PTC100685', DEFAULT_FILTERS);
    expect(exact.results).toHaveLength(1);
    expect(exact.results[0].company.name).toBe('Manthan Logistics Private Limited');
    expect(exact.results[0].matchMeta.primaryField).toBe('cin');
    expect(exact.results[0].matchMeta.matchKind).toBe('exact');
    expect(exact.results[0].score).toBe(1000);

    const partial = searchCompanies(dataset, 'mh2014plc', DEFAULT_FILTERS);
    expect(partial.results.length).toBeGreaterThanOrEqual(1);
    expect(partial.results[0].company.company_number).toBe('U86586MH2014PLC102740');
    expect(partial.results[0].score).toBeLessThan(exact.results[0].score);
  });

  it('D. handles typos, extra characters, and missing characters via Fuse.js', () => {
    const extraChar = searchCompanies(dataset, 'Bluepeakk', DEFAULT_FILTERS);
    expect(extraChar.results.length).toBeGreaterThan(0);
    expect(extraChar.results[0].company.name).toContain('Bluepeak');
    expect(extraChar.results[0].matchMeta.matchKind).toBe('fuzzy');

    const missingChars = searchCompanies(dataset, 'Kaverya Tradng', DEFAULT_FILTERS);
    expect(missingChars.results.length).toBeGreaterThan(0);
    expect(missingChars.results[0].company.name).toContain('Kaveriya Trading');

    const transposed = searchCompanies(dataset, 'Manhtan Logstics', DEFAULT_FILTERS);
    expect(transposed.results.length).toBeGreaterThan(0);
    expect(transposed.results[0].company.name).toContain('Manthan Logistics');

    const fuzzyOld = searchCompanies(dataset, 'Everline Fods', DEFAULT_FILTERS);
    const oldHit = fuzzyOld.results.find(
      (r) => r.company.company_number === 'U91543WB1991PTC100411'
    );
    expect(oldHit).toBeDefined();
    expect(oldHit?.matchMeta.primaryField).toBe('old_name');
    expect(oldHit?.matchMeta.matchKind).toBe('fuzzy');

    // Phonetic spelling variation ("Zefirus" -> "Zephyrus", "Falkonry" -> "Falconry")
    const phonetic = searchCompanies(dataset, 'Zefirus', DEFAULT_FILTERS);
    expect(phonetic.results.length).toBeGreaterThan(0);
    expect(phonetic.results[0].company.name).toContain('Zephyrus');

    // Missing-space compound queries (like "HDFCBank")
    for (const [q, expected] of [
      ['BluepeakChemicals', 'Bluepeak Chemicals'],
      ['ManthanLogistics', 'Manthan Logistics'],
      ['EverlineFoods', 'Everline Foods'],
      ['BluepeakChemicalsPrivateLimited', 'Bluepeak Chemicals Private Limited'],
      ['BluepeakkChemcls', 'Bluepeak Chemicals'],
    ]) {
      const res = searchCompanies(dataset, q, DEFAULT_FILTERS);
      expect(res.results.length, `Expected hit for ${q}`).toBeGreaterThan(0);
      const top = res.results[0];
      expect(
        top.company.name.includes(expected) || top.company.old_name.includes(expected),
        `Expected ${expected} for ${q}, got ${top.company.name}`
      ).toBe(true);
    }

    // Legal suffix & "India" typos must not break matching
    expect(searchCompanies(dataset, 'Bluepeak Chemicals Limted', DEFAULT_FILTERS).results[0].company.name).toContain(
      'Bluepeak Chemicals'
    );
    expect(searchCompanies(dataset, 'Bluepeakk Chemicls Inda', DEFAULT_FILTERS).results[0].company.name).toContain(
      'Bluepeak Chemicals'
    );
    expect(
      searchCompanies(dataset, 'Everlin Foods Pvt Ldt', DEFAULT_FILTERS).results.some(
        (r) => r.company.company_number === 'U91543WB1991PTC100411'
      )
    ).toBe(true);

    // Mixed name + CIN fragment query
    const mixed = searchCompanies(dataset, 'Manthan 100685', DEFAULT_FILTERS);
    expect(mixed.results).toHaveLength(1);
    expect(mixed.results[0].company.company_number).toBe('U16488TG1997PTC100685');

    // Entity-class mismatch must NEVER be falsely labeled "exact"
    const conflict = searchCompanies(dataset, 'Bluepeak Chemicals Limited', DEFAULT_FILTERS);
    expect(conflict.results[0].company.name).toBe('Bluepeak Chemicals Private Limited');
    expect(conflict.results[0].matchMeta.matchKind).toBe('partial');
    expect(conflict.results[0].matchMeta.suffixMismatch).toBe(true);

    // Bare 4-digit year matches incorporation year, not arbitrary CIN serial digits
    const yr = searchCompanies(dataset, '1997', DEFAULT_FILTERS);
    expect(yr.results.length).toBeGreaterThan(0);
    expect(yr.results.every((r) => r.company.incorporatedYear === '1997')).toBe(true);
    expect(yr.results.every((r) => r.matchMeta.alsoMatchedYear === true)).toBe(true);

    // Emoji handling & random strings
    expect(searchCompanies(dataset, 'Bluepeak 🏢', DEFAULT_FILTERS).results.length).toBeGreaterThan(0);
    expect(searchCompanies(dataset, '🔍🏢', DEFAULT_FILTERS).issue).toBe('invalid_symbols');
    expect(searchCompanies(dataset, 'xyzqwertyabc', DEFAULT_FILTERS).results).toHaveLength(0);

    // Extra-digit CIN must NOT silently match wrong CIN as main result, only suggest closest CIN
    const badCinExtra = searchCompanies(dataset, 'U16488TG1997PTC1006855', DEFAULT_FILTERS);
    expect(badCinExtra.results).toHaveLength(0);
    expect(badCinExtra.suggestions.some((s) => s.query === 'U16488TG1997PTC100685')).toBe(true);

    // Corrupted quote CSV row records parseWarning instead of silently inventing broken entity
    const corrupt = parseCompaniesCsv(
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\n' +
        'U11111MH2020PTC000001,Good Co,,,2020-01-01,Active,100000\n' +
        'U11111MH2020PTC000002,"Unclosed Quote Corp,,MH,2020-01-01,Active,100000'
    );
    expect(corrupt.parseWarnings.length).toBeGreaterThan(0);
    expect(corrupt.totalCount).toBe(1);
  });

  it('G. applies state and status filters jointly with search and computes relaxation counts', () => {
    const allManthan = searchCompanies(dataset, 'Manthan Logistics', DEFAULT_FILTERS);
    expect(allManthan.duplicateCoreGroupCount).toBeGreaterThanOrEqual(1);

    const tgActive = searchCompanies(dataset, 'Manthan Logistics', {
      state: 'Telangana',
      status: 'Active',
      sort: 'relevance',
    });
    expect(tgActive.results.every((r) => r.company.state === 'Telangana' && r.company.status === 'Active')).toBe(true);
    expect(tgActive.results).toHaveLength(2);

    const blocked = searchCompanies(dataset, 'U16488TG1997PTC100685', {
      state: 'Delhi',
      status: '',
      sort: 'relevance',
    });
    expect(blocked.results).toHaveLength(0);
    expect(blocked.relaxation?.clearStateCount).toBe(1);
    expect(blocked.relaxation?.clearAllCount).toBe(1);
  });

  it('H. handles empty, whitespace, 1-char, long, symbol-only, stopword, and unknown queries', () => {
    const empty = searchCompanies(dataset, '', DEFAULT_FILTERS);
    expect(empty.issue).toBe('empty');
    expect(empty.results).toHaveLength(600);

    const ws = searchCompanies(dataset, '     \t\n  ', DEFAULT_FILTERS);
    expect(ws.issue).toBe('empty');
    expect(ws.results).toHaveLength(600);

    const oneChar = searchCompanies(dataset, 'B', DEFAULT_FILTERS);
    expect(oneChar.results.length).toBeGreaterThan(0);
    expect(oneChar.results.every((r) => r.company.name.startsWith('Bluepeak') || r.company.old_name.startsWith('Bluepeak'))).toBe(true);

    const symbols = searchCompanies(dataset, '???***---$$$', DEFAULT_FILTERS);
    expect(symbols.issue).toBe('invalid_symbols');
    expect(symbols.results).toHaveLength(0);
    expect(symbols.suggestions.length).toBeGreaterThan(0);

    const stopword = searchCompanies(dataset, 'Private Limited India', DEFAULT_FILTERS);
    expect(stopword.issue).toBe('stopword_only');
    expect(stopword.results).toHaveLength(0);

    const huge = searchCompanies(dataset, 'Manthan Logistics ' + 'x'.repeat(2500), DEFAULT_FILTERS);
    expect(huge.issue).toBe('too_long');
    expect(huge.query.isTooLong).toBe(true);
    expect(huge.query.sanitized.length).toBeLessThanOrEqual(120);

    const unknown = searchCompanies(dataset, 'Zzzqwxvbnm Corp', DEFAULT_FILTERS);
    expect(unknown.results).toHaveLength(0);
    expect(unknown.suggestions.length).toBeGreaterThan(0);
  });

  it('matches non-prefix substrings anywhere inside company names (rohan -> Aarohan, etc.)', () => {
    const requiredCases: Array<[string, string]> = [
      ['rohan', 'Aarohan'],
      ['aaroh', 'Aarohan'],
      ['aarohan', 'Aarohan'],
      ['chandika', 'Chandika Textiles Private Limited'],
      ['textiles', 'Chandika Textiles Private Limited'],
      ['textile', 'Chandika Textiles Private Limited'],
      ['chandika textiles', 'Chandika Textiles Private Limited'],
      ['nilgirica', 'Nilgirica Foods Limited'],
      ['foods', 'Nilgirica Foods Limited'],
      ['nilgirica foods', 'Nilgirica Foods Limited'],
      ['nilgirica food', 'Nilgirica Foods Limited'],
      ['nilgirika', 'Nilgirica Foods Limited'],
    ];

    for (const [query, expected] of requiredCases) {
      const res = searchCompanies(dataset, query, DEFAULT_FILTERS);
      expect(res.results.length, `Expected results for "${query}"`).toBeGreaterThan(0);
      expect(
        res.results.some((r) => r.company.name.toLowerCase().includes(expected.toLowerCase())),
        `Expected "${expected}" in results for "${query}"`
      ).toBe(true);
    }

    // "rohan" must match deterministically as a substring (not mislabeled as a typo)
    const rohan = searchCompanies(dataset, 'rohan', DEFAULT_FILTERS);
    expect(rohan.results[0].company.name).toContain('Aarohan');
    expect(rohan.results[0].matchMeta.matchKind).toBe('partial');
    expect(rohan.results[0].matchMeta.matchedTerms).toContain('rohan');

    // Other mid-word substrings across companies.csv
    const midWordCases: Array<[string, string]> = [
      ['girica', 'Nilgirica'],
      ['deep', 'Yashodeep'],
      ['peak', 'Bluepeak'],
      ['line', 'Everline'],
      ['field', 'Lotusfield'],
      ['brooke', 'Westbrooke'],
      ['giri', 'Devgiri'],
      ['dika', 'Chandika'],
      ['yani', 'Indrayani'],
    ];
    for (const [query, expected] of midWordCases) {
      const res = searchCompanies(dataset, query, DEFAULT_FILTERS);
      expect(
        res.results.some((r) => r.company.name.toLowerCase().includes(expected.toLowerCase())),
        `Expected "${expected}" for substring "${query}"`
      ).toBe(true);
    }

    // Ranking order check: exact/starts-with outranks mid-word substring
    const exactMatch = searchCompanies(dataset, 'Nilgirica Foods Limited', DEFAULT_FILTERS);
    const startsWith = searchCompanies(dataset, 'aaroh', DEFAULT_FILTERS);
    const midSub = searchCompanies(dataset, 'rohan', DEFAULT_FILTERS);
    expect(exactMatch.results[0].score).toBeGreaterThan(startsWith.results[0].score);
    expect(startsWith.results[0].score).toBeGreaterThan(midSub.results[0].score);

    // 2-char substring matching (e.g. "pe" -> Bluepeak) with starts-with strictly preferred over substrings
    const pe = searchCompanies(dataset, 'pe', DEFAULT_FILTERS);
    expect(pe.results.length).toBeGreaterThan(0);
    expect(pe.results.some((r) => r.company.name.includes('Bluepeak'))).toBe(true);

    const ch = searchCompanies(dataset, 'ch', DEFAULT_FILTERS);
    const chFirstStarts = ch.results.find((r) => r.company.name.toLowerCase().startsWith('ch'));
    const chSecondaryPrefix = ch.results.find(
      (r) => !r.company.name.toLowerCase().startsWith('ch') && r.company.coreTokens.slice(1).some((t) => t.startsWith('ch'))
    );
    const chSubstringOnly = ch.results.find(
      (r) => !r.company.coreTokens.some((t) => t.startsWith('ch'))
    );
    expect(chFirstStarts).toBeDefined();
    expect(chSecondaryPrefix).toBeDefined();
    expect(chFirstStarts!.score).toBeGreaterThan(chSecondaryPrefix!.score);
    if (chSubstringOnly) {
      expect(chSecondaryPrefix!.score).toBeGreaterThan(chSubstringOnly.score);
    }

    const lo = searchCompanies(dataset, 'lo', DEFAULT_FILTERS);
    const loFirstStarts = lo.results.find((r) => r.company.name.toLowerCase().startsWith('lo'));
    const loSecondary = lo.results.find(
      (r) => !r.company.name.toLowerCase().startsWith('lo') && r.company.coreTokens.slice(1).some((t) => t.startsWith('lo'))
    );
    expect(loFirstStarts).toBeDefined();
    expect(loSecondary).toBeDefined();
    expect(loFirstStarts!.score).toBeGreaterThan(loSecondary!.score);
  });

  it('supports character-based fuzzy fallback (ran, arn, rao, nlf) strictly below exact/substring matches', () => {
    const charCases: Array<[string, string]> = [
      ['ran', 'Aarohan'],
      ['arn', 'Aarohan'],
      ['rao', 'Aarohan'],
      ['aarohn', 'Aarohan'],
      ['chandka', 'Chandika Textiles Private Limited'],
      ['nilgirca', 'Nilgirica Foods Limited'],
      ['nlf', 'Nilgirica Foods Limited'],
    ];

    for (const [query, expected] of charCases) {
      const res = searchCompanies(dataset, query, DEFAULT_FILTERS);
      expect(
        res.results.some((r) => r.company.name.toLowerCase().includes(expected.toLowerCase())),
        `Expected "${expected}" for "${query}"`
      ).toBe(true);
    }

    // "ran": prefix ("Rangoliya") > substring ("Indrayani"/"Tarangini") > character-based ("Aarohan")
    const ran = searchCompanies(dataset, 'ran', DEFAULT_FILTERS);
    const rangoliya = ran.results.find((r) => r.company.name.startsWith('Rangoliya'));
    const tarangini = ran.results.find((r) => r.company.name.startsWith('Tarangini'));
    const aarohan = ran.results.find((r) => r.company.name.startsWith('Aarohan'));
    expect(rangoliya).toBeDefined();
    expect(tarangini).toBeDefined();
    expect(aarohan).toBeDefined();
    expect(aarohan!.matchMeta.matchedChars).toEqual(['r', 'a', 'n']);
    expect(rangoliya!.score).toBeGreaterThan(tarangini!.score);
    expect(tarangini!.score).toBeGreaterThan(aarohan!.score);

    // 2-char character-based fallback (e.g. "rh" has no substring match in CSV)
    const rh = searchCompanies(dataset, 'rh', DEFAULT_FILTERS);
    expect(rh.results.length).toBeGreaterThan(0);
    expect(rh.results.some((r) => r.company.name.startsWith('Aarohan'))).toBe(true);
    expect(rh.results.some((r) => r.company.name.startsWith('Orchidale'))).toBe(true);
    expect(rh.results[0].matchMeta.matchedChars).toEqual(['r', 'h']);
    // Ordered "r..h" inside brand word ("Aarohan" / "Orchidale") outranks cross-word match
    const aarohanRh = rh.results.find((r) => r.company.name.startsWith('Aarohan'))!;
    const crossWordRh = rh.results.find(
      (r) =>
        !r.company.coreTokens[0].includes('r') || !r.company.coreTokens[0].includes('h')
    );
    if (crossWordRh) {
      expect(aarohanRh.score).toBeGreaterThan(crossWordRh.score);
    }

    // Repeated char frequency check: "rr" only matches names with at least two 'r's
    const rr = searchCompanies(dataset, 'rr', DEFAULT_FILTERS);
    expect(rr.results.length).toBeGreaterThan(0);
    expect(
      rr.results.every(
        (r) =>
          (r.company.compactCoreName.match(/r/g)?.length ?? 0) >= 2 ||
          (r.company.compactCoreOldName.match(/r/g)?.length ?? 0) >= 2
      )
    ).toBe(true);

    // Unrelated multi-word and gibberish queries must not leak false positives
    for (const unrelated of ['xyzqwertyabc', 'Google', 'Zomato', 'Tata Motors', 'Infosys', 'HDFC Bank', 'Reliance Industries']) {
      expect(
        searchCompanies(dataset, unrelated, DEFAULT_FILTERS).results,
        `Expected 0 hits for unrelated "${unrelated}"`
      ).toHaveLength(0);
    }
  });
});
