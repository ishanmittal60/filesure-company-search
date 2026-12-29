import { useDeferredValue, useMemo, useState } from 'react';
import { getCompanyDataset } from './data/loadCompanies';
import type { SortOption } from './data/types';
import { searchCompanies } from './search/companySearch';
import { readInitialUrlState, useSearchParamsSync } from './hooks/useSearchParamsSync';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { FilterBar } from './components/FilterBar';
import { ResultsList } from './components/ResultsList';
import { EmptyState } from './components/EmptyState';
import { CompanyDetailPanel } from './components/CompanyDetailPanel';
import { AboutSection } from './components/AboutSection';

export default function App() {
  const initialUrl = useMemo(() => readInitialUrlState(), []);

  const datasetState = useMemo(() => {
    try {
      return { dataset: getCompanyDataset(), error: null as string | null };
    } catch (err) {
      return {
        dataset: null,
        error: err instanceof Error ? err.message : 'Failed to load company registry CSV.',
      };
    }
  }, []);

  const [query, setQuery] = useState(initialUrl.q);
  const [stateFilter, setStateFilter] = useState(() =>
    datasetState.dataset && datasetState.dataset.states.includes(initialUrl.state)
      ? initialUrl.state
      : ''
  );
  const [statusFilter, setStatusFilter] = useState(() =>
    datasetState.dataset && datasetState.dataset.statuses.includes(initialUrl.status)
      ? initialUrl.status
      : ''
  );
  const [sort, setSort] = useState<SortOption>(initialUrl.sort);
  const [selectedKey, setSelectedKey] = useState(initialUrl.company);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const deferredQuery = useDeferredValue(query);

  const selectedCompany = useMemo(() => {
    if (!datasetState.dataset || !selectedKey) return null;
    return (
      datasetState.dataset.byRowId.get(selectedKey) ??
      datasetState.dataset.byCin.get(selectedKey.toUpperCase()) ??
      null
    );
  }, [datasetState.dataset, selectedKey]);

  useSearchParamsSync({
    q: query,
    state: stateFilter,
    status: statusFilter,
    sort,
    company: selectedCompany?.company_number ?? '',
  });

  const searchResponse = useMemo(() => {
    if (!datasetState.dataset) return null;
    return searchCompanies(datasetState.dataset, deferredQuery, {
      state: stateFilter,
      status: statusFilter,
      sort,
    });
  }, [datasetState.dataset, deferredQuery, stateFilter, statusFilter, sort]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleStateChange = (value: string) => {
    setStateFilter(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleSortChange = (value: SortOption) => {
    setSort(value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setStateFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const handleClearAll = () => {
    setQuery('');
    setStateFilter('');
    setStatusFilter('');
    setSort('relevance');
    setPage(1);
  };

  if (datasetState.error || !datasetState.dataset || !searchResponse) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="max-w-md rounded-lg border border-red-200 bg-surface p-6 text-center shadow-sm">
          <h1 className="text-base font-semibold text-ink">Unable to load company dataset</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {datasetState.error ?? 'Unexpected error reading companies.csv.'}
          </p>
        </div>
      </div>
    );
  }

  const { dataset } = datasetState;
  const isUpdating = deferredQuery !== query;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header onResetSearch={handleClearAll} totalCount={dataset.totalCount} />

      <main className="flex-1">
        <HeroSearch
          query={query}
          onQueryChange={handleQueryChange}
          isTooLong={searchResponse.query.isTooLong}
          originalLength={searchResponse.query.originalLength}
          totalCount={dataset.totalCount}
          withOldNameCount={dataset.withOldNameCount}
          stateCount={dataset.states.length}
        />

        <section
          aria-label="Search results"
          className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
        >
          <div className="overflow-hidden rounded-[4px] border border-line bg-surface">
            <FilterBar
              query={query}
              stateFilter={stateFilter}
              statusFilter={statusFilter}
              sort={sort}
              states={dataset.states}
              statuses={dataset.statuses}
              stateCounts={searchResponse.stateCounts}
              statusCounts={searchResponse.statusCounts}
              resultCount={searchResponse.results.length}
              totalCount={dataset.totalCount}
              duplicateCoreGroupCount={searchResponse.duplicateCoreGroupCount}
              previousNameMatchCount={searchResponse.previousNameMatchCount}
              onStateChange={handleStateChange}
              onStatusChange={handleStatusChange}
              onSortChange={handleSortChange}
              onClearQuery={() => handleQueryChange('')}
              onClearFilters={handleClearFilters}
              onClearAll={handleClearAll}
            />

            {searchResponse.results.length > 0 ? (
              <div className={isUpdating ? 'opacity-75 transition-opacity' : 'transition-opacity'}>
                <ResultsList
                  results={searchResponse.results}
                  page={page}
                  pageSize={pageSize}
                  hasActiveQuery={!searchResponse.query.isEmpty}
                  selectedCin={selectedCompany?.rowId ?? ''}
                  onPageChange={(next) => {
                    setPage(next);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onPageSizeChange={(nextSize) => {
                    setPageSize(nextSize);
                    setPage(1);
                  }}
                  onSelectCompany={(key) => setSelectedKey(key)}
                />
              </div>
            ) : (
              <EmptyState
                issue={searchResponse.issue}
                queryDisplay={searchResponse.query.trimmed}
                originalLength={searchResponse.query.originalLength}
                stateFilter={stateFilter}
                statusFilter={statusFilter}
                relaxation={searchResponse.relaxation}
                suggestions={searchResponse.suggestions}
                onApplySuggestion={(nextQ) => handleQueryChange(nextQ)}
                onClearState={() => handleStateChange('')}
                onClearStatus={() => handleStatusChange('')}
                onClearFilters={handleClearFilters}
                onClearAll={handleClearAll}
              />
            )}
          </div>
        </section>

        <AboutSection dataset={dataset} />
      </main>

      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} FileSure (filesure.in)</p>
          <p>Sample fictional registry · {dataset.totalCount.toLocaleString('en-IN')} Indian companies</p>
        </div>
      </footer>

      <CompanyDetailPanel
        company={selectedCompany}
        dataset={dataset}
        onClose={() => setSelectedKey('')}
        onSelectCompany={(key) => setSelectedKey(key)}
      />
    </div>
  );
}
