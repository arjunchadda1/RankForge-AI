export interface CompetitorSignals {
  headings: string[];
  wordCount: number;
}

export function extractCompetitorSignals(title: string, snippet: string): CompetitorSignals {
  const tokens = `${title} ${snippet}`.split(/\s+/).filter(Boolean);
  const headings = [title, ...snippet.split(/[.!?]/).map((part) => part.trim()).filter(Boolean)].slice(0, 6);
  return {
    headings,
    wordCount: tokens.length
  };
}
