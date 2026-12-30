import Fuse, { type IFuseOptions } from 'fuse.js';
import type {
  AnalyzedQuery,
  CompanyDataset,
  FilterRelaxation,
  IndexedCompany,
  MatchMeta,
  SearchFilters,
  SearchResponse,
  SearchResult,
  SortOption,
  TypoCorrection,
} from '../data/types';
import { scoreCharacterMatch } from './characterMatch';
import { matchCin } from './cin';
import {
  analyzeQuery,
  hasIndiaWord,
  hasLimitedWord,
  hasPrivateWord,
  toPhoneticKey,
} from './normalize';
import { damerauLevenshtein } from './similarity';
import { buildSuggestions } from './suggestions';

/**
 * Tuned dual Fuse.js configuration (far tighter than Fuse defaults of threshold 0.6).
 *
 * - Current and previous names are indexed separately so unmatched keys never dilute scores.
 * - Only companies with a non-empty old_name are indexed in the previous-name index.
 * - threshold: 0.30 allows 1-2 char typos while blocking unrelated brands/sectors.
 * - ignoreLocation: true ensures later words ("Chemicals", "Logistics") match equally well.
 */
export const FUSE_OPTIONS: IFuseOptions<IndexedCompany> = {
  includeScore: true,
  includeMatches: true,
  shouldSort: true,
  threshold: 0.3,
  distance: 60,
  ignoreLocation: true,
  minMatchCharLength: 2,
  findAllMatches: false,
  keys: [
    { name: 'coreName', weight: 1.0 },
    { name: 'coreTokens', weight: 0.9 },
  ],
};

const FUSE_OLD_NAME_OPTIONS: IFuseOptions<IndexedCompany> = {
  ...FUSE_OPTIONS,
  keys: [
    { name: 'coreOldName', weight: 1.0 },
    { name: 'oldCoreTokens', weight: 0.9 },
  ],
};

export const MAX_FUZZY_SCORE = 0.55;

interface DualFuseIndex {
  current: Fuse<IndexedCompany>;
  previous: Fuse<IndexedCompany>;
}

const fuseCache = new WeakMap<CompanyDataset, DualFuseIndex>();

function getFuseIndices(dataset: CompanyDataset): DualFuseIndex {
  let indices = fuseCache.get(dataset);
  if (!indices) {
    indices = {
      current: new Fuse(dataset.companies, FUSE_OPTIONS),
      previous: new Fuse(
        dataset.companies.filter((c) => c.hasOldName),
        FUSE_OLD_NAME_OPTIONS
      ),
    };
    fuseCache.set(dataset, indices);
  }
  return indices;
}

const NO_META: MatchMeta = {
  primaryField: 'none',
  matchKind: 'browse',
  matchedTerms: [],
  corrections: [],
  alsoMatchedState: false,
  alsoMatchedYear: false,
};

interface DeterministicEval {
  score: number;
  kind: 'exact' | 'prefix' | 'partial' | 'fuzzy';
  matchedTerms: string[];
  corrections: TypoCorrection[];
  alsoMatchedState: boolean;
  alsoMatchedYear: boolean;
  suffixMismatch?: boolean;
}

function detectSuffixMismatch(
  query: AnalyzedQuery,
  targetCanonical: string,
  targetHasIndia: boolean
): boolean {
  const qHasPvt = hasPrivateWord(query.sanitized);
  const qHasLtd = hasLimitedWord(query.sanitized) && !qHasPvt;
  const qHasIndia = hasIndiaWord(query.sanitized);

  const tHasPvt = /\bpvt\b/.test(targetCanonical);
  const tHasLtd = /\bltd\b/.test(targetCanonical) && !tHasPvt;

  if (qHasPvt && tHasLtd) return true;
  if (qHasLtd && tHasPvt) return true;
  if (qHasIndia && !targetHasIndia) return true;
  return false;
}

