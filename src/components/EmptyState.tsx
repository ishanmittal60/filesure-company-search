import { SearchX, FilterX, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import type { FilterRelaxation, QueryIssue, SuggestionItem } from '../data/types';

interface EmptyStateProps {
  issue: QueryIssue;
  queryDisplay: string;
  originalLength: number;
  stateFilter: string;
  statusFilter: string;
  relaxation: FilterRelaxation | null;
  suggestions: SuggestionItem[];
  onApplySuggestion: (query: string) => void;
  onClearState: () => void;
  onClearStatus: () => void;
  onClearFilters: () => void;
  onClearAll: () => void;
}

export function EmptyState({
  issue,
  queryDisplay,
  originalLength,
  stateFilter,
  statusFilter,
  relaxation,
  suggestions,
  onApplySuggestion,
  onClearState,
  onClearStatus,
  onClearFilters,
  onClearAll,
}: EmptyStateProps) {
  const truncatedDisplay =
    queryDisplay.length > 60 ? `${queryDisplay.slice(0, 60)}…` : queryDisplay;

  // 1. Blocked strictly by active filters
  if (relaxation && relaxation.clearAllCount > 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-subtle text-ink-muted">
          <FilterX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-ink">
          No results match your current filters
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          {queryDisplay ? (
            <>
              We found <strong className="font-semibold text-ink tabular-nums">{relaxation.clearAllCount}</strong>{' '}
              matching {relaxation.clearAllCount === 1 ? 'company' : 'companies'} for{' '}
              <span className="font-medium text-ink">&ldquo;{truncatedDisplay}&rdquo;</span> outside your
              selected filters.
            </>
          ) : (
            <>
              No companies match the combination of{' '}
              <span className="font-medium text-ink">{stateFilter}</span> and{' '}
              <span className="font-medium text-ink">{statusFilter}</span>.
            </>
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {stateFilter && relaxation.clearStateCount > 0 && (
            <button
              type="button"
              onClick={onClearState}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Remove state filter ({relaxation.clearStateCount})
            </button>
          )}
          {statusFilter && relaxation.clearStatusCount > 0 && (
            <button
              type="button"
              onClick={onClearStatus}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-hover"
            >
              Remove status filter ({relaxation.clearStatusCount})
            </button>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface-hover px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear all filters
          </button>
        </div>
      </div>
    );
  }

  // 2. Invalid symbol-only or stopword-only input
  if (issue === 'invalid_symbols' || issue === 'stopword_only') {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-700">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-ink">
          {issue === 'invalid_symbols'
            ? 'Enter a valid company name or CIN'
            : 'Please add a more specific search term'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          {issue === 'invalid_symbols'
            ? 'Your query only contains symbols or punctuation. Try searching with letters (company name) or alphanumeric CIN characters.'
            : `Words like "${truncatedDisplay}" appear in most company names. Add a brand name, sector, or CIN to find specific entities.`}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s.query}
              type="button"
              onClick={() => onApplySuggestion(s.query)}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-hover px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
            >
              <span>{s.label}</span>
              <span className="text-ink-subtle">· {s.reason}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClearAll}
          className="mt-5 text-xs font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Browse all companies
        </button>
      </div>
    );
  }

  // 3. Very long query with no matches
  if (issue === 'too_long') {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-700">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-ink">
          No match found for this long input
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          You entered <span className="font-medium text-ink tabular-nums">{originalLength.toLocaleString('en-IN')}</span>{' '}
          characters. For best results, paste only the registered company name, previous name, or 21-character CIN.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Reset search
          </button>
          {suggestions.slice(0, 2).map((s) => (
            <button
              key={s.query}
              type="button"
              onClick={() => onApplySuggestion(s.query)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 text-sm font-medium text-ink-secondary hover:bg-surface-hover hover:text-ink"
            >
              Try {s.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 4. Default: no matching companies anywhere
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-subtle text-ink-muted">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-ink">
        No matching companies found
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
        We couldn&apos;t find any company matching{' '}
        <span className="font-medium text-ink">&ldquo;{truncatedDisplay}&rdquo;</span> by current name,
        previous name, or CIN. Check for spelling or try one of the suggestions below.
      </p>

      {suggestions.length > 0 && (
        <div className="mx-auto mt-6 max-w-xl">
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-ink-subtle">
            Suggested searches
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {suggestions.map((s) => (
              <button
                key={s.query}
                type="button"
                onClick={() => onApplySuggestion(s.query)}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-hover px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
              >
                <span className={s.label.startsWith('U') && s.label.length === 21 ? 'font-mono text-[11px]' : ''}>
                  {s.label}
                </span>
                <span className="text-ink-subtle">{s.reason}</span>
                <ArrowRight className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="mt-6 text-xs font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
      >
        Clear search and view all companies
      </button>
    </div>
  );
}
