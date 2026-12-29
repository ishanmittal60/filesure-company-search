import Papa from 'papaparse';
import rawCsv from '../../companies.csv?raw';
import { decodeCin, isValidCalendarDate } from '../utils/format';
import {
  canonicalizeLegalSuffix,
  extractCoreTokens,
  hasIndiaWord,
  normalizeText,
  toCompactCanonical,
  toCompactKey,
  toPhoneticKey,
} from '../search/normalize';
import type { CompanyDataset, IndexedCompany } from './types';

interface RawCsvRow {
  company_number?: string;
  name?: string;
  old_name?: string;
  state?: string;
  incorporated?: string;
  status?: string;
  paid_up_capital_inr?: string;
}

export function parseCompaniesCsv(csvText: string): CompanyDataset {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  if (!cleaned.trim()) {
    throw new Error('CSV file is empty.');
  }

  const parsed = Papa.parse<RawCsvRow>(cleaned, {
    header: true,
    skipEmptyLines: 'greedy',
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    throw new Error(`Unable to parse companies CSV: ${parsed.errors[0]?.message ?? 'unknown error'}`);
  }

  const parseWarnings: string[] = [];
  const brokenRows = new Set<number>();
  for (const err of parsed.errors) {
    const rowLabel = typeof err.row === 'number' ? `row ${err.row + 2}` : 'CSV';
    parseWarnings.push(`${rowLabel}: ${err.message}`);
    if (typeof err.row === 'number' && (err.type === 'Quotes' || err.type === 'FieldMismatch')) {
      brokenRows.add(err.row);
    }
  }

  const companies: IndexedCompany[] = [];
  const byCin = new Map<string, IndexedCompany>();
  const byRowId = new Map<string, IndexedCompany>();

  const exactNameMap = new Map<string, string[]>();
  const coreNameMap = new Map<string, string[]>();
  const exactCurrentByLower = new Map<string, string[]>();
  const normCurrentByCore = new Map<string, string[]>();
  const oldByCore = new Map<string, string[]>();

  const stateTotals: Record<string, number> = {};
  const statusTotals: Record<string, number> = {};
  const brandSet = new Set<string>();
  const sectorSet = new Set<string>();
  const coreSet = new Set<string>();

  for (let rowIdx = 0; rowIdx < parsed.data.length; rowIdx += 1) {
    if (brokenRows.has(rowIdx)) continue;

    const row = parsed.data[rowIdx];
    const companyNumber = (row.company_number ?? '').trim();
    const name = (row.name ?? '').trim();
    if (!companyNumber || !name) continue;

    const oldName = (row.old_name ?? '').trim();
    const state = (row.state ?? '').trim() || 'Unknown';
    const incorporated = (row.incorporated ?? '').trim();
    const status = (row.status ?? '').trim() || 'Unknown';
    const rawCap = (row.paid_up_capital_inr ?? '').replace(/,/g, '').trim();
    const parsedCap = /^\d+(\.\d+)?$/.test(rawCap) ? Number(rawCap) : NaN;
    const paidUpCapital = Number.isFinite(parsedCap) && parsedCap >= 0 ? Math.round(parsedCap) : null;

    const cinUpper = companyNumber.toUpperCase();
    const rowId = `${cinUpper}#${rowIdx}`;
    const normName = normalizeText(name);
    const canonicalName = canonicalizeLegalSuffix(normName);
    const coreTokens = extractCoreTokens(normName, false);
    const coreName = coreTokens.join(' ');
    const nameTokens = canonicalName ? canonicalName.split(' ').filter(Boolean) : [];

    const hasOldName = oldName.length > 0;
    const normOld = hasOldName ? normalizeText(oldName) : '';
    const canonicalOldName = hasOldName ? canonicalizeLegalSuffix(normOld) : '';
    const oldCoreTokens = hasOldName ? extractCoreTokens(normOld, false) : [];
    const coreOldName = oldCoreTokens.join(' ');
    const oldNameTokens = canonicalOldName ? canonicalOldName.split(' ').filter(Boolean) : [];

    const hasValidDate = isValidCalendarDate(incorporated);
    const incorporatedTs = hasValidDate ? Date.parse(`${incorporated}T00:00:00Z`) : 0;
    const incorporatedYear = hasValidDate ? incorporated.slice(0, 4) : '';
    const lowerState = state.toLowerCase();

    const indexed: IndexedCompany = {
      rowId,
      company_number: companyNumber,
      name,
      old_name: oldName,
      state,
      incorporated,
      status,
      paid_up_capital_inr: paidUpCapital,

      cinUpper,
      lowerName: name.toLowerCase(),
      canonicalName,
      coreName,
      compactCoreName: toCompactKey(coreName),
      compactCanonicalName: toCompactCanonical(canonicalName),
      phoneticCoreName: toPhoneticKey(coreName),
      nameTokens,
      coreTokens,
      hasIndiaInName: hasIndiaWord(name),

      hasOldName,
      lowerOldName: oldName.toLowerCase(),
      canonicalOldName,
      coreOldName,
      compactCoreOldName: toCompactKey(coreOldName),
      compactCanonicalOldName: toCompactCanonical(canonicalOldName),
      phoneticCoreOldName: toPhoneticKey(coreOldName),
      oldNameTokens,
      oldCoreTokens,
      hasIndiaInOldName: hasOldName ? hasIndiaWord(oldName) : false,

      lowerState,
      stateWords: lowerState.split(' ').filter(Boolean),
      incorporatedYear,
      incorporatedTs: Number.isFinite(incorporatedTs) ? incorporatedTs : 0,
      cinBreakdown: decodeCin(companyNumber),

      exactNameGroupSize: 1,
      coreNameGroupSize: 1,
      exactOldNameMatchesCurrentCins: [],
      normOldNameMatchesCurrentCins: [],
      currentNameUsedAsOldByCins: [],
    };

    companies.push(indexed);
    if (!byCin.has(cinUpper)) {
      byCin.set(cinUpper, indexed);
    }
    byRowId.set(rowId, indexed);

    stateTotals[state] = (stateTotals[state] ?? 0) + 1;
    statusTotals[status] = (statusTotals[status] ?? 0) + 1;

    if (coreTokens[0]) brandSet.add(coreTokens[0]);
    if (coreTokens[1]) sectorSet.add(coreTokens[1]);
    if (coreName) coreSet.add(coreName);
    if (oldCoreTokens[0]) brandSet.add(oldCoreTokens[0]);
    if (oldCoreTokens[1]) sectorSet.add(oldCoreTokens[1]);
    if (coreOldName) coreSet.add(coreOldName);

    const exactKey = indexed.lowerName;
    if (!exactNameMap.has(exactKey)) exactNameMap.set(exactKey, []);
    exactNameMap.get(exactKey)!.push(cinUpper);

    if (coreName) {
      if (!coreNameMap.has(coreName)) coreNameMap.set(coreName, []);
      coreNameMap.get(coreName)!.push(cinUpper);

      if (!normCurrentByCore.has(coreName)) normCurrentByCore.set(coreName, []);
      normCurrentByCore.get(coreName)!.push(cinUpper);
    }

    if (!exactCurrentByLower.has(exactKey)) exactCurrentByLower.set(exactKey, []);
    exactCurrentByLower.get(exactKey)!.push(cinUpper);

    if (hasOldName && coreOldName) {
      if (!oldByCore.has(coreOldName)) oldByCore.set(coreOldName, []);
      oldByCore.get(coreOldName)!.push(cinUpper);
    }
  }

  let duplicateNameRowCount = 0;
  let oldNameCollisionCount = 0;
  let withOldNameCount = 0;

  for (const company of companies) {
    const exactGroup = exactNameMap.get(company.lowerName) ?? [];
    company.exactNameGroupSize = exactGroup.length;
    if (exactGroup.length > 1) duplicateNameRowCount += 1;

    const coreGroup = coreNameMap.get(company.coreName) ?? [];
    company.coreNameGroupSize = coreGroup.length;

    if (company.hasOldName) {
      withOldNameCount += 1;
      const exactMatches = (exactCurrentByLower.get(company.lowerOldName) ?? []).filter(
        (cin) => cin !== company.cinUpper
      );
      const normMatches = (normCurrentByCore.get(company.coreOldName) ?? []).filter(
        (cin) => cin !== company.cinUpper
      );
      company.exactOldNameMatchesCurrentCins = exactMatches;
      company.normOldNameMatchesCurrentCins = normMatches;
      if (normMatches.length > 0) oldNameCollisionCount += 1;
    }

    const usedAsOldBy = (oldByCore.get(company.coreName) ?? []).filter(
      (cin) => cin !== company.cinUpper
    );
    company.currentNameUsedAsOldByCins = usedAsOldBy;
  }

  const states = Object.keys(stateTotals).sort((a, b) => a.localeCompare(b));
  const statuses = Object.keys(statusTotals).sort((a, b) => {
    if (a === 'Active') return -1;
    if (b === 'Active') return 1;
    return a.localeCompare(b);
  });

  const coreNameGroupCount = Array.from(coreNameMap.values()).filter((g) => g.length > 1).length;

  return {
    companies,
    byCin,
    byRowId,
    parseWarnings,
    states,
    statuses,
    totalCount: companies.length,
    withOldNameCount,
    duplicateNameRowCount,
    coreNameGroupCount,
    oldNameCollisionCount,
    brandVocab: Array.from(brandSet).sort(),
    sectorVocab: Array.from(sectorSet).sort(),
    coreVocab: Array.from(coreSet).sort(),
    stateTotals,
    statusTotals,
  };
}

let cachedDataset: CompanyDataset | null = null;

export function getCompanyDataset(): CompanyDataset {
  if (!cachedDataset) {
    cachedDataset = parseCompaniesCsv(rawCsv);
  }
  return cachedDataset;
}
