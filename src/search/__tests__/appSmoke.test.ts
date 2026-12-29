import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import App from '../../App';
import { MatchBadge } from '../../components/MatchBadge';
import { formatDateDisplay, formatInrCompact, formatInrExact, safeText } from '../../utils/format';

describe('App render & result experience smoke tests', () => {
  it('renders the full FileSure Company Search interface cleanly with pagination controls', () => {
    const html = renderToString(createElement(App));
    expect(html).toContain('FileSure');
    expect(html).toContain("Find the right company. Even when you don&#x27;t know its exact name.");
    expect(html).toContain('600');
    expect(html).toContain('All states');
    expect(html).toContain('All statuses');
    expect(html).toContain('Rows');
    expect(html).toContain('Methodology');
    expect(html).toContain('CIN');
    expect(html).toContain('Paid-up Capital');
  });

  it('renders all six exact match explanation labels cleanly', () => {
    const base = { matchedTerms: [], corrections: [], alsoMatchedState: false, alsoMatchedYear: false };
    expect(
      renderToString(createElement(MatchBadge, { meta: { ...base, primaryField: 'cin', matchKind: 'exact' } }))
    ).toContain('Exact company number match');
    expect(
      renderToString(createElement(MatchBadge, { meta: { ...base, primaryField: 'cin', matchKind: 'partial' } }))
    ).toContain('Partial company number match');
    expect(
      renderToString(createElement(MatchBadge, { meta: { ...base, primaryField: 'name', matchKind: 'exact' } }))
    ).toContain('Exact company name match');
    expect(
      renderToString(createElement(MatchBadge, { meta: { ...base, primaryField: 'name', matchKind: 'partial' } }))
    ).toContain('Partial company name match');
    expect(
      renderToString(
        createElement(MatchBadge, {
          meta: {
            ...base,
            primaryField: 'name',
            matchKind: 'fuzzy',
            corrections: [{ from: 'bluepeakk', to: 'bluepeak' }],
          },
        })
      )
    ).toContain('Fuzzy company name match');
    expect(
      renderToString(createElement(MatchBadge, { meta: { ...base, primaryField: 'old_name', matchKind: 'exact' } }))
    ).toContain('Previous name match');
  });

  it('never leaks undefined, null, or NaN in formatted output', () => {
    expect(safeText(undefined)).toBe('Not available');
    expect(safeText(null)).toBe('Not available');
    expect(safeText('null')).toBe('Not available');
    expect(safeText('undefined')).toBe('Not available');
    expect(formatDateDisplay('')).toBe('Not available');
    expect(formatDateDisplay('invalid-date')).toBe('Not available');
    expect(formatDateDisplay('2024-02-30')).toBe('Not available');
    expect(formatDateDisplay('2024-13-45')).toBe('Not available');
    expect(formatInrCompact(Number.NaN)).toBe('Not available');
    expect(formatInrExact(undefined)).toBe('Not available');
    expect(formatInrCompact(null)).toBe('Not available');
  });
});
