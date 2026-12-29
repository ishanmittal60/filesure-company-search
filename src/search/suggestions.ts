import type { AnalyzedQuery, CompanyDataset, SuggestionItem } from '../data/types';
import { findClosestCins } from './cin';
import { damerauLevenshtein } from './similarity';

function titleCase(str: string): string {
  return str
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function buildSuggestions(query: AnalyzedQuery, dataset: CompanyDataset): SuggestionItem[] {
  const suggestions: SuggestionItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: SuggestionItem) => {
    const key = item.query.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push(item);
  };

  // 1. Closest CINs if query looks CIN-like
  if (query.isCinLike) {
    const closest = findClosestCins(query.compactUpper, dataset.companies, 3);
    for (const c of closest) {
      pushUnique({
        label: c.company_number,
        query: c.company_number,
        reason: c.name,
      });
    }
  }

  // 2. Closest brand / sector core matches via Damerau-Levenshtein
  if (query.coreTokens.length > 0) {
    const correctedWords: string[] = [];
    let anyChanged = false;

    for (const tok of query.coreTokens.slice(0, 2)) {
      let bestWord = tok;
      let bestDist = Infinity;
      const pool = correctedWords.length === 0 ? dataset.brandVocab : dataset.sectorVocab;

      for (const word of pool) {
        if (Math.abs(word.length - tok.length) > 3) continue;
        const dist = damerauLevenshtein(tok, word);
        if (dist < bestDist) {
          bestDist = dist;
          bestWord = word;
        }
      }

      if (bestDist <= 3 && bestWord !== tok) {
        correctedWords.push(bestWord);
        anyChanged = true;
      } else {
        correctedWords.push(tok);
      }
    }

    if (anyChanged) {
      const joined = correctedWords.join(' ').toLowerCase();
      // Only suggest "Did you mean?" if the core combination actually exists in the dataset
      const existsInDataset = dataset.coreVocab.some(
        (core) => core === joined || core.startsWith(joined)
      );
      if (existsInDataset) {
        const candidate = titleCase(correctedWords.join(' '));
        pushUnique({
          label: candidate,
          query: candidate,
          reason: 'Did you mean?',
        });
      }
    }

    // Also rank top closest core names across the whole dataset
    const scoredCores: Array<{ core: string; dist: number }> = [];
    for (const core of dataset.coreVocab) {
      const dist = damerauLevenshtein(query.core.slice(0, 32), core);
      const maxAllowed = Math.max(3, Math.floor(core.length * 0.42));
      if (dist <= maxAllowed) {
        scoredCores.push({ core, dist });
      }
    }
    scoredCores.sort((a, b) => a.dist - b.dist || a.core.localeCompare(b.core));
    for (const item of scoredCores.slice(0, 3)) {
      const label = titleCase(item.core);
      pushUnique({
        label,
        query: label,
        reason: 'Similar name',
      });
    }
  }

  // 3. Always offer reliable real-dataset fallbacks if fewer than 3 suggestions
  if (suggestions.length < 3) {
    const fallbacks: SuggestionItem[] = [
      { label: 'Manthan Logistics', query: 'Manthan Logistics', reason: 'Multiple matches' },
      { label: 'Everline Foods Pvt Ltd', query: 'Everline Foods Pvt Ltd', reason: 'Previous name' },
      { label: 'Udayan Healthcare Limited', query: 'Udayan Healthcare Limited', reason: 'Name collision' },
      { label: 'U16488TG1997PTC100685', query: 'U16488TG1997PTC100685', reason: 'Exact CIN' },
    ];
    for (const fb of fallbacks) {
      if (suggestions.length >= 4) break;
      pushUnique(fb);
    }
  }

  return suggestions.slice(0, 5);
}