function getSuffixAndQualifierBonus(
  query: AnalyzedQuery,
  targetCanonical: string,
  targetHasIndia: boolean,
  company: IndexedCompany
): { suffixBonus: number; stateBonus: number; yearBonus: number; suffixMismatch: boolean } {
  const queryHasIndia = hasIndiaWord(query.sanitized);
  const queryHasPvt = hasPrivateWord(query.sanitized);
  const queryHasLtd = hasLimitedWord(query.sanitized);
  const targetHasPvt = /\bpvt\b/.test(targetCanonical);
  const targetHasLtd = /\bltd\b/.test(targetCanonical);

  const suffixMismatch = detectSuffixMismatch(query, targetCanonical, targetHasIndia);
  const suffixBonus =
    (queryHasIndia && targetHasIndia ? 18 : 0) +
    (queryHasPvt && targetHasPvt ? 10 : 0) +
    (queryHasLtd && !queryHasPvt && targetHasLtd && !targetHasPvt ? 10 : 0);

  const stateBonus =
    query.coreTokens.some(
      (t) =>
        t.length >= 3 &&
        company.stateWords.some((sw) => sw === t || (t.length >= 4 && sw.startsWith(t)))
    )
      ? 35
      : 0;

  const yearBonus =
    query.coreTokens.some((t) => t.length === 4 && t === company.incorporatedYear) ? 28 : 0;

  return { suffixBonus, stateBonus, yearBonus, suffixMismatch };
}

