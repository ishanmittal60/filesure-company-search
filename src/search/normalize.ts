import type { AnalyzedQuery } from '../data/types';
import { damerauLevenshtein } from './similarity';

export const MAX_QUERY_LENGTH = 120;

const LEGAL_STOPWORDS = new Set([
  'private',
  'pvt',
  'limited',
  'ltd',
  'india',
  'ind',
  'co',
  'company',
]);

// Longer legal/geographic boilerplate words safe for 1-edit typo stripping in core queries
const FUZZY_LEGAL_TERMS = ['limited', 'private', 'company', 'india'];
const SHORT_LEGAL_TYPOS = new Set(['ldt', 'lt', 'ptv', 'prv', 'pvet', 'pvt', 'ltd', 'inda', 'indai']);

/** Lowercase, remove punctuation/symbols/emojis into spaces, and collapse whitespace. */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Canonicalizes legal suffixes so "Pvt Ltd", "Private Limited", "Ltd", "Limited" align. */
export function canonicalizeLegalSuffix(normalized: string): string {
  if (!normalized) return '';
  return normalized
    .replace(/\bprivate\s+limited\b/g, 'pvt ltd')
    .replace(/\bprivate\b/g, 'pvt')
    .replace(/\blimited\b/g, 'ltd')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Returns true if token is an exact legal stopword or a clear typo of one (e.g. "limted", "ldt", "inda"). */
export function isLegalStopwordToken(token: string, allowTypos = false): boolean {
  if (LEGAL_STOPWORDS.has(token)) return true;
  if (!allowTypos) return false;
  if (SHORT_LEGAL_TYPOS.has(token)) return true;
  if (token.length >= 4) {
    for (const term of FUZZY_LEGAL_TERMS) {
      if (Math.abs(token.length - term.length) <= 1 && damerauLevenshtein(token, term) <= 1) {
        return true;
      }
    }
  }
  return false;
}

/** Extracts meaningful tokens excluding boilerplate legal suffixes and "India". */
export function extractCoreTokens(normalized: string, allowSuffixTypos = false): string[] {
  if (!normalized) return [];
  const all = normalized.split(' ').filter((tok) => tok.length > 0);
  if (!allowSuffixTypos) {
    return all.filter((tok) => !isLegalStopwordToken(tok, false));
  }
  // Only apply fuzzy suffix stripping to trailing tokens or when at least 1 real token remains,
  // preventing a real brand name from ever being stripped away accidentally.
  const filtered = all.filter((tok, idx) => {
    if (isLegalStopwordToken(tok, false)) return false;
    // Allow typo-suffix stripping for trailing/secondary tokens when query has >= 2 tokens
    if (all.length >= 2 && idx >= 1 && isLegalStopwordToken(tok, true)) return false;
    return true;
  });
  return filtered;
}

export function toCompactKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Space-free canonical key so "BluepeakChemicalsPrivateLimited" == "Bluepeak Chemicals Pvt Ltd". */
export function toCompactCanonical(text: string): string {
  return toCompactKey(text)
    .replace(/privatelimited$/g, 'pvtltd')
    .replace(/private$/g, 'pvt')
    .replace(/limited$/g, 'ltd');
}

/**
 * Conservative phonetic normalization for common English/Indian spelling variations:
 * - "ph" -> "f" (e.g. "Zephyrus" <-> "Zefirus")
 * - "ck" -> "k"
 * - "c" before a/o/u/consonant -> "k" (e.g. "Falconry" <-> "Falkonry")
 * - "y" -> "i"
 * - Collapse repeated consecutive letters (e.g. "Bluepeakk" / "Bluepeakkk" -> "bluepeak")
 */
export function toPhoneticKey(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/c(?=[aouklrntbdgmpsvwz\s]|$)/g, 'k')
    .replace(/y/g, 'i')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isCinLikeQuery(compactUpper: string, tokens: string[]): boolean {
  if (!compactUpper) return false;
  if (tokens.length === 1 && /^[A-Z0-9]+$/.test(compactUpper)) {
    const digitCount = (compactUpper.match(/\d/g) ?? []).length;
    if (digitCount >= 4 && compactUpper.length >= 4) return true;
    if (/^[LU]\d{2,5}[A-Z]{0,2}\d{0,4}/.test(compactUpper)) return true;
    if (/^[A-Z]{2}\d{2,4}$/.test(compactUpper)) return true;
  }
  return false;
}

function isYearToken(tok: string): boolean {
  return /^(19|20)\d{2}$/.test(tok);
}

export function analyzeQuery(raw: string): AnalyzedQuery {
  const collapsedRaw = raw.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  const originalLength = collapsedRaw.length;
  const isTooLong = originalLength > MAX_QUERY_LENGTH;
  const sanitized = isTooLong ? collapsedRaw.slice(0, MAX_QUERY_LENGTH).trim() : collapsedRaw;

  const isEmpty = sanitized.length === 0;
  const normalized = normalizeText(sanitized);
  const isInvalidSymbols = !isEmpty && normalized.length === 0;

  const canonical = canonicalizeLegalSuffix(normalized);
  const tokens = canonical ? canonical.split(' ').filter(Boolean) : [];
  const coreTokens = extractCoreTokens(normalized, true);
  const core = coreTokens.join(' ');
  const isStopwordOnly = !isEmpty && !isInvalidSymbols && tokens.length > 0 && coreTokens.length === 0;

  const compactUpper = sanitized.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const isCinLike = isCinLikeQuery(compactUpper, tokens);

  // Extract standalone CIN fragments inside mixed queries like "Manthan 100685"
  const cinFragments =
    !isCinLike && tokens.length > 1
      ? tokens
          .map((t) => t.toUpperCase())
          .filter((t) => {
            if (isYearToken(t)) return false;
            const digits = (t.match(/\d/g) ?? []).length;
            return digits >= 4 && /^[A-Z0-9]+$/.test(t);
          })
      : [];

  return {
    raw,
    trimmed: collapsedRaw,
    sanitized,
    originalLength,
    isEmpty,
    isTooLong,
    isInvalidSymbols,
    isStopwordOnly,
    isCinLike,
    compactUpper,
    canonical,
    core,
    compactCore: toCompactKey(core),
    compactCanonical: toCompactCanonical(canonical),
    phoneticCore: toPhoneticKey(core),
    tokens,
    coreTokens,
    cinFragments,
  };
}

export function hasIndiaWord(rawName: string): boolean {
  return /\bindia\b/i.test(rawName);
}

export function hasPrivateWord(rawName: string): boolean {
  return /\b(private|pvt\.?)\b/i.test(rawName);
}

export function hasLimitedWord(rawName: string): boolean {
  return /\b(limited|ltd\.?)\b/i.test(rawName);
}
