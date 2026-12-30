import type { MatchMeta } from '../data/types';

interface MatchBadgeProps {
  meta: MatchMeta;
}

/**
 * Flat, typographic match provenance label (no rounded pastel pill clutter).
 * Preserves all six exact match-explanation strings for clarity and auditability.
 */
export function MatchBadge({ meta }: MatchBadgeProps) {
  if (meta.primaryField === 'none' || meta.matchKind === 'browse') {
    return null;
  }

  const isFuzzy = meta.matchKind === 'fuzzy' && meta.corrections.length > 0;
  const correctionDetail = isFuzzy
    ? meta.corrections.map((c) => `${c.from} → ${c.to}`).join(', ')
    : '';

  if (meta.primaryField === 'cin') {
    const label =
      meta.matchKind === 'exact' ? 'Exact company number match' : 'Partial company number match';
    return (
      <span className="inline-flex items-center whitespace-nowrap border-l-2 border-ink pl-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-ink-secondary">
        {label}
      </span>
    );
  }

  if (meta.primaryField === 'old_name') {
    const charNote =
      meta.matchedChars && meta.matchedChars.length > 0
        ? `chars: ${meta.matchedChars.join(', ')}`
        : '';
    const extra = isFuzzy ? correctionDetail : charNote;
    return (
      <span
        className="inline-flex items-center whitespace-nowrap border-l-2 border-amber-700 pl-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-amber-900"
        title={extra ? `Previous name match (${extra})` : 'Matched recorded former company name'}
      >
        {extra ? `Previous name match (${extra})` : 'Previous name match'}
      </span>
    );
  }

  if (meta.matchedChars && meta.matchedChars.length > 0) {
    const charList = meta.matchedChars.join(', ');
    return (
      <span
        className="inline-flex items-center gap-1 whitespace-nowrap border-l-2 border-accent pl-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-accent"
        title={`Character-based fuzzy match containing: ${charList}`}
      >
        <span>Fuzzy company name match</span>
        <span className="font-mono text-[10px] font-normal normal-case tracking-normal text-ink-muted">
          (chars: {charList})
        </span>
      </span>
    );
  }

  if (isFuzzy) {
    return (
      <span
        className="inline-flex items-center gap-1 whitespace-nowrap border-l-2 border-accent pl-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-accent"
        title={`Fuzzy company name match: ${correctionDetail}`}
      >
        <span>Fuzzy company name match</span>
        <span className="font-mono text-[10px] font-normal normal-case tracking-normal text-ink-muted">
          ({correctionDetail})
        </span>
      </span>
    );
  }

  const label =
    meta.matchKind === 'exact' ? 'Exact company name match' : 'Partial company name match';

  return (
    <span
      className="inline-flex items-center whitespace-nowrap border-l-2 border-line-strong pl-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-ink-muted"
      title={
        meta.suffixMismatch
          ? 'Core name matched, but entity suffix/India qualifier differs from your query'
          : undefined
      }
    >
      {meta.suffixMismatch ? `${label} · different suffix` : label}
    </span>
  );
}