function evaluateExactOrPrefix(
  query: AnalyzedQuery,
  targetLower: string,
  targetCanonical: string,
  targetCore: string,
  targetCompactCore: string,
  targetCompactCanonical: string,
  targetCoreTokens: string[],
  targetHasIndia: boolean,
  company: IndexedCompany,
  isCurrentName: boolean
): DeterministicEval | null {
  if (!targetCanonical) return null;

  const { suffixBonus, stateBonus, yearBonus, suffixMismatch } = getSuffixAndQualifierBonus(
    query,
    targetCanonical,
    targetHasIndia,
    company
  );
  // Current name always ranks ahead of an identical previous name
  const fieldOffset = isCurrentName ? 0 : -60;

  // 1. Exact raw lowercase match
  if (query.sanitized.toLowerCase() === targetLower) {
    return {
      score: 820 + fieldOffset + suffixBonus,
      kind: 'exact',
      matchedTerms: targetCoreTokens,
      corrections: [],
      alsoMatchedState: false,
      alsoMatchedYear: false,
      suffixMismatch: false,
    };
  }

  // 2. Exact canonical match (handles "Pvt Ltd" <-> "Private Limited", "(India)" punctuation)
  if (query.canonical === targetCanonical || (query.compactCanonical.length >= 6 && query.compactCanonical === targetCompactCanonical)) {
    return {
      score: 790 + fieldOffset + suffixBonus,
      kind: 'exact',
      matchedTerms: targetCoreTokens,
      corrections: [],
      alsoMatchedState: false,
      alsoMatchedYear: false,
      suffixMismatch: false,
    };
  }

  // 3. Exact core match (ignores India / Private / Limited)
  // If user explicitly asked for a conflicting legal class or (India), label as partial (never exact!)
  if (query.core && query.core === targetCore) {
    return {
      score: (suffixMismatch ? 655 : 690) + fieldOffset + suffixBonus + stateBonus + yearBonus,
      kind: suffixMismatch ? 'partial' : 'exact',
      matchedTerms: targetCoreTokens,
      corrections: [],
      alsoMatchedState: stateBonus > 0,
      alsoMatchedYear: yearBonus > 0,
      suffixMismatch,
    };
  }

  // 4. Missing-space / concatenated query exact match (e.g. "BluepeakChemicals", "HDFCBank")
  if (
    query.coreTokens.length === 1 &&
    query.compactCore.length >= 6 &&
    targetCompactCore &&
    (query.compactCore === targetCompactCore ||
      (query.compactCore.length >= 8 && targetCompactCore.startsWith(query.compactCore)))
  ) {
    const isExactCompact = query.compactCore === targetCompactCore;
    return {
      score: (isExactCompact ? (suffixMismatch ? 640 : 680) : 600) + fieldOffset + suffixBonus,
      kind: isExactCompact && !suffixMismatch ? 'exact' : 'prefix',
      matchedTerms: targetCoreTokens,
      corrections: [],
      alsoMatchedState: false,
      alsoMatchedYear: false,
      suffixMismatch,
    };
  }

  // Filter out standalone CIN fragments so mixed queries like "Manthan 100685" match text + CIN
  const cinFragSet = new Set(query.cinFragments);
  const qTokens = query.coreTokens.filter((t) => !cinFragSet.has(t.toUpperCase()));
  if (query.cinFragments.length > 0) {
    const allFragsMatch = query.cinFragments.every((frag) => company.cinUpper.includes(frag));
    if (!allFragsMatch) return null;
  }

  if (qTokens.length === 0) return null;

  // 5. Clean single-character query handling: prefer word-1 starts-with, then any word starts-with
  if (qTokens.length === 1 && qTokens[0].length === 1 && query.cinFragments.length === 0) {
    const ch = qTokens[0];
    if (targetCoreTokens.length > 0 && targetCoreTokens[0].startsWith(ch)) {
      return {
        score: 545 + fieldOffset,
        kind: 'prefix',
        matchedTerms: [ch],
        corrections: [],
        alsoMatchedState: false,
        alsoMatchedYear: false,
      };
    }
    if (targetCoreTokens.slice(1).some((t) => t.startsWith(ch))) {
      return {
        score: 515 + fieldOffset,
        kind: 'prefix',
        matchedTerms: [ch],
        corrections: [],
        alsoMatchedState: false,
        alsoMatchedYear: false,
      };
    }
    return null;
  }

  // 6. All query tokens match target via exact, prefix, or substring (2+ chars, e.g. "pe" in "bluepeak", "rohan" in "aarohan")
  const usedIndices = new Set<number>();
  const matchedTerms: string[] = [];
  let matchedNameTokens = 0;
  let allExact = true;
  let anyPrefix = false;
  let anySubstring = false;
  let anyFirstWordPrefix = false;
  let firstSubstringPos = -1;
  let alsoMatchedState = false;
  let alsoMatchedYear = false;

  for (const qTok of qTokens) {
    if (qTok.length === 4 && qTok === company.incorporatedYear) {
      alsoMatchedYear = true;
      matchedTerms.push(qTok);
      continue;
    }

    // Priority within token matching: exact -> prefix -> substring (2+ chars)
    let bestIdx = targetCoreTokens.findIndex((t, i) => !usedIndices.has(i) && t === qTok);
    let tokKind: 'exact' | 'prefix' | 'substring' | 'none' = bestIdx !== -1 ? 'exact' : 'none';

    if (bestIdx === -1 && qTok.length >= 2) {
      bestIdx = targetCoreTokens.findIndex((t, i) => !usedIndices.has(i) && t.startsWith(qTok));
      if (bestIdx !== -1) tokKind = 'prefix';
    }

    if (bestIdx === -1 && qTok.length >= 2) {
      bestIdx = targetCoreTokens.findIndex((t, i) => !usedIndices.has(i) && t.includes(qTok));
      if (bestIdx !== -1) tokKind = 'substring';
    }

    if (bestIdx !== -1) {
      usedIndices.add(bestIdx);
      matchedNameTokens += 1;
      matchedTerms.push(tokKind === 'exact' ? targetCoreTokens[bestIdx] : qTok);
      if (tokKind === 'prefix') {
        allExact = false;
        anyPrefix = true;
        if (bestIdx === 0) anyFirstWordPrefix = true;
      } else if (tokKind === 'substring') {
        allExact = false;
        anySubstring = true;
        const pos = targetCore.indexOf(qTok);
        if (pos !== -1 && (firstSubstringPos === -1 || pos < firstSubstringPos)) {
          firstSubstringPos = pos;
        }
      }
      continue;
    }

    if (
      qTok.length >= 3 &&
      company.stateWords.some((sw) => sw === qTok || (qTok.length >= 4 && sw.startsWith(qTok)))
    ) {
      alsoMatchedState = true;
      matchedTerms.push(qTok);
      continue;
    }

    return null;
  }

  if (matchedNameTokens === 0) return null;

  // Strict ranking order:
  // exact name > starts-with query (word 1) > exact token > secondary-word prefix > substring (earlier pos wins)
  const isPrefixStart = query.core.length >= 2 && targetCore.startsWith(query.core);
  const phraseBoost = query.core.length >= 3 && targetCore.includes(query.core) ? 25 : 0;
  const cinFragBoost = query.cinFragments.length > 0 ? 120 : 0;
  // Earlier substring matches rank slightly higher (e.g. "Bluepeak" before "Yashodeep" for "ep" if both matched)
  const positionBonus =
    anySubstring && firstSubstringPos >= 0 ? Math.max(0, 12 - Math.min(12, firstSubstringPos)) : 0;

  let baseScore: number;
  if (allExact) {
    baseScore = isPrefixStart ? 610 : 580;
  } else if (anySubstring) {
    baseScore = 475 + positionBonus;
  } else {
    baseScore = isPrefixStart || anyFirstWordPrefix ? 575 : 540;
  }

  const kind: DeterministicEval['kind'] =
    isPrefixStart && !anySubstring && (anyPrefix || allExact) ? 'prefix' : 'partial';

  return {
    score: baseScore + fieldOffset + suffixBonus + stateBonus + yearBonus + phraseBoost + cinFragBoost,
    kind,
    matchedTerms: Array.from(new Set(matchedTerms)),
    corrections: [],
    alsoMatchedState,
    alsoMatchedYear,
    suffixMismatch,
  };
}

