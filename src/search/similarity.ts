/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Treats adjacent character transpositions (e.g. "manhtan" <-> "manthan") as edit distance 1.
 */
export function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () => new Array<number>(lenB + 1).fill(0));

  for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
  for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[lenA][lenB];
}

export function maxEditsForLength(len: number): number {
  if (len <= 2) return 0;
  if (len <= 5) return 1;
  if (len <= 11) return 2;
  return 3;
}

export interface TokenMatchResult {
  matched: boolean;
  kind: 'exact' | 'prefix' | 'fuzzy' | 'none';
  distance: number;
  similarity: number;
}

const NO_MATCH: TokenMatchResult = { matched: false, kind: 'none', distance: Infinity, similarity: 0 };

export function matchSingleToken(queryTok: string, targetTok: string): TokenMatchResult {
  if (!queryTok || !targetTok) return NO_MATCH;

  if (queryTok === targetTok) {
    return { matched: true, kind: 'exact', distance: 0, similarity: 1 };
  }

  // Prefix match (only if at least 2 chars, or exact 1-char first letter handled delicately)
  if (queryTok.length >= 2 && targetTok.startsWith(queryTok)) {
    return {
      matched: true,
      kind: 'prefix',
      distance: 0,
      similarity: queryTok.length / targetTok.length,
    };
  }

  // Never fuzzily match pure numbers or very short tokens (<= 2 chars)
  if (queryTok.length <= 2 || /^\d+$/.test(queryTok)) {
    return NO_MATCH;
  }

  // Quick length-difference bound before DP
  const maxEdits = maxEditsForLength(Math.max(queryTok.length, targetTok.length));
  if (Math.abs(queryTok.length - targetTok.length) > maxEdits) {
    return NO_MATCH;
  }

  const distance = damerauLevenshtein(queryTok, targetTok);
  const maxLen = Math.max(queryTok.length, targetTok.length);
  const similarity = 1 - distance / maxLen;

  if (distance <= maxEdits && similarity >= 0.65) {
    return { matched: true, kind: 'fuzzy', distance, similarity };
  }

  return NO_MATCH;
}
