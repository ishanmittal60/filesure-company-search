import { useEffect, useRef } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';
import { MAX_QUERY_LENGTH } from '../search/normalize';

const EXAMPLE_QUERIES = [
  { label: 'Manthan Logistics', query: 'Manthan Logistics', mono: false },
  { label: 'Everline Foods Pvt Ltd', query: 'Everline Foods Pvt Ltd', mono: false },
  { label: 'Udayan Healthcare Limited', query: 'Udayan Healthcare Limited', mono: false },
  { label: 'Bluepeakk', query: 'Bluepeakk', mono: false },
  { label: 'U16488TG1997PTC100685', query: 'U16488TG1997PTC100685', mono: true },
];

interface HeroSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  isTooLong: boolean;
  originalLength: number;
  totalCount: number;
  withOldNameCount: number;
  stateCount: number;
}

export function HeroSearch({
  query,
  onQueryChange,
  isTooLong,
  originalLength,
  totalCount,
  withOldNameCount,
  stateCount,
}: HeroSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleClear = () => {
    onQueryChange('');
    inputRef.current?.focus();
  };

  return (
    <section
      id="search"
      aria-labelledby="hero-heading"
      className="border-b border-line bg-surface"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
          <h1
            id="hero-heading"
            className="text-[20px] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[22px]"
          >
            Find the right company. Even when you don&apos;t know its exact name.
          </h1>
          <p className="shrink-0 font-mono text-[11px] text-ink-subtle tabular-nums">
            {totalCount.toLocaleString('en-IN')} entities · {withOldNameCount} prior names · {stateCount} states
          </p>
        </div>

        {/* Commanding flat architectural search bar */}
        <div className="mt-4 max-w-4xl">
          <label htmlFor="company-search-input" className="sr-only">
            Search by company name, previous name, or CIN
          </label>
          <div className="group relative flex items-center rounded-[4px] border border-line-strong bg-surface transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
            <Search
              className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-ink-muted transition-colors group-focus-within:text-accent"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="company-search-input"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search current name, previous name, or CIN (e.g. Bluepeak Chemicals, Everline Foods, MH2014)..."
              autoComplete="off"
              spellCheck={false}
              className="h-11 min-w-0 flex-1 bg-transparent px-3 text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none sm:text-[14px] [&::-webkit-search-cancel-button]:hidden"
            />

            {query.length > 0 ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="mr-1.5 inline-flex h-7 items-center gap-1 rounded-[3px] px-2 text-[11px] font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            ) : (
              <kbd
                className="mr-3 hidden select-none rounded-[2px] border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted sm:inline-block"
                aria-hidden="true"
              >
                /
              </kbd>
            )}
          </div>

          {isTooLong && (
            <div
              role="status"
              className="mt-2 flex items-start gap-2 border-l-2 border-amber-600 bg-status-liquidation-bg px-3 py-1.5 text-xs text-status-liquidation-text"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <p className="min-w-0 break-words">
                Input truncated: matching uses the first{' '}
                <span className="font-semibold tabular-nums">{MAX_QUERY_LENGTH}</span> of{' '}
                <span className="font-semibold tabular-nums">{originalLength.toLocaleString('en-IN')}</span>{' '}
                characters.
              </p>
            </div>
          )}

          {/* Quiet typographic example links instead of pill soup */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-ink-subtle">
              Sample queries
            </span>
            {EXAMPLE_QUERIES.map((ex, idx) => {
              const active = query.trim().toLowerCase() === ex.query.toLowerCase();
              return (
                <span key={ex.query} className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onQueryChange(ex.query)}
                    className={`underline-offset-4 transition-colors ${
                      ex.mono ? 'font-mono text-[11px]' : ''
                    } ${
                      active
                        ? 'font-medium text-accent underline'
                        : 'text-ink-muted hover:text-ink hover:underline'
                    }`}
                  >
                    {ex.label}
                  </button>
                  {idx < EXAMPLE_QUERIES.length - 1 && (
                    <span className="text-line-strong" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