function evaluateCompactFuzzyOrPhonetic(
  query: AnalyzedQuery,
  targetCompactCore: string,
  targetPhoneticCore: string,
  targetCoreTokens: string[],
  isCurrentName: boolean
): DeterministicEval | null {
  const fieldOffset = isCurrentName ? 0 : -60;

  // A. Missing-space + typo combined (e.g. "BluepeakkChemcls" -> "bluepeakchemicals")
  if (
    query.coreTokens.length === 1 &&
    query.compactCore.length >= 8 &&
    targetCompactCore.length >= 8
  ) {
    const maxLen = Math.max(query.compactCore.length, targetCompactCore.length);
    if (Math.abs(query.compactCore.length - targetCompactCore.length) <= Math.floor(maxLen * 0.28)) {
      const dist = damerauLevenshtein(query.compactCore, targetCompactCore);
      const sim = 1 - dist / maxLen;
      if (sim >= 0.72) {
        return {
          score: Math.round(370 + sim * 60) + fieldOffset,
          kind: 'fuzzy',
          matchedTerms: targetCoreTokens,
          corrections: [{ from: query.core, to: targetCoreTokens.join(' ') }],
          alsoMatchedState: false,
          alsoMatchedYear: false,
        };
      }
    }
  }

  // B. Conservative phonetic match (e.g. "Zefirus" -> "Zephyrus", "Falkonry" -> "Falconry")
  if (!query.phoneticCore || !targetPhoneticCore || query.core.length < 4) {
    return null;
  }

  const qPhonTokens = query.phoneticCore.split(' ').filter(Boolean);
  const tPhonTokens = targetPhoneticCore.split(' ').filter(Boolean);

  let matchedCount = 0;
  const matchedTerms: string[] = [];
  const corrections: TypoCorrection[] = [];

  for (let qi = 0; qi < qPhonTokens.length; qi += 1) {
    const qp = qPhonTokens[qi];
    if (qp.length < 4) continue;
    const matchIdx = tPhonTokens.findIndex((tp) => tp === qp);
    if (matchIdx !== -1) {
      matchedCount += 1;
      const actualTok = targetCoreTokens[matchIdx] ?? tPhonTokens[matchIdx];
      matchedTerms.push(actualTok);
      const rawTok = query.coreTokens[qi] ?? qp;
      if (rawTok !== actualTok) {
        corrections.push({ from: rawTok, to: actualTok });
      }
    }
  }

  if (matchedCount === qPhonTokens.length && matchedCount > 0) {
    return {
      score: 360 + fieldOffset,
      kind: 'fuzzy',
      matchedTerms: Array.from(new Set(matchedTerms)),
      corrections,
      alsoMatchedState: false,
      alsoMatchedYear: false,
    };
  }

  return null;
}

