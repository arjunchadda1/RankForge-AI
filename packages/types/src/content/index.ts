export interface ContentBriefPayload {
  title: string;
  targetWordCount: number;
  headings: string[];
  entities: string[];
  questions: string[];
}

export interface ArticlePayload {
  title: string;
  markdown: string;
  status: "DRAFT" | "PUBLISHED";
}
