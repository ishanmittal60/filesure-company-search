import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import type { SearchResult } from '../data/types';
import { formatDateDisplay, formatInrCompact, formatInrExact, safeText } from '../utils/format';
import { highlightCin, highlightTerms } from '../utils/highlight';
import { HighlightText } from './HighlightText';
import { StatusBadge } from './StatusBadge';
import { MatchBadge } from './MatchBadge';
import { CopyCinButton } from './CopyCinButton';

interface ResultsListProps {
  results: SearchResult[];
  page: number;
  pageSize: number;
  hasActiveQuery: boolean;
  selectedCin: string;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
  onSelectCompany: (rowId: string) => void;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50];

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

/**
 * Computes safe display strings and highlight segments once per row so the
 * desktop table and mobile ledger stay in sync without duplicating logic.
 */
function prepareRowDisplay(item: SearchResult, hasActiveQuery: boolean) {
  const { company, matchMeta } = item;
  const displayName = safeText(company.name, 'Unnamed company');
  const displayOldName = company.hasOldName ? safeText(company.old_name, '') : '';
  const displayCin = safeText(company.company_number, '—');
  const displayState = safeText(company.state, '—');
  const displayStatus = safeText(company.status, 'Unknown');
  const displayDate = formatDateDisplay(company.incorporated);
  const hasCapital =
    typeof company.paid_up_capital_inr === 'number' &&
    Number.isFinite(company.paid_up_capital_inr) &&
    company.paid_up_capital_inr >= 0;

  const nameSegments =
    hasActiveQuery && matchMeta.primaryField === 'name'
      ? highlightTerms(displayName, matchMeta.matchedTerms)
      : [{ text: displayName, highlighted: false }];

  const oldNameSegments =
    displayOldName && hasActiveQuery && matchMeta.primaryField === 'old_name'
      ? highlightTerms(displayOldName, matchMeta.matchedTerms)
      : [{ text: displayOldName, highlighted: false }];

  const cinSegments =
    hasActiveQuery && matchMeta.primaryField === 'cin'
      ? highlightCin(displayCin, matchMeta.cinRange)
      : [{ text: displayCin, highlighted: false }];

  return {
    displayName,
    displayOldName,
    displayCin,
    displayState,
    displayStatus,
    displayDate,
    hasCapital,
    nameSegments,
    oldNameSegments,
    cinSegments,
  };
}

