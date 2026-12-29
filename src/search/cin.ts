import type { IndexedCompany } from '../data/types';
import { damerauLevenshtein } from './similarity';

export interface CinMatchResult {
  matched: boolean;
  kind: 'exact' | 'prefix' | 'partial' | 'none';
  score: number;
  range?: [number, number];
}

export function matchCin(compactUpperQuery: string, cinUpper: string): CinMatchResult {
  if (!compactUpperQuery || compactUpperQuery.length < 2) {
    return { matched: false, kind: 'none', score: 0 };
  }

  if (compactUpperQuery === cinUpper) {
    return {
      matched: true,
      kind: 'exact',
      score: 1000,
      range: [0, cinUpper.length],
    };
  }

  // Reject pure short letters unless it's a state code or full/partial CIN pattern
  if (/^[A-Z]+$/.test(compactUpperQuery) && compactUpperQuery.length < 3) {
    return { matched: false, kind: 'none', score: 0 };
  }

  const idx = cinUpper.indexOf(compactUpperQuery);
  if (idx !== -1) {
    const coverage = compactUpperQuery.length / cinUpper.length;
    if (idx === 0) {
      return {
        matched: true,
        kind: 'prefix',
        score: Math.round(900 + coverage * 60),
        range: [0, compactUpperQuery.length],
      };
    }
    return {
      matched: true,
      kind: 'partial',
      score: Math.round(820 + coverage * 70),
      range: [idx, idx + compactUpperQuery.length],
    };
  }

  return { matched: false, kind: 'none', score: 0 };
}

/** Suggests closest CINs when a user types a malformed or single-digit-mistyped CIN. */
export function findClosestCins(
  compactUpperQuery: string,
  companies: IndexedCompany[],
  limit = 3
): IndexedCompany[] {
  if (compactUpperQuery.length < 10) return [];
  const scored: Array<{ company: IndexedCompany; dist: number }> = [];

  for (const company of companies) {
    const dist = damerauLevenshtein(compactUpperQuery, company.cinUpper);
    if (dist <= 4) {
      scored.push({ company, dist });
    }
  }

  scored.sort((a, b) => a.dist - b.dist || a.company.cinUpper.localeCompare(b.company.cinUpper));
  return scored.slice(0, limit).map((item) => item.company);
}
