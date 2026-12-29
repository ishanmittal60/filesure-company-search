interface StatusBadgeProps {
  status: string;
  compact?: boolean;
}

const DOT_STYLES: Record<string, { dot: string; text: string }> = {
  Active: { dot: 'bg-emerald-700', text: 'text-ink-secondary' },
  Amalgamated: { dot: 'bg-accent', text: 'text-ink-secondary' },
  'Strike Off': { dot: 'bg-red-700', text: 'text-red-900' },
  'Under Liquidation': { dot: 'bg-amber-700', text: 'text-amber-950' },
};

const FALLBACK = { dot: 'bg-slate-400', text: 'text-ink-muted' };

/**
 * Restrained institutional status indicator (6px dot + crisp label).
 * Avoids heavy pastel pill clutter in dense financial/legal tables.
 */
export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const style = DOT_STYLES[status] ?? FALLBACK;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium leading-none ${style.text} ${
        compact ? 'text-[11px]' : 'text-[12px]'
      }`}
    >
      <span
        className={`h-[6px] w-[6px] shrink-0 rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
}
