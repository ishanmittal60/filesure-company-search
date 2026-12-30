import type { IndexedCompany } from '../data/types';

export interface CharacterMatchResult {
  score: number;
  coverage: number;
  matchedCount: number;
  totalQueryChars: number;
  allInFirstWord: boolean;
  isOrderedSubsequence: boolean;
  matchedChars: string[];
}

function buildCharFrequency(text: string): Map<string, number> {
  const freq = new Map<string, number>();
  for (const ch of text) {
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  return freq;
}

/** Checks whether query chars appear inside target in order (not necessarily consecutively). */
export function isSubsequence(query: string, target: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti += 1) {
    if (query[qi] === target[ti]) {
      qi += 1;
    }
  }
  return qi === query.length;
}

function countFreqOverlap(qFreq: Map<string, number>, tFreq: Map<string, number>): number {
  let matched = 0;
  for (const [ch, qCount] of qFreq.entries()) {
    matched += Math.min(qCount, tFreq.get(ch) ?? 0);
  }
  return matched;
}

/**
 * Character-based fallback matcher.
 * Evaluates character frequency coverage, ordered subsequence alignment,
 * brand-word (first-token) concentration, word-initial bonuses, and word tightness.
 *
 * Score range: 240–355 for current name (ranker applies -60 for previous name),
 * keeping character matches strictly below exact, prefix, substring, and edit-distance hits.
 */
export function scoreCharacterMatch(
  queryCompact: string,
  company: IndexedCompany,
  isCurrentName: boolean
): CharacterMatchResult | null {
  const qLen = queryCompact.length;
  if (qLen < 2 || qLen > 12) return null;

  const targetCompact = isCurrentName ? company.compactCoreName : company.compactCoreOldName;
  const targetTokens = isCurrentName ? company.coreTokens : company.oldCoreTokens;
  if (!targetCompact || targetTokens.length === 0) return null;

  const qFreq = buildCharFrequency(queryCompact);
  const tFreq = buildCharFrequency(targetCompact);
  const matchedCount = countFreqOverlap(qFreq, tFreq);
  const coverage = matchedCount / qLen;

  // Length-adaptive minimum character coverage so unrelated queries do not leak in
  const minCoverage = qLen <= 4 ? 1.0 : qLen <= 6 ? 0.85 : 0.9;
  if (coverage < minCoverage) return null;

  const firstWord = targetTokens[0] ?? '';
  const firstWordFreq = buildCharFrequency(firstWord);
  const firstWordMatched = countFreqOverlap(qFreq, firstWordFreq);
  const allInFirstWord = firstWordMatched === qLen;

  const orderedInFull = isSubsequence(queryCompact, targetCompact);
  const orderedInFirst = isSubsequence(queryCompact, firstWord);

  // Check if query matches word-initial characters (e.g. "nlf" -> Nilgirica Foods)
  const initials = targetTokens.map((t) => t[0] ?? '').join('');
  const initialsOverlap = countFreqOverlap(qFreq, buildCharFrequency(initials));
  const startsWithFirstChar = firstWord.length > 0 && queryCompact[0] === firstWord[0];

  // Noise guard for character-bag fallback:
  // - 2-4 char queries need brand concentration, ordered subsequence, or word initials
  //   (e.g. "rh" -> Aarohan / Orchidale / Harbourly / Rangoliya Healthcare).
  // - 5+ char queries need ordered subsequence or full brand concentration so unrelated
  //   multi-word names like "HDFC Bank" do not falsely match scattered letters.
  if (qLen <= 4) {
    const strongAnchor = allInFirstWord || orderedInFull || initialsOverlap >= 2;
    if (!strongAnchor) return null;
  } else {
    if (!orderedInFull && !allInFirstWord) return null;
  }

  // Tightness bonus prefers compact names where query characters form a larger share
  const effectiveLen = allInFirstWord ? firstWord.length : targetCompact.length;
  const tightness = Math.min(1, qLen / Math.max(qLen, effectiveLen));

  const coverageScore = coverage * 48; // up to 48
  const brandBonus = allInFirstWord ? 34 : (firstWordMatched / qLen) * 12;
  const orderBonus = orderedInFirst ? 20 : orderedInFull ? 14 : 0;
  const anchorBonus = (startsWithFirstChar ? 6 : 0) + Math.min(8, initialsOverlap * 4);
  const tightnessBonus = tightness * 10;

  // Map raw ~45..126 cleanly into 240..355 (strictly below Fuse.js 365..455)
  const raw = coverageScore + brandBonus + orderBonus + anchorBonus + tightnessBonus;
  const fieldOffset = isCurrentName ? 0 : -60;
  const score = Math.min(355, Math.max(240, Math.round(235 + raw))) + fieldOffset;

  const matchedChars = Array.from(new Set(queryCompact.split(''))).filter(
    (ch) => (tFreq.get(ch) ?? 0) > 0
  );

  return {
    score,
    coverage,
    matchedCount,
    totalQueryChars: qLen,
    allInFirstWord,
    isOrderedSubsequence: orderedInFull,
    matchedChars,
  };
}
