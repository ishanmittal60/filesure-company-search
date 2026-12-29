import { useState } from 'react';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import type { SortOption } from '../data/types';

interface FilterBarProps {
  query: string;
  stateFilter: string;
  statusFilter: string;
  sort: SortOption;
  states: string[];
  statuses: string[];
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  resultCount: number;
  totalCount: number;
  duplicateCoreGroupCount: number;
  previousNameMatchCount: number;
  onStateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onClearQuery: () => void;
  onClearFilters: () => void;
  onClearAll: () => void;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'relevance', label: 'Best match' },
  { value: 'name_asc', label: 'Name (A–Z)' },
  { value: 'incorporated_desc', label: 'Newest incorporated' },
  { value: 'incorporated_asc', label: 'Oldest incorporated' },
  { value: 'capital_desc', label: 'Capital (high–low)' },
  { value: 'capital_asc', label: 'Capital (low–high)' },
];

export function FilterBar({
  query,
  stateFilter,
  statusFilter,
  sort,
  states,
  statuses,
  stateCounts,
  statusCounts,
  resultCount,
  totalCount,
  duplicateCoreGroupCount,
  previousNameMatchCount,
  onStateChange,
  onStatusChange,
  onSortChange,
  onClearQuery,
  onClearFilters,
  onClearAll,
}: FilterBarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount = (stateFilter ? 1 : 0) + (statusFilter ? 1 : 0);
  const hasAnyActive = activeFilterCount > 0 || query.trim().length > 0;

  return (
    <div className="border-b border-line bg-surface">
      {/* Unified ledger control bar */}
      <div className="flex flex-col gap-2.5 px-4 py-2.5 sm:px-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-line-strong bg-surface px-2.5 text-[12px] font-medium text-ink transition-colors hover:bg-surface-hover md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-[11px] font-semibold text-accent tabular-nums">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <div className="relative hidden md:block">
            <label htmlFor="filter-state-desktop" className="sr-only">
              Filter by state
            </label>
            <select
              id="filter-state-desktop"
              value={stateFilter}
              onChange={(e) => onStateChange(e.target.value)}
              className={`h-8 appearance-none rounded-[3px] border pl-2.5 pr-7 text-[12px] font-medium transition-colors focus:border-accent focus:outline-none ${
                stateFilter
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-line bg-surface-hover text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              <option value="">All states</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st} ({stateCounts[st] ?? 0})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
          </div>

          <div className="relative hidden md:block">
            <label htmlFor="filter-status-desktop" className="sr-only">
              Filter by company status
            </label>
            <select
              id="filter-status-desktop"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className={`h-8 appearance-none rounded-[3px] border pl-2.5 pr-7 text-[12px] font-medium transition-colors focus:border-accent focus:outline-none ${
                statusFilter
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-line bg-surface-hover text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              <option value="">All statuses</option>
              {statuses.map((su) => (
                <option key={su} value={su}>
                  {su} ({statusCounts[su] ?? 0})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="hidden h-8 items-center gap-1 px-2 text-[12px] font-medium text-ink-muted transition-colors hover:text-ink md:inline-flex"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear all filters
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 md:justify-end">
          <p className="text-[12px] text-ink-muted tabular-nums" aria-live="polite">
            <span className="font-semibold text-ink">{resultCount.toLocaleString('en-IN')}</span>{' '}
            {resultCount === 1 ? 'record' : 'records'}
            {hasAnyActive && (
              <span className="text-ink-subtle"> / {totalCount.toLocaleString('en-IN')}</span>
            )}
          </p>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.05em] text-ink-subtle sm:inline">
              Sort
            </span>
            <div className="relative">
              <label htmlFor="sort-select" className="sr-only">
                Sort results
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="h-8 appearance-none rounded-[3px] border border-line bg-surface-hover pl-2.5 pr-7 text-[12px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink focus:border-accent focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible mobile filter row */}
      {mobileFiltersOpen && (
        <div className="grid grid-cols-1 gap-2.5 border-t border-line bg-surface-hover px-4 py-3 sm:grid-cols-2 md:hidden">
          <div>
            <label htmlFor="filter-state-mobile" className="mb-1 block text-[11px] font-medium text-ink-muted">
              Registered State
            </label>
            <div className="relative">
              <select
                id="filter-state-mobile"
                value={stateFilter}
                onChange={(e) => onStateChange(e.target.value)}
                className="h-9 w-full appearance-none rounded-[3px] border border-line-strong bg-surface pl-2.5 pr-8 text-[13px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="">All states</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st} ({stateCounts[st] ?? 0})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-status-mobile" className="mb-1 block text-[11px] font-medium text-ink-muted">
              Company Status
            </label>
            <div className="relative">
              <select
                id="filter-status-mobile"
                value={statusFilter}
                onChange={(e) => onStatusChange(e.target.value)}
                className="h-9 w-full appearance-none rounded-[3px] border border-line-strong bg-surface pl-2.5 pr-8 text-[13px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="">All statuses</option>
                {statuses.map((su) => (
                  <option key={su} value={su}>
                    {su} ({statusCounts[su] ?? 0})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
            </div>
          </div>

          {activeFilterCount > 0 && (
            <div className="flex justify-end sm:col-span-2">
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:underline"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Flat inline active-filter & disambiguation strip */}
      {(hasAnyActive || (query.trim().length > 0 && resultCount > 0 && (duplicateCoreGroupCount > 0 || previousNameMatchCount > 0))) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-hover/70 px-4 py-1.5 text-[11.5px]">
          <div className="flex flex-wrap items-center gap-2">
            {query.trim().length > 0 && (
              <span className="inline-flex max-w-full items-center gap-1 rounded-[2px] border border-line bg-surface px-1.5 py-0.5 text-ink-secondary">
                <span className="font-mono text-[10px] uppercase text-ink-subtle">Q</span>
                <span className="max-w-[180px] truncate font-medium text-ink">{query.trim()}</span>
                <button
                  type="button"
                  onClick={onClearQuery}
                  aria-label="Remove search query"
                  className="text-ink-subtle hover:text-ink"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            )}

            {stateFilter && (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-accent-border bg-accent-soft px-1.5 py-0.5 text-accent">
                <span className="font-mono text-[10px] uppercase text-accent/70">State</span>
                <span className="font-medium">{stateFilter}</span>
                <button
                  type="button"
                  onClick={() => onStateChange('')}
                  aria-label={`Remove state filter ${stateFilter}`}
                  className="text-accent/70 hover:text-accent"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            )}

            {statusFilter && (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-accent-border bg-accent-soft px-1.5 py-0.5 text-accent">
                <span className="font-mono text-[10px] uppercase text-accent/70">Status</span>
                <span className="font-medium">{statusFilter}</span>
                <button
                  type="button"
                  onClick={() => onStatusChange('')}
                  aria-label={`Remove status filter ${statusFilter}`}
                  className="text-accent/70 hover:text-accent"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            )}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={query.trim().length > 0 ? onClearAll : onClearFilters}
                className="font-medium text-accent underline-offset-2 hover:underline"
              >
                {query.trim().length > 0 ? 'Clear search & filters' : 'Clear all filters'}
              </button>
            )}
          </div>

          {query.trim().length > 0 && resultCount > 0 && (duplicateCoreGroupCount > 0 || previousNameMatchCount > 0) && (
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
              {duplicateCoreGroupCount > 0 && (
                <span>Verify CIN, state &amp; date to disambiguate similar names.</span>
              )}
              {previousNameMatchCount > 0 && (
                <span className="font-medium text-amber-900 tabular-nums">
                  {previousNameMatchCount} former-name {previousNameMatchCount === 1 ? 'match' : 'matches'}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