function extractFuzzyMeta(
  query: AnalyzedQuery,
  targetCoreTokens: string[]
): { corrections: TypoCorrection[]; matchedTerms: string[] } {
  const corrections: TypoCorrection[] = [];
  const matchedTerms: string[] = [];

  for (const qTok of query.coreTokens) {
    if (qTok.length <= 2 || /^\d+$/.test(qTok)) continue;

    const exact = targetCoreTokens.find((t) => t === qTok);
    if (exact) {
      matchedTerms.push(exact);
      continue;
    }
    const prefix = targetCoreTokens.find((t) => t.startsWith(qTok));
    if (prefix) {
      matchedTerms.push(qTok);
      continue;
    }
    if (qTok.length >= 2 && targetCoreTokens.some((t) => t.includes(qTok))) {
      matchedTerms.push(qTok);
      continue;
    }

    let bestTok = '';
    let bestDist = Infinity;
    for (const t of targetCoreTokens) {
      const dist = damerauLevenshtein(qTok, t);
      if (dist < bestDist) {
        bestDist = dist;
        bestTok = t;
      }
    }
    // Check phonetic equality too (handles "falkonry" <-> "falconry" alongside Fuse hits)
    const maxAllowed = Math.max(1, Math.min(3, Math.floor(Math.max(qTok.length, bestTok.length) * 0.4)));
    const phoneticSame = bestTok && toPhoneticKey(qTok) === toPhoneticKey(bestTok);
    if (bestTok && (bestDist <= maxAllowed || phoneticSame)) {
      corrections.push({ from: qTok, to: bestTok });
      matchedTerms.push(bestTok);
    }
  }

  return { corrections, matchedTerms: Array.from(new Set(matchedTerms)) };
}

function evaluateFuseHits(
  hits: ReturnType<Fuse<IndexedCompany>['search']>,
  query: AnalyzedQuery,
  isCurrent: boolean,
  hasDeterministicHits: boolean,
  upsertBest: (candidate: SearchResult) => void
): void {
  const primaryField = isCurrent ? 'name' : 'old_name';

  for (const hit of hits) {
    const rawScore = hit.score ?? 1;
    if (rawScore > MAX_FUZZY_SCORE) continue;

    const company = hit.item;
    const targetCoreTokens = isCurrent ? company.coreTokens : company.oldCoreTokens;
    const { corrections, matchedTerms } = extractFuzzyMeta(query, targetCoreTokens);

    if (matchedTerms.length === 0) continue;

    const nonQualifierTokens = query.coreTokens.filter((t) => t.length >= 2 && !/^\d{4}$/.test(t));
    if (nonQualifierTokens.length >= 2 && matchedTerms.length < nonQualifierTokens.length) {
      if (hasDeterministicHits) continue;
    }

    const quality = 1 - rawScore / MAX_FUZZY_SCORE;
    const fuzzyScore = Math.round((isCurrent ? 365 : 305) + quality * 90);

    upsertBest({
      company,
      score: fuzzyScore,
      matchMeta: {
        primaryField,
        matchKind: corrections.length > 0 ? 'fuzzy' : 'partial',
        matchedTerms,
        corrections,
        alsoMatchedState: false,
        alsoMatchedYear: false,
      },
    });
  }
}

