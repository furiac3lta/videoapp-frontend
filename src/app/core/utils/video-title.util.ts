export function toDisplayVideoTitle(title: string, displayIndex?: number): string {
  const trimmedTitle = title?.trim() ?? '';
  if (!trimmedTitle) {
    return fallbackTitle(displayIndex);
  }

  if (looksMachineGenerated(trimmedTitle)) {
    return fallbackTitle(displayIndex, extractSequence(trimmedTitle));
  }

  return trimmedTitle;
}

function fallbackTitle(displayIndex?: number, extractedSequence?: number): string {
  const sequence = extractedSequence ?? (typeof displayIndex === 'number' ? displayIndex + 1 : 1);
  return `Video ${String(sequence).padStart(2, '0')}`;
}

function looksMachineGenerated(title: string): boolean {
  return title.length > 32 || /[._-]/.test(title) || /(720p|1080p|x264|web[-.]?dl|bluray|vol\d+|chapter\s*\d+)/i.test(title);
}

function extractSequence(title: string): number | undefined {
  const volMatch = title.match(/vol(?:ume)?\s*\.?\s*(\d+)/i);
  if (volMatch) {
    return Number(volMatch[1]);
  }

  const chapterMatch = title.match(/chapter\s*(\d+)/i);
  if (chapterMatch) {
    return Number(chapterMatch[1]);
  }

  const firstNumberMatch = title.match(/(\d{1,3})/);
  return firstNumberMatch ? Number(firstNumberMatch[1]) : undefined;
}
