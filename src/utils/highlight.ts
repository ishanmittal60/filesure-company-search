export interface TextSegment {
  text: string;
  highlighted: boolean;
}

/**
 * Pure string-based highlighter (zero dynamic RegExp, immune to ReDoS / special characters).
 * Merges overlapping character ranges before slicing.
 */
export function highlightRanges(text: string, ranges: Array<[number, number]>): TextSegment[] {
  if (!text || ranges.length === 0) {
    return [{ text, highlighted: false }];
  }

  const valid = ranges
    .map(([start, end]) => [Math.max(0, start), Math.min(text.length, end)] as [number, number])
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  if (valid.length === 0) {
    return [{ text, highlighted: false }];
  }

  const merged: Array<[number, number]> = [valid[0]];
  for (let i = 1; i < valid.length; i += 1) {
    const last = merged[merged.length - 1];
    const curr = valid[i];
    if (curr[0] <= last[1]) {
      last[1] = Math.max(last[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }
  return segments;
}

export function highlightTerms(text: string, terms: string[]): TextSegment[] {
  if (!text || terms.length === 0) {
    return [{ text, highlighted: false }];
  }

  const lower = text.toLowerCase();
  const ranges: Array<[number, number]> = [];

  for (const rawTerm of terms) {
    const term = rawTerm.trim().toLowerCase();
    if (term.length < 2) continue;

    let fromIndex = 0;
    while (fromIndex < lower.length) {
      const idx = lower.indexOf(term, fromIndex);
      if (idx === -1) break;
      ranges.push([idx, idx + term.length]);
      fromIndex = idx + term.length;
    }
  }

  return highlightRanges(text, ranges);
}

export function highlightCin(cin: string, range?: [number, number]): TextSegment[] {
  if (!range) return [{ text: cin, highlighted: false }];
  return highlightRanges(cin, [range]);
}
