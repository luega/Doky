export interface TextSplitOptions {
  chunkSize: number;
  overlap: number;
}

export interface TextChunk {
  text: string;
  start: number;
}

interface Span {
  start: number;
  end: number;
}

// From the most structural to the least: paragraph, line, sentence, word.
const SEPARATORS = [/\n[^\S\n]*\n\s*/g, /\n/g, /(?<=[.!?])\s+/g, /\s+/g];

export function splitText(text: string, { chunkSize, overlap }: TextSplitOptions): TextChunk[] {
  const parts = splitSpan(text, { start: 0, end: text.length }, SEPARATORS, chunkSize);
  const chunks: TextChunk[] = [];

  let firstIndex = 0;
  while (firstIndex < parts.length) {
    let lastIndex = firstIndex;
    while (lastIndex + 1 < parts.length && parts[lastIndex + 1].end - parts[firstIndex].start <= chunkSize) {
      lastIndex++;
    }
    const chunkEnd = parts[lastIndex].end;
    pushTrimmed(chunks, text, parts[firstIndex].start, chunkEnd);
    if (lastIndex + 1 >= parts.length) break;

    let nextFirstIndex = lastIndex + 1;
    const newPartEnd = parts[nextFirstIndex].end;
    for (let candidate = lastIndex; candidate > firstIndex; candidate--) {
      const repeatedLength = chunkEnd - parts[candidate].start;
      const nextChunkLength = newPartEnd - parts[candidate].start;
      if (repeatedLength > overlap || nextChunkLength > chunkSize) break;
      nextFirstIndex = candidate;
    }
    firstIndex = nextFirstIndex;
  }
  return chunks;
}

function splitSpan(text: string, span: Span, separators: RegExp[], chunkSize: number): Span[] {
  if (span.end - span.start <= chunkSize) return [span];

  const [separator, ...finerSeparators] = separators;
  if (!separator) return hardCut(span, chunkSize);

  const parts = splitAtSeparator(text, span, separator);
  return parts.flatMap((part) => splitSpan(text, part, finerSeparators, chunkSize));
}

function splitAtSeparator(text: string, span: Span, separator: RegExp): Span[] {
  const parts: Span[] = [];
  let start = span.start;
  for (const match of text.slice(span.start, span.end).matchAll(separator)) {
    const end = span.start + match.index + match[0].length;
    if (end < span.end) {
      parts.push({ start, end });
      start = end;
    }
  }
  parts.push({ start, end: span.end });
  return parts;
}

function hardCut(span: Span, chunkSize: number): Span[] {
  const parts: Span[] = [];
  for (let start = span.start; start < span.end; start += chunkSize) {
    parts.push({ start, end: Math.min(start + chunkSize, span.end) });
  }
  return parts;
}

function pushTrimmed(chunks: TextChunk[], text: string, start: number, end: number): void {
  const raw = text.slice(start, end);
  const trimmed = raw.trim();
  if (trimmed) chunks.push({ text: trimmed, start: start + raw.indexOf(trimmed) });
}