export function ResultsList({
  results,
  page,
  pageSize,
  hasActiveQuery,
  selectedCin,
  onPageChange,
  onPageSizeChange,
  onSelectCompany,
}: ResultsListProps) {
  const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(results.length, startIdx + pageSize);
  const pageItems = results.slice(startIdx, endIdx);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  return (
    <div>
      {/* Desktop High-Density Ledger Table (lg+) */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface-hover text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-subtle">
              <th scope="col" className="py-2.5 pl-4 pr-3">
                Registered Name
              </th>
              <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                CIN
              </th>
              <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                Status
              </th>
              <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                State
              </th>
              <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                Incorporated
              </th>
              <th scope="col" className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                Paid-up Capital
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pageItems.map((item) => {
              const { company, matchMeta } = item;
              const isSelected = company.rowId === selectedCin;
              const row = prepareRowDisplay(item, hasActiveQuery);
              const showMetaLine =
                hasActiveQuery ||
                company.coreNameGroupSize > 1 ||
                company.currentNameUsedAsOldByCins.length > 0;

              return (
                <tr
                  key={company.rowId}
                  onClick={() => onSelectCompany(company.rowId)}
                  className={`group cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-accent-soft/60 shadow-[inset_3px_0_0_var(--color-accent)]'
                      : 'hover:bg-surface-hover'
                  }`}
                >
                  <td className="max-w-[440px] py-3 pl-4 pr-3 align-top">
                    <div className="flex items-baseline gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCompany(company.rowId);
                        }}
                        className="text-left text-[13.5px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors hover:text-accent focus-visible:rounded-[2px] focus-visible:outline-accent group-hover:text-accent"
                      >
                        <HighlightText segments={row.nameSegments} />
                      </button>
                    </div>

                    {row.displayOldName && (
                      <div className="mt-0.5 truncate text-[12px] text-ink-muted">
                        <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-ink-subtle">
                          fka
                        </span>{' '}
                        <HighlightText segments={row.oldNameSegments} />
                      </div>
                    )}

                    {showMetaLine && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px]">
                        {hasActiveQuery && <MatchBadge meta={matchMeta} />}
                        {matchMeta.alsoMatchedState && (
                          <span className="font-mono uppercase tracking-[0.03em] text-accent">
                            +State
                          </span>
                        )}
                        {matchMeta.alsoMatchedYear && (
                          <span className="font-mono uppercase tracking-[0.03em] text-accent">
                            +Year
                          </span>
                        )}
                        {company.coreNameGroupSize > 1 && (
                          <span
                            className="text-ink-subtle tabular-nums"
                            title={
                              company.exactNameGroupSize > 1
                                ? `${company.exactNameGroupSize} records share this exact name (${company.coreNameGroupSize} share core name)`
                                : `${company.coreNameGroupSize} records share this core name`
                            }
                          >
                            {company.exactNameGroupSize > 1
                              ? `${company.exactNameGroupSize} identical`
                              : `${company.coreNameGroupSize} similar`}
                          </span>
                        )}
                        {company.currentNameUsedAsOldByCins.length > 0 && (
                          <span
                            className="text-accent"
                            title={`${company.currentNameUsedAsOldByCins.length} other ${
                              company.currentNameUsedAsOldByCins.length === 1 ? 'entity' : 'entities'
                            } previously used a similar name`}
                          >
                            Also prior name
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <span className="font-mono text-[12px] tracking-[-0.01em] text-ink-secondary">
                        <HighlightText segments={row.cinSegments} />
                      </span>
                      <CopyCinButton cin={row.displayCin} />
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <div className="pt-0.5">
                      <StatusBadge status={row.displayStatus} />
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top text-[12.5px] whitespace-nowrap">
                    <span
                      className={
                        matchMeta.alsoMatchedState
                          ? 'bg-accent-soft px-1 py-0.5 font-medium text-accent'
                          : 'text-ink-secondary'
                      }
                    >
                      {row.displayState}
                    </span>
                  </td>

                  <td className="px-3 py-3 align-top text-[12.5px] tabular-nums whitespace-nowrap">
                    <span
                      className={
                        matchMeta.alsoMatchedYear
                          ? 'bg-accent-soft px-1 py-0.5 font-medium text-accent'
                          : 'text-ink-secondary'
                      }
                    >
                      {row.displayDate}
                    </span>
                  </td>

                  <td
                    className="py-3 pl-3 pr-4 text-right align-top whitespace-nowrap"
                    title={
                      row.hasCapital
                        ? `Exact paid-up capital: ${formatInrExact(company.paid_up_capital_inr)}`
                        : 'Not available'
                    }
                  >
                    <span className="font-mono text-[12.5px] font-medium text-ink tabular-nums">
                      {formatInrCompact(company.paid_up_capital_inr)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tablet & Mobile Flush Ledger Items (< lg) */}
      <div className="divide-y divide-line lg:hidden">
        {pageItems.map((item) => {
          const { company, matchMeta } = item;
          const isSelected = company.rowId === selectedCin;
          const row = prepareRowDisplay(item, hasActiveQuery);

          return (
            <article
              key={company.rowId}
              aria-label={`${row.displayName} (${row.displayCin})`}
              className={`px-4 py-3.5 transition-colors ${
                isSelected ? 'bg-accent-soft/50' : 'hover:bg-surface-hover'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3>
                    <button
                      type="button"
                      onClick={() => onSelectCompany(company.rowId)}
                      className="text-left text-[14.5px] font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors hover:text-accent focus-visible:rounded-[2px] focus-visible:outline-accent"
                    >
                      <HighlightText segments={row.nameSegments} />
                    </button>
                  </h3>

                  {row.displayOldName && (
                    <p className="mt-0.5 break-words text-[12px] text-ink-muted">
                      <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-ink-subtle">
                        fka
                      </span>{' '}
                      <HighlightText segments={row.oldNameSegments} />
                    </p>
                  )}

                  <div className="mt-1.5 flex items-center gap-1">
                    <span className="font-mono text-[11.5px] tracking-[-0.01em] text-ink-secondary">
                      <HighlightText segments={row.cinSegments} />
                    </span>
                    <CopyCinButton cin={row.displayCin} />
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div
                    className="font-mono text-[12.5px] font-medium text-ink tabular-nums"
                    title={formatInrExact(company.paid_up_capital_inr)}
                  >
                    {formatInrCompact(company.paid_up_capital_inr)}
                  </div>
                  <div className="mt-1 flex justify-end">
                    <StatusBadge status={row.displayStatus} compact />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11.5px] text-ink-muted">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-medium text-ink-secondary">{row.displayState}</span>
                  <span className="text-line-strong" aria-hidden="true">·</span>
                  <span className="tabular-nums">{row.displayDate}</span>
                  {company.coreNameGroupSize > 1 && (
                    <>
                      <span className="text-line-strong" aria-hidden="true">·</span>
                      <span className="text-ink-subtle tabular-nums">
                        {company.exactNameGroupSize > 1
                          ? `${company.exactNameGroupSize} identical`
                          : `${company.coreNameGroupSize} similar`}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCompany(company.rowId)}
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-accent hover:underline"
                >
                  <span>Profile</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {(hasActiveQuery || company.currentNameUsedAsOldByCins.length > 0) && (
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {hasActiveQuery && <MatchBadge meta={matchMeta} />}
                  {company.currentNameUsedAsOldByCins.length > 0 && (
                    <span className="text-[10.5px] text-accent">Also prior name</span>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Unified Ledger Pagination Footer */}
      <nav
        aria-label="Results pagination"
        className="flex flex-col items-center justify-between gap-3 border-t border-line bg-surface-hover px-4 py-2.5 sm:flex-row"
      >
        <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] text-ink-muted sm:justify-start">
          <p className="tabular-nums">
            <span className="font-semibold text-ink">{startIdx + 1}–{endIdx}</span> of{' '}
            <span className="font-semibold text-ink">{results.length.toLocaleString('en-IN')}</span>{' '}
            {results.length === 1 ? 'record' : 'records'}
          </p>

          <label className="inline-flex items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-ink-subtle">
              Rows
            </span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Results per page"
              className="h-7 rounded-[3px] border border-line bg-surface px-1.5 font-mono text-[11px] font-medium text-ink focus:border-accent focus:outline-none"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Previous page"
              className="inline-flex h-7 items-center gap-0.5 rounded-[3px] border border-line bg-surface px-2 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <div className="hidden items-center gap-0.5 sm:flex">
              {pageNumbers.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span key={`e-${idx}`} className="px-1 text-xs text-ink-subtle" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onPageChange(item)}
                    aria-current={item === safePage ? 'page' : undefined}
                    className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-[3px] border px-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                      item === safePage
                        ? 'border-ink bg-ink text-white'
                        : 'border-transparent text-ink-secondary hover:border-line hover:bg-surface hover:text-ink'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            <span className="px-2 font-mono text-[11px] font-medium text-ink-secondary tabular-nums sm:hidden">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Next page"
              className="inline-flex h-7 items-center gap-0.5 rounded-[3px] border border-line bg-surface px-2 text-[11.5px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </nav>
    </div>
  );
}
