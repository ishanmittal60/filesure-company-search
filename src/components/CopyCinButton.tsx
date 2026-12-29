import { useState, type MouseEvent } from 'react';
import { Copy, Check, AlertCircle } from 'lucide-react';

interface CopyCinButtonProps {
  cin: string;
  showLabel?: boolean;
}

export function CopyCinButton({ cin, showLabel = false }: CopyCinButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopy = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(cin);
      setState('copied');
      window.setTimeout(() => setState('idle'), 1600);
    } catch {
      setState('error');
      window.setTimeout(() => setState('idle'), 2200);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={
        state === 'copied'
          ? `Copied ${cin}`
          : state === 'error'
            ? `Failed to copy ${cin}`
            : `Copy CIN ${cin}`
      }
      title={state === 'copied' ? 'Copied!' : state === 'error' ? 'Copy failed — select CIN manually' : 'Copy CIN'}
      className={`inline-flex shrink-0 items-center gap-1 rounded border transition-colors ${
        showLabel
          ? 'border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink'
          : 'border-transparent p-1 text-ink-subtle hover:border-line hover:bg-surface-subtle hover:text-ink'
      }`}
    >
      {state === 'copied' ? (
        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
      ) : state === 'error' ? (
        <AlertCircle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {showLabel && (
        <span>{state === 'copied' ? 'Copied' : state === 'error' ? 'Copy failed' : 'Copy CIN'}</span>
      )}
    </button>
  );
}
