import type { TextSegment } from '../utils/highlight';

interface HighlightTextProps {
  segments: TextSegment[];
  className?: string;
}

export function HighlightText({ segments, className }: HighlightTextProps) {
  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark
            key={`${idx}-${seg.text}`}
            className="rounded-[2px] bg-accent-soft px-[1px] font-semibold text-ink not-italic shadow-[inset_0_-1px_0_rgba(22,64,150,0.35)]"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={`${idx}-${seg.text}`}>{seg.text}</span>
        )
      )}
    </span>
  );
}
