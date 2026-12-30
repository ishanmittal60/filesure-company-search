export { FUSE_OPTIONS, MAX_FUZZY_SCORE, searchCompanies } from './ranker';
export {
  MAX_QUERY_LENGTH,
  analyzeQuery,
  canonicalizeLegalSuffix,
  extractCoreTokens,
  hasIndiaWord,
  normalizeText,
  toCompactKey,
  toPhoneticKey,
} from './normalize';
export { findClosestCins, matchCin } from './cin';
export { damerauLevenshtein, matchSingleToken } from './similarity';
export { isSubsequence, scoreCharacterMatch } from './characterMatch';
export { buildSuggestions } from './suggestions';