function compareResults(a: SearchResult, b: SearchResult, sort: SortOption, hasQuery: boolean): number {
  if (sort === 'name_asc') {
    return a.company.name.localeCompare(b.company.name) || a.company.cinUpper.localeCompare(b.company.cinUpper);
  }
  if (sort === 'incorporated_desc') {
    return b.company.incorporatedTs - a.company.incorporatedTs || a.company.name.localeCompare(b.company.name);
  }
  if (sort === 'incorporated_asc') {
    return a.company.incorporatedTs - b.company.incorporatedTs || a.company.name.localeCompare(b.company.name);
  }
  if (sort === 'capital_desc') {
    const aCap = a.company.paid_up_capital_inr ?? -1;
    const bCap = b.company.paid_up_capital_inr ?? -1;
    return bCap - aCap || a.company.name.localeCompare(b.company.name);
  }
  if (sort === 'capital_asc') {
    const aCap = a.company.paid_up_capital_inr ?? Number.MAX_SAFE_INTEGER;
    const bCap = b.company.paid_up_capital_inr ?? Number.MAX_SAFE_INTEGER;
    return aCap - bCap || a.company.name.localeCompare(b.company.name);
  }

  if (hasQuery && b.score !== a.score) {
    return b.score - a.score;
  }

  const aActive = a.company.status === 'Active' ? 1 : 0;
  const bActive = b.company.status === 'Active' ? 1 : 0;
  if (bActive !== aActive) return bActive - aActive;

  if (hasQuery && b.company.incorporatedTs !== a.company.incorporatedTs) {
    return b.company.incorporatedTs - a.company.incorporatedTs;
  }

  return a.company.name.localeCompare(b.company.name) || a.company.cinUpper.localeCompare(b.company.cinUpper);
}

function computeCounts(
  items: SearchResult[],
  states: string[],
  statuses: string[],
  activeState: string,
  activeStatus: string
): { stateCounts: Record<string, number>; statusCounts: Record<string, number> } {
  const stateCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  for (const s of states) stateCounts[s] = 0;
  for (const s of statuses) statusCounts[s] = 0;

  for (const item of items) {
    const matchesState = !activeState || item.company.state === activeState;
    const matchesStatus = !activeStatus || item.company.status === activeStatus;

    if (matchesStatus) {
      stateCounts[item.company.state] = (stateCounts[item.company.state] ?? 0) + 1;
    }
    if (matchesState) {
      statusCounts[item.company.status] = (statusCounts[item.company.status] ?? 0) + 1;
    }
  }

  return { stateCounts, statusCounts };
}

