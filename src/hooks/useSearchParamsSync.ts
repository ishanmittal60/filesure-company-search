import { useEffect } from 'react';
import type { SortOption } from '../data/types';

export interface UrlState {
  q: string;
  state: string;
  status: string;
  sort: SortOption;
  company: string;
}

const VALID_SORTS = new Set<SortOption>([
  'relevance',
  'name_asc',
  'incorporated_desc',
  'incorporated_asc',
  'capital_desc',
  'capital_asc',
]);

export function readInitialUrlState(): UrlState {
  if (typeof window === 'undefined') {
    return { q: '', state: '', status: '', sort: 'relevance', company: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawSort = params.get('sort') as SortOption | null;
  return {
    q: params.get('q') ?? '',
    state: params.get('state') ?? '',
    status: params.get('status') ?? '',
    sort: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'relevance',
    company: params.get('company') ?? '',
  };
}

export function useSearchParamsSync(urlState: UrlState): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (urlState.q.trim()) params.set('q', urlState.q.trim().slice(0, 120));
    if (urlState.state) params.set('state', urlState.state);
    if (urlState.status) params.set('status', urlState.status);
    if (urlState.sort !== 'relevance') params.set('sort', urlState.sort);
    if (urlState.company) params.set('company', urlState.company);

    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [urlState.q, urlState.state, urlState.status, urlState.sort, urlState.company]);
}
