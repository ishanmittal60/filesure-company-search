export type CompanyStatus = string;

export interface Company {
  company_number: string;
  name: string;
  old_name: string;
  state: string;
  incorporated: string;
  status: CompanyStatus;
  paid_up_capital_inr: number | null;
}

export interface CinBreakdown {
  raw: string;
  listingStatus: string;
  listingCode: string;
  industryCode: string;
  stateCode: string;
  incorporationYear: string;
  companyType: string;
  companyTypeCode: string;
  sequenceNumber: string;
  isValidFormat: boolean;
}

export interface IndexedCompany extends Company {
  rowId: string;
  cinUpper: string;
  lowerName: string;
  canonicalName: string;
  coreName: string;
  compactCoreName: string;
  compactCanonicalName: string;
  phoneticCoreName: string;
  nameTokens: string[];
  coreTokens: string[];
  hasIndiaInName: boolean;

  hasOldName: boolean;
  lowerOldName: string;
  canonicalOldName: string;
  coreOldName: string;
  compactCoreOldName: string;
  compactCanonicalOldName: string;
  phoneticCoreOldName: string;
  oldNameTokens: string[];
  oldCoreTokens: string[];
  hasIndiaInOldName: boolean;

  lowerState: string;
  stateWords: string[];
  incorporatedYear: string;
  incorporatedTs: number;
  cinBreakdown: CinBreakdown;

  // Disambiguation & cross-reference metadata precomputed across the full dataset
  exactNameGroupSize: number;
  coreNameGroupSize: number;
  exactOldNameMatchesCurrentCins: string[];
  normOldNameMatchesCurrentCins: string[];
  currentNameUsedAsOldByCins: string[];
}

export type MatchField = 'cin' | 'name' | 'old_name' | 'none';
export type MatchKind = 'exact' | 'prefix' | 'partial' | 'fuzzy' | 'browse';

export interface TypoCorrection {
  from: string;
  to: string;
}

export interface MatchMeta {
  primaryField: MatchField;
  matchKind: MatchKind;
  matchedTerms: string[];
  corrections: TypoCorrection[];
  alsoMatchedState: boolean;
  alsoMatchedYear: boolean;
  suffixMismatch?: boolean;
  matchedChars?: string[];
  cinRange?: [number, number];
}

export interface SearchResult {
  company: IndexedCompany;
  score: number;
  matchMeta: MatchMeta;
}

export type SortOption =
  | 'relevance'
  | 'name_asc'
  | 'incorporated_desc'
  | 'incorporated_asc'
  | 'capital_desc'
  | 'capital_asc';

export interface SearchFilters {
  state: string;
  status: string;
  sort: SortOption;
}

export type QueryIssue = 'none' | 'empty' | 'too_long' | 'invalid_symbols' | 'stopword_only';

export interface AnalyzedQuery {
  raw: string;
  trimmed: string;
  sanitized: string;
  originalLength: number;
  isEmpty: boolean;
  isTooLong: boolean;
  isInvalidSymbols: boolean;
  isStopwordOnly: boolean;
  isCinLike: boolean;
  compactUpper: string;
  canonical: string;
  core: string;
  compactCore: string;
  compactCanonical: string;
  phoneticCore: string;
  tokens: string[];
  coreTokens: string[];
  cinFragments: string[];
}

export interface FilterRelaxation {
  clearStateCount: number;
  clearStatusCount: number;
  clearAllCount: number;
}

export interface SuggestionItem {
  label: string;
  query: string;
  reason: string;
}

export interface SearchResponse {
  query: AnalyzedQuery;
  issue: QueryIssue;
  results: SearchResult[];
  totalBeforeFilters: number;
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  duplicateCoreGroupCount: number;
  previousNameMatchCount: number;
  relaxation: FilterRelaxation | null;
  suggestions: SuggestionItem[];
}

export interface CompanyDataset {
  companies: IndexedCompany[];
  byCin: Map<string, IndexedCompany>;
  byRowId: Map<string, IndexedCompany>;
  parseWarnings: string[];
  states: string[];
  statuses: string[];
  totalCount: number;
  withOldNameCount: number;
  duplicateNameRowCount: number;
  coreNameGroupCount: number;
  oldNameCollisionCount: number;
  brandVocab: string[];
  sectorVocab: string[];
  coreVocab: string[];
  stateTotals: Record<string, number>;
  statusTotals: Record<string, number>;
}