export function searchCompanies(
  dataset: CompanyDataset,
  rawQuery: string,
  filters: SearchFilters
): SearchResponse {
  const query = analyzeQuery(rawQuery);

  let issue: SearchResponse['issue'] = 'none';
  if (query.isEmpty) issue = 'empty';
  else if (query.isInvalidSymbols) issue = 'invalid_symbols';
  else if (query.isStopwordOnly) issue = 'stopword_only';
  else if (query.isTooLong) issue = 'too_long';

  const resultMap = new Map<IndexedCompany, SearchResult>();

  const upsertBest = (candidate: SearchResult) => {
    const key = candidate.company;
    const existing = resultMap.get(key);
    if (!existing || candidate.score > existing.score) {
      resultMap.set(key, candidate);
    }
  };

  if (query.isEmpty) {
    for (const company of dataset.companies) {
      resultMap.set(company, { company, score: 0, matchMeta: NO_META });
    }
  } else if (!query.isInvalidSymbols && !query.isStopwordOnly) {
    const isBareYear = /^(19|20)\d{2}$/.test(query.compactUpper) && query.tokens.length === 1;

    // Stage 1: Deterministic exact, prefix, missing-space, mixed name+CIN, and year matching
    for (const company of dataset.companies) {
      if (isBareYear) {
        if (company.incorporatedYear === query.compactUpper) {
          upsertBest({
            company,
            score: 500,
            matchMeta: {
              primaryField: 'name',
              matchKind: 'partial',
              matchedTerms: [],
              corrections: [],
              alsoMatchedState: false,
              alsoMatchedYear: true,
            },
          });
        }
        continue;
      }

      if (query.cinFragments.length === 0) {
        const cinRes = matchCin(query.compactUpper, company.cinUpper);
        if (cinRes.matched) {
          upsertBest({
            company,
            score: cinRes.score,
            matchMeta: {
              primaryField: 'cin',
              matchKind:
                cinRes.kind === 'exact' ? 'exact' : cinRes.kind === 'prefix' ? 'prefix' : 'partial',
              matchedTerms: [query.compactUpper],
              corrections: [],
              alsoMatchedState: false,
              alsoMatchedYear: false,
              cinRange: cinRes.range,
            },
          });
        }
      }

      const nameEval = evaluateExactOrPrefix(
        query,
        company.lowerName,
        company.canonicalName,
        company.coreName,
        company.compactCoreName,
        company.compactCanonicalName,
        company.coreTokens,
        company.hasIndiaInName,
        company,
        true
      );
      if (nameEval) {
        upsertBest({
          company,
          score: nameEval.score,
          matchMeta: {
            primaryField: 'name',
            matchKind: nameEval.kind,
            matchedTerms: nameEval.matchedTerms,
            corrections: nameEval.corrections,
            alsoMatchedState: nameEval.alsoMatchedState,
            alsoMatchedYear: nameEval.alsoMatchedYear,
            suffixMismatch: nameEval.suffixMismatch,
          },
        });
      }

      if (company.hasOldName) {
        const oldEval = evaluateExactOrPrefix(
          query,
          company.lowerOldName,
          company.canonicalOldName,
          company.coreOldName,
          company.compactCoreOldName,
          company.compactCanonicalOldName,
          company.oldCoreTokens,
          company.hasIndiaInOldName,
          company,
          false
        );
        if (oldEval) {
          upsertBest({
            company,
            score: oldEval.score,
            matchMeta: {
              primaryField: 'old_name',
              matchKind: oldEval.kind,
              matchedTerms: oldEval.matchedTerms,
              corrections: oldEval.corrections,
              alsoMatchedState: oldEval.alsoMatchedState,
              alsoMatchedYear: oldEval.alsoMatchedYear,
              suffixMismatch: oldEval.suffixMismatch,
            },
          });
        }
      }
    }

    // Stage 2: Dual Fuse.js fuzzy search — short-circuited when deterministic exact/prefix
    // matches already resolved the query (major latency improvement with zero recall loss).
    const hasDeterministicHits = resultMap.size > 0;
    const shouldRunFuse =
      !isBareYear &&
      !query.isCinLike &&
      query.cinFragments.length === 0 &&
      query.core.length >= 2 &&
      !hasDeterministicHits;

    if (shouldRunFuse) {
      const { current, previous } = getFuseIndices(dataset);
      const fuseQuery = (query.core || query.canonical).slice(0, 60).trim();
      evaluateFuseHits(current.search(fuseQuery), query, true, false, upsertBest);
      evaluateFuseHits(previous.search(fuseQuery), query, false, false, upsertBest);
    }

    // Stage 3: Compact fuzzy (missing-space + typo like "BluepeakkChemcls") & conservative phonetic
    // fallback (like "Zefirus" -> "Zephyrus"). Only runs when Stages 1 & 2 found nothing.
    if (!isBareYear && !query.isCinLike && query.cinFragments.length === 0 && resultMap.size === 0) {
      for (const company of dataset.companies) {
        const curFallback = evaluateCompactFuzzyOrPhonetic(
          query,
          company.compactCoreName,
          company.phoneticCoreName,
          company.coreTokens,
          true
        );
        if (curFallback) {
          upsertBest({
            company,
            score: curFallback.score,
            matchMeta: {
              primaryField: 'name',
              matchKind: curFallback.kind,
              matchedTerms: curFallback.matchedTerms,
              corrections: curFallback.corrections,
              alsoMatchedState: false,
              alsoMatchedYear: false,
            },
          });
        }

        if (company.hasOldName) {
          const oldFallback = evaluateCompactFuzzyOrPhonetic(
            query,
            company.compactCoreOldName,
            company.phoneticCoreOldName,
            company.oldCoreTokens,
            false
          );
          if (oldFallback) {
            upsertBest({
              company,
              score: oldFallback.score,
              matchMeta: {
                primaryField: 'old_name',
                matchKind: oldFallback.kind,
                matchedTerms: oldFallback.matchedTerms,
                corrections: oldFallback.corrections,
                alsoMatchedState: false,
                alsoMatchedYear: false,
              },
            });
          }
        }
      }
    }

    // Stage 4: Character-based fuzzy matching (order-independent frequency + subsequence scoring).
    // Runs when no exact/prefix/CIN match exists AND either:
    //   (a) Stages 1-3 returned 0 hits (e.g. "arn", "rao", "nlf"), OR
    //   (b) Short query (3-5 chars) only hit substrings so strong char-based matches (e.g. "ran" -> "Aarohan")
    //       still appear strictly BELOW substring matches.
    const maxCurrentScore =
      resultMap.size > 0 ? Math.max(...Array.from(resultMap.values()).map((c) => c.score)) : 0;
    const hasExactNameOrCin = maxCurrentScore >= 650;
    const shouldRunCharMatch =
      !isBareYear &&
      !query.isCinLike &&
      query.cinFragments.length === 0 &&
      query.compactCore.length >= 2 &&
      !hasExactNameOrCin &&
      (resultMap.size === 0 || query.compactCore.length <= 4);

    if (shouldRunCharMatch) {
      for (const company of dataset.companies) {
        // Never downgrade a company that already matched at a stronger tier (exact/substring/Fuse)
        if (resultMap.has(company)) continue;

        const curChar = scoreCharacterMatch(query.compactCore, company, true);
        if (curChar) {
          upsertBest({
            company,
            score: curChar.score,
            matchMeta: {
              primaryField: 'name',
              matchKind: 'fuzzy',
              matchedTerms: [],
              corrections: [],
              alsoMatchedState: false,
              alsoMatchedYear: false,
              matchedChars: curChar.matchedChars,
            },
          });
        } else if (company.hasOldName) {
          const oldChar = scoreCharacterMatch(query.compactCore, company, false);
          if (oldChar) {
            upsertBest({
              company,
              score: oldChar.score,
              matchMeta: {
                primaryField: 'old_name',
                matchKind: 'fuzzy',
                matchedTerms: [],
                corrections: [],
                alsoMatchedState: false,
                alsoMatchedYear: false,
                matchedChars: oldChar.matchedChars,
              },
            });
          }
        }
      }
    }
  }

  let candidates = Array.from(resultMap.values());

  if (!query.isEmpty && candidates.length > 0) {
    const maxScore = Math.max(...candidates.map((c) => c.score));
    if (maxScore >= 650) {
      candidates = candidates.filter(
        (c) => c.score >= 460 || (c.matchMeta.primaryField === 'old_name' && c.score >= 380)
      );
    } else if (maxScore >= 400) {
      // Preserve strong character-based fallback matches strictly beneath exact/prefix/substring/Fuse hits
      candidates = candidates.filter(
        (c) => c.score >= 330 || Boolean(c.matchMeta.matchedChars && c.score >= 285)
      );
    }
  }

  const totalBeforeFilters = candidates.length;
  const { stateCounts, statusCounts } = computeCounts(
    candidates,
    dataset.states,
    dataset.statuses,
    filters.state,
    filters.status
  );

  const filtered = candidates.filter((item) => {
    if (filters.state && item.company.state !== filters.state) return false;
    if (filters.status && item.company.status !== filters.status) return false;
    return true;
  });

  filtered.sort((a, b) => compareResults(a, b, filters.sort, !query.isEmpty));

  const coreSeen = new Map<string, number>();
  let previousNameMatchCount = 0;
  for (const r of filtered) {
    coreSeen.set(r.company.coreName, (coreSeen.get(r.company.coreName) ?? 0) + 1);
    if (r.matchMeta.primaryField === 'old_name') previousNameMatchCount += 1;
  }
  const duplicateCoreGroupCount = Array.from(coreSeen.values()).filter((c) => c > 1).length;

  let relaxation: FilterRelaxation | null = null;
  if (filtered.length === 0 && (filters.state || filters.status) && totalBeforeFilters > 0) {
    relaxation = {
      clearStateCount: candidates.filter((c) => !filters.status || c.company.status === filters.status).length,
      clearStatusCount: candidates.filter((c) => !filters.state || c.company.state === filters.state).length,
      clearAllCount: totalBeforeFilters,
    };
  }

  const suggestions =
    filtered.length === 0 && !query.isEmpty ? buildSuggestions(query, dataset) : [];

  return {
    query,
    issue,
    results: filtered,
    totalBeforeFilters,
    stateCounts,
    statusCounts,
    duplicateCoreGroupCount,
    previousNameMatchCount,
    relaxation,
    suggestions,
  };
}
