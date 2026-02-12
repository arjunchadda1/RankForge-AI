interface ScoreInput {
  content: string;
  keyword: string;
}

interface ScoreResult {
  readability: number;
  seo: number;
  structure: number;
  overall: number;
  suggestions: string[];
}

export function scoreContent(input: ScoreInput): ScoreResult {
  const wordCount = input.content.split(/\s+/).filter(Boolean).length;
  const keywordMentions = (input.content.toLowerCase().match(new RegExp(input.keyword.toLowerCase(), "g")) ?? []).length;
  const headingCount = (input.content.match(/^#+\s/gm) ?? []).length;

  const readability = Math.max(35, Math.min(100, Math.round(100 - Math.max(wordCount - 1800, 0) / 40)));
  const seo = Math.max(40, Math.min(100, 55 + keywordMentions * 8));
  const structure = Math.max(30, Math.min(100, 45 + headingCount * 10));
  const overall = Number(((readability + seo + structure) / 3).toFixed(2));

  const suggestions: string[] = [];
  if (wordCount < 900) suggestions.push("Increase word count to at least 900 words for topical depth.");
  if (keywordMentions < 4) suggestions.push("Use the target keyword naturally in additional sections.");
  if (headingCount < 5) suggestions.push("Add more heading sections to improve scannability.");
  if (suggestions.length === 0) suggestions.push("Strong baseline. Improve semantic entity coverage for final optimization.");

  return {
    readability,
    seo,
    structure,
    overall,
    suggestions
  };
}
